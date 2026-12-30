import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PriceTag } from "@/components/price-tag";
import { WornView } from "@/components/worn-view";
import {
  materialOf,
  productAlt,
  productHref,
  productImage,
  tryOnHref,
  type Product,
} from "@/lib/products";

export function ProductCard({
  product,
  worn,
  liked,
  onToggleLike,
}: {
  product: Product;
  worn: boolean;
  liked: boolean;
  onToggleLike: () => void;
}) {
  return (
    <article className="flex min-w-0 flex-col gap-3.5">
      <div className="relative aspect-4/5 overflow-hidden bg-frame">
        <Link
          href={productHref(product)}
          aria-label={`${product.name} 자세히 보기`}
          className="absolute inset-0 block"
        >
          <Image
            src={productImage(product)}
            alt={productAlt(product)}
            fill
            sizes="(max-width: 767px) 50vw, 400px"
            className="object-cover"
          />
          {worn && <WornView product={product} boxSizes={{ mobileVw: 50, desktopPx: 400 }} />}
        </Link>
        <button
          type="button"
          onClick={onToggleLike}
          aria-pressed={liked}
          aria-label={`${product.name} 찜하기`}
          className="absolute top-2.5 right-2.5 flex size-11 items-center justify-center rounded-full bg-paper/88 text-wine"
        >
          <Icon name="heart" filled={liked} />
        </button>
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-[17px] leading-normal font-medium">
            <Link href={productHref(product)}>{product.name}</Link>
          </h3>
          <p className="text-[14px] text-muted">{materialOf(product)}</p>
          <PriceTag slug={product.slug} className="text-[17px]" />
        </div>
        <Link
          href={tryOnHref([product.key], { metal: product.metal })}
          aria-label={`${product.name} 시착해 보기`}
          className="flex h-11 flex-none items-center justify-center border border-wine px-4 text-[15px] font-medium text-wine"
        >
          시착
        </Link>
      </div>
    </article>
  );
}
