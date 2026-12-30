import "server-only";

import type { OrderLine } from "@/lib/order";
import { adminClient } from "@/lib/server/supabase";
import type { Shipping } from "@/lib/shipping";

// 비밀 키로 접속하므로 이 파일은 서버에서만 씁니다. 표와 함수는 supabase/migrations의 0002~0004에 있습니다.
const table = () => adminClient().from("checkouts");

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type NewOrder = {
  orderName: string;
  lines: OrderLine[];
  /** 적립금을 뺀, 실제로 결제할 금액 */
  amount: number;
  points: number;
  shipping: Shipping;
};

/** memberId는 로그인하고 주문한 회원입니다. 비회원은 null입니다. */
export async function saveCheckout(order: NewOrder, memberId: string | null): Promise<string> {
  const { shipping } = order;
  const { data, error } = await table()
    .insert({
      user_id: memberId,
      order_name: order.orderName,
      items: order.lines,
      amount: order.amount,
      points_used: order.points,
      recipient: shipping.recipient,
      phone: shipping.phone,
      postcode: shipping.postcode,
      address: shipping.address,
      address_detail: shipping.addressDetail,
      memo: shipping.memo,
    })
    .select("order_no")
    .single<{ order_no: string }>();
  if (error) throw new Error(`주문서를 저장하지 못했습니다: ${error.message}`);
  return data.order_no;
}

export async function findCheckout(orderNo: string) {
  if (!UUID.test(orderNo)) return null;
  const { data, error } = await table()
    .select("status, amount")
    .eq("order_no", orderNo)
    .maybeSingle<{ status: "pending" | "paid"; amount: number }>();
  if (error) throw new Error(`주문서를 읽지 못했습니다: ${error.message}`);
  return data;
}

/** 승인 요청 직전에 적립금을 빼 두고 결제 키를 적어 둡니다. ready일 때만 승인을 요청해야 합니다. */
export async function beginPayment(
  orderNo: string,
  paymentKey: string | null,
): Promise<"ready" | "paid" | "points_short" | "not_found"> {
  const { data, error } = await adminClient().rpc("begin_payment", {
    p_order_no: orderNo,
    p_payment_key: paymentKey,
  });
  if (error) throw new Error(`결제를 준비하지 못했습니다: ${error.message}`);
  return data;
}

/** 결제가 안 됐으면 빼 둔 적립금을 돌려줍니다. */
export async function cancelPayment(orderNo: string) {
  const { error } = await adminClient().rpc("cancel_payment", { p_order_no: orderNo });
  if (error) throw new Error(`적립금을 돌려주지 못했습니다: ${error.message}`);
}

/** 결제가 끝난 주문을 남깁니다. 두 번 불러도 한 번만 남습니다. */
export async function finishPayment(
  orderNo: string,
  payment: { paymentKey: string | null; method: string | null; receiptUrl: string | null },
) {
  const { error } = await adminClient().rpc("finish_payment", {
    p_order_no: orderNo,
    p_payment_key: payment.paymentKey,
    p_method: payment.method,
    p_receipt_url: payment.receiptUrl,
  });
  if (error) throw new Error(`결제 결과를 저장하지 못했습니다: ${error.message}`);
}

export type PaidOrder = {
  orderNo: string;
  memberId: string | null;
  lines: OrderLine[];
  amount: number;
  points: number;
  method: string | null;
  receiptUrl: string | null;
  paidAt: string;
  /** 이름과 주소가 들어 있어 주문한 사람에게만 보여 줘야 합니다. */
  shipping: Shipping;
};

export async function findPaidOrder(orderNo: string): Promise<PaidOrder | null> {
  if (!UUID.test(orderNo)) return null;
  const { data, error } = await table()
    .select(
      "orderNo:order_no, memberId:user_id, lines:items, amount, points:points_used, method, receiptUrl:receipt_url, paidAt:paid_at, recipient, phone, postcode, address, addressDetail:address_detail, memo",
    )
    .eq("order_no", orderNo)
    .eq("status", "paid")
    .maybeSingle<Omit<PaidOrder, "shipping"> & Shipping>();
  if (error) throw new Error(`주문을 읽지 못했습니다: ${error.message}`);
  if (!data) return null;
  const { recipient, phone, postcode, address, addressDetail, memo, ...order } = data;
  return { ...order, shipping: { recipient, phone, postcode, address, addressDetail, memo } };
}

/** 탈퇴하는 회원의 주문서에서 이름, 연락처, 주소, 영수증을 지웁니다. 결제 금액과 상품은 기록으로 남습니다. */
export async function eraseBuyer(memberId: string) {
  const { error } = await table()
    .update({
      recipient: "탈퇴한 회원",
      phone: "00000000000",
      postcode: "00000",
      address: "지움",
      address_detail: "",
      memo: "",
      receipt_url: null,
    })
    .eq("user_id", memberId);
  if (error) throw new Error(`주문서의 개인정보를 지우지 못했습니다: ${error.message}`);
}
