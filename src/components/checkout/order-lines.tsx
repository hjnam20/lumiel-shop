import { lineOption, type OrderLine } from "@/lib/order";
import { won } from "@/lib/products";

export function OrderLines({ lines }: { lines: OrderLine[] }) {
  return (
    <ul>
      {lines.map((line) => (
        <li
          key={`${line.slug}-${line.material}-${line.size}`}
          className="flex justify-between gap-4 border-t border-line py-4"
        >
          <span className="flex min-w-0 flex-col">
            <span className="font-medium">{line.name}</span>
            <span className="text-[14px] text-muted">
              {lineOption(line)} · {line.quantity}개
            </span>
          </span>
          <span className="flex-none">{won(line.unitPrice * line.quantity)}</span>
        </li>
      ))}
    </ul>
  );
}

/** 적립금을 썼으면 상품 금액과 적립금도 함께 보여 줍니다. */
export function OrderTotal({ amount, points = 0 }: { amount: number; points?: number }) {
  return (
    <div className="flex flex-col gap-2 border-t border-ink pt-4">
      {points > 0 && (
        <>
          <p className="flex justify-between text-[15px]">
            <span className="text-muted">상품 금액</span>
            <span>{won(amount + points)}</span>
          </p>
          <p className="flex justify-between text-[15px]">
            <span className="text-muted">적립금 사용</span>
            <span className="text-wine">-{won(points)}</span>
          </p>
        </>
      )}
      <p className="flex items-baseline justify-between">
        <span>결제 금액</span>
        <span className="text-[24px] font-medium">{won(amount)}</span>
      </p>
    </div>
  );
}
