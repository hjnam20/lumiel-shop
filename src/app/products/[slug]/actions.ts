"use server";

import { updateTag } from "next/cache";
import { MAX_COMMENT } from "@/lib/comment";
import { getMember } from "@/lib/server/member";
import { PRICES_TAG } from "@/lib/server/prices";
import { sessionClient } from "@/lib/server/supabase";

/** 실패하면 쓰던 글을 돌려줘서 다시 쓰지 않게 합니다. */
export type CommentResult = { message?: string; body?: string };

export async function addComment(_: CommentResult, form: FormData): Promise<CommentResult> {
  // 브라우저는 줄바꿈을 두 글자로 보내므로, 화면에서 센 글자 수와 같게 맞춥니다.
  const body = String(form.get("body") ?? "").replaceAll("\r\n", "\n").trim();
  if (!body) return { message: "댓글을 적어 주세요." };
  if (body.length > MAX_COMMENT) {
    return { message: `댓글은 ${MAX_COMMENT}자까지 쓸 수 있습니다.`, body };
  }
  const member = await getMember();
  if (!member) return { message: "로그인이 끝났습니다. 다시 로그인해 주세요.", body };

  const supabase = await sessionClient();
  const product = await supabase
    .from("products")
    .select("id")
    .eq("slug", String(form.get("slug") ?? ""))
    .maybeSingle<{ id: number }>();
  const { error } = product.data
    ? await supabase
        .from("comments")
        .insert({ user_id: member.id, product_id: product.data.id, body })
    : product;
  if (error || !product.data) {
    console.error("댓글을 저장하지 못했습니다:", error);
    return { message: "댓글을 저장하지 못했습니다. 잠시 뒤 다시 눌러 주세요.", body };
  }
  updateTag(PRICES_TAG);
  return {};
}

/** 본인 댓글만 지워집니다. 남의 댓글은 데이터베이스도 막습니다. */
export async function deleteComment(id: number): Promise<boolean> {
  const member = await getMember();
  if (!member || !Number.isSafeInteger(id)) return false;
  const { error } = await (await sessionClient())
    .from("comments")
    .delete()
    .eq("id", id)
    .eq("user_id", member.id);
  if (error) {
    console.error("댓글을 지우지 못했습니다:", error);
    return false;
  }
  updateTag(PRICES_TAG);
  return true;
}
