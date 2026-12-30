"use client";

import { METALS, type Metal } from "@/lib/products";

const SWATCH: Record<Metal, string> = { gold: "#e3be72", silver: "#d5d7d8", rose: "#e3a78f" };

export function MetalPicker({
  metal,
  onPick,
}: {
  metal: Metal;
  onPick: (metal: Metal) => void;
}) {
  return (
    <div role="group" aria-label="소재 색상" className="flex flex-col gap-2.5">
      <h2 className="font-medium">소재 색상</h2>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(METALS) as Metal[]).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={metal === value}
            onClick={() => onPick(value)}
            className={`flex h-12 items-center gap-2.5 border pr-[18px] pl-3 text-[15px] ${metal === value ? "border-wine" : "border-line-strong"}`}
          >
            <span className="size-[22px] rounded-full" style={{ background: SWATCH[value] }} />
            {METALS[value]}
          </button>
        ))}
      </div>
    </div>
  );
}
