"use server";

import { cookies, headers } from "next/headers";
import { safePath } from "@/lib/safe-path";
import { MY_ORDER, MY_ORDER_PATH } from "@/lib/server/my-order";
import { adminClient, sessionClient } from "@/lib/server/supabase";

export type FormResult = {
  /** 잘못된 점 */
  message?: string;
  /** 양식 대신 보여 줄 안내 */
  done?: string;
  /** 다음에 열 주소 */
  goTo?: string;
  /** 다시 채워 줄 값. 비밀번호는 넣지 않습니다. */
  values?: Record<string, string>;
};

const MIN_PASSWORD = 8;

export async function login(_: FormResult, form: FormData): Promise<FormResult> {
  const email = text(form, "email");
  const values = { email };
  const password = secret(form);
  if (!email || !password) return { message: "이메일과 비밀번호를 적어 주세요.", values };

  const supabase = await sessionClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { message: explain(error), values };
  return { goTo: safePath(form.get("next")) };
}

export async function signUp(_: FormResult, form: FormData): Promise<FormResult> {
  const email = text(form, "email");
  const nickname = text(form, "nickname");
  const values = { email, nickname };
  const password = secret(form);
  if (!email) return { message: "이메일을 적어 주세요.", values };
  if (nickname.length < 1 || nickname.length > 20) {
    return { message: "별명은 20자까지 적을 수 있습니다.", values };
  }
  if (password.length < MIN_PASSWORD) {
    return { message: `비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.`, values };
  }
  if (form.get("agree") !== "on") {
    return { message: "개인정보 수집·이용에 동의해야 가입할 수 있습니다.", values };
  }

  // 메일 확인 없이 바로 가입됩니다. 다시 확인을 받으려면 createUser 대신 auth.signUp을 쓰면 됩니다.
  const created = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nickname },
  });
  if (created.error) return { message: explain(created.error), values };

  const { error } = await (await sessionClient()).auth.signInWithPassword({ email, password });
  if (error) return { message: "가입했습니다. 로그인 화면에서 로그인해 주세요.", values };
  return { goTo: safePath(form.get("next")) };
}

export async function requestReset(_: FormResult, form: FormData): Promise<FormResult> {
  const email = text(form, "email");
  if (!email) return { message: "이메일을 적어 주세요." };

  const supabase = await sessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${(await headers()).get("origin") ?? ""}/auth/confirm`,
  });
  if (error) return { message: explain(error), values: { email } };
  return {
    done: `${email} 주소로 가입한 계정이 있으면 메일이 갑니다. 이 브라우저에서 메일의 링크를 누르고 새 비밀번호를 정해 주세요.`,
  };
}

export async function changePassword(_: FormResult, form: FormData): Promise<FormResult> {
  const password = secret(form);
  if (password.length < MIN_PASSWORD) {
    return { message: `비밀번호는 ${MIN_PASSWORD}자 이상이어야 합니다.` };
  }
  const supabase = await sessionClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { message: explain(error) };
  return { goTo: "/account" };
}

/** 이 기기에서만 로그아웃합니다. */
export async function logout() {
  const supabase = await sessionClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error(error);
  // 다음에 쓰는 사람이 주문 완료 화면에서 배송지를 볼 수 없게 합니다.
  (await cookies()).delete({ name: MY_ORDER, path: MY_ORDER_PATH });
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

// 비밀번호는 앞뒤 빈칸도 그대로 둡니다.
const secret = (form: FormData) => String(form.get("password") ?? "");

function explain({ code, message }: { code?: string; message: string }): string {
  switch (code) {
    case "invalid_credentials":
      return "이메일 또는 비밀번호가 맞지 않습니다.";
    case "email_not_confirmed":
      return "아직 이메일 확인이 끝나지 않았습니다. 가입할 때 받은 메일의 링크를 눌러 주세요.";
    case "email_exists":
    case "user_already_exists":
      return "이미 가입한 이메일입니다. 로그인해 주세요.";
    case "email_address_invalid":
    case "validation_failed":
      return "이메일 주소를 다시 확인해 주세요.";
    case "email_address_not_authorized":
      return "이 주소로는 아직 메일을 보낼 수 없습니다.";
    case "weak_password":
      return "더 길거나 추측하기 어려운 비밀번호로 정해 주세요.";
    case "same_password":
      return "지금 쓰는 비밀번호와 다르게 정해 주세요.";
    case "over_email_send_rate_limit":
      return "메일을 너무 자주 보냈습니다. 한 시간 뒤에 다시 시도해 주세요.";
    case "over_request_rate_limit":
      return "너무 자주 시도했습니다. 잠시 뒤 다시 시도해 주세요.";
    default:
      console.error("로그인 처리 오류:", code, message);
      return "처리하지 못했습니다. 잠시 뒤 다시 시도해 주세요.";
  }
}
