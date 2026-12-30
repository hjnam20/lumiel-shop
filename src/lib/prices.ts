/** 입소문으로 정해진 지금 가격. 계산은 데이터베이스의 products_with_price가 합니다. */
export type Price = {
  /** 정가 */
  base: number;
  /** 지금 가격 */
  now: number;
  discountPct: number;
  /** 입소문 점수 */
  buzz: number;
  maxPct: number;
  /** 반응이 없어도 처음부터 적용되는 할인율 */
  startPct: number;
  likes: number;
  commenters: number;
  reviews: number;
  /** 반응 하나마다 더해지는 할인율 */
  pctPer: { like: number; comment: number; review: number };
};

/** 상품의 slug로 찾습니다. */
export type Prices = Record<string, Price>;

export function percent(value: number): string {
  return `${Number(value.toFixed(1))}%`;
}
