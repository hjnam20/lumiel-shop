"use client";

import { useSearchParams } from "next/navigation";
import { useLayoutEffect, useState } from "react";
import { MetalPicker } from "@/components/metal-picker";
import { FitDot } from "@/components/try-on/fit-dot";
import { JewelryPicker } from "@/components/try-on/jewelry-picker";
import { PhotoFitPanel } from "@/components/try-on/photo-fit-panel";
import { PhotoUpload } from "@/components/try-on/photo-upload";
import { Stage, type Photo } from "@/components/try-on/stage";
import { useCart } from "@/lib/browser-store";
import { usePrices } from "@/lib/price-store";
import { hasMetalChoice, isMetal, products, won, type Kind, type Metal } from "@/lib/products";
import {
  FULL_VIEW,
  MODEL_DOTS,
  SCENE_DOTS,
  SCENE_ZOOMS,
  START_DOTS,
  zoomTo,
  type DotName,
  type Point,
  type Zoom,
} from "@/lib/try-on-fit";
import { SCENE_OF, type Scene, type Tone } from "@/lib/wear-layers";

type Mode = "model" | "photo";
type Worn = Record<Kind, string | null>;
type Start = { worn: Worn; metal: Metal; scene: Scene; mode: Mode };

const SCENES: { value: Scene; label: string; kinds: Kind[] }[] = [
  { value: "face", label: "목·귀", kinds: ["necklace", "earring"] },
  { value: "hand", label: "손·손목", kinds: ["ring", "bracelet"] },
];

const MODES: { value: Mode; label: string }[] = [
  { value: "model", label: "모델" },
  { value: "photo", label: "내 사진" },
];

const TONES: { value: Tone; label: string; color: string }[] = [
  { value: "light", label: "밝은 톤", color: "#e9c0ab" },
  { value: "medium", label: "중간 톤", color: "#c48f6e" },
  { value: "deep", label: "어두운 톤", color: "#875338" },
];

const PHOTO_ERROR = "사진을 열지 못했어요. JPG나 PNG 파일로 다시 올려 주세요.";

/** 주소의 ?wear=…&metal=…&mode=photo 값으로 처음 모습을 정합니다. */
function startFrom(params: URLSearchParams): Start {
  const keys = params.get("wear")?.split(",") ?? [];
  const chosen = products.filter((product) => keys.includes(product.key));
  const metal = params.get("metal");
  const mode = params.get("mode") === "photo" ? "photo" : "model";

  if (chosen.length === 0) {
    return {
      worn: { necklace: "pendant", earring: "drop", ring: "solitaire", bracelet: "beads" },
      metal: isMetal(metal) ? metal : "gold",
      scene: "face",
      mode,
    };
  }
  const worn: Worn = { necklace: null, earring: null, ring: null, bracelet: null };
  for (const product of chosen) worn[product.kind] = product.key;
  return {
    worn,
    metal: isMetal(metal) ? metal : chosen[0].metal,
    scene: SCENE_OF[chosen[0].kind],
    mode,
  };
}

async function openPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const probe = new Image();
    probe.src = url;
    await probe.decode();
    return url;
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}

const tabClass = (selected: boolean) =>
  `h-12 border-b-2 text-[17px] font-medium ${selected ? "border-wine text-ink" : "border-transparent text-muted"}`;

const COLUMNS =
  "flex flex-col gap-4 md:grid md:grid-cols-[664fr_544fr] md:items-start md:gap-x-10 lg:gap-x-[72px]";

// 휴대폰에서는 주얼리를 고르러 내려가도 걸친 모습이 보이게 화면 위에 붙여 둡니다.
// 화면이 낮으면 목록을 다 가리므로, 세로로 충분히 긴 화면에서만 붙입니다.
const STICKY_ON_PHONE =
  "max-md:[@media(max-aspect-ratio:5/8)]:sticky max-md:[@media(max-aspect-ratio:5/8)]:top-0 max-md:[@media(max-aspect-ratio:5/8)]:z-10";

