import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";
import { hasSession, sessionClient } from "@/lib/server/supabase";
import type { MemberChange, MemberState } from "@/lib/member-state";
import { itemKey, type CartItem } from "@/lib/order";
import type { Metal } from "@/lib/products";

export type Member = { id: string; email: string };

/** 로그인한 회원. 로그인하지 않았으면 null입니다. */
export const getMember = cache(async (): Promise<Member | null> => {
  if (!hasSession((await cookies()).getAll())) return null;
  // getClaims는 쿠키가 위조되지 않았는지까지 확인합니다. getSession의 값은 그대로 믿으면 안 됩니다.
  const { data } = await (await sessionClient()).auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
});

export async function getNickname(memberId: string): Promise<string> {
  const supabase = await sessionClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", memberId)
    .single<{ nickname: string }>();
  if (error) throw new Error(`별명을 읽지 못했습니다: ${error.message}`);
  return data.nickname;
}

async function readState(memberId: string): Promise<MemberState> {
  const supabase = await sessionClient();
  const [cart, likes] = await Promise.all([
    supabase
      .from("cart_items")
      .select("quantity, product_variants!inner(metal, ring_size, products!inner(slug))")
      .eq("user_id", memberId)
      .order("created_at")
      .order("variant_id")
      .overrideTypes<
        {
          quantity: number;
          product_variants: { metal: Metal; ring_size: number | null; products: { slug: string } };
        }[],
        { merge: false }
      >(),
    supabase
      .from("likes")
      .select("products!inner(slug)")
      .eq("user_id", memberId)
      .order("created_at")
      .overrideTypes<{ products: { slug: string } }[], { merge: false }>(),
  ]);
  if (cart.error) throw new Error(`장바구니를 읽지 못했습니다: ${cart.error.message}`);
  if (likes.error) throw new Error(`찜을 읽지 못했습니다: ${likes.error.message}`);

  return {
    memberId,
    // 화면의 장바구니는 한 줄에 한 개입니다.
    cart: cart.data.flatMap(({ quantity, product_variants: { metal, ring_size, products } }) =>
      Array.from({ length: quantity }, () => ({ slug: products.slug, metal, size: ring_size })),
    ),
    liked: likes.data.map(({ products }) => products.slug),
  };
}

/** 변경을 계정에 저장하고 저장된 전체 내용을 돌려줍니다. */
export async function changeState(memberId: string, change: MemberChange): Promise<MemberState> {
  const supabase = await sessionClient();
  const { remove = [], unlike = [] } = change;
  let { add = [], like = [] } = change;

  if (change.merge) {
    const saved = await readState(memberId);
    add = [...add, ...missingFrom(saved.cart, change.merge.cart)];
    like = [...like, ...change.merge.liked.filter((slug) => !saved.liked.includes(slug))];
  }

  if (add.length > 0 || remove.length > 0) {
    const { error } = await supabase.rpc("change_cart", { p_add: add, p_remove: remove });
    if (error) throw new Error(`장바구니를 저장하지 못했습니다: ${error.message}`);
  }
  if (like.length > 0 || unlike.length > 0) {
    const { data, error } = await supabase
      .from("products")
      .select("id, slug")
      .in("slug", [...like, ...unlike])
      .overrideTypes<{ id: number; slug: string }[], { merge: false }>();
    if (error) throw new Error(`상품을 읽지 못했습니다: ${error.message}`);
    const ids = (slugs: string[]) =>
      data.filter(({ slug }) => slugs.includes(slug)).map(({ id }) => id);

    if (like.length > 0) {
      const liked = await supabase.from("likes").upsert(
        ids(like).map((product_id) => ({ user_id: memberId, product_id })),
        { onConflict: "user_id,product_id", ignoreDuplicates: true },
      );
      if (liked.error) throw new Error(`찜을 저장하지 못했습니다: ${liked.error.message}`);
    }
    if (unlike.length > 0) {
      const unliked = await supabase
        .from("likes")
        .delete()
        .eq("user_id", memberId)
        .in("product_id", ids(unlike));
      if (unliked.error) throw new Error(`찜을 지우지 못했습니다: ${unliked.error.message}`);
    }
  }
  return readState(memberId);
}

/** items 가운데 saved에 이미 있는 만큼을 뺀 나머지 */
function missingFrom(saved: CartItem[], items: CartItem[]): CartItem[] {
  const keys = saved.map(itemKey);
  return items.filter((item) => {
    const index = keys.indexOf(itemKey(item));
    if (index === -1) return true;
    keys.splice(index, 1);
    return false;
  });
}
