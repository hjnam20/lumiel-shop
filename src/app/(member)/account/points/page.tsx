import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "@/components/member/back-link";
import { PageTitle } from "@/components/page-title";
import { won } from "@/lib/products";
import { getMember } from "@/lib/server/member";
import { readPointHistory, readPoints, type PointEntry } from "@/lib/server/wallet";

export const metadata: Metadata = { title: "적립금" };

export default function PointsPage() {
  return (
    <>
      <BackLink href="/account">내 정보</BackLink>
      <PageTitle>적립금</PageTitle>
      <Suspense fallback={<div className="min-h-[560px]" />}>
        <Points />
      </Suspense>
    </>
  );
}

async function Points() {
  const member = await getMember();
  if (!member) redirect("/login?next=/account/points");
  const [points, { entries, hasMore }] = await Promise.all([
    readPoints(),
    readPointHistory(member.id),
  ]);

  return (
    <div className="flex max-w-[860px] flex-col gap-10">
      <section aria-label="쓸 수 있는 적립금" className="flex flex-col gap-3 bg-rose p-5 md:p-7">
        <p className="flex flex-wrap items-baseline justify-between gap-x-6">
          <span>지금 쓸 수 있는 적립금</span>
          <span className="text-[28px] leading-[1.3] font-medium text-wine">{won(points)}</span>
        </p>
        <p className="text-[15px]">
          산 주얼리의 가격이 더 내려가면 그 차액이 저절로 적립됩니다. 가격이 다시 올라가도 받은
          적립금은 그대로이고, 주문서에서 100원 단위로 쓸 수 있습니다.
        </p>
      </section>

      <section aria-labelledby="history-title" className="flex flex-col gap-5">
        <h2 id="history-title" className="font-serif text-[26px] leading-[1.4]">
          내역
        </h2>
        {entries.length === 0 ? (
          <p className="border-t border-line pt-5 text-muted">아직 적립하거나 쓴 내역이 없습니다.</p>
        ) : (
          <ul className="border-b border-line">
            {entries.map((entry) => (
              <Entry key={entry.id} entry={entry} />
            ))}
          </ul>
        )}
        {hasMore && <p className="text-[15px] text-muted">최근 내역만 보입니다.</p>}
      </section>
    </div>
  );
}

function Entry({ entry: { date, amount, productName, orderNo } }: { entry: PointEntry }) {
  return (
    <li className="flex items-start justify-between gap-4 border-t border-line py-4">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{describe(amount, productName, orderNo)}</span>
        <span className="flex flex-wrap items-center gap-x-4 text-[14px] text-muted">
          {date}
          {orderNo && (
            <Link
              href={`/account/orders/${orderNo}`}
              className="inline-flex h-11 items-center text-wine underline underline-offset-4"
            >
              주문 보기
            </Link>
          )}
        </span>
      </div>
      <span className={`flex-none font-medium ${amount > 0 ? "text-wine" : ""}`}>
        {amount > 0 ? "+" : "-"}
        {won(Math.abs(amount))}
      </span>
    </li>
  );
}

function describe(amount: number, productName: string | null, orderNo: string | null): string {
  if (productName) return `${productName} 가격이 내려간 차액`;
  if (amount > 0) return "적립";
  return orderNo ? "주문에 사용" : "결제를 확인하고 있는 주문에 사용";
}
