import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { beginPayment, cancelPayment, findCheckout, finishPayment } from "@/lib/server/checkouts";
import { confirmPayment } from "@/lib/server/toss";

// 결제창에서 인증을 마치면 토스페이먼츠가 이 주소(successUrl)로 돌려보냅니다.
// 저장해 둔 금액과 비교한 뒤에만 승인을 요청하고, 승인돼야 실제로 결제됩니다.
export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams;
  redirect(
    await finish({
      paymentKey: query.get("paymentKey") ?? "",
      orderId: query.get("orderId") ?? "",
      amount: Number(query.get("amount")),
    }),
  );
}

async function finish(order: { paymentKey: string; orderId: string; amount: number }) {
  const { paymentKey, orderId, amount } = order;
  const done = `/checkout/complete?order=${orderId}`;
  const checkAgain = `/checkout/fail?${new URLSearchParams({
    code: "RESULT_UNKNOWN",
    paymentKey,
    orderId,
    amount: String(amount),
  })}`;

  // 여기까지는 아직 승인 전이라, 멈춰도 돈이 나가지 않습니다.
  try {
    const checkout = await findCheckout(orderId);
    if (!checkout || !paymentKey) return "/checkout/fail?code=ORDER_NOT_FOUND";
    if (checkout.status === "paid") return done;
    if (checkout.amount !== amount) return "/checkout/fail?code=AMOUNT_MISMATCH";
    const begun = await beginPayment(orderId, paymentKey);
    if (begun === "paid") return done;
    if (begun !== "ready") return "/checkout/fail?code=POINTS_SHORT";
  } catch (error) {
    console.error(error);
    return "/checkout/fail?code=NOT_CONFIRMED";
  }

  const confirmed = await confirmPayment(order);
  if (confirmed.result === "unknown") return checkAgain;
  if (confirmed.result === "rejected") {
    try {
      await cancelPayment(orderId);
    } catch (error) {
      // 다시 확인하면 결제는 또 거절되고, 그때 적립금을 돌려줍니다.
      console.error(error);
      return checkAgain;
    }
    return `/checkout/fail?${new URLSearchParams({ code: confirmed.code })}`;
  }

  try {
    await finishPayment(orderId, { paymentKey, ...confirmed });
    return done;
  } catch (error) {
    console.error(error);
    return checkAgain;
  }
}
