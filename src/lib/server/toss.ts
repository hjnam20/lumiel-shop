import "server-only";

// 결제 승인: https://docs.tosspayments.com/reference#결제-승인
const API = "https://api.tosspayments.com/v1/payments";

type Payment = {
  status: string;
  orderId: string;
  totalAmount: number;
  method: string | null;
  receipt: { url: string } | null;
};

export type ConfirmResult =
  | { result: "paid"; method: string | null; receiptUrl: string | null }
  /** 카드사 거절처럼 돈이 나가지 않은 실패 */
  | { result: "rejected"; code: string }
  /** 응답을 받지 못해 결제됐는지 알 수 없음 */
  | { result: "unknown" };

type Order = { paymentKey: string; orderId: string; amount: number };

async function call(path: string, init: RequestInit = {}) {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      ...init.headers,
      // 비밀번호가 없다는 뜻으로 시크릿 키 뒤에 콜론을 붙입니다.
      Authorization: `Basic ${Buffer.from(`${process.env.TOSS_SECRET_KEY}:`).toString("base64")}`,
    },
    signal: AbortSignal.timeout(30_000),
  });
  return { status: response.status, ok: response.ok, body: await response.json() };
}

export async function confirmPayment(order: Order): Promise<ConfirmResult> {
  if (!process.env.TOSS_SECRET_KEY) {
    console.error(".env.local에 TOSS_SECRET_KEY를 넣어 주세요.");
    return { result: "rejected", code: "NOT_CONFIRMED" };
  }
  try {
    const confirmed = await call("/confirm", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // 새로 고침으로 두 번 요청해도 결제는 한 번만 되도록, 주문마다 하나뿐인 주문번호를 씁니다.
        "Idempotency-Key": order.orderId,
      },
      body: JSON.stringify(order),
    });
    if (confirmed.ok) return read(confirmed.body, order);

    const code = String(confirmed.body?.code ?? "UNKNOWN");
    // 409는 같은 요청이 아직 처리 중, 500번대는 토스페이먼츠나 카드사 쪽 오류입니다.
    const unclear =
      code === "ALREADY_PROCESSED_PAYMENT" || confirmed.status === 409 || confirmed.status >= 500;
    if (!unclear) return { result: "rejected", code };
  } catch (error) {
    console.error("결제 승인 응답을 받지 못했습니다.", error);
  }
  return lookUp(order);
}

/** 승인 응답만으로 알 수 없을 때 실제 결제 상태를 물어봅니다. */
async function lookUp(order: Order): Promise<ConfirmResult> {
  try {
    const found = await call(`/${encodeURIComponent(order.paymentKey)}`);
    if (found.ok && found.body.status !== "IN_PROGRESS") return read(found.body, order);
  } catch (error) {
    console.error("결제 상태를 확인하지 못했습니다.", error);
  }
  return { result: "unknown" };
}

function read(payment: Payment, order: Order): ConfirmResult {
  const isPaid =
    payment.status === "DONE" &&
    payment.orderId === order.orderId &&
    payment.totalAmount === order.amount;
  if (!isPaid) return { result: "rejected", code: `NOT_PAID_${payment.status}` };
  return {
    result: "paid",
    method: payment.method ?? null,
    receiptUrl: payment.receipt?.url ?? null,
  };
}
