import "server-only";

import { products, type Metal, type Product } from "@/lib/products";
import { readReviewedSlugs } from "@/lib/server/reviews";
import { sessionClient } from "@/lib/server/supabase";

// 결제가 끝난 회원 주문. 남의 주문은 데이터베이스가 막습니다. 비회원 주문은 여기에 없습니다.

export const MAX_ORDERS = 50;

export type BoughtItem = {
  id: number;
  product: Product;
  metal: Metal;
  size: number | null;
  quantity: number;
  /** 살 때의 가격 */
  unitPrice: number;
  /** 산 뒤에 가격이 내려가 적립금으로 돌려받은 금액 */
  credited: number;
  reviewed: boolean;
};

export type MyOrder = {
  orderNo: string;
  orderedAt: string;
  /** 적립금을 뺀, 실제로 결제한 금액 */
  amount: number;
  points: number;
  items: BoughtItem[];
};

type Row = Omit<MyOrder, "items"> & {
  order_items: {
    id: number;
    quantity: number;
    unit_price: number;
    credited_per_unit: number;
    product_variants: { metal: Metal; ring_size: number | null };
    products: { slug: string };
  }[];
};

/** 최근 주문부터. orderNo를 주면 그 주문만 읽습니다. */
export async function readOrders(
  memberId: string,
  { limit = MAX_ORDERS, orderNo }: { limit?: number; orderNo?: string } = {},
): Promise<MyOrder[]> {
  let query = (await sessionClient())
    .from("orders")
    .select(
      "orderNo:checkout_no, orderedAt:created_at, amount:total, points:points_used, order_items(id, quantity, unit_price, credited_per_unit, product_variants!inner(metal, ring_size), products!inner(slug))",
    )
    .eq("user_id", memberId);
  if (orderNo) query = query.eq("checkout_no", orderNo);

  const [{ data, error }, reviewed] = await Promise.all([
    query
      .order("created_at", { ascending: false })
      .order("id", { referencedTable: "order_items" })
      .limit(limit)
      .overrideTypes<Row[], { merge: false }>(),
    readReviewedSlugs(memberId),
  ]);
  if (error) throw new Error(`주문 내역을 읽지 못했습니다: ${error.message}`);

  return data.map(({ order_items, ...order }) => ({
    ...order,
    items: order_items.flatMap((item) => {
      const product = products.find(({ slug }) => slug === item.products.slug);
      if (!product) return [];
      return {
        id: item.id,
        product,
        metal: item.product_variants.metal,
        size: item.product_variants.ring_size,
        quantity: item.quantity,
        unitPrice: item.unit_price,
        credited: item.credited_per_unit * item.quantity,
        reviewed: reviewed.includes(product.slug),
      };
    }),
  }));
}
