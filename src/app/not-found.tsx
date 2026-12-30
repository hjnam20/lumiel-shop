import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-start justify-center gap-6 px-5 py-28 md:px-10">
        <h1 className="font-serif text-[clamp(32px,3.6vw,52px)] leading-[1.32] tracking-[-0.01em]">
          아직 준비 중인 화면입니다
        </h1>
        <p className="text-[17px]">화면을 만들고 있거나 주소가 바뀌었을 수 있습니다.</p>
        <Link
          href="/"
          className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
        >
          홈으로 가기
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
