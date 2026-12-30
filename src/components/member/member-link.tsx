"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { startSync, useIsMember } from "@/lib/browser-store";

export function MemberLink() {
  const isMember = useIsMember();
  const pathname = usePathname();
  useEffect(startSync, []);

  return (
    <Link
      href={isMember ? "/account" : `/login?next=${encodeURIComponent(pathname)}`}
      className="flex h-11 items-center px-2.5 text-[15px] font-medium"
    >
      {isMember ? "내 정보" : "로그인"}
    </Link>
  );
}
