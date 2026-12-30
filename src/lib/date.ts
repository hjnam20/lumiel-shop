const day = new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeZone: "Asia/Seoul" });
const time = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: "Asia/Seoul",
});

/** 예: 2026. 12. 30. */
export const formatDay = (value: string) => day.format(new Date(value));

/** 예: 2026년 12월 30일 오전 10:07 */
export const formatTime = (value: string) => time.format(new Date(value));
