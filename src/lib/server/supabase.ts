import "server-only";

import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { io } from "next/cache";
import { cookies } from "next/headers";

/** 이 쇼핑몰의 로그인 쿠키가 있는지. localhost에서는 다른 프로젝트의 쿠키도 함께 오므로 이름까지 확인합니다. */
export function hasSession(list: { name: string }[]): boolean {
  const [project] = new URL(process.env.SUPABASE_URL ?? "http://localhost").hostname.split(".");
  return list.some(({ name }) => name.startsWith(`sb-${project}-auth-token`));
}

/** 로그인한 사람의 권한으로 접속합니다. 남의 장바구니나 찜은 데이터베이스가 막습니다. */
export function connect(getAll: () => { name: string; value: string }[], setAll: SetAllCookies) {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(".env.local에 SUPABASE_URL과 SUPABASE_PUBLISHABLE_KEY를 넣어 주세요.");
  }
  return createServerClient(url, key, {
    // 화면의 스크립트가 로그인 정보를 읽지 못하게 합니다. 그래서 로그인은 모두 서버에서 처리합니다.
    cookieOptions: { httpOnly: true, secure: process.env.NODE_ENV === "production" },
    cookies: { getAll, setAll },
  });
}

export async function sessionClient() {
  // 로그인이 만료됐는지는 지금 시각과 비교하므로, 화면을 미리 만들어 둘 때는 여기서 멈춥니다.
  await io();
  const store = await cookies();
  return connect(
    () => store.getAll(),
    (list) => {
      try {
        list.forEach(({ name, value, options }) => store.set(name, value, options));
      } catch {
        // 화면을 그리는 중에는 쿠키를 바꿀 수 없습니다. 그 전에 proxy.ts가 이미 갱신해 둡니다.
      }
    },
  );
}

const NO_SESSION = { auth: { persistSession: false, autoRefreshToken: false } };

/** 누구나 볼 수 있는 내용만 읽습니다. 로그인과 상관없어서 결과를 저장해 두고 함께 써도 됩니다. */
export function publicClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(".env.local에 SUPABASE_URL과 SUPABASE_PUBLISHABLE_KEY를 넣어 주세요.");
  }
  return createClient(url, key, NO_SESSION);
}

/** 비밀 키로 접속해 모든 것을 할 수 있습니다. 꼭 필요한 곳에서만 씁니다. */
export function adminClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error(".env.local에 SUPABASE_URL과 SUPABASE_SECRET_KEY를 넣어 주세요.");
  return createClient(url, key, NO_SESSION);
}
