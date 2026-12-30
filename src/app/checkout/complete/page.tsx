import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/page-title";
import { ClearCart } from "@/components/checkout/clear-cart";
import { OrderLines, OrderTotal } from "@/components/checkout/order-lines";
import { findPaidOrder } from "@/lib/server/checkouts";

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

  return (
    <>
      <ClearCart orderNo={order.order_no} />
      <PageTitle>주문이 완료되었습니다</PageTitle>
      <section aria-label="주문 내용" className="flex w-full max-w-[640px] flex-col gap-5">
        <OrderLines lines={order.items} />
        <OrderTotal amount={order.amount} />
        <dl className="grid grid-cols-[96px_minmax(0,1fr)] gap-x-4 gap-y-2 text-[15px]">
          <dt className="text-muted">주문번호</dt>
          <dd className="break-all">{order.order_no}</dd>
          {order.method && (
            <>
              <dt className="text-muted">결제수단</dt>
              <dd>{order.method}</dd>
            </>
          )}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href="/"
            className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
          >
            쇼핑 계속하기
          </Link>
          {order.receipt_url?.startsWith("https://") && (
            <a
              href={order.receipt_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-14 items-center border border-wine px-9 text-[17px] font-medium text-wine"
            >
              영수증 보기
            </a>
          )}
        </div>
      </section>
    </>
  );
}
