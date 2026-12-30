"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { MetalPicker } from "@/components/metal-picker";
import { PriceTag } from "@/components/price-tag";
import { BuzzPanel } from "@/components/product/buzz-panel";
import { RingSizeSelect } from "@/components/ring-size-select";
import { WornView } from "@/components/worn-view";
import { useCart } from "@/lib/browser-store";
import {
  hasMetalChoice,
  KINDS,
  makeOf,
  METALS,
  productAlt,
  productImage,
  tryOnHref,
  type Metal,
  type Product,
} from "@/lib/products";

const COLUMNS =
  "mx-auto flex max-w-[1360px] flex-wrap items-start gap-x-16 gap-y-10 px-5 pt-8 pb-[104px] md:gap-y-12 md:px-10";

// 휴대폰에서는 옆으로 넘겨 보고, 넓은 화면에서는 두 장을 나란히 놓습니다.
const PHOTOS =
  "flex min-w-0 flex-[999_1_600px] gap-2 max-md:-mx-5 max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:overflow-x-auto max-md:px-5 md:grid md:grid-cols-2";
const PHOTO =
  "relative aspect-4/5 overflow-hidden bg-frame max-md:w-[86%] max-md:flex-none max-md:snap-start";

const INFO = "flex min-w-0 flex-[1_1_380px] flex-col gap-7";

/** 상품을 읽는 동안 보이는 빈 자리. 실제 화면과 같은 크기라 내용이 나타날 때 밀리지 않습니다. */
export function ProductLoading() {
  return (
    <div className={COLUMNS}>
      <div className={PHOTOS}>
        <div className={PHOTO} />
        <div className={PHOTO} />
      </div>
      <div className={`${INFO} min-h-[560px]`} />
    </div>
  );
}

export function ProductDetail({ product }: { product: Product }) {
  const [metal, setMetal] = useState(product.metal);
  const [size, setSize] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const sizeSelect = useRef<HTMLSelectElement>(null);
  const { addToCart } = useCart();

  // 다른 화면에 다녀오면 "담았습니다" 안내는 지웁니다.
  useLayoutEffect(() => () => setNote(""), []);

  const isRing = product.kind === "ring";
  const canPickMetal = hasMetalChoice(product);
  const tryOn = tryOnHref([product.key], { metal });

  const add = () => {
    if (isRing && size === null) {
      setNote("반지 호수를 먼저 골라 주세요.");
      sizeSelect.current?.focus();
      return;
    }
    addToCart([{ slug: product.slug, metal, size }]);
    setNote("장바구니에 담았습니다.");
  };

  return (
    <>
      <div className={COLUMNS}>
        <div className={PHOTOS}>
          <div className={PHOTO}>
            <Image
              src={productImage(product)}
              alt={productAlt(product)}
              fill
              preload
              sizes="(max-width: 767px) 86vw, 500px"
              className="object-cover"
            />
          </div>
          <div className={PHOTO}>
            <WornView
              product={product}
              metal={metal}
              metals={canPickMetal ? (Object.keys(METALS) as Metal[]) : [metal]}
              alt={`${product.name} 착용 모습`}
              boxSizes={{ mobileVw: 86, desktopPx: 500 }}
              eager
            />
            <Link
              href={tryOn}
              className="absolute bottom-4 left-4 flex h-11 items-center bg-paper px-5 text-[15px] font-medium"
            >
              크게 시착해 보기
            </Link>
          </div>
        </div>

        <div className={INFO}>
          <div className="flex flex-col gap-3">
            <p className="text-[15px] text-muted">{KINDS[product.kind]}</p>
            <h1 className="font-serif text-[clamp(32px,3vw,42px)] leading-[1.3] tracking-[-0.01em]">
              {product.name}
            </h1>
            <p className="text-[17px] leading-[1.75]">{product.description}</p>
            <PriceTag slug={product.slug} className="mt-2 text-[28px] leading-[1.3] font-medium" />
          </div>

          {canPickMetal && (
            <div className="flex flex-col gap-3">
              <MetalPicker
                metal={metal}
                onPick={(value) => {
                  setMetal(value);
                  setNote("");
                }}
              />
              <p aria-live="polite" className="min-h-[22px] text-[14px] text-muted">
                {metal !== product.metal &&
                  `제품 사진은 ${METALS[product.metal]}입니다. ${METALS[metal]}는 착용 사진에서 볼 수 있어요.`}
              </p>
            </div>
          )}

          {isRing && (
            <div className="flex flex-col gap-3">
              <label htmlFor="ring-size" className="font-medium">
                반지 호수
              </label>
              <RingSizeSelect
                ref={sizeSelect}
                id="ring-size"
                placeholder="호수를 골라 주세요"
                size={size}
                onSize={(value) => {
                  setSize(value);
                  setNote("");
                }}
                aria-invalid={size === null && note !== ""}
                className="h-[52px] w-full px-3.5"
              />
            </div>
          )}

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(170px,100%),1fr))] gap-2.5">
            <button
              type="button"
              onClick={add}
              className="h-[58px] border border-wine bg-wine text-[17px] font-medium text-white"
            >
              장바구니 담기
            </button>
            <Link
              href={tryOn}
              className="flex h-[58px] items-center justify-center border border-wine text-[17px] font-medium text-wine"
            >
              가상 시착하기
            </Link>
          </div>
          <p aria-live="polite" className="-mt-3 min-h-6 text-[15px] text-wine">
            {note}
          </p>
          <BuzzPanel product={product} />
        </div>
      </div>

      <section
        aria-labelledby="spec-title"
        className="mx-auto flex max-w-[1360px] flex-wrap items-start gap-x-20 gap-y-8 px-5 pb-[104px] md:px-10"
      >
        <h2
          id="spec-title"
          className="flex-[1_1_300px] font-serif text-[clamp(28px,2.6vw,36px)] leading-[1.4]"
        >
          소재와 크기
          <span className="mt-1 block font-sans text-[15px] text-muted">연습용으로 지어낸 예시입니다.</span>
        </h2>
        <dl className="min-w-0 flex-[2_1_520px] border-b border-line">
          <SpecRow term="소재">{makeOf(product, metal)}</SpecRow>
          <SpecRow term="크기">{product.dimensions}</SpecRow>
          <SpecRow term="중량">{product.weight}</SpecRow>
          <SpecRow term="배송">결제 뒤 2~3일, 배송비 무료</SpecRow>
        </dl>
      </section>
    </>
  );
}

function SpecRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 border-t border-line py-[18px]">
      <dt className="text-muted">{term}</dt>
      <dd>{children}</dd>
    </div>
  );
}
