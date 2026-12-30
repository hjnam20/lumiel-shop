import Image from "next/image";
import Link from "next/link";
import { PriceTag } from "@/components/price-tag";
import { productByKey, productHref, tryOnHref } from "@/lib/products";

const PICKS = ["pearl", "hoop"].map(productByKey);

export function Styling() {
  return (
    <section aria-label="스타일링" className="bg-mist">
      <div className="mx-auto grid max-w-[1680px] items-center lg:grid-cols-[560fr_720fr] lg:gap-x-20 lg:pl-[max(40px,calc(50%-640px))]">
        <div className="flex min-w-0 flex-col gap-8 px-5 py-14 md:px-10 lg:px-0 lg:py-[72px]">
          <div className="flex flex-col gap-4">
            <h2 className="font-serif text-[clamp(32px,3.6vw,52px)] leading-[1.32] tracking-[-0.01em]">
              진주 곁에는
              <br />
              은빛 후프를
            </h2>
            <p className="max-w-[25em] text-[17px] leading-[1.75]">
              알이 고른 담수 진주 한 줄에 귓불을 감싸는 작은 링. 차가운 은빛이 진주의 결을 또렷하게
              살려 줍니다.
            </p>
          </div>
          <div className="flex flex-col border-b border-line-mist">
            {PICKS.map((product) => (
              <Link
                key={product.slug}
                href={productHref(product)}
                className="flex items-baseline justify-between gap-4 border-t border-line-mist py-4 text-[17px]"
              >
                <span className="font-medium">{product.name}</span>
                <PriceTag slug={product.slug} />
              </Link>
            ))}
          </div>
          <Link
            href={tryOnHref(["pearl", "hoop"], { metal: "silver" })}
            className="inline-flex h-11 items-center self-start border-b border-ink text-[17px] font-medium"
          >
            이 조합으로 시착하기
          </Link>
        </div>
        <div className="relative order-first aspect-square w-full lg:order-none">
          <Image
            src="/images/styling-pearl.webp"
            alt="진주 목걸이와 미니 후프 귀걸이를 걸친 여성의 옆모습 일러스트"
            fill
            sizes="(max-width: 1023px) 100vw, 60vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
