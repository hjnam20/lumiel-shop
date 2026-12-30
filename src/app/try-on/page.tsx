import type { Metadata } from "next";
import { Suspense } from "react";
import { TryOnHeader } from "@/components/try-on/try-on-header";
import { TryOnFromUrl, TryOnLoading } from "@/components/try-on/try-on-room";

export const metadata: Metadata = {
  title: "가상 시착",
  description: "모델이나 내 사진에 주얼리를 걸쳐 보고, 마음에 드는 것만 장바구니에 담으세요.",
};

export default function TryOnPage() {
  return (
    <>
      <TryOnHeader />
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-5 pt-8 pb-[88px] md:px-10">
        <Suspense fallback={<TryOnLoading />}>
          <TryOnFromUrl />
        </Suspense>
      </main>
    </>
  );
}
