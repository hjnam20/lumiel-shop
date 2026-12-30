import type { CartItem } from "@/lib/order";

/** 계정에 저장된 장바구니와 찜 */
export type MemberState = { memberId: string; cart: CartItem[]; liked: string[] };

/** 계정에 반영할 변경. merge는 로그인하기 전에 담아 둔 것 중 계정에 없는 것만 더합니다. */
export type MemberChange = {
  merge?: { cart: CartItem[]; liked: string[] };
  add?: CartItem[];
  remove?: CartItem[];
  like?: string[];
  unlike?: string[];
};
