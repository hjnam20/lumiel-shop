import Link from "next/link";
import { deleteReview } from "@/app/products/[slug]/actions";
import { DeleteButton } from "@/components/product/delete-button";
import { ReviewBox } from "@/components/product/review-box";
import { Stars } from "@/components/product/stars";
import { productHref, type Product } from "@/lib/products";
import { getMember } from "@/lib/server/member";
import { hasBought, readReviews } from "@/lib/server/reviews";

export async function Reviews({ product }: { product: Product }) {
  const member = await getMember();
  const [reviews, bought] = await Promise.all([
    readReviews(product.slug),
    member !== null && hasBought(member.id, product.slug),
  ]);
  const average = reviews.reduce((sum, { rating }) => sum + rating, 0) / reviews.length;

  return (
    <>
      {bought ? (
        <ReviewBox slug={product.slug} written={reviews.some(({ mine }) => mine)} />
      ) : (
        <p>
          이 주얼리를 산 회원만 후기를 쓸 수 있습니다.
          {!member && (
            <>
              {" "}
              <Link
                href={`/login?next=${encodeURIComponent(`${productHref(product)}#reviews`)}`}
                className="font-medium text-wine underline underline-offset-4"
              >
                로그인
              </Link>
            </>
          )}
        </p>
      )}
      {reviews.length === 0 ? (
        <p className="border-t border-line pt-6 text-muted">아직 후기가 없습니다.</p>
      ) : (
        <div className="flex flex-col gap-4">
          <p>
            후기 {reviews.length}개, 평균{" "}
            <span className="font-medium text-wine">{Number(average.toFixed(1))}점</span>
          </p>
          <ul className="border-b border-line">
            {reviews.map(({ productId, nickname, rating, body, date, createdAt, mine }) => (
              <li
                key={`${createdAt}-${nickname}`}
                className="flex flex-col gap-1.5 border-t border-line py-5"
              >
                <div className="flex min-h-11 items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-3">
                    <Stars rating={rating} />
                    <span className="font-medium">{nickname}</span>
                    <span className="text-[14px] text-muted">{date}</span>
                  </div>
                  {mine && <DeleteButton onDelete={deleteReview.bind(null, productId)} />}
                </div>
                <p className="break-words whitespace-pre-wrap">{body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
