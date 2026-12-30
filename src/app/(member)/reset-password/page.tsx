import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { changePassword } from "@/app/(member)/actions";
import { NEW_PASSWORD } from "@/components/member/fields";
import { MemberForm } from "@/components/member/member-form";
import { PageTitle } from "@/components/page-title";
import { getMember } from "@/lib/server/member";

export const metadata: Metadata = { title: "새 비밀번호" };

export default function ResetPasswordPage() {
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-10">
      <PageTitle>새 비밀번호</PageTitle>
      <Suspense fallback={<div className="min-h-[240px]" />}>
        <ChangePassword />
      </Suspense>
    </div>
  );
}

async function ChangePassword() {
  // 메일의 링크를 누르면 로그인된 채로 여기에 옵니다.
  if (!(await getMember())) redirect("/forgot-password");
  return <MemberForm action={changePassword} submit="비밀번호 바꾸기" fields={[NEW_PASSWORD]} />;
}
