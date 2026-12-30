import Link from "next/link";
import { deleteComment } from "@/app/products/[slug]/actions";
import { CommentForm } from "@/components/product/comment-form";
import { DeleteButton } from "@/components/product/delete-button";
import { productHref, type Product } from "@/lib/products";
import { readComments } from "@/lib/server/comments";
import { getMember } from "@/lib/server/member";

export async function Comments({ product }: { product: Product }) {
  const [member, comments] = await Promise.all([getMember(), readComments(product.slug)]);
  return (
    <>
      {member ? (
        <CommentForm slug={product.slug} />
      ) : (
        <p>
          <Link
            href={`/login?next=${encodeURIComponent(`${productHref(product)}#comments`)}`}
            className="font-medium text-wine underline underline-offset-4"
          >
            로그인
          </Link>
          하면 댓글을 쓸 수 있습니다.
        </p>
      )}
      {comments.length === 0 ? (
        <p className="border-t border-line pt-6 text-muted">아직 댓글이 없습니다.</p>
      ) : (
        <ul className="border-b border-line">
          {comments.map(({ id, nickname, body, date, mine }) => (
            <li key={id} className="flex flex-col gap-1.5 border-t border-line py-5">
              <div className="flex min-h-11 items-center justify-between gap-4">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-medium">{nickname}</span>
                  <span className="text-[14px] text-muted">{date}</span>
                </p>
                {mine && <DeleteButton onDelete={deleteComment.bind(null, id)} />}
              </div>
              <p className="break-words whitespace-pre-wrap">{body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
