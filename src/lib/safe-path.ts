/** 로그인 뒤 돌아갈 주소. 주소창의 값은 누구나 바꿀 수 있어서, 이 쇼핑몰 안의 주소가 아니면 홈으로 보냅니다. */
export function safePath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  try {
    const base = "http://shop.invalid";
    const url = new URL(value, base);
    return url.origin === base ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}
