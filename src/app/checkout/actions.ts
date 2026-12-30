"use server";

import {
  isCartItem,
  needsSize,
  orderName,
  orderTotal,
  toOrderLines,
  type CartItem,
  type Shipping,
} from "@/lib/order";
import { saveCheckout } from "@/lib/server/checkouts";
import { getMember } from "@/lib/server/member";
import { readPrices } from "@/lib/server/prices";

export type StartResult =
  | { ok: true; orderNo: string; orderName: string; amount: number }
  | { ok: false; message: string };

/** 결제창을 열기 전에 주문서를 저장합니다. 금액은 브라우저가 보낸 값이 아니라 지금 가격으로 다시 계산합니다. */
export async function startCheckout(
  items: CartItem[],
  shipping: Shipping,
): Promise<StartResult> {
  // 누구나 이 함수를 직접 부를 수 있어서, 화면에서 확인한 내용도 여기서 다시 확인합니다.
  if (!Array.isArray(items) || items.length === 0 || items.length > 50 || !items.every(isCartItem)) {
    return { ok: false, message: "장바구니를 다시 확인해 주세요." };
  }
  if (items.some(needsSize)) {
    return { ok: false, message: "반지 호수를 먼저 골라 주세요." };
  }
  const clean = cleanShipping(shipping);
  if (!clean) return { ok: false, message: "받는 분과 배송지를 다시 확인해 주세요." };

  try {
    const lines = toOrderLines(items, await readPrices());
    const order = { orderName: orderName(lines), lines, amount: orderTotal(lines), shipping: clean };
    const orderNo = await saveCheckout(order, (await getMember())?.id ?? null);
    return { ok: true, orderNo, orderName: order.orderName, amount: order.amount };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "주문서를 저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요." };
  }
}

function cleanShipping(value: unknown): Shipping | null {
  if (typeof value !== "object" || value === null) return null;
  const input = value as Record<string, unknown>;
  const text = (name: keyof Shipping) =>
    typeof input[name] === "string" ? input[name].trim() : "";

  const shipping: Shipping = {
    recipient: text("recipient"),
    phone: text("phone").replace(/\D/g, ""),
    postcode: text("postcode"),
    address: text("address"),
    addressDetail: text("addressDetail"),
    memo: text("memo"),
  };
  const valid =
    shipping.recipient.length >= 1 &&
    shipping.recipient.length <= 40 &&
    /^0\d{8,10}$/.test(shipping.phone) &&
    /^\d{5}$/.test(shipping.postcode) &&
    shipping.address.length >= 1 &&
    shipping.address.length <= 200 &&
    shipping.addressDetail.length <= 100 &&
    shipping.memo.length <= 100;
  return valid ? shipping : null;
}
