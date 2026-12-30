"use client";

import { useState, useTransition, type FormEvent } from "react";
import { addReview } from "@/app/products/[slug]/actions";
import { Icon } from "@/components/icons";
import { refreshPrices } from "@/lib/price-store";
import { MAX_REVIEW, RATINGS } from "@/lib/review";

/** 산 회원에게만 보입니다. 후기를 쓰면 양식 대신 안내가 나오고, 후기를 지우면 다시 쓸 수 있습니다. */
export function ReviewBox({ slug, written }: { slug: string; written: boolean }) {
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState("");
  const [problem, setProblem] = useState("");
  const [posted, setPosted] = useState(false);
  const [sending, start] = useTransition();

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    start(async () => {
      const message = await addReview({ slug, rating, body });
      setProblem(message ?? "");
      if (message) return;
      setRating(0);
      setBody("");
      setPosted(true);
      refreshPrices();
    });
  };

  if (written) {
    return (
      <p role="status" className="text-wine empty:hidden">
        {posted && "후기를 올렸습니다. 고맙습니다."}
      </p>
    );
  }

  return (
    <form onSubmit={send} className="flex flex-col gap-5">
      <fieldset>
        <legend className="text-[15px] font-medium">별점</legend>
        <div className="-ml-2.5 flex items-center">
          {RATINGS.map((value) => (
            <label
              key={value}
              className="flex size-11 cursor-pointer items-center justify-center text-wine has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-wine"
            >
              <input
                type="radio"
                name="rating"
                required
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
              />
              <Icon name="star" filled={value <= rating} size={26} />
              <span className="sr-only">{value}점</span>
            </label>
          ))}
          <span aria-hidden className="ml-2 text-[15px] text-muted">
            {rating > 0 ? `${rating}점` : "별을 눌러 주세요"}
          </span>
        </div>
      </fieldset>
      <label className="flex flex-col gap-2">
        <span className="text-[15px] font-medium">후기 ({MAX_REVIEW.toLocaleString("ko-KR")}자까지)</span>
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={4}
          maxLength={MAX_REVIEW}
          required
          className="w-full resize-y border border-[#a9949d] bg-paper p-3.5"
        />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-[14px] text-muted">
          후기로 가격이 내려가면 먼저 산 분들께 차액이 적립됩니다.
        </p>
        <button
          type="submit"
          disabled={sending}
          className="h-[52px] bg-wine px-8 font-medium text-white disabled:cursor-default disabled:bg-[#a9949d]"
        >
          {sending ? "올리고 있습니다" : "후기 올리기"}
        </button>
      </div>
      {problem && !sending && (
        <p role="alert" className="text-[15px] text-wine">
          {problem}
        </p>
      )}
    </form>
  );
}
