import "server-only";

import { formatDay } from "@/lib/date";
import { products } from "@/lib/products";
import { sessionClient } from "@/lib/server/supabase";
import { formatPhone, type Address } from "@/lib/shipping";

// 회원 본인의 배송지와 적립금. 남의 것은 데이터베이스가 막습니다.

export async function readAddress(memberId: string): Promise<Address | null> {
  const { data, error } = await (await sessionClient())
    .from("shipping_addresses")
    .select("recipient, phone, postcode, address, addressDetail:address_detail")
    .eq("user_id", memberId)
    .maybeSingle<Address>();
  if (error) throw new Error(`배송지를 읽지 못했습니다: ${error.message}`);
  return data && { ...data, phone: formatPhone(data.phone) };
}

export async function saveAddress(memberId: string, address: Address) {
  const { error } = await (await sessionClient()).from("shipping_addresses").upsert({
    user_id: memberId,
    recipient: address.recipient,
    phone: address.phone,
    postcode: address.postcode,
    address: address.address,
    address_detail: address.addressDetail,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(`배송지를 저장하지 못했습니다: ${error.message}`);
}

export async function deleteAddress(memberId: string) {
  const { error } = await (await sessionClient())
    .from("shipping_addresses")
    .delete()
    .eq("user_id", memberId);
  if (error) throw new Error(`배송지를 지우지 못했습니다: ${error.message}`);
}

/** 지금 쓸 수 있는 적립금 */
export async function readPoints(): Promise<number> {
  const { data, error } = await (await sessionClient()).rpc("point_balance");
  if (error) throw new Error(`적립금을 읽지 못했습니다: ${error.message}`);
  return Math.max(0, Number(data));
}

const MAX_ENTRIES = 300;

export type PointEntry = {
  id: number;
  date: string;
  /** +는 적립, -는 사용 */
  amount: number;
  /** 가격이 내려가 차액을 받은 상품. 적립금을 쓴 줄은 null입니다. */
  productName: string | null;
  /** 결제 결과를 아직 확인하지 못한 주문은 null입니다. */
  orderNo: string | null;
};

/** 최근 적립금 내역. 좋아요 하나마다 조금씩 쌓이므로, 같은 날 같은 상품의 차액은 한 줄로 더합니다. */
export async function readPointHistory(
  memberId: string,
): Promise<{ entries: PointEntry[]; hasMore: boolean }> {
  const { data, error } = await (await sessionClient())
    .from("point_ledger")
    .select(
      "id, amount, created_at, order_item_id, orders(checkout_no), order_items(products!inner(slug))",
    )
    .eq("user_id", memberId)
    .order("id", { ascending: false })
    .limit(MAX_ENTRIES)
    .overrideTypes<
      {
        id: number;
        amount: number;
        created_at: string;
        order_item_id: number | null;
        orders: { checkout_no: string } | null;
        order_items: { products: { slug: string } } | null;
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`적립금 내역을 읽지 못했습니다: ${error.message}`);

  const entries = new Map<string, PointEntry>();
  for (const row of data) {
    const date = formatDay(row.created_at);
    const key = row.order_item_id === null ? `${row.id}` : `${date}|${row.order_item_id}`;
    const entry = entries.get(key);
    if (entry) {
      entry.amount += row.amount;
      continue;
    }
    const slug = row.order_items?.products.slug;
    entries.set(key, {
      id: row.id,
      date,
      amount: row.amount,
      productName: products.find((product) => product.slug === slug)?.name ?? null,
      orderNo: row.orders?.checkout_no ?? null,
    });
  }
  return { entries: [...entries.values()], hasMore: data.length === MAX_ENTRIES };
}
