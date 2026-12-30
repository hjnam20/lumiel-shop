"use client";

import { useActionState, useState, useTransition } from "react";
import {
  addComment,
  deleteComment,
  type CommentResult,
} from "@/app/products/[slug]/actions";
import { MAX_COMMENT } from "@/lib/comment";
import { refreshPrices } from "@/lib/price-store";

export function CommentForm({ slug }: { slug: string }) {
  const [result, send, sending] = useActionState(
    async (previous: CommentResult, form: FormData) => {
      const answer = await addComment(previous, form);
      if (!answer.message) refreshPrices();
      return answer;
    },
    {},
  );
  return (
    <form action={send} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-medium">댓글 ({MAX_COMMENT}자까지)</span>
        <textarea
          name="body"
          rows={3}
          maxLength={MAX_COMMENT}
          defaultValue={result.body}
          required
          className="w-full resize-y border border-[#a9949d] bg-paper p-3.5"
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-[14px] text-muted">
          댓글을 여러 번 써도 할인은 한 사람에 한 번만 더해집니다.
        </p>
        <button
          type="submit"
          disabled={sending}
          className="h-[52px] bg-wine px-8 font-medium text-white disabled:cursor-default disabled:bg-[#a9949d]"
        >
          {sending ? "올리고 있습니다" : "댓글 올리기"}
        </button>
      </div>
      {result.message && !sending && (
        <p role="alert" className="text-[15px] text-wine">
          {result.message}
        </p>
      )}
    </form>
  );
}

export function DeleteComment({ id }: { id: number }) {
  const [busy, start] = useTransition();
  const [failed, setFailed] = useState(false);
  return (
    <span className="flex flex-none items-center gap-3 text-[14px]">
      {failed && <span role="alert">지우지 못했습니다.</span>}
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          start(async () => {
            const deleted = await deleteComment(id);
            setFailed(!deleted);
            if (deleted) refreshPrices();
          })
        }
        className="h-11 text-wine disabled:cursor-default disabled:opacity-60"
      >
        지우기
      </button>
    </span>
  );
}
