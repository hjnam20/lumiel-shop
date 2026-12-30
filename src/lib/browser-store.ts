"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { MemberChange, MemberState } from "@/lib/member-state";
import { isCartItem, type CartItem } from "@/lib/order";
import { refreshPrices } from "@/lib/price-store";
import { products } from "@/lib/products";

// 찜과 장바구니는 이 브라우저에 저장합니다. 로그인하면 계정에도 저장하고, 브라우저의 값은 계정과 맞춥니다.
const LIKED = "lumiel.liked";
const CART = "lumiel.cart";
// 브라우저의 찜과 장바구니가 어느 회원의 것인지. 비어 있으면 로그인하기 전에 담은 것입니다.
const MEMBER = "lumiel.member";
// 결제를 시작한 주문번호. 결제가 끝난 주문과 같을 때만 장바구니를 비웁니다.
const ORDERING = "lumiel.ordering";

const EMPTY = "[]";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(name: string): string {
  try {
    return localStorage.getItem(name) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function write(name: string, list: unknown[]) {
  try {
    localStorage.setItem(name, JSON.stringify(list));
  } catch {
    // 저장 공간을 쓸 수 없는 브라우저에서는 저장하지 않고 넘어갑니다.
  }
  listeners.forEach((listener) => listener());
}

function parse<T>(raw: string, isItem: (value: unknown) => value is T): T[] {
  try {
    const list: unknown = JSON.parse(raw);
    return Array.isArray(list) ? list.filter(isItem) : [];
  } catch {
    return [];
  }
}

const isSlug = (value: unknown): value is string =>
  products.some((product) => product.slug === value);

// ───────── 계정과 맞추기 ─────────

let started = false;
// 바꾼 순서대로 하나씩 보냅니다. 뒤에 기다리는 변경이 있으면 앞선 응답은 이미 옛 내용이라 화면에 쓰지 않습니다.
let queue = Promise.resolve();
let waiting = 0;

function send(change: MemberChange, isFirst = false) {
  waiting += 1;
  queue = queue.then(async () => {
    try {
      if (!isFirst && read(MEMBER) === EMPTY) return;
      const response = await fetch("/api/member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
        // 담자마자 다른 화면으로 넘어가도 저장이 끊기지 않습니다.
        keepalive: true,
      });
      if (!response.ok) throw new Error(`계정에 저장하지 못했습니다: ${response.status}`);
      const state: MemberState | null = await response.json();
      if (!state) {
        // 로그인이 끝났으면 계정의 내용을 이 브라우저에 남기지 않습니다.
        if (read(MEMBER) !== EMPTY) forgetMember();
      } else {
        write(MEMBER, [state.memberId]);
        if (waiting === 1) {
          write(CART, state.cart);
          write(LIKED, state.liked);
        }
        if (change.like || change.unlike || change.merge?.liked.length) refreshPrices();
      }
    } catch (error) {
      console.error(error);
    } finally {
      waiting -= 1;
    }
  });
}

/** 화면을 열 때 한 번, 로그인했는지 확인하고 계정의 찜과 장바구니를 가져옵니다. */
export function startSync() {
  if (started) return;
  started = true;
  refreshPrices();
  const isGuest = read(MEMBER) === EMPTY;
  send(
    isGuest
      ? { merge: { cart: parse(read(CART), isCartItem), liked: parse(read(LIKED), isSlug) } }
      : {},
    true,
  );
  // 다른 기기에서 담은 것은 이 창으로 돌아왔을 때 보입니다.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    refreshPrices();
    if (waiting === 0) send({});
  });
}

/** 브라우저의 값을 바로 바꿔 보여 주고, 로그인했으면 계정에도 저장합니다. */
function change(name: string, list: unknown[], sent: MemberChange) {
  startSync();
  write(name, list);
  send(sent);
}

/** 로그아웃하면 다음에 쓰는 사람이 볼 수 없게 지웁니다. 계정에는 그대로 있습니다. */
export function forgetMember() {
  write(MEMBER, []);
  write(CART, []);
  write(LIKED, []);
}

export function useIsMember(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => read(MEMBER) !== EMPTY,
    () => false,
  );
}

// ───────── 찜 · 장바구니 ─────────

function useStoredList<T>(name: string, isItem: (value: unknown) => value is T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(name),
    () => EMPTY,
  );
  return useMemo<T[]>(() => parse(raw, isItem), [raw, isItem]);
}

export function useLiked() {
  const liked = useStoredList(LIKED, isSlug);
  return {
    liked,
    toggleLike: (slug: string) =>
      liked.includes(slug)
        ? change(LIKED, liked.filter((s) => s !== slug), { unlike: [slug] })
        : change(LIKED, [...liked, slug], { like: [slug] }),
  };
}

export function useCart() {
  const cart = useStoredList(CART, isCartItem);
  return {
    cart,
    addToCart: (items: CartItem[]) => change(CART, [...cart, ...items], { add: items }),
    changeSize: (index: number, size: number | null) => {
      const resized = { ...cart[index], size };
      change(
        CART,
        cart.map((item, i) => (i === index ? resized : item)),
        { remove: [cart[index]], add: [resized] },
      );
    },
    removeFromCart: (index: number) =>
      change(CART, cart.filter((_, i) => i !== index), { remove: [cart[index]] }),
  };
}

export function rememberOrder(orderNo: string) {
  write(ORDERING, [orderNo]);
}

/** 방금 결제한 주문이라 장바구니를 비웠으면 true입니다. */
export function clearCartAfter(orderNo: string): boolean {
  if (read(ORDERING) !== JSON.stringify([orderNo])) return false;
  write(ORDERING, []);
  change(CART, [], { remove: parse(read(CART), isCartItem) });
  return true;
}
