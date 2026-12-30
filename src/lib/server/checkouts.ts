import "server-only";

import type { OrderLine, Shipping } from "@/lib/order";
import { adminClient } from "@/lib/server/supabase";

// 비밀 키로 접속하므로 이 파일은 서버에서만 씁니다. 표의 구조는 supabase/migrations의 0002와 0003에 있습니다.
const table = () => adminClient().from("checkouts");

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

type NewOrder = {
  orderName: string;
  lines: OrderLine[];
  amount: number;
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

/** 승인 요청 직전에 결제 키를 적어 둡니다. 승인 뒤 저장이 실패해도 어떤 결제인지 찾을 수 있습니다. */
export async function savePaymentKey(orderNo: string, paymentKey: string) {
  const { error } = await table()
    .update({ payment_key: paymentKey })
    .eq("order_no", orderNo)
    .eq("status", "pending");
  if (error) throw new Error(`결제 키를 저장하지 못했습니다: ${error.message}`);
}

export async function markPaid(
  orderNo: string,
  payment: { paymentKey: string; method: string | null; receiptUrl: string | null },
) {
  const { error } = await table()
    .update({
      status: "paid",
      payment_key: payment.paymentKey,
      method: payment.method,
      receipt_url: payment.receiptUrl,
      paid_at: new Date().toISOString(),
    })
    .eq("order_no", orderNo)
    .eq("status", "pending");
  if (error) throw new Error(`결제 결과를 저장하지 못했습니다: ${error.message}`);
}

/** 주문 완료 화면에 보일 내용. 주소를 아는 사람은 누구나 볼 수 있어 이름과 배송지는 뺍니다. */
export async function findPaidOrder(orderNo: string) {
  if (!UUID.test(orderNo)) return null;
  const { data, error } = await table()
    .select("order_no, items, amount, method, receipt_url")
    .eq("order_no", orderNo)
    .eq("status", "paid")
    .maybeSingle<{
      order_no: string;
      items: OrderLine[];
      amount: number;
      method: string | null;
      receipt_url: string | null;
    }>();
  if (error) throw new Error(`주문을 읽지 못했습니다: ${error.message}`);
  return data;
}
