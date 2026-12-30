"use client";

import Link from "next/link";
import { ProductCard } from "@/components/home/product-card";
import { useLiked } from "@/lib/browser-store";
import { products } from "@/lib/products";

export function LikedProducts() {
  const { liked, toggleLike } = useLiked();
  const shown = products.filter(({ slug }) => liked.includes(slug));

  return (
    <section aria-labelledby="liked-title" className="mt-6 flex flex-col gap-6">
      <h2 id="liked-title" className="font-serif text-[26px] leading-[1.4]">
        찜한 주얼리
      </h2>
      {shown.length === 0 ? (
        <p className="text-muted">
          아직 찜한 주얼리가 없습니다.{" "}
          <Link href="/#shop" className="font-medium text-wine">
            주얼리 보러 가기
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:grid-cols-[repeat(auto-fill,minmax(270px,1fr))] md:gap-x-5 md:gap-y-14">
          {shown.map((product) => (
            <ProductCard
              key={product.slug}
              product={product}
              worn={false}
              liked
              onToggleLike={() => toggleLike(product.slug)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
