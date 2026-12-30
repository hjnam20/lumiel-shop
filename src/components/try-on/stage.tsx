"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { WearLayer } from "@/components/wear-layer";
import { hasMetalChoice, METALS, products, type Kind, type Metal } from "@/lib/products";
import { fitToPhoto, type Dots, type Zoom } from "@/lib/try-on-fit";
import { modelImage, SCENE_OF, wearParts, type Scene, type Tone } from "@/lib/wear-layers";

const TONES: Tone[] = ["light", "medium", "deep"];

const MODEL_ALT: Record<Scene, string> = {
  face: "목과 귀가 보이는 정면 모델 일러스트",
  hand: "손등이 보이는 손 일러스트",
};

export type Photo = { url: string; dots: Dots; size: number };

/** 확대한 만큼 큰 그림을 받아 와서 가까이 봐도 선명합니다. */
const stageSizes = (scale: number) => ({
  mobileVw: Math.ceil(100 * scale),
  desktopPx: Math.ceil(680 * scale),
});

export function Stage({
  scene,
  tone,
  photo,
  worn,
  metal,
  bare,
  zoom,
  children,
}: {
  scene: Scene;
  tone: Tone;
  /** 없으면 모델에게 걸칩니다. */
  photo: Photo | null;
  worn: Record<Kind, string | null>;
  metal: Metal;
  bare: boolean;
  zoom: Zoom;
  children?: ReactNode;
}) {
  const pieces = products.filter((product) => SCENE_OF[product.kind] === scene);
  const wornNames = pieces.filter((p) => worn[p.kind] === p.key).map((p) => p.name);

  return (
    <div
      className="absolute inset-0 select-none motion-safe:transition-[transform,transform-origin] motion-safe:duration-300"
      style={{ transformOrigin: zoom.origin, transform: `scale(${zoom.scale})` }}
    >
      {photo ? (
        // 사진은 이 브라우저 안의 임시 주소라서 next/image로 줄일 수 없습니다.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo.url}
          alt="내가 올린 사진"
          draggable={false}
          className="pointer-events-none absolute inset-0 size-full object-cover"
        />
      ) : (
        TONES.map((value) => {
          const { mobileVw, desktopPx } = stageSizes(value === tone ? zoom.scale : 1);
          return (
            <Image
              key={`${scene}-${value}`}
              src={modelImage(scene, value)}
              alt={MODEL_ALT[scene]}
              fill
              loading="eager"
              sizes={`(max-width: 767px) ${mobileVw}vw, ${desktopPx}px`}
              draggable={false}
              className={`object-cover ${value === tone ? "" : "hidden"}`}
            />
          );
        })
      )}

      <div
        role="img"
        aria-label={`착용 중: ${(!bare && wornNames.join(", ")) || "없음"}`}
        className={`pointer-events-none absolute inset-0 ${bare ? "invisible" : ""}`}
      >
        {pieces.map((product) =>
          // 진주 목걸이는 소재 색상과 상관없이 그림이 한 장입니다.
          (hasMetalChoice(product) ? (Object.keys(METALS) as Metal[]) : [metal]).map((value) => {
            const shown = worn[product.kind] === product.key && value === metal;
            return wearParts(product.key, value).map((part) => (
              <div
                key={part.src}
                className={shown ? "absolute inset-0" : "hidden"}
                style={
                  photo
                    ? fitToPhoto(photo.dots, photo.size, product.kind, part.side)
                    : undefined
                }
              >
                <WearLayer part={part} stageSizes={stageSizes(shown ? zoom.scale : 1)} eager />
              </div>
            ));
          }),
        )}
      </div>

      {children}
    </div>
  );
}
