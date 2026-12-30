"use client";

import { useActionState, type ComponentProps } from "react";
import type { FormResult } from "@/app/(member)/actions";
import { Field } from "@/components/field";

/** 회원 화면의 입력 양식. 안내 글과 버튼 상태를 함께 다룹니다. */
export function MemberForm({
  action,
  fields,
  next,
  submit,
  notice = "",
  children,
}: {
  action: (previous: FormResult, form: FormData) => Promise<FormResult>;
  fields: (ComponentProps<typeof Field> & { name: string })[];
  /** 끝난 뒤 돌아갈 주소 */
  next?: string;
  submit: string;
  notice?: string;
  children?: React.ReactNode;
}) {
  const [result, send, sending] = useActionState(
    async (previous: FormResult, form: FormData) => {
      const answer = await action(previous, form);
      // 로그인하면 화면을 새로 불러와야 담아 둔 주얼리가 계정에 저장됩니다.
      // 이 양식은 곧 사라질 수 있어서 effect가 아니라 여기서 바로 옮깁니다.
      if (answer.goTo) window.location.assign(answer.goTo);
      return answer;
    },
    {},
  );
  const { goTo, done, values = {} } = result;

  if (done) {
    return (
      <p role="status" className="bg-rose p-5">
        {done}
      </p>
    );
  }

  const busy = sending || Boolean(goTo);
  return (
    <form action={send} className="flex flex-col gap-5">
      {next && <input type="hidden" name="next" value={next} />}
      {fields.map((field) => (
        <Field key={field.name} {...field} defaultValue={values[field.name]} />
      ))}
      {children}
      <button
        type="submit"
        disabled={busy}
        className="mt-2 h-[58px] bg-wine text-[17px] font-medium text-white disabled:cursor-default disabled:bg-[#a9949d]"
      >
        {busy ? "확인하고 있습니다" : submit}
      </button>
      <p role="alert" className="min-h-6 text-[15px] text-wine">
        {sending ? "" : (result.message ?? notice)}
      </p>
    </form>
  );
}
