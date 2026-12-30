// 대괄호로 적힌 곳은 실제 가게 정보로 바꿔 주세요.
const POLICIES = [
  { title: "배송", text: "[배송 기간과 배송비]" },
  { title: "교환·반품", text: "[교환·반품 기간과 조건]" },
  { title: "보증·수리", text: "[보증 기간과 수리 정책]" },
];

const BUSINESS_INFO = [
  "상호 [상호명] · 대표 [대표자명] · 사업자등록번호 [000-00-00000] · 통신판매업신고 [신고번호]",
  "주소 [사업장 주소] · 고객센터 [전화번호] · 이메일 [이메일 주소]",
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
        <div className="flex flex-col gap-1 border-t border-footer-text/20 pt-6 text-[14px] text-footer-muted">
          {BUSINESS_INFO.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>
    </footer>
  );
}
