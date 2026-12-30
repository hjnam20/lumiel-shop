"use client";

import { useState, useTransition } from "react";
import { refreshPrices } from "@/lib/price-store";

/** 본인 댓글이나 후기를 지웁니다. 입소문이 줄면 가격도 바뀌므로 다시 가져옵니다. */
export function DeleteButton({ onDelete }: { onDelete: () => Promise<boolean> }) {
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
            const deleted = await onDelete();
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
