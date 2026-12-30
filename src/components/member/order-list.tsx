import Image from "next/image";
import Link from "next/link";
import { formatDay } from "@/lib/date";
import { materialOf, productHref, productImage, won } from "@/lib/products";
import type { BoughtItem, MyOrder } from "@/lib/server/orders";

export function OrderList({ orders }: { orders: MyOrder[] }) {
  if (orders.length === 0) {
    return (
      <p className="text-muted">
        아직 주문이 없습니다.{" "}
        <Link href="/#shop" className="font-medium text-wine">
          주얼리 보러 가기
        </Link>
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-12">
      {orders.map((order) => (
        <li key={order.orderNo} className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-x-6 border-b border-ink pb-1">
            <p className="flex flex-wrap items-baseline gap-x-4">
              <span className="font-medium">{formatDay(order.orderedAt)}</span>
              <span className="text-[15px] text-muted">결제 {won(order.amount)}</span>
            </p>
            <Link
              href={`/account/orders/${order.orderNo}`}
              className="inline-flex h-11 items-center text-[15px] font-medium text-wine"
            >
              주문 상세<span className="sr-only"> {formatDay(order.orderedAt)}</span>
            </Link>
          </div>
          <BoughtItems items={order.items} />
        </li>
      ))}
    </ul>
  );
}

/** 산 주얼리. 가격이 더 내려가 돌려받은 차액과 후기로 가는 링크도 함께 보여 줍니다. */
export function BoughtItems({ items }: { items: BoughtItem[] }) {
  return (
    <ul>
      {items.map((item) => {
        const { product } = item;
        const material = materialOf(product, item.metal);
        return (
          <li key={item.id} className="flex gap-4 border-line py-5 not-last:border-b md:gap-6">
            <Link
              href={productHref(product)}
              tabIndex={-1}
              aria-hidden
              className="relative aspect-4/5 w-[76px] flex-none self-start overflow-hidden bg-frame md:w-[88px]"
            >
              <Image src={productImage(product)} alt="" fill sizes="88px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex flex-wrap justify-between gap-x-4">
                <Link href={productHref(product)} className="font-medium">
                  {product.name}
                </Link>
                <span>{won(item.unitPrice * item.quantity)}</span>
              </div>
              <p className="text-[14px] text-muted">
                {item.size === null ? material : `${material}, ${item.size}호`} · {item.quantity}개
              </p>
              {item.credited > 0 && (
                <p className="text-[15px] text-wine">
                  산 뒤에 가격이 내려가 {won(item.credited)}을 적립했습니다.
                </p>
              )}
              <Link
                href={`${productHref(product)}#reviews`}
                className="inline-flex h-11 items-center self-start text-[15px] font-medium text-wine underline underline-offset-4"
              >
                {item.reviewed ? "내 후기 보기" : "후기 쓰기"}
                <span className="sr-only"> ({product.name})</span>
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
