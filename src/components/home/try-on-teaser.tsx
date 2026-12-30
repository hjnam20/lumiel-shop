"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { WearLayer } from "@/components/wear-layer";
import { productByKey, productImage, tryOnHref } from "@/lib/products";
import { modelImage, wearParts } from "@/lib/wear-layers";

const CHOICES = ["pendant", "pearl", "drop", "hoop"].map(productByKey);
const STAGE_SIZES = { mobileVw: 100, desktopPx: 1020 };

export function TryOnTeaser() {
  // 목걸이와 귀걸이는 한 번에 하나씩만 걸칩니다.
  const [necklace, setNecklace] = useState<string | null>("pendant");
  const [earring, setEarring] = useState<string | null>("drop");
  const worn = [necklace, earring].filter((key) => key !== null);

  return (
    <section aria-label="가상 시착" className="bg-rose">
      <div className="mx-auto grid max-w-[1680px] items-center lg:grid-cols-[680fr_600fr] lg:gap-x-20 lg:pr-[max(40px,calc(50%-640px))]">
        <div className="relative aspect-5/6 w-full overflow-hidden bg-frame">
          <Image
            src={modelImage("face")}
            alt="목과 귀가 보이는 정면 모델 일러스트"
            fill
            sizes="(max-width: 1023px) 100vw, 60vw"
            className="object-cover"
          />
          {CHOICES.map((product) => (
            <div
              key={product.key}
              className={worn.includes(product.key) ? "absolute inset-0" : "hidden"}
            >
              {wearParts(product.key, "gold").map((part) => (
                <WearLayer key={part.src} part={part} stageSizes={STAGE_SIZES} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-col items-start gap-8 px-5 py-14 md:px-10 lg:px-0 lg:py-[72px]">
          <div className="flex flex-col gap-4">
            <h2 className="font-serif text-[clamp(32px,3.6vw,52px)] leading-[1.32] tracking-[-0.01em]">
              고르기 전에
              <br />
              먼저 걸쳐 보세요
            </h2>
            <p className="max-w-[27em] text-[17px] leading-[1.75]">
              아래 주얼리를 누르면 모델에게 바로 걸쳐집니다. 내 사진을 올리면 귓불과 목에 점 세
              개를 맞추는 것만으로 크기와 각도가 함께 맞춰집니다.
            </p>
          </div>
          <div
            role="group"
            aria-label="걸쳐 볼 주얼리"
            className="grid gap-2.5 self-stretch sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
          >
            {CHOICES.map((product) => {
              const selected = worn.includes(product.key);
              const setKind = product.kind === "necklace" ? setNecklace : setEarring;
              return (
                <button
                  key={product.key}
                  type="button"
                  onClick={() => setKind(selected ? null : product.key)}
                  aria-pressed={selected}
                  className={`flex min-w-0 items-center gap-3.5 border bg-paper p-2 text-left ${selected ? "border-wine" : "border-line-strong"}`}
                >
                  <Image
                    src={productImage(product)}
                    alt=""
                    width={64}
                    height={80}
                    className="h-20 w-16 flex-none object-cover"
                  />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="leading-[1.4] font-medium">{product.name}</span>
                    <span className="min-h-[22px] text-[14px] text-wine">
                      {selected && "착용 중"}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <Link
            href={tryOnHref(worn, { metal: "gold", mode: "photo" })}
            className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
          >
            내 사진으로 시착하기
          </Link>
        </div>
      </div>
    </section>
  );
}
