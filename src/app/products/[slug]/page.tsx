import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Comments } from "@/components/product/comments";
import { ProductDetail, ProductLoading } from "@/components/product/product-detail";
import { RelatedProducts } from "@/components/product/related-products";
import { Reviews } from "@/components/product/reviews";
import { ScrollToHash } from "@/components/scroll-to-hash";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { products } from "@/lib/products";

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

type Props = PageProps<"/products/[slug]">;

async function findProduct(params: Props["params"]) {
  const { slug } = await params;
  return products.find((product) => product.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await findProduct(params);
  return { title: name, description };
}

export default function ProductPage({ params }: Props) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<ProductLoading />}>
          <ProductBySlug params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

// 주소를 읽는 일은 Suspense 안에서만 합니다. 그래야 상품을 누르는 순간 화면이 바로 바뀝니다.
async function ProductBySlug({ params }: { params: Props["params"] }) {
  const product = await findProduct(params);
  return (
    <>
      <ProductDetail key={product.slug} product={product} />
      <Talk id="reviews" title="후기">
        <Reviews product={product} />
      </Talk>
      <Talk id="comments" title="댓글">
        <Comments product={product} />
      </Talk>
      <RelatedProducts product={product} />
    </>
  );
}

/** 후기와 댓글 자리. 로그인한 사람에 따라 달라서 나중에 채워집니다. */
function Talk({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="mx-auto flex scroll-mt-8 max-w-[1360px] flex-wrap items-start gap-x-20 gap-y-8 px-5 pb-[104px] md:px-10"
    >
      <h2
        id={`${id}-title`}
        className="flex-[1_1_300px] font-serif text-[clamp(28px,2.6vw,36px)] leading-[1.4]"
      >
        {title}
      </h2>
      <ScrollToHash id={id} />
      <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-8">
        <Suspense fallback={<div className="min-h-[240px]" />}>{children}</Suspense>
      </div>
    </section>
  );
}
