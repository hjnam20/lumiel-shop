"use client";

import { useTransition } from "react";
import { logout } from "@/app/(member)/actions";
import { forgetMember } from "@/lib/browser-store";

export function LogoutButton() {
  const [busy, start] = useTransition();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() =>
        start(async () => {
          await logout();
          forgetMember();
          // 회원에게만 보이던 화면이 남지 않게 새로 불러옵니다.
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/");
        })
      }
      className="h-[52px] border border-wine px-8 font-medium text-wine disabled:cursor-default disabled:opacity-60"
    >
      로그아웃
    </button>
  );
}
