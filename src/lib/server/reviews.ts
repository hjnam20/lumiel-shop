import "server-only";

import { formatDay } from "@/lib/date";
import { getMember } from "@/lib/server/member";
import { sessionClient } from "@/lib/server/supabase";

export type Review = {
  productId: number;
  nickname: string;
  rating: number;
  body: string;
  date: string;
  /** 같은 상품 안에서 후기를 구별하는 값 */
  createdAt: string;
  mine: boolean;
};

/** 최근 후기부터 100개. 본인 후기는 맨 앞에 옵니다. */
export async function readReviews(slug: string): Promise<Review[]> {
  const [member, supabase] = await Promise.all([getMember(), sessionClient()]);
  const { data, error } = await supabase
    .from("reviews")
    .select(
      "product_id, rating, body, created_at, user_id, profiles!inner(nickname), products!inner(slug)",
    )
    .eq("products.slug", slug)
    .order("created_at", { ascending: false })
    .limit(100)
    .overrideTypes<
      {
        product_id: number;
        rating: number;
        body: string;
        created_at: string;
        user_id: string;
        profiles: { nickname: string };
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`후기를 읽지 못했습니다: ${error.message}`);

  return data
    .map((row) => ({
      productId: row.product_id,
      nickname: row.profiles.nickname,
      rating: row.rating,
      body: row.body,
      date: formatDay(row.created_at),
      createdAt: row.created_at,
      mine: row.user_id === member?.id,
    }))
    .sort((a, b) => Number(b.mine) - Number(a.mine));
}

/** 이 회원이 후기를 쓴 상품 */
export async function readReviewedSlugs(memberId: string): Promise<string[]> {
  const { data, error } = await (await sessionClient())
    .from("reviews")
    .select("products!inner(slug)")
    .eq("user_id", memberId)
    .overrideTypes<{ products: { slug: string } }[], { merge: false }>();
  if (error) throw new Error(`쓴 후기를 읽지 못했습니다: ${error.message}`);
  return data.map(({ products }) => products.slug);
}

/** 이 회원이 이 상품을 산 적이 있는지 */
export async function hasBought(memberId: string, slug: string): Promise<boolean> {
  const { data, error } = await (await sessionClient())
    .from("order_items")
    .select("id, orders!inner(user_id), products!inner(slug)")
    .eq("orders.user_id", memberId)
    .eq("products.slug", slug)
    .limit(1);
  if (error) throw new Error(`산 상품인지 확인하지 못했습니다: ${error.message}`);
  return data.length > 0;
}
