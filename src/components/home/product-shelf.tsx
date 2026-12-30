"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ProductCard } from "@/components/home/product-card";
import { useLiked } from "@/lib/browser-store";
import { isKind, KINDS, products, type Kind } from "@/lib/products";

const FILTERS: { value: Kind | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  ...Object.entries(KINDS).map(([value, label]) => ({ value: value as Kind, label })),
];

const tabClass = (selected: boolean) =>
  `h-[52px] border-b-2 ${selected ? "border-wine text-ink" : "border-transparent text-muted"}`;

/** 주소의 ?kind= 값에 맞는 상품만 보여 줍니다. */
export function ProductShelf() {
  const kind = useSearchParams().get("kind");
  return <Shelf filter={isKind(kind) ? kind : "all"} />;
}

export function Shelf({ filter }: { filter: Kind | "all" }) {
  const [worn, setWorn] = useState(false);
  const { liked, toggleLike } = useLiked();
  const shown = products.filter((product) => filter === "all" || product.kind === filter);

  const pick = (value: Kind | "all") =>
    window.history.replaceState(null, "", value === "all" ? "/" : `/?kind=${value}`);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b border-line">
        <div role="group" aria-label="카테고리" className="flex flex-wrap gap-x-5 md:gap-x-7">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              onClick={() => pick(value)}
              aria-pressed={filter === value}
              className={`${tabClass(filter === value)} text-[17px] font-medium`}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="사진 종류" className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setWorn(false)}
            aria-pressed={!worn}
            className={`${tabClass(!worn)} text-[15px]`}
          >
            제품컷
          </button>
          <button
            type="button"
            onClick={() => setWorn(true)}
            aria-pressed={worn}
            className={`${tabClass(worn)} text-[15px]`}
          >
            착용컷
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:gap-x-5 md:gap-y-14">
        {shown.map((product) => (
          <ProductCard
            key={product.slug}
            product={product}
            worn={worn}
            liked={liked.includes(product.slug)}
            onToggleLike={() => toggleLike(product.slug)}
          />
        ))}
      </div>
    </>
  );
}
