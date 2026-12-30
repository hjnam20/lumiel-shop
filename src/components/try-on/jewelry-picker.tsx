"use client";

import Image from "next/image";
import { PriceTag } from "@/components/price-tag";
import { KINDS, productImage, products, type Kind } from "@/lib/products";

export function JewelryPicker({
  kind,
  wornKey,
  onPick,
}: {
  kind: Kind;
  wornKey: string | null;
  onPick: (key: string | null) => void;
}) {
  return (
    <div role="group" aria-label={KINDS[kind]} className="flex flex-col gap-2.5">
      <h2 className="font-medium">{KINDS[kind]}</h2>
      <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
        {products
          .filter((product) => product.kind === kind)
          .map((product) => {
            const selected = product.key === wornKey;
            return (
              <button
                key={product.key}
                type="button"
                onClick={() => onPick(selected ? null : product.key)}
                aria-pressed={selected}
                className={`flex min-w-0 items-center gap-3.5 border p-2 text-left ${selected ? "border-wine bg-rose" : "border-line-strong"}`}
              >
                <Image
                  src={productImage(product)}
                  alt=""
                  width={72}
                  height={90}
                  className="h-[90px] w-[72px] flex-none object-cover"
                />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="leading-[1.4] font-medium">{product.name}</span>
                  <PriceTag slug={product.slug} className="text-[15px]" />
                  <span className="min-h-[22px] text-[14px] text-wine">
                    {selected && "착용 중"}
                  </span>
                </span>
              </button>
            );
          })}
      </div>
    </div>
  );
}
