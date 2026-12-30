/** 여러 회원 화면이 함께 쓰는 입력 칸 */
export const EMAIL = {
  label: "이메일",
  name: "email",
  type: "email",
  autoComplete: "email",
  maxLength: 254,
  required: true,
};

export const NEW_PASSWORD = {
  label: "비밀번호 (8자 이상)",
  name: "password",
  type: "password",
  autoComplete: "new-password",
  minLength: 8,
  maxLength: 72,
  required: true,
};
