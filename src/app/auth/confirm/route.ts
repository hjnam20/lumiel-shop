import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { sessionClient } from "@/lib/server/supabase";

/** 비밀번호 찾기 메일의 링크가 돌아오는 주소. 요청한 브라우저에서 열어야 로그인됩니다. */
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const { error } = await (await sessionClient()).auth.exchangeCodeForSession(code);
    if (!error) redirect("/reset-password");
    console.error("메일 링크를 확인하지 못했습니다:", error.code, error.message);
  }
  redirect("/forgot-password?notice=link");
}
