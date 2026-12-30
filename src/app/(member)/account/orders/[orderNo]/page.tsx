import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { OrderTotal } from "@/components/checkout/order-lines";
import { BackLink } from "@/components/member/back-link";
import { BoughtItems } from "@/components/member/order-list";
import { ORDER_HEADING, PaymentInfo, ReceiptLink, ShippingInfo } from "@/components/order-info";
import { PageTitle } from "@/components/page-title";
import { findPaidOrder } from "@/lib/server/checkouts";
import { getMember } from "@/lib/server/member";
import { readOrders } from "@/lib/server/orders";

export const metadata: Metadata = { title: "주문 상세" };

type Props = PageProps<"/account/orders/[orderNo]">;

export default function OrderPage({ params }: Props) {
  return (
    <>
      <BackLink href="/account/orders">주문 내역</BackLink>
      <PageTitle>주문 상세</PageTitle>
      <Suspense fallback={<div className="min-h-[560px]" />}>
        <Order params={params} />
      </Suspense>
    </>
  );
}

async function Order({ params }: Pick<Props, "params">) {
  const [{ orderNo }, member] = await Promise.all([params, getMember()]);
  if (!member) redirect(`/login?next=${encodeURIComponent(`/account/orders/${orderNo}`)}`);

  // findPaidOrder는 누구의 주문이든 읽으므로, 본인 주문인지 여기서 확인합니다.
  const paid = await findPaidOrder(orderNo);
  if (paid?.memberId !== member.id) notFound();
  const [order] = await readOrders(member.id, { orderNo: paid.orderNo });
  if (!order) notFound();

  return (
    <>
      <div className="grid items-start gap-12 nav:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:gap-x-20">
        <section aria-labelledby="lines-title" className="flex min-w-0 flex-col gap-5">
          <h2 id="lines-title" className={ORDER_HEADING}>
            주문 상품
          </h2>
          <div className="border-t border-line">
            <BoughtItems items={order.items} />
          </div>
          <OrderTotal amount={order.amount} points={order.points} />
        </section>
        <div className="flex min-w-0 flex-col gap-12">
          <ShippingInfo shipping={paid.shipping} />
          <PaymentInfo order={paid} />
        </div>
      </div>
      <div>
        <ReceiptLink order={paid} />
      </div>
    </>
  );
}
