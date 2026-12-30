import type { Prices } from "@/lib/prices";
import { isMetal, materialOf, products, RING_SIZES, type Metal } from "@/lib/products";

/** size는 반지 호수입니다. 아직 고르지 않은 반지와 반지가 아닌 상품은 null입니다. */
export type CartItem = { slug: string; metal: Metal; size: number | null };

export function isCartItem(value: unknown): value is CartItem {
  return (
    typeof value === "object" &&
    value !== null &&
    "slug" in value &&
    products.some((product) => product.slug === value.slug) &&
    "metal" in value &&
    isMetal(value.metal) &&
    "size" in value &&
    (value.size === null || RING_SIZES.some((size) => size === value.size))
  );
}

/** 주문서 한 줄. 같은 상품·소재·호수는 한 줄로 묶습니다. */
export type OrderLine = {
  slug: string;
  name: string;
  metal: Metal;
  material: string;
  size: number | null;
  unitPrice: number;
  /** 주문할 때의 할인율과 입소문 점수. 산 뒤에 가격이 더 내려가면 이때와 비교합니다. */
  discountPct: number;
  buzz: number;
  quantity: number;
};

export function needsSize(item: CartItem): boolean {
  const product = products.find(({ slug }) => slug === item.slug);
  return product?.kind === "ring" && item.size === null;
}

/** 같은 상품·소재·호수면 같은 값입니다. 소재를 고르지 않는 상품은 metal이 달라도 같습니다. */
export function itemKey(item: CartItem): string {
  const product = products.find(({ slug }) => slug === item.slug);
  const material = product && materialOf(product, item.metal);
  return [item.slug, material, product?.kind === "ring" ? item.size : null].join("|");
}

export function toOrderLines(items: CartItem[], prices: Prices): OrderLine[] {
  const lines = new Map<string, OrderLine>();
  for (const item of items) {
    const product = products.find(({ slug }) => slug === item.slug);
    if (!product) continue;
    const key = itemKey(item);
    const line = lines.get(key);
    const price = prices[product.slug];
    if (line) {
      line.quantity += 1;
    } else {
      lines.set(key, {
        slug: product.slug,
        name: product.name,
        metal: item.metal,
        material: materialOf(product, item.metal),
        size: product.kind === "ring" ? item.size : null,
        unitPrice: price.now,
        discountPct: price.discountPct,
        buzz: price.buzz,
        quantity: 1,
      });
    }
  }
  return [...lines.values()];
}

export function orderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
}

/** 결제창과 영수증에 보이는 이름. 예: 솔리테어 링 외 2건 */
export function orderName(lines: OrderLine[]): string {
  const [first, ...rest] = lines;
  return rest.length > 0 ? `${first.name} 외 ${rest.length}건` : first.name;
}

export function lineOption({ material, size }: OrderLine): string {
  return size === null ? material : `${material}, ${size}호`;
}
