"use server";

import { updateTag } from "next/cache";
import { logout } from "@/app/(member)/actions";
import { eraseBuyer } from "@/lib/server/checkouts";
import { getMember } from "@/lib/server/member";
import { PRICES_TAG } from "@/lib/server/prices";
import { adminClient, publicClient } from "@/lib/server/supabase";
import { deleteAddress, saveAddress } from "@/lib/server/wallet";
import { cleanAddress, type Address } from "@/lib/shipping";

/** 잘못된 점을 돌려줍니다. 잘 끝났으면 null입니다. */
export async function saveMyAddress(input: Address): Promise<string | null> {
  const address = cleanAddress(input);
  if (!address) return "받는 분과 배송지를 다시 확인해 주세요.";
  return change((memberId) => saveAddress(memberId, address));
}

export async function deleteMyAddress(): Promise<string | null> {
  return change(deleteAddress);
}

/** 비밀번호를 확인한 뒤 본인 계정과 개인정보를 모두 지웁니다. 되돌릴 수 없습니다. */
export async function leave(password: string): Promise<string | null> {
  const member = await getMember();
  if (!member) return "로그인이 끝났습니다. 다시 로그인해 주세요.";

  const checked = await publicClient().auth.signInWithPassword({
    email: member.email,
    password: String(password),
  });
  if (checked.data.user?.id !== member.id) {
    if (checked.error?.code === "over_request_rate_limit") {
      return "너무 자주 시도했습니다. 잠시 뒤 다시 시도해 주세요.";
    }
    return "비밀번호가 맞지 않습니다.";
  }

  try {
    // 계정을 먼저 지우면 어느 주문서가 이 회원의 것인지 알 수 없게 되므로, 주문서부터 지웁니다.
    await eraseBuyer(member.id);
    const { error } = await adminClient().auth.admin.deleteUser(member.id);
    if (error) throw error;
  } catch (error) {
    console.error("탈퇴를 처리하지 못했습니다:", error);
    return "탈퇴를 처리하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
  }
  // 이 회원의 좋아요, 댓글, 후기가 함께 지워져 가격이 바뀝니다.
  updateTag(PRICES_TAG);
  await logout();
  return null;
}

async function change(run: (memberId: string) => Promise<void>): Promise<string | null> {
  const member = await getMember();
  if (!member) return "로그인이 끝났습니다. 다시 로그인해 주세요.";
  try {
    await run(member.id);
    return null;
  } catch (error) {
    console.error(error);
    return "처리하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
  }
}
