import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AddressForm } from "@/components/member/address-form";
import { LeaveForm } from "@/components/member/leave-form";
import { LikedProducts } from "@/components/member/liked-products";
import { LogoutButton } from "@/components/member/logout-button";
import { OrderList } from "@/components/member/order-list";
import { PageTitle } from "@/components/page-title";
import { won } from "@/lib/products";
import { getMember, getNickname } from "@/lib/server/member";
import { readOrders } from "@/lib/server/orders";
import { readAddress, readPoints } from "@/lib/server/wallet";

export const metadata: Metadata = { title: "내 정보" };

export default function AccountPage() {
  return (
    <>
      <PageTitle>내 정보</PageTitle>
      <Suspense fallback={<div className="min-h-[560px]" />}>
        <Account />
      </Suspense>
    </>
  );
}

/** 여기에 바로 보여 줄 최근 주문 수 */
const RECENT = 2;

async function Account() {
  const member = await getMember();
  if (!member) redirect("/login?next=/account");
  const [nickname, address, points, orders] = await Promise.all([
    getNickname(member.id),
    readAddress(member.id),
    readPoints(),
    // 하나 더 읽어서 "모두 보기"가 필요한지 압니다.
    readOrders(member.id, { limit: RECENT + 1 }),
  ]);

  return (
    <>
      <section
        aria-label="회원 정보"
        className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-ink pt-6"
      >
        <dl className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-4 gap-y-2">
          <dt className="text-muted">별명</dt>
          <dd className="font-medium">{nickname}</dd>
          <dt className="text-muted">이메일</dt>
          <dd className="break-all">{member.email}</dd>
          <dt className="text-muted">적립금</dt>
          <dd className="flex flex-wrap items-baseline gap-x-4">
            {won(points)}
            <Link
              href="/account/points"
              className="-my-2.5 py-2.5 text-[15px] font-medium text-wine underline underline-offset-4"
            >
              내역 보기
            </Link>
          </dd>
        </dl>
        <LogoutButton />
      </section>
      <section aria-labelledby="orders-title" className="mt-6 flex max-w-[860px] flex-col gap-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6">
          <h2 id="orders-title" className="font-serif text-[26px] leading-[1.4]">
            주문 내역
          </h2>
          {orders.length > RECENT && (
            <Link
              href="/account/orders"
              className="-my-2.5 py-2.5 text-[15px] font-medium text-wine underline underline-offset-4"
            >
              모두 보기
            </Link>
          )}
        </div>
        <OrderList orders={orders.slice(0, RECENT)} />
      </section>
      <AddressForm saved={address} />
      <LikedProducts />
      <LeaveForm />
    </>
  );
}
