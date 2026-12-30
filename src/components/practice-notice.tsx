/** 처음 온 사람이 진짜 가게로 알지 않게 모든 화면 맨 위에 보여 줍니다. 실제로 판매하게 되면 지웁니다. */
export function PracticeNotice() {
  return (
    <p className="bg-ink px-5 py-2 text-center text-[14px] text-balance text-footer-text">
      연습용 쇼핑몰입니다. 실제로 판매·결제·배송하지 않습니다.
    </p>
  );
}
