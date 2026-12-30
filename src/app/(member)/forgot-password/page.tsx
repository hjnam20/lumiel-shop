import type { Metadata } from "next";
import { Suspense } from "react";
import { requestReset } from "@/app/(member)/actions";
import { EMAIL } from "@/components/member/fields";
import { MemberForm } from "@/components/member/member-form";
import { PageTitle } from "@/components/page-title";

export const metadata: Metadata = { title: "비밀번호 찾기" };

type Props = PageProps<"/forgot-password">;

export default function ForgotPasswordPage({ searchParams }: Props) {
  return (
    <div className="flex w-full max-w-[440px] flex-col gap-10">
      <PageTitle>비밀번호 찾기</PageTitle>
      <Suspense fallback={<div className="min-h-[240px]" />}>
        <RequestReset searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function RequestReset({ searchParams }: Pick<Props, "searchParams">) {
  const { notice } = await searchParams;
  return (
    <MemberForm
      action={requestReset}
      submit="메일 받기"
      notice={
        notice === "link"
          ? "메일의 링크가 만료됐거나 다른 브라우저에서 열렸습니다. 메일을 다시 받아 주세요."
          : ""
      }
      fields={[EMAIL]}
    />
  );
}
