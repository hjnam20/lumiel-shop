"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import type { Prices } from "@/lib/prices";

const FirstPrices = createContext<Prices>({});

let fresh: Prices | null = null;
let lastRequest = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 지금 가격을 다시 가져옵니다. 다른 사람이 좋아요를 눌러도 가격이 바뀝니다. */
export async function refreshPrices() {
  const request = ++lastRequest;
  try {
    const response = await fetch("/api/prices", { cache: "no-store" });
    if (!response.ok) throw new Error(`가격을 가져오지 못했습니다: ${response.status}`);
    const prices: Prices = await response.json();
    // 늦게 도착한 옛 응답은 쓰지 않습니다.
    if (request !== lastRequest) return;
    fresh = prices;
    listeners.forEach((listener) => listener());
  } catch (error) {
    console.error(error);
  }
}

export function PricesProvider({
  prices,
  children,
}: {
  prices: Prices;
  children: React.ReactNode;
}) {
  return <FirstPrices value={prices}>{children}</FirstPrices>;
}

export function usePrices(): Prices {
  const first = useContext(FirstPrices);
  return useSyncExternalStore(
    subscribe,
    () => fresh,
    () => null,
  ) ?? first;
}
