"use client";

import { usePrices } from "@/lib/price-store";
import { percent } from "@/lib/prices";
import { won } from "@/lib/products";

/** 할인율, 지금 가격, 정가. 글자 크기는 className으로 정합니다. */
export function PriceTag({ slug, className = "" }: { slug: string; className?: string }) {
  const { base, now, discountPct } = usePrices()[slug];
  if (now === base) return <span className={className}>{won(now)}</span>;
  return (
    <span className={`flex flex-wrap items-baseline gap-x-[0.4em] ${className}`}>
      <span className="font-medium text-wine">
        <span className="sr-only">할인율 </span>
        {percent(discountPct)}
      </span>
      <span>
        <span className="sr-only">지금 가격 </span>
        {won(now)}
      </span>
      <s className="text-[max(14px,0.62em)] text-muted">
        <span className="sr-only">정가 </span>
        {won(base)}
      </s>
    </span>
  );
}