function Heading() {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="font-serif text-[clamp(34px,3.4vw,48px)] leading-[1.3] tracking-[-0.01em]">
        가상 시착
      </h1>
      <p className="text-[17px] leading-[1.7]">
        누르면 바로 걸쳐지고, 한 번 더 누르면 벗을 수 있어요.
      </p>
    </div>
  );
}

export function TryOnLoading() {
  return (
    <div className={COLUMNS}>
      <div className="mt-16 aspect-5/6 bg-frame" />
      <Heading />
    </div>
  );
}

export function TryOnFromUrl() {
  const params = useSearchParams();
  return <TryOnRoom key={params.toString()} start={startFrom(params)} />;
}

function TryOnRoom({ start }: { start: Start }) {
  const [scene, setScene] = useState(start.scene);
  const [mode, setMode] = useState(start.mode);
  const [worn, setWorn] = useState(start.worn);
  const [metal, setMetal] = useState(start.metal);
  const [tone, setTone] = useState<Tone>("light");
  const [zoom, setZoom] = useState<Zoom>(FULL_VIEW);
  const [bare, setBare] = useState(false);
  const [photos, setPhotos] = useState<Record<Scene, Photo | null>>({ face: null, hand: null });
  const [dotsShown, setDotsShown] = useState(true);
  const [photoError, setPhotoError] = useState("");
  const [cartNote, setCartNote] = useState("");
  const { addToCart } = useCart();

  // 다른 화면에 다녀오면 "담았습니다" 안내는 지웁니다.
  useLayoutEffect(() => () => setCartNote(""), []);

  const photo = mode === "photo" ? photos[scene] : null;
  const wornProducts = products.filter((product) => worn[product.kind] === product.key);
  const prices = usePrices();
  const total = wornProducts.reduce((sum, product) => sum + prices[product.slug].now, 0);

  const changePhoto = (change: (photo: Photo) => Photo) =>
    setPhotos((all) => {
      const current = all[scene];
      return current ? { ...all, [scene]: change(current) } : all;
    });

  const moveDot = (name: DotName, [x, y]: Point) => {
    const inside = (value: number) => Math.min(1, Math.max(0, value));
    changePhoto((current) => ({
      ...current,
      dots: { ...current.dots, [name]: [inside(x), inside(y)] },
    }));
  };

  const upload = async (file: File) => {
    const target = scene;
    try {
      const url = await openPhoto(file);
      const previous = photos[target];
      if (previous) URL.revokeObjectURL(previous.url);
      setPhotos((all) => ({ ...all, [target]: { url, dots: START_DOTS, size: 1 } }));
      setDotsShown(true);
      setZoom(FULL_VIEW);
      setPhotoError("");
    } catch {
      setPhotoError(PHOTO_ERROR);
    }
  };

  const pick = (kind: Kind, key: string | null) => {
    setWorn((current) => ({ ...current, [kind]: key }));
    setBare(false);
    setCartNote("");
  };

  const addAll = () => {
    addToCart(
      wornProducts.map((product) => ({
        slug: product.slug,
        metal: hasMetalChoice(product) ? metal : product.metal,
        size: null,
      })),
    );
    setCartNote(
      `장바구니에 ${wornProducts.length}개를 담았습니다.${worn.ring ? " 반지 호수는 장바구니에서 골라 주세요." : ""}`,
    );
  };

  return (
    <div className={COLUMNS}>
      <div className="contents min-w-0 flex-col gap-4 md:flex">
        <div className="flex flex-wrap items-center justify-between gap-x-8">
          <div role="group" aria-label="걸칠 부위" className="flex gap-6">
            {SCENES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={scene === value}
                onClick={() => {
                  setScene(value);
                  setZoom(FULL_VIEW);
                  setPhotoError("");
                }}
                className={tabClass(scene === value)}
              >
                {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="누구에게 걸칠지" className="flex gap-6">
            {MODES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => {
                  setMode(value);
                  setZoom(FULL_VIEW);
                }}
                className={tabClass(mode === value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className={`relative aspect-5/6 w-full overflow-hidden bg-frame ${STICKY_ON_PHONE}`}>
          {mode === "photo" && !photo ? (
            <PhotoUpload scene={scene} error={photoError} onFile={upload} />
          ) : (
            <Stage
              scene={scene}
              tone={tone}
              photo={photo}
              worn={worn}
              metal={metal}
              bare={bare}
              zoom={zoom}
            >
              {photo &&
                dotsShown &&
                SCENE_DOTS[scene].map(({ name, label }) => (
                  <FitDot
                    key={name}
                    label={label}
                    point={photo.dots[name]}
                    zoomScale={zoom.scale}
                    onMove={(point) => moveDot(name, point)}
                  />
                ))}
            </Stage>
          )}
        </div>

        {(mode === "model" || photo) && (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div role="group" aria-label="확대할 곳" className="flex gap-2">
              {SCENE_ZOOMS[scene].map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={zoom.id === id}
                  onClick={() => setZoom(zoomTo(id, photo?.dots ?? MODEL_DOTS, photo !== null))}
                  className={`h-11 border px-[18px] text-[15px] ${zoom.id === id ? "border-ink bg-ink text-white" : "border-line-strong"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBare(!bare)}
              className="h-11 border-b border-ink text-[15px]"
            >
              {bare ? "다시 걸치기" : "벗은 모습 보기"}
            </button>
            {mode === "model" && (
              <div role="group" aria-label="모델 피부 톤" className="flex gap-1">
                {TONES.map(({ value, label, color }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={tone === value}
                    aria-label={label}
                    onClick={() => setTone(value)}
                    className={`size-11 rounded-full border p-[5px] ${tone === value ? "border-wine" : "border-line-strong"}`}
                  >
                    <span className="block size-full rounded-full" style={{ background: color }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {photo && (
          <PhotoFitPanel
            scene={scene}
            size={photo.size}
            onSize={(size) => changePhoto((current) => ({ ...current, size }))}
            dotsShown={dotsShown}
            onToggleDots={() => setDotsShown(!dotsShown)}
            onReset={() => {
              changePhoto((current) => ({ ...current, dots: START_DOTS, size: 1 }));
              setDotsShown(true);
              setZoom(FULL_VIEW);
            }}
            onFile={upload}
            error={photoError}
          />
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-8 max-md:mt-8">
        <Heading />
        <div className="flex flex-col gap-7">
          {SCENES.find(({ value }) => value === scene)!.kinds.map((kind) => (
            <JewelryPicker
              key={kind}
              kind={kind}
              wornKey={worn[kind]}
              onPick={(key) => pick(kind, key)}
            />
          ))}
        </div>

        <MetalPicker
          metal={metal}
          onPick={(value) => {
            setMetal(value);
            setCartNote("");
          }}
        />

        <div className="flex flex-col gap-4 border-t border-ink pt-6">
          <div
            aria-live="polite"
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
          >
            <p className="text-[17px] font-medium">걸친 주얼리 {wornProducts.length}개</p>
            <p className="text-[30px] leading-[1.2] font-medium">{won(total)}</p>
          </div>
          <p className="text-[15px] leading-[1.7] text-muted">
            {wornProducts.map((product) => product.name).join(", ") ||
              "아직 걸친 주얼리가 없습니다."}
          </p>
          <button
            type="button"
            onClick={addAll}
            disabled={wornProducts.length === 0}
            className="h-[58px] bg-wine text-[17px] font-medium text-white disabled:cursor-not-allowed disabled:bg-[#8a7780]"
          >
            걸친 주얼리 모두 담기
          </button>
          <p aria-live="polite" className="min-h-6 text-[15px] text-wine">
            {cartNote}
          </p>
        </div>
      </div>
    </div>
  );
}
