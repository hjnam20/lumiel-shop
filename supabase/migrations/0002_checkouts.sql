-- 결제 중인 주문서. 결제를 시작하기 전에 금액을 적어 두고, 토스페이먼츠가 알려 준 금액과 비교한 뒤에만 승인합니다.
-- 로그인 기능이 생기기 전까지 비회원 주문은 여기에만 남습니다. 회원 주문·적립금(orders)과는 아직 연결하지 않았습니다.
create table public.checkouts (
  order_no uuid primary key default gen_random_uuid(),   -- 토스페이먼츠에 보내는 주문번호(orderId)
  status text not null default 'pending' check (status in ('pending', 'paid')),
  order_name text not null check (char_length(order_name) between 1 and 100),
  items jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) > 0),
  amount int not null check (amount > 0),
  recipient text not null check (char_length(recipient) between 1 and 40),
  phone text not null check (phone ~ '^0[0-9]{8,10}$'),
  postcode text not null check (postcode ~ '^[0-9]{5}$'),
  address text not null check (char_length(address) between 1 and 200),
  address_detail text not null default '' check (char_length(address_detail) <= 100),
  memo text not null default '' check (char_length(memo) <= 100),
  payment_key text unique check (char_length(payment_key) <= 200),
  method text,
  receipt_url text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  check (status <> 'paid' or (payment_key is not null and paid_at is not null))
);
create index checkouts_created_idx on public.checkouts (created_at desc);

-- 이름과 주소가 들어 있어 브라우저에서는 읽을 수도 쓸 수도 없습니다. 쇼핑몰 서버만 씁니다.
alter table public.checkouts enable row level security;
revoke all on public.checkouts from public, anon, authenticated;
grant select, insert, update on public.checkouts to service_role;
