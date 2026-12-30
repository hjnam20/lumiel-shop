import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { ClearCart } from "@/components/checkout/clear-cart";
import { OrderLines, OrderTotal } from "@/components/checkout/order-lines";
import { ORDER_HEADING, PaymentInfo, ReceiptLink, ShippingInfo } from "@/components/order-info";
import { findPaidOrder } from "@/lib/server/checkouts";
import { isMyOrder } from "@/lib/server/my-order";

export const metadata: Metadata = { title: "주문 완료" };

type Props = PageProps<"/checkout/complete">;

export default function CompletePage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="min-h-[560px]" />}>
      <PaidOrder searchParams={searchParams} />
    </Suspense>
  );
}

async function PaidOrder({ searchParams }: Pick<Props, "searchParams">) {
  const { order: orderNo } = await searchParams;
  const order = typeof orderNo === "string" ? await findPaidOrder(orderNo) : null;
  if (!order) notFound();
  const isMine = await isMyOrder(order);

  return (
    <>
      <ClearCart orderNo={order.orderNo} />
      <div className="flex flex-col gap-3">
        <PageTitle>주문이 완료되었습니다</PageTitle>
        <p className="text-[17px]">
          {isMine
            ? "주문해 주셔서 고맙습니다. 연습용이라 실제로 결제되거나 배송되지는 않습니다."
            : "이름과 배송지는 주문한 사람에게만 보입니다."}
        </p>
      </div>
      <div className="grid items-start gap-12 nav:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-x-20">
        <section aria-labelledby="lines-title" className="flex min-w-0 flex-col gap-5">
          <h2 id="lines-title" className={ORDER_HEADING}>
            주문 상품
          </h2>
          <OrderLines lines={order.lines} />
          <OrderTotal amount={order.amount} points={order.points} />
        </section>

        <div className="flex min-w-0 flex-col gap-12">
          {isMine && <ShippingInfo shipping={order.shipping} />}
          <PaymentInfo order={order} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Link
          href="/"
          className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
        >
          쇼핑 계속하기
        </Link>
        {isMine && order.memberId && (
          <Link
            href={`/account/orders/${order.orderNo}`}
            className="inline-flex h-14 items-center border border-wine px-9 text-[17px] font-medium text-wine"
          >
            주문 내역 보기
          </Link>
        )}
        {isMine && <ReceiptLink order={order} />}
      </div>
    </>
  );
}
