"use server";

import { cookies } from "next/headers";
import {
  isCartItem,
  needsSize,
  orderName,
  orderTotal,
  toOrderLines,
  type CartItem,
} from "@/lib/order";
import { beginPayment, cancelPayment, finishPayment, saveCheckout } from "@/lib/server/checkouts";
import { getMember } from "@/lib/server/member";
import { MY_ORDER, MY_ORDER_PATH } from "@/lib/server/my-order";
import { readPrices } from "@/lib/server/prices";
import { readPoints, saveAddress } from "@/lib/server/wallet";
import { cleanShipping, type Shipping } from "@/lib/shipping";

export type OrderRequest = {
  items: CartItem[];
  shipping: Shipping;
  /** 쓸 적립금 */
  points: number;
  /** 다음 주문에도 쓰게 배송지를 저장할지 */
  keepAddress: boolean;
  /** 화면에 보이는 결제 금액. 지금 가격으로 계산한 금액과 다르면 주문하지 않습니다. */
  expected: number;
};

export type StartResult =
  /** amount가 0이면 적립금으로 모두 내서 이미 주문이 끝난 것입니다. */
  | { ok: true; orderNo: string; orderName: string; amount: number }
  | { ok: false; message: string; priceChanged?: boolean; balance?: number };

/** 결제창을 열기 전에 주문서를 저장합니다. 금액은 브라우저가 보낸 값이 아니라 지금 가격으로 다시 계산합니다. */
export async function startCheckout(request: OrderRequest): Promise<StartResult> {
  // 누구나 이 함수를 직접 부를 수 있어서, 화면에서 확인한 내용도 여기서 다시 확인합니다.
  const { items, shipping, points, keepAddress, expected } = request ?? {};
  if (!Array.isArray(items) || items.length === 0 || items.length > 50 || !items.every(isCartItem)) {
    return { ok: false, message: "장바구니를 다시 확인해 주세요." };
  }
  if (items.some(needsSize)) {
    return { ok: false, message: "반지 호수를 먼저 골라 주세요." };
  }
  const clean = cleanShipping(shipping);
  if (!clean) return { ok: false, message: "받는 분과 배송지를 다시 확인해 주세요." };
  if (!Number.isSafeInteger(points) || points < 0 || points % 100 !== 0) {
    return { ok: false, message: "적립금은 100원 단위로 쓸 수 있습니다." };
  }

  try {
    const [member, prices] = await Promise.all([getMember(), readPrices()]);
    const lines = toOrderLines(items, prices);
    const amount = orderTotal(lines) - points;
    if (amount !== expected || amount < 0) {
      return {
        ok: false,
        message: "방금 가격이 바뀌었습니다. 새 금액을 확인하고 다시 눌러 주세요.",
        priceChanged: true,
      };
    }
    if (points > 0) {
      if (!member) return { ok: false, message: "로그인이 끝났습니다. 다시 로그인해 주세요." };
      const balance = await readPoints();
      if (balance < points) return pointsShort(balance);
    }

    const name = orderName(lines);
    const orderNo = await saveCheckout(
      { orderName: name, lines, amount, points, shipping: clean },
      member?.id ?? null,
    );
    await rememberMyOrder(orderNo);
    if (member && keepAddress === true) {
      // 배송지를 저장하지 못해도 주문은 이어집니다.
      await saveAddress(member.id, clean).catch(console.error);
    }

    // 적립금으로 모두 내면 결제창 없이 여기서 주문을 끝냅니다.
    if (amount === 0) {
      if ((await beginPayment(orderNo, null)) !== "ready") return pointsShort(await readPoints());
      try {
        await finishPayment(orderNo, { paymentKey: null, method: null, receiptUrl: null });
      } catch (error) {
        await cancelPayment(orderNo);
        throw error;
      }
    }
    return { ok: true, orderNo, orderName: name, amount };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "주문서를 저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요." };
  }
}

function pointsShort(balance: number): StartResult {
  return {
    ok: false,
    message: "쓸 수 있는 적립금이 바뀌었습니다. 금액을 확인하고 다시 눌러 주세요.",
    balance,
  };
}

/** 주문 완료 화면에서 배송지를 주문한 브라우저에만 보여 주려고 적어 둡니다. */
async function rememberMyOrder(orderNo: string) {
  (await cookies()).set(MY_ORDER, orderNo, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: MY_ORDER_PATH,
    maxAge: 60 * 60 * 24,
  });
}
