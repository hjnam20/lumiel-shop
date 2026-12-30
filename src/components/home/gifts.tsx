import Link from "next/link";
import { Icon } from "@/components/icons";
import { productByKey, productHref } from "@/lib/products";

const GIFTS = [
  { title: "기념일을 위한 선물", product: productByKey("solitaire") },
  { title: "생일 축하 선물", product: productByKey("pendant") },
  { title: "나에게 주는 선물", product: productByKey("twist") },
];

export function Gifts() {
  return (
    <section
      id="gift"
      aria-labelledby="gift-title"
      className="mx-auto grid w-full max-w-[1360px] items-start gap-x-20 gap-y-10 px-5 pt-28 pb-[120px] md:px-10 lg:grid-cols-[521fr_679fr]"
    >
      <h2
        id="gift-title"
        className="font-serif text-[clamp(32px,3.2vw,46px)] leading-[1.35] tracking-[-0.01em]"
      >
        마음을 전하는 날
        <br />
        어울리는 한 점
      </h2>
      <div className="flex min-w-0 flex-col border-b border-line-rose">
        {GIFTS.map(({ title, product }) => (
          <Link
            key={product.slug}
            href={productHref(product)}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line-rose py-[26px]"
          >
            <span className="font-serif text-[26px] leading-[1.4]">{title}</span>
            <span className="flex items-center gap-4">
              {product.name}
              <Icon name="arrow" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
