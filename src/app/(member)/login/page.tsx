import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { login } from "@/app/(member)/actions";
import { EMAIL } from "@/components/member/fields";
import { MemberForm } from "@/components/member/member-form";
import { PageTitle } from "@/components/page-title";
import { safePath } from "@/lib/safe-path";
import { getMember } from "@/lib/server/member";

export const metadata: Metadata = { title: "로그인" };

type Props = PageProps<"/login">;

export default function LoginPage({ searchParams }: Props) {
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-10">
      <PageTitle>로그인</PageTitle>
      <Suspense fallback={<div className="min-h-[400px]" />}>
        <Login searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Login({ searchParams }: Pick<Props, "searchParams">) {
  const next = safePath((await searchParams).next);
  if (await getMember()) redirect(next);

  return (
    <div className="flex flex-col gap-2">
      <MemberForm
        action={login}
        next={next}
        submit="로그인"
        fields={[
          EMAIL,
          {
            label: "비밀번호",
            name: "password",
            type: "password",
            autoComplete: "current-password",
            required: true,
          },
        ]}
      />
      <p className="flex flex-wrap gap-x-6 text-[15px] leading-[44px]">
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-medium text-wine">
          회원 가입
        </Link>
        <Link href="/forgot-password">비밀번호 찾기</Link>
      </p>
    </div>
  );
}
