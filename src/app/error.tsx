"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-1 flex-col items-start justify-center gap-6 px-5 py-28 md:px-10">
      <h1 className="font-serif text-[clamp(32px,3.6vw,52px)] leading-[1.32] tracking-[-0.01em]">
        화면을 불러오지 못했습니다
      </h1>
      <p className="text-[17px]">잠시 뒤 다시 시도해 주세요.</p>
      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => retry()}
          className="h-14 bg-wine px-9 text-[17px] font-medium text-white"
        >
          다시 시도하기
        </button>
        <Link
          href="/"
          className="inline-flex h-14 items-center border border-wine px-9 text-[17px] font-medium text-wine"
        >
          홈으로 가기
        </Link>
      </div>
    </main>
  );
}
