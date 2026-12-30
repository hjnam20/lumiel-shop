import type { Metadata } from "next";
import { Checkout } from "@/components/checkout/checkout-form";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "주문서" };

export default function CheckoutPage() {
  return (
    <>
      <PageTitle>주문서</PageTitle>
      <Checkout />
    </>
  );
}
