"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

/** 구역(#shop 등)으로 가는 링크. 이미 같은 주소에 있을 때도 그 구역으로 다시 스크롤합니다. */
export function SectionLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      href={href}
      onClick={() => {
        const target = new URL(href, window.location.href);
        if (target.href === window.location.href) {
          document.getElementById(target.hash.slice(1))?.scrollIntoView();
        }
      }}
      {...props}
    />
  );
}
