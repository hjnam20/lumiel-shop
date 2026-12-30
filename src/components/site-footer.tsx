// 연습용이라 지어낸 예시입니다. 실제로 판매하려면 진짜 조건으로 바꾸고, 상호·대표자·사업자등록번호·통신판매업신고번호·
// 주소·연락처도 여기에 적어야 합니다.
const POLICIES = [
  { title: "배송", text: "예시: 결제 뒤 2~3일, 배송비 무료" },
  { title: "교환·반품", text: "예시: 받은 날부터 7일 안에 신청" },
  { title: "보증·수리", text: "예시: 1년 무상 수리" },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-footer-text">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-14 px-5 pt-16 pb-12 md:px-10">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-12 gap-y-8">
          <span className="font-mark text-[30px] leading-[1.2] tracking-[0.2em]">LUMIEL</span>
          {POLICIES.map(({ title, text }) => (
            <div key={title} className="flex flex-col gap-1.5">
              <h2 className="font-medium">{title}</h2>
              <p className="text-[15px] text-footer-muted">{text}</p>
            </div>
          ))}
        </div>
        <p className="border-t border-footer-text/20 pt-6 text-[14px] text-footer-muted">
          웹 개발을 배우며 만든 연습용 쇼핑몰입니다. 가게와 상품, 정책은 모두 지어낸 것이고 결제는 토스페이먼츠의 테스트
          환경에서만 됩니다.
        </p>
      </div>
    </footer>
  );
}
