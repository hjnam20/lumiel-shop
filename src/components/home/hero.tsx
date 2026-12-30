import Image from "next/image";
import Link from "next/link";
import { SectionLink } from "@/components/section-link";

export function Hero() {
  return (
    <section
      aria-label="LUMIEL 소개"
      className="relative flex flex-col overflow-hidden bg-blush md:min-h-[clamp(620px,52vw,860px)]"
    >
      <div className="relative aspect-square w-full md:absolute md:inset-0 md:aspect-auto">
        <Image
          src="/images/hero.webp"
          alt="드롭 펜던트 목걸이와 티어드롭 귀걸이를 걸친 여성의 목선 일러스트"
          fill
          preload
          sizes="(max-width: 767px) 178vw, max(100vw, 1102px)"
          className="object-cover object-[82%_40%]"
        />
      </div>
      <div className="relative mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-start justify-center gap-7 px-5 pt-9 pb-14 md:px-10 md:pt-10 md:pb-16">
        <h1 className="font-serif text-[clamp(42px,5.3vw,78px)] leading-[1.28] tracking-[-0.02em]">
          목선 위에
          <br />
          가장 작은 빛
        </h1>
        <p className="max-w-[22em] text-[18px] leading-[1.7]">
          매일 걸치는 한 점부터 오래 간직할 한 점까지. 화면에서 먼저 걸쳐 보고 고르세요.
        </p>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link
            href="/try-on"
            className="inline-flex h-14 items-center bg-wine px-9 text-[17px] font-medium text-white hover:text-white"
          >
            가상 시착하기
          </Link>
          <SectionLink
            href="#shop"
            className="inline-flex h-11 items-center border-b border-ink text-[17px] font-medium"
          >
            신상품 보기
          </SectionLink>
        </div>
      </div>
    </section>
  );
}
