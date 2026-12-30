import type { Metadata } from "next";
import { Suspense } from "react";
import { Checkout } from "@/components/checkout/checkout-form";
import { PageTitle } from "@/components/page-title";
import { getMember } from "@/lib/server/member";
import { readAddress, readPoints } from "@/lib/server/wallet";

export const metadata: Metadata = { title: "주문서" };

export default function CheckoutPage() {
  return (
    <>
      <PageTitle>주문서</PageTitle>
      <Suspense fallback={<div className="min-h-[640px]" />}>
        <MyCheckout />
      </Suspense>
    </>
  );
}

/** 로그인했으면 저장한 배송지와 적립금을 함께 불러옵니다. */
async function MyCheckout() {
  const member = await getMember();
  if (!member) return <Checkout member={null} />;
  const [address, points] = await Promise.all([readAddress(member.id), readPoints()]);
  return <Checkout member={{ address, points }} />;
}
