// 상품 정보. slug·kind·metal·description은 supabase/migrations/0001_init.sql의 상품과 같은 값입니다.
// 가격은 좋아요와 댓글에 따라 바뀌므로 여기에 두지 않고 데이터베이스에서 읽습니다(lib/server/prices.ts).

export const KINDS = {
  ring: "반지",
  necklace: "목걸이",
  earring: "귀걸이",
  bracelet: "팔찌",
} as const;

export const METALS = {
  gold: "골드",
  silver: "실버",
  rose: "로즈골드",
} as const;

export type Kind = keyof typeof KINDS;
export type Metal = keyof typeof METALS;

export type Product = {
  slug: string;
  /** 사진 파일과 시착 그림을 찾는 이름 (tryon_key) */
  key: string;
  name: string;
  kind: Kind;
  metal: Metal;
  description: string;
  /** 크기와 중량. 지금은 지어낸 예시입니다. 실제로 판매하려면 잰 값으로 바꿔야 합니다. */
  dimensions: string;
  weight: string;
};

export const products: Product[] = [
  {
    slug: "solitaire-ring",
    key: "solitaire",
    name: "솔리테어 링",
    kind: "ring",
    metal: "gold",
    description: "한 알의 스톤을 높이 올려 세팅한 가장 기본적인 반지입니다. 매일 끼기 좋은 얇은 밴드로 만들었습니다.",
    dimensions: "스톤 지름 5mm, 밴드 폭 1.6mm",
    weight: "2.1g (12호 기준)",
  },
  {
    slug: "drop-pendant-necklace",
    key: "pendant",
    name: "드롭 펜던트 목걸이",
    kind: "necklace",
    metal: "gold",
    description: "물방울 모양 펜던트가 쇄골 아래로 가볍게 떨어지는 목걸이입니다.",
    dimensions: "펜던트 7 × 11mm, 체인 길이 42cm",
    weight: "2.8g",
  },
  {
    slug: "mini-hoop-earrings",
    key: "hoop",
    name: "미니 후프 귀걸이",
    kind: "earring",
    metal: "silver",
    description: "귓불에 붙듯이 감기는 작은 링 귀걸이입니다. 다른 귀걸이와 겹쳐 착용하기 좋습니다.",
    dimensions: "지름 11mm, 두께 2mm",
    weight: "1.6g (한 쌍)",
  },
  {
    slug: "charm-bangle",
    key: "bangle",
    name: "참 뱅글 팔찌",
    kind: "bracelet",
    metal: "rose",
    description: "둥근 참 하나가 달린 단단한 뱅글 팔찌입니다.",
    dimensions: "안지름 58mm, 참 지름 7mm",
    weight: "8.4g",
  },
  {
    slug: "twist-band-ring",
    key: "twist",
    name: "트위스트 밴드 링",
    kind: "ring",
    metal: "silver",
    description: "두 줄을 꼬아 만든 밴드 반지입니다. 스톤 없이 결만으로 빛을 냅니다.",
    dimensions: "밴드 폭 2.8mm",
    weight: "2.6g (12호 기준)",
  },
  {
    slug: "pearl-necklace",
    key: "pearl",
    name: "진주 목걸이",
    kind: "necklace",
    metal: "silver",
    description: "알이 고른 담수 진주를 한 줄로 엮은 목걸이입니다.",
    dimensions: "진주 지름 7mm, 길이 43cm",
    weight: "24g",
  },
  {
    slug: "teardrop-earrings",
    key: "drop",
    name: "티어드롭 귀걸이",
    kind: "earring",
    metal: "rose",
    description: "걸을 때마다 흔들리는 물방울 모양 드롭 귀걸이입니다.",
    dimensions: "드롭 6 × 9mm, 전체 길이 22mm",
    weight: "2.4g (한 쌍)",
  },
  {
    slug: "ball-chain-bracelet",
    key: "beads",
    name: "볼 체인 팔찌",
    kind: "bracelet",
    metal: "gold",
    description: "작은 볼을 이어 만든 체인 팔찌입니다. 손목에 가볍게 감깁니다.",
    dimensions: "볼 지름 3mm, 길이 17cm",
    weight: "4.2g",
  },
];

export function isKind(value: string | null): value is Kind {
  return value !== null && Object.hasOwn(KINDS, value);
}

export function isMetal(value: unknown): value is Metal {
  return typeof value === "string" && Object.hasOwn(METALS, value);
}

export function productByKey(key: string): Product {
  const product = products.find((p) => p.key === key);
  if (!product) throw new Error(`상품을 찾을 수 없습니다: ${key}`);
  return product;
}

/** 진주 목걸이는 담수 진주 한 가지뿐이라 소재 색상을 고르지 않습니다. */
export function hasMetalChoice(product: Product): boolean {
  return product.key !== "pearl";
}

export function materialOf(product: Product, metal: Metal = product.metal): string {
  return hasMetalChoice(product) ? METALS[metal] : "담수 진주";
}

/** 상품 정보에 적는 소재 설명. 지금은 지어낸 예시입니다. */
export function makeOf(product: Product, metal: Metal): string {
  if (!hasMetalChoice(product)) return "담수 진주, 실버 925 잠금 장식";
  return metal === "silver" ? "실버 925" : `실버 925에 ${METALS[metal]} 도금`;
}

/** 제품 사진을 설명하는 글 */
export function productAlt(product: Product): string {
  return hasMetalChoice(product) ? `${materialOf(product)} ${product.name}` : product.name;
}

/** 고를 수 있는 반지 호수: 7호부터 19호까지 */
export const RING_SIZES: number[] = Array.from({ length: 13 }, (_, index) => index + 7);

// 함께 걸치기 좋은 주얼리 (tryon_key)
const PAIRS: Record<string, string[]> = {
  solitaire: ["twist", "beads", "pendant", "drop"],
  pendant: ["drop", "hoop", "solitaire", "beads"],
  hoop: ["pearl", "pendant", "twist", "bangle"],
  bangle: ["beads", "twist", "drop", "pearl"],
  twist: ["solitaire", "bangle", "hoop", "pearl"],
  pearl: ["hoop", "drop", "twist", "bangle"],
  drop: ["pendant", "pearl", "bangle", "solitaire"],
  beads: ["bangle", "solitaire", "pendant", "hoop"],
};

export function pairsWith(product: Product): Product[] {
  return products.filter(({ key }) => PAIRS[product.key].includes(key));
}

export function productHref(product: Product): string {
  return `/products/${product.slug}`;
}

export function productImage(product: Product): string {
  return `/images/products/${product.key}.webp`;
}

/** 시착 화면 주소. 걸친 주얼리와 소재 색상을 주소에 담습니다. */
export function tryOnHref(
  keys: string[] = [],
  options: { metal?: Metal; mode?: "photo" } = {},
): string {
  const query = [
    keys.length > 0 && `wear=${keys.join(",")}`,
    options.metal && `metal=${options.metal}`,
    options.mode && `mode=${options.mode}`,
  ].filter(Boolean);
  return query.length > 0 ? `/try-on?${query.join("&")}` : "/try-on";
}

export function won(amount: number): string {
  return `${amount.toLocaleString("ko-KR")}원`;
}
