import { revalidateTag } from "next/cache";
import type { MemberChange } from "@/lib/member-state";
import { isCartItem, type CartItem } from "@/lib/order";
import { products } from "@/lib/products";
import { changeState, getMember } from "@/lib/server/member";
import { PRICES_TAG } from "@/lib/server/prices";

/** 화면에서 바꾼 장바구니와 찜을 계정에 저장합니다. 로그인하지 않았으면 null을 돌려줍니다. */
export async function POST(request: Request) {
  const member = await getMember();
  if (!member) return Response.json(null);

  const change = parse(await request.json().catch(() => null));
  if (!change) return Response.json({ message: "잘못된 요청입니다." }, { status: 400 });
  try {
    const state = await changeState(member.id, change);
    if (change.like?.length || change.unlike?.length || change.merge?.liked.length) {
      revalidateTag(PRICES_TAG, { expire: 0 });
    }
    return Response.json(state);
  } catch (error) {
    console.error(error);
    return Response.json({ message: "저장하지 못했습니다." }, { status: 500 });
  }
}

// 누구나 이 주소를 직접 부를 수 있어서, 화면이 보낸 모양이 맞는지 확인합니다.
function parse(body: unknown): MemberChange | null {
  if (typeof body !== "object" || body === null) return null;
  const { merge, add, remove, like, unlike } = body as Record<string, unknown>;
  const change = {
    add: items(add),
    remove: items(remove),
    like: slugs(like),
    unlike: slugs(unlike),
  };
  if (typeof merge !== "object" || merge === null) return change;
  const guest = merge as Record<string, unknown>;
  return { ...change, merge: { cart: items(guest.cart), liked: slugs(guest.liked) } };
}

const items = (value: unknown): CartItem[] =>
  Array.isArray(value) ? value.filter(isCartItem).slice(0, 100) : [];

const slugs = (value: unknown): string[] =>
  products.map(({ slug }) => slug).filter((slug) => Array.isArray(value) && value.includes(slug));
