"use client";

import { useEffect } from "react";
import { clearCartAfter } from "@/lib/browser-store";

export function ClearCart({ orderNo }: { orderNo: string }) {
  useEffect(() => {
    // 결제창에서 돌아오면 주문서에서 내려 둔 위치가 남아 제목이 가려집니다.
    if (clearCartAfter(orderNo)) window.scrollTo(0, 0);
  }, [orderNo]);
  return null;
}
