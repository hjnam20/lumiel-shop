"use client";

import Link from "next/link";
import { Icon } from "@/components/icons";
import { useIsMember, useLiked } from "@/lib/browser-store";
import { usePrices } from "@/lib/price-store";
import { percent } from "@/lib/prices";
import { productHref, type Product } from "@/lib/products";

/** 좋아요, 댓글, 후기가 가격을 얼마나 내렸는지 보여 주고, 여기서 바로 좋아요를 누르게 합니다. */
export function BuzzPanel({ product }: { product: Product }) {
  const price = usePrices()[product.slug];
  const { liked, toggleLike } = useLiked();
  const isMember = useIsMember();
  const isLiked = liked.includes(product.slug);

  const parts = [
    { term: "시작 할인", pct: price.startPct },
    { term: `좋아요 ${price.likes}개`, pct: price.likes * price.pctPer.like },
    { term: `댓글 ${price.commenters}명`, pct: price.commenters * price.pctPer.comment },
    { term: `후기 ${price.reviews}개`, pct: price.reviews * price.pctPer.review },
  ].filter(({ pct }) => pct > 0);

  return (
    <section aria-labelledby="buzz-title" className="flex flex-col gap-4 bg-rose p-5 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 id="buzz-title" className="text-[17px] font-medium">
          입소문 할인
        </h2>
        <p className="text-[15px]">
          지금 <span className="font-medium text-wine">{percent(price.discountPct)}</span>, 최대{" "}
          {percent(price.maxPct)}
        </p>
      </div>
      <div aria-hidden className="h-1.5 bg-line-strong">
        <div
          className="h-full bg-wine transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${(price.discountPct / price.maxPct) * 100}%` }}
        />
      </div>
      {parts.length > 0 && (
        <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {parts.map(({ term, pct }) => (
            <div key={term} className="flex gap-1.5">
              <dt className="text-muted">{term}</dt>
              <dd>{percent(pct)}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-[15px]">
        {price.discountPct >= price.maxPct
          ? "가장 낮은 가격까지 내려왔습니다."
          : `좋아요 하나에 ${percent(price.pctPer.like)}, 댓글을 쓴 한 사람마다 ${percent(price.pctPer.comment)}, 산 사람의 후기 하나에 ${percent(price.pctPer.review)}씩 가격이 내려갑니다.`}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => toggleLike(product.slug)}
          aria-pressed={isLiked}
          className="flex h-[52px] items-center justify-center gap-2 border border-wine bg-paper font-medium text-wine"
        >
          <Icon name="heart" filled={isLiked} />
          좋아요
        </button>
        <a
          href="#comments"
          className="flex h-[52px] items-center justify-center border border-wine bg-paper font-medium text-wine"
        >
          댓글 쓰기
        </a>
      </div>
      {isLiked && !isMember && (
        <p role="status" className="text-[15px]">
          찜해 두었습니다.{" "}
          <Link
            href={`/login?next=${encodeURIComponent(productHref(product))}`}
            className="font-medium text-wine underline underline-offset-4"
          >
            로그인
          </Link>
          하면 할인에도 더해집니다.
        </p>
      )}
    </section>
  );
}
