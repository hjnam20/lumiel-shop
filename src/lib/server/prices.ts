import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import type { Prices } from "@/lib/prices";
import { products } from "@/lib/products";
import { publicClient } from "@/lib/server/supabase";

/** 좋아요나 댓글이 바뀌면 이 이름으로 저장해 둔 가격을 지웁니다. */
export const PRICES_TAG = "prices";

type Row = {
  slug: string;
  base_price: number;
  price: number;
  discount_pct: number;
  max_discount_pct: number;
  buzz: number;
  like_count: number;
  commenter_count: number;
  review_count: number;
  like_points: number;
  comment_points: number;
  review_points: number;
  pct_per_point: number;
};

/** 지금 가격. 주문 금액은 항상 이 값으로 정합니다. */
export async function readPrices(): Promise<Prices> {
  const { data, error } = await publicClient()
    .from("products_with_price")
    .select(
      "slug, base_price, price, discount_pct, max_discount_pct, buzz, like_count, commenter_count, review_count, like_points, comment_points, review_points, pct_per_point",
    )
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`가격을 읽지 못했습니다: ${error.message}`);

  const missing = products.find(({ slug }) => !data.some((row) => row.slug === slug));
  if (missing) throw new Error(`데이터베이스에 없는 상품입니다: ${missing.slug}`);

  return Object.fromEntries(
    data.map((row) => {
      const earned =
        row.like_count * row.like_points +
        row.commenter_count * row.comment_points +
        row.review_count * row.review_points;
      return [
        row.slug,
        {
          base: row.base_price,
          now: row.price,
          discountPct: row.discount_pct,
          buzz: row.buzz,
          maxPct: row.max_discount_pct,
          startPct: (row.buzz - earned) * row.pct_per_point,
          likes: row.like_count,
          commenters: row.commenter_count,
          reviews: row.review_count,
          pctPer: {
            like: row.like_points * row.pct_per_point,
            comment: row.comment_points * row.pct_per_point,
            review: row.review_points * row.pct_per_point,
          },
        },
      ];
    }),
  );
}

/** 화면을 미리 만들어 둘 때 쓰는 가격. 화면이 열리면 브라우저가 지금 가격을 다시 가져옵니다. */
export async function cachedPrices(): Promise<Prices> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 60, expire: 86400 });
  cacheTag(PRICES_TAG);
  return readPrices();
}
