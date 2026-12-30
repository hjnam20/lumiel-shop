import Image from "next/image";
import Link from "next/link";
import { PriceTag } from "@/components/price-tag";
import { pairsWith, productAlt, productHref, productImage, type Product } from "@/lib/products";

export function RelatedProducts({ product }: { product: Product }) {
  return (
    <section aria-labelledby="related-title" className="bg-rose">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-9 px-5 pt-[88px] pb-[104px] md:px-10">
        <h2
          id="related-title"
          className="font-serif text-[clamp(28px,2.6vw,36px)] leading-[1.4]"
        >
          함께 걸치기 좋은 주얼리
        </h2>
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:gap-x-5 md:gap-y-10">
          {pairsWith(product).map((pair) => (
            <article key={pair.slug} className="min-w-0">
              <Link href={productHref(pair)} className="flex flex-col gap-3">
                <span className="relative block aspect-4/5 overflow-hidden bg-frame">
                  <Image
                    src={productImage(pair)}
                    alt={productAlt(pair)}
                    fill
                    sizes="(max-width: 767px) 50vw, 400px"
                    className="object-cover"
                  />
                </span>
                <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <h3 className="text-[17px] font-medium">{pair.name}</h3>
                  <PriceTag slug={pair.slug} />
                </span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
