import { NextResponse, type NextRequest } from "next/server";
import { connect, hasSession } from "@/lib/server/supabase";

/** 로그인은 한 시간마다 갱신해야 이어집니다. 화면을 그리는 중에는 쿠키를 바꿀 수 없어서 여기서 먼저 갱신합니다. */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!hasSession(request.cookies.getAll())) return response;

  const supabase = connect(
    () => request.cookies.getAll(),
    (list, headers) => {
      list.forEach(({ name, value }) => request.cookies.set(name, value));
      response = NextResponse.next({ request });
      list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value));
    },
  );
  await supabase.auth.getClaims();
  return response;
}

export const config = {
  matcher: "/((?!_next/static|_next/image|images/|favicon.ico).*)",
};
