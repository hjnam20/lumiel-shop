import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LikedProducts } from "@/components/member/liked-products";
import { LogoutButton } from "@/components/member/logout-button";
import { PageTitle } from "@/components/page-title";
import { getMember, getNickname } from "@/lib/server/member";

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

async function Account() {
  const member = await getMember();
  if (!member) redirect("/login?next=/account");

  return (
    <>
      <section
        aria-label="회원 정보"
        className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-t border-ink pt-6"
      >
        <dl className="grid grid-cols-[72px_minmax(0,1fr)] gap-x-4 gap-y-2">
          <dt className="text-muted">별명</dt>
          <dd className="font-medium">{await getNickname(member.id)}</dd>
          <dt className="text-muted">이메일</dt>
          <dd className="break-all">{member.email}</dd>
        </dl>
        <LogoutButton />
      </section>
      <LikedProducts />
    </>
  );
}
