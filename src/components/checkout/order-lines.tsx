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

export function OrderTotal({ amount }: { amount: number }) {
  return (
    <p className="flex items-baseline justify-between border-t border-ink pt-4">
      <span>결제 금액</span>
      <span className="text-[24px] font-medium">{won(amount)}</span>
    </p>
  );
}
