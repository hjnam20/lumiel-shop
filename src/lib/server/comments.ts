import "server-only";

import { getMember } from "@/lib/server/member";
import { sessionClient } from "@/lib/server/supabase";

export type Comment = { id: number; nickname: string; body: string; date: string; mine: boolean };

/** 최근 댓글부터 100개 */
export async function readComments(slug: string): Promise<Comment[]> {
  const [member, supabase] = await Promise.all([getMember(), sessionClient()]);
  const { data, error } = await supabase
    .from("comments")
    .select("id, body, created_at, user_id, profiles!inner(nickname), products!inner(slug)")
    .eq("products.slug", slug)
    .order("created_at", { ascending: false })
    .limit(100)
    .overrideTypes<
      {
        id: number;
        body: string;
        created_at: string;
        user_id: string;
        profiles: { nickname: string };
      }[],
      { merge: false }
    >();
  if (error) throw new Error(`댓글을 읽지 못했습니다: ${error.message}`);

  const day = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });
  return data.map((row) => ({
    id: row.id,
    nickname: row.profiles.nickname,
    body: row.body,
    date: day.format(new Date(row.created_at)),
    mine: row.user_id === member?.id,
  }));
}
