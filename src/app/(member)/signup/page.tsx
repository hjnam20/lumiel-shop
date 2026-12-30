import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { signUp } from "@/app/(member)/actions";
import { EMAIL, NEW_PASSWORD } from "@/components/member/fields";
import { MemberForm } from "@/components/member/member-form";
import { PageTitle } from "@/components/page-title";
import { safePath } from "@/lib/safe-path";
import { getMember } from "@/lib/server/member";

export const metadata: Metadata = { title: "회원 가입" };

type Props = PageProps<"/signup">;

export default function SignUpPage({ searchParams }: Props) {
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-10">
      <div className="flex flex-col gap-3">
        <PageTitle>회원 가입</PageTitle>
        <p>연습용 쇼핑몰입니다. 다른 곳에서 쓰는 비밀번호는 쓰지 마세요.</p>
      </div>
      <Suspense fallback={<div className="min-h-[560px]" />}>
        <SignUp searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SignUp({ searchParams }: Pick<Props, "searchParams">) {
  const next = safePath((await searchParams).next);
  if (await getMember()) redirect(next);

  return (
    <div className="flex flex-col gap-2">
      <MemberForm
        action={signUp}
        next={next}
        submit="가입하기"
        fields={[
          EMAIL,
          NEW_PASSWORD,
          {
            label: "별명 (다른 회원에게 보입니다)",
            name: "nickname",
            autoComplete: "nickname",
            maxLength: 20,
            required: true,
          },
        ]}
      >
        <label className="flex items-start gap-3 text-[15px]">
          <input type="checkbox" name="agree" required className="mt-0.5 size-5 flex-none accent-wine" />
          <span>
            [필수] 개인정보 수집·이용에 동의합니다.
            <span className="mt-1 block text-[14px] text-muted">
              항목: 이메일, 비밀번호, 별명, 주문할 때 적은 배송지 / 목적: 회원 확인, 장바구니와 주문
              저장 / 보관: 탈퇴할 때까지
            </span>
          </span>
        </label>
      </MemberForm>
      <p className="text-[15px] leading-[44px]">
        이미 회원이라면{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-wine">
          로그인
        </Link>
      </p>
    </div>
  );
}
