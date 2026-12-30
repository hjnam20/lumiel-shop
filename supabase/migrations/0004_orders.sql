-- 주문: 배송지를 저장하고, 적립금을 쓰고, 결제가 끝난 회원 주문을 orders에 남깁니다.

-- ───────── 회원의 배송지 (한 사람에 하나) ─────────
create table public.shipping_addresses (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  recipient text not null check (char_length(recipient) between 1 and 40),
  phone text not null check (phone ~ '^0[0-9]{8,10}$'),
  postcode text not null check (postcode ~ '^[0-9]{5}$'),
  address text not null check (char_length(address) between 1 and 200),
  address_detail text not null default '' check (char_length(address_detail) <= 100),
  updated_at timestamptz not null default now()
);
alter table public.shipping_addresses enable row level security;
create policy "내 배송지 보기" on public.shipping_addresses for select to authenticated
  using (user_id = (select auth.uid()));
create policy "내 배송지 저장" on public.shipping_addresses for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "내 배송지 바꾸기" on public.shipping_addresses for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "내 배송지 지우기" on public.shipping_addresses for delete to authenticated
  using (user_id = (select auth.uid()));
revoke all on public.shipping_addresses from public, anon, authenticated;
grant select, insert, update, delete on public.shipping_addresses to authenticated;

-- ───────── 주문서에 적립금 ─────────
-- amount는 실제로 결제할 금액(상품 금액 - 적립금)입니다. 적립금으로 모두 내면 0원이고 결제 키도 없습니다.
alter table public.checkouts
  add column points_used int not null default 0 check (points_used >= 0),
  drop constraint checkouts_amount_check,
  add constraint checkouts_amount_check check (amount > 0 or (amount = 0 and points_used > 0)),
  drop constraint checkouts_check,
  add constraint checkouts_paid_check
    check (status <> 'paid' or (paid_at is not null and (payment_key is not null or amount = 0)));

-- 회원 주문이 어떤 결제에서 나왔는지. 배송지와 결제수단은 checkouts에 있습니다.
alter table public.orders
  add column checkout_no uuid unique references public.checkouts (order_no);

-- 적립금을 쓴 줄은 주문서마다 하나뿐이라, 새로 고침해도 두 번 빠지지 않습니다.
alter table public.point_ledger
  add column checkout_no uuid unique references public.checkouts (order_no);

-- ───────── 결제 승인 직전: 적립금을 먼저 빼 둡니다 ─────────
-- 창을 두 개 열어 같은 적립금을 두 번 쓰는 일을 막습니다.
-- 돌려주는 값: ready(승인해도 됨), paid(이미 끝남), points_short(적립금 부족), not_found
create function public.begin_payment(p_order_no uuid, p_payment_key text default null)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_checkout public.checkouts;
  v_balance int;
begin
  select * into v_checkout from public.checkouts where order_no = p_order_no for update;
  if not found then return 'not_found'; end if;
  if v_checkout.status = 'paid' then return 'paid'; end if;

  if v_checkout.points_used > 0 then
    if v_checkout.user_id is null then return 'points_short'; end if;
    perform pg_advisory_xact_lock(hashtextextended(v_checkout.user_id::text, 0));
    if not exists (select 1 from public.point_ledger where checkout_no = p_order_no) then
      select coalesce(sum(amount), 0) into v_balance
      from public.point_ledger where user_id = v_checkout.user_id;
      if v_balance < v_checkout.points_used then return 'points_short'; end if;
      insert into public.point_ledger (user_id, amount, reason, checkout_no)
      values (v_checkout.user_id, -v_checkout.points_used, 'spend', p_order_no);
    end if;
  end if;

  -- 승인 뒤 저장이 실패해도 어떤 결제인지 찾을 수 있게 결제 키를 적어 둡니다.
  update public.checkouts set payment_key = p_payment_key where order_no = p_order_no;
  return 'ready';
end;
$$;

-- ───────── 결제가 안 됐을 때: 빼 둔 적립금을 돌려줍니다 ─────────
create function public.cancel_payment(p_order_no uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform 1 from public.checkouts
  where order_no = p_order_no and status = 'pending' for update;
  if found then
    delete from public.point_ledger where checkout_no = p_order_no;
  end if;
end;
$$;

-- ───────── 결제가 끝났을 때: 주문을 남깁니다 ─────────
create function public.finish_payment(
  p_order_no uuid,
  p_payment_key text default null,
  p_method text default null,
  p_receipt_url text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_checkout public.checkouts;
  v_order bigint;
begin
  select * into v_checkout from public.checkouts where order_no = p_order_no for update;
  if not found then
    raise exception '주문서가 없습니다: %', p_order_no;
  end if;
  if v_checkout.status = 'paid' then return; end if;

  update public.checkouts
  set status = 'paid', payment_key = p_payment_key, method = p_method,
      receipt_url = p_receipt_url, paid_at = now()
  where order_no = p_order_no;

  -- 비회원 주문은 checkouts에만 남습니다.
  if v_checkout.user_id is null then return; end if;
  perform pg_advisory_xact_lock(hashtextextended(v_checkout.user_id::text, 0));

  insert into public.orders (user_id, subtotal, points_used, total, checkout_no)
  values (v_checkout.user_id, v_checkout.amount + v_checkout.points_used,
          v_checkout.points_used, v_checkout.amount, p_order_no)
  returning id into v_order;

  insert into public.order_items
    (order_id, product_id, variant_id, quantity, unit_price, discount_pct, buzz_at_purchase)
  select v_order, v.product_id, v.id, i.quantity, i."unitPrice", i."discountPct", i.buzz
  from jsonb_to_recordset(v_checkout.items) as i
    (slug text, metal text, size int, quantity int, "unitPrice" int, "discountPct" numeric, buzz int)
  join public.products p on p.slug = i.slug
  join public.product_variants v
    on v.product_id = p.id
   and (v.metal = i.metal or p.material is not null)  -- 진주 목걸이는 소재를 고르지 않음
   and v.ring_size is not distinct from i.size;

  -- 이미 적립금을 뺀 금액으로 결제했으므로, 먼저 빼 둔 줄이 없으면 여기서라도 뺍니다.
  if v_checkout.points_used > 0 then
    insert into public.point_ledger (user_id, amount, reason, order_id, checkout_no)
    values (v_checkout.user_id, -v_checkout.points_used, 'spend', v_order, p_order_no)
    on conflict (checkout_no) do update set order_id = excluded.order_id;
  end if;

  -- 결제하는 사이에 가격이 내려갔으면 그 차액도 바로 적립합니다.
  perform public.refresh_product_buzz(bought.product_id)
  from (
    select distinct product_id from public.order_items where order_id = v_order order by product_id
  ) bought;
end;
$$;

-- 세 함수는 토스페이먼츠에 결제를 확인한 쇼핑몰 서버만 부릅니다.
revoke execute on function public.begin_payment(uuid, text) from public, anon, authenticated;
revoke execute on function public.cancel_payment(uuid) from public, anon, authenticated;
revoke execute on function public.finish_payment(uuid, text, text, text) from public, anon, authenticated;
grant execute on function public.begin_payment(uuid, text) to service_role;
grant execute on function public.cancel_payment(uuid) to service_role;
grant execute on function public.finish_payment(uuid, text, text, text) to service_role;

-- 결제를 확인하지 않고 주문을 만들던 함수는 이제 쓰지 않습니다.
drop function public.place_order(int);
