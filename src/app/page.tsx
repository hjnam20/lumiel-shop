import { Suspense } from "react";
import { Gifts } from "@/components/home/gifts";
import { Hero } from "@/components/home/hero";
import { ProductShelf, Shelf } from "@/components/home/product-shelf";
import { Styling } from "@/components/home/styling";
import { TryOnTeaser } from "@/components/home/try-on-teaser";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <section
          id="shop"
          aria-labelledby="shop-title"
          className="mx-auto flex max-w-[1360px] flex-col gap-10 px-5 pt-[104px] pb-[120px] md:px-10"
        >
          <h2
            id="shop-title"
            className="font-serif text-[clamp(32px,3.2vw,46px)] leading-[1.3] tracking-[-0.01em]"
          >
            이번 시즌 신상품
          </h2>
          <Suspense fallback={<Shelf filter="all" />}>
            <ProductShelf />
          </Suspense>
        </section>
        <TryOnTeaser />
        <Styling />
        <Gifts />
      </main>
      <SiteFooter />
    </>
  );
}
