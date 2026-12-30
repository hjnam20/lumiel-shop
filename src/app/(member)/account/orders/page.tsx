import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/member/back-link";
import { OrderList } from "@/components/member/order-list";
import { PageTitle } from "@/components/page-title";
import { getMember } from "@/lib/server/member";
import { MAX_ORDERS, readOrders } from "@/lib/server/orders";

export const metadata: Metadata = { title: "주문 내역" };

export default function OrdersPage() {
  return (
    <>
      <BackLink href="/account">내 정보</BackLink>
      <PageTitle>주문 내역</PageTitle>
      <Suspense fallback={<div className="min-h-[560px]" />}>
        <Orders />
      </Suspense>
    </>
  );
}

async function Orders() {
  const member = await getMember();
  if (!member) redirect("/login?next=/account/orders");
  const orders = await readOrders(member.id);
  return (
    <div className="flex max-w-[860px] flex-col gap-8">
      <OrderList orders={orders} />
      {orders.length === MAX_ORDERS && (
        <p className="text-[15px] text-muted">최근 주문 {MAX_ORDERS}건까지 보입니다.</p>
      )}
    </div>
  );
}
