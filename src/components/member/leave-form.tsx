"use client";

import { useState, useTransition, type FormEvent } from "react";
import { leave } from "@/app/(member)/account/actions";
import { Field } from "@/components/field";
import { forgetMember } from "@/lib/browser-store";

/** 되돌릴 수 없으므로 한 번 더 펼쳐서 비밀번호를 적어야 탈퇴됩니다. */
export function LeaveForm() {
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState("");
  const [left, setLeft] = useState(false);
  const [busy, start] = useTransition();

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    start(async () => {
      const message = await leave(password);
      setProblem(message ?? "");
      if (message) return;
      setLeft(true);
      forgetMember();
      // 회원에게만 보이던 화면이 남지 않게 새로 불러옵니다.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    });
  };

  return (
    <section
      aria-labelledby="leave-title"
      className="mt-6 flex max-w-[640px] flex-col items-start gap-5 border-t border-line pt-8"
    >
      <h2 id="leave-title" className="font-serif text-[26px] leading-[1.4]">
        회원 탈퇴
      </h2>
      <p className="text-[15px]">
        계정, 배송지, 주문 내역, 적립금, 찜, 댓글, 후기를 모두 지우고 주문서에 남은 이름과 주소도
        지웁니다. 되돌릴 수 없습니다.
      </p>
      {open ? (
        <form onSubmit={send} className="flex w-full max-w-[440px] flex-col gap-5">
          <Field
            label="비밀번호"
            name="password"
            type="password"
            autoComplete="current-password"
            maxLength={72}
            required
            autoFocus
          />
          <div className="flex flex-wrap gap-2.5">
            <button
              type="submit"
              disabled={busy || left}
              className={`${BUTTON} bg-wine text-white disabled:bg-[#a9949d]`}
            >
              {busy || left ? "지우고 있습니다" : "모두 지우고 탈퇴하기"}
            </button>
            <button
              type="button"
              disabled={busy || left}
              onClick={() => {
                setOpen(false);
                setProblem("");
              }}
              className={`${BUTTON} border border-wine text-wine disabled:opacity-60`}
            >
              그만두기
            </button>
          </div>
          {problem && !busy && (
            <p role="alert" className="text-[15px] text-wine">
              {problem}
            </p>
          )}
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`${BUTTON} border border-wine text-wine`}
        >
          탈퇴하기
        </button>
      )}
    </section>
  );
}

const BUTTON = "h-[52px] px-8 font-medium disabled:cursor-default";
