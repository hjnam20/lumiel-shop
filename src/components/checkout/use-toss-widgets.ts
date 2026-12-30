"use client";

import { ANONYMOUS, loadTossPayments } from "@tosspayments/tosspayments-sdk";
import { useEffect, useRef, useState } from "react";

type Widgets = ReturnType<Awaited<ReturnType<typeof loadTossPayments>>["widgets"]>;
type Methods = Awaited<ReturnType<Widgets["renderPaymentMethods"]>>;

export const METHODS_ID = "toss-payment-methods";
export const AGREEMENT_ID = "toss-agreement";

// 주문서형 결제: https://docs.tosspayments.com/guides/v2/payment-widget/integration
/** 토스페이먼츠 결제수단과 약관을 화면에 그립니다. 다 그려지기 전에는 null입니다. */
export function useTossWidgets(clientKey: string, amount: number) {
  const [toss, setToss] = useState<{ widgets: Widgets; methods: Methods } | null>(null);
  const [failed, setFailed] = useState(false);
  const firstAmount = useRef(amount);
  // 화면을 떠났다가 바로 돌아오면, 앞서 그린 것을 다 지운 뒤에 새로 그립니다.
  const cleared = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!clientKey) return;
    let alive = true;

    const drawn = cleared.current.then(async () => {
      if (!alive) return null;
      const widgets = (await loadTossPayments(clientKey)).widgets({ customerKey: ANONYMOUS });
      await widgets.setAmount({ currency: "KRW", value: firstAmount.current });
      const [methods, agreement] = await Promise.all([
        widgets.renderPaymentMethods({ selector: `#${METHODS_ID}` }),
        widgets.renderAgreement({ selector: `#${AGREEMENT_ID}` }),
      ]);
      if (alive) setToss({ widgets, methods });
      return [methods, agreement];
    });
    drawn.catch((error) => {
      console.error("결제 화면을 불러오지 못했습니다.", error);
      if (alive) setFailed(true);
    });

    return () => {
      alive = false;
      setToss(null);
      setFailed(false);
      cleared.current = drawn
        .then(async (drawings) => {
          await Promise.all((drawings ?? []).map((drawing) => drawing.destroy()));
        })
        .catch(() => {});
    };
  }, [clientKey]);

  // 주문서를 연 채 장바구니가 바뀌면 결제 금액도 맞춥니다.
  useEffect(() => {
    // 적립금으로 모두 내면 결제창을 쓰지 않습니다. 토스페이먼츠에는 0원을 알릴 수 없습니다.
    if (amount === 0) return;
    firstAmount.current = amount;
    toss?.widgets.setAmount({ currency: "KRW", value: amount }).catch(console.error);
  }, [toss, amount]);

  return { toss, failed };
}
