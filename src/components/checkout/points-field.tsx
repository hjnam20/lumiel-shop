"use client";

import { won } from "@/lib/products";

/** 적립금은 가격과 같이 100원 단위로 씁니다. */
export function usablePoints(typed: string, balance: number, subtotal: number): number {
  const wanted = Number(typed.replace(/\D/g, ""));
  return Math.floor(Math.min(wanted, balance, subtotal) / 100) * 100;
}

export function PointsField({
  balance,
  subtotal,
  typed,
  onType,
}: {
  balance: number;
  subtotal: number;
  typed: string;
  onType: (typed: string) => void;
}) {
  const most = usablePoints(String(balance), balance, subtotal);
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="points" className="text-[15px] font-medium">
          적립금 사용
        </label>
        <span className="text-[14px] text-muted">보유 {won(balance)}</span>
      </div>
      {most > 0 ? (
        <div className="flex gap-2.5">
          <input
            id="points"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            maxLength={9}
            value={typed}
            onChange={(event) => onType(event.target.value.replace(/\D/g, ""))}
            // 가진 것보다 많이 적거나 100원보다 작게 나누면 쓸 수 있는 금액으로 맞춥니다.
            onBlur={() => onType(String(usablePoints(typed, balance, subtotal) || ""))}
            className="h-[52px] w-full min-w-0 border border-[#a9949d] bg-paper px-3.5 text-right placeholder:text-muted"
          />
          <button
            type="button"
            onClick={() => onType(String(most))}
            className="h-[52px] flex-none border border-wine px-4 font-medium text-wine"
          >
            모두 쓰기
          </button>
        </div>
      ) : (
        <p className="text-[14px] text-muted">
          지금 쓸 수 있는 적립금이 없습니다. 산 주얼리의 가격이 더 내려가면 차액이 적립됩니다.
        </p>
      )}
    </div>
  );
}
