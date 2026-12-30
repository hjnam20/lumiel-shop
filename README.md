# LUMIEL

좋아요와 댓글이 모일수록 가격이 내려가는 주얼리 쇼핑몰입니다. 연습용이라 실제로 결제되거나 배송되지 않고, 상품 크기와 배송 조건은 지어낸 예시입니다.

**바로 보기: https://lumiel-shop.vercel.app**

## 할 수 있는 것

- **입소문 할인**: 좋아요 하나에 0.5%, 댓글을 쓴 한 사람마다 1%, 산 사람의 후기 하나에 2.5%씩, 최대 30%까지 내려갑니다. 먼저 산 회원에게는 차액이 적립됩니다.
- **가상 시착**: 그림 모델이나 내 사진에 주얼리를 올려 봅니다.
- **회원**: 가입하면 장바구니와 찜이 계정에 저장됩니다. 탈퇴하면 계정과 개인정보가 모두 지워집니다.
- **결제**: 토스페이먼츠 테스트 결제로 주문까지 이어집니다. 회원은 배송지를 저장하고 적립금을 쓸 수 있습니다.
- **구매 후**: 주문 내역과 적립금 내역을 보고, 산 주얼리에 별점과 후기를 남깁니다.

## 만든 도구

Next.js, React, TypeScript, Tailwind CSS, Supabase, 토스페이먼츠, Vercel

## 내 컴퓨터에서 실행하기

1. `npm install`
2. 새 Supabase 프로젝트에 `supabase/migrations`의 파일을 번호 순서대로 실행합니다.
3. 프로젝트 폴더에 `.env.local`을 만들고 본인의 키를 넣습니다.

   ```
   NEXT_PUBLIC_TOSS_CLIENT_KEY=
   TOSS_SECRET_KEY=
   SUPABASE_URL=
   SUPABASE_PUBLISHABLE_KEY=
   SUPABASE_SECRET_KEY=
   ```

4. `npm run dev`를 실행하고 http://localhost:3000 을 엽니다.
