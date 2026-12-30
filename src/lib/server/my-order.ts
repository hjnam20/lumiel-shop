import "server-only";

import { cookies } from "next/headers";
import type { PaidOrder } from "@/lib/server/checkouts";
import { getMember } from "@/lib/server/member";

/** 이 브라우저에서 마지막으로 주문한 번호를 담는 쿠키 */
export const MY_ORDER = "lumiel-order";
export const MY_ORDER_PATH = "/checkout";

/** 주문한 회원이거나 주문한 브라우저인지. 주소만 받은 사람에게는 이름과 배송지를 보여 주지 않습니다. */
export async function isMyOrder({ orderNo, memberId }: PaidOrder): Promise<boolean> {
  if ((await cookies()).get(MY_ORDER)?.value === orderNo) return true;
  return memberId !== null && (await getMember())?.id === memberId;
}
