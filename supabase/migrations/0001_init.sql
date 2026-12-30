-- LUMIEL: 입소문(좋아요·댓글·후기)이 모일수록 가격이 내려가는 쇼핑몰

-- ───────── 할인 규칙 (이 한 줄만 바꾸면 규칙이 바뀜) ─────────
create table public.shop_settings (
  id boolean primary key default true check (id),
  like_points int not null default 1,          -- 좋아요 1개 = 1점
  comment_points int not null default 2,       -- 댓글 단 사람 1명 = 2점
  review_points int not null default 5,        -- 후기 1개 = 5점
  pct_per_point numeric(4,2) not null default 0.5  -- 1점당 할인율(%)
);
insert into public.shop_settings default values;

-- ───────── 회원 별명 ─────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  created_at timestamptz not null default now()
);

-- ───────── 상품 ─────────
create table public.products (
  id int generated always as identity primary key,
  slug text not null unique,
  name text not null,
  description text not null,
  kind text not null check (kind in ('ring', 'necklace', 'earring', 'bracelet')),
  art text not null,
  metal text not null check (metal in ('gold', 'silver', 'rose')),  -- 제품 사진에 나온 대표 소재 색상
  material text,                                -- 소재를 따로 부를 때만 (예: 담수 진주). 비어 있으면 metal 이름을 씀
  tryon_key text not null,
  base_price int not null check (base_price > 0),
  max_discount_pct numeric(4,1) not null default 30 check (max_discount_pct between 0 and 90),
  base_buzz int not null default 0 check (base_buzz >= 0),  -- 연습용 가상 입소문 점수
  like_count int not null default 0,
  commenter_count int not null default 0,
  review_count int not null default 0,
  sort_order int not null default 0
);

-- ───────── 고를 수 있는 옵션: 소재 색상 · 반지 호수 (한 줄 = 살 수 있는 조합 하나) ─────────
create table public.product_variants (
  id int generated always as identity primary key,
  product_id int not null references public.products (id) on delete cascade,
  metal text not null check (metal in ('gold', 'silver', 'rose')),
  ring_size int check (ring_size between 1 and 30),  -- 반지만 씀. 나머지 상품은 비워 둠
  unique nulls not distinct (product_id, metal, ring_size),
  unique (id, product_id)                       -- 주문에 적힌 옵션과 상품이 어긋나지 않게 묶는 용도
);

-- ───────── 입소문: 좋아요 · 댓글 · 후기 ─────────
create table public.likes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id int not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index likes_product_idx on public.likes (product_id);

create table public.comments (
  id bigint generated always as identity primary key,
  product_id int not null references public.products (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  created_at timestamptz not null default now()
);
create index comments_product_idx on public.comments (product_id, created_at desc);
create index comments_user_idx on public.comments (user_id);

create table public.reviews (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id int not null references public.products (id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index reviews_product_idx on public.reviews (product_id, created_at desc);

-- ───────── 장바구니 · 주문 · 적립금 ─────────
create table public.cart_items (
  user_id uuid not null references public.profiles (id) on delete cascade,
  variant_id int not null references public.product_variants (id) on delete cascade,
  quantity int not null default 1 check (quantity between 1 and 10),
  created_at timestamptz not null default now(),
  primary key (user_id, variant_id)             -- 같은 반지도 호수나 소재가 다르면 따로 담김
);
create index cart_items_variant_idx on public.cart_items (variant_id);

create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  subtotal int not null default 0,
  points_used int not null default 0,
  total int not null default 0,
  created_at timestamptz not null default now()
);
create index orders_user_idx on public.orders (user_id, created_at desc);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id int not null references public.products (id),
  variant_id int not null,                      -- 산 소재 색상과 호수
  quantity int not null check (quantity > 0),
  unit_price int not null,                      -- 살 때의 가격
  discount_pct numeric(4,1) not null,           -- 살 때의 할인율
  buzz_at_purchase int not null,                -- 살 때의 입소문 점수
  credited_per_unit int not null default 0,     -- 구매 뒤 가격이 내려가 적립금으로 돌려준 금액(1개당)
  foreign key (variant_id, product_id) references public.product_variants (id, product_id)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index order_items_variant_idx on public.order_items (variant_id, product_id);

create table public.point_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  amount int not null,                          -- +는 적립, -는 사용
  reason text not null check (reason in ('price_drop', 'spend')),
  order_id bigint references public.orders (id) on delete cascade,
  order_item_id bigint references public.order_items (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index point_ledger_user_idx on public.point_ledger (user_id, created_at desc);
create index point_ledger_order_idx on public.point_ledger (order_id);
create index point_ledger_order_item_idx on public.point_ledger (order_item_id);

-- ───────── 가격 계산은 이 뷰 한 곳에서 ─────────
create view public.products_with_price
with (security_invoker = true) as
select
  p.id, p.slug, p.name, p.description, p.kind, p.art, p.metal, p.material, p.tryon_key,
  p.base_price, p.max_discount_pct, p.sort_order,
  p.like_count, p.commenter_count, p.review_count,
  s.buzz,
  d.discount_pct,
  (floor(p.base_price * (100 - d.discount_pct) / 100 / 100) * 100)::int as price,  -- 100원 단위로 내림
  st.like_points, st.comment_points, st.review_points, st.pct_per_point
from public.products p
cross join public.shop_settings st
cross join lateral (
  select p.base_buzz
       + p.like_count * st.like_points
       + p.commenter_count * st.comment_points
       + p.review_count * st.review_points as buzz
) s
cross join lateral (
  select least(p.max_discount_pct, s.buzz * st.pct_per_point)::numeric(4,1) as discount_pct
) d;

-- ───────── 입소문이 바뀔 때: 점수 다시 세고, 먼저 산 사람에게 차액을 적립금으로 ─────────
create function public.refresh_product_buzz(p_product_id int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_price int;
begin
  -- 같은 상품에 동시에 여러 반응이 와도 하나씩 처리
  perform 1 from public.products where id = p_product_id for update;

  update public.products p set
    like_count = (select count(*) from public.likes l where l.product_id = p.id),
    commenter_count = (select count(distinct c.user_id) from public.comments c where c.product_id = p.id),
    review_count = (select count(*) from public.reviews r where r.product_id = p.id)
  where p.id = p_product_id;

  select price into v_price from public.products_with_price where id = p_product_id;

  -- 산 가격보다 지금 가격이 더 낮아졌으면, 아직 돌려주지 않은 만큼만 적립
  with due as (
    update public.order_items oi
    set credited_per_unit = oi.unit_price - v_price
    from (
      select id, credited_per_unit as old_credit
      from public.order_items
      where product_id = p_product_id
        and unit_price - v_price > credited_per_unit
      for update
    ) prev
    where oi.id = prev.id
    returning oi.id, oi.order_id, oi.quantity, oi.credited_per_unit - prev.old_credit as delta
  )
  insert into public.point_ledger (user_id, amount, reason, order_id, order_item_id)
  select o.user_id, due.delta * due.quantity, 'price_drop', due.order_id, due.id
  from due
  join public.orders o on o.id = due.order_id;
end;
$$;

create function public.on_buzz_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform public.refresh_product_buzz(old.product_id);
  else
    perform public.refresh_product_buzz(new.product_id);
  end if;
  return null;
end;
$$;

create trigger likes_buzz after insert or delete on public.likes
  for each row execute function public.on_buzz_change();
create trigger comments_buzz after insert or delete on public.comments
  for each row execute function public.on_buzz_change();
create trigger reviews_buzz after insert or delete on public.reviews
  for each row execute function public.on_buzz_change();

-- ───────── 가입하면 별명 자동 생성 ─────────
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'nickname'), 20), ''), '회원')
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── 주문: 가격은 브라우저가 아니라 여기서 다시 계산 ─────────
create function public.place_order(p_use_points int default 0)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_order bigint;
  v_subtotal int;
  v_balance int;
  v_use int;
begin
  if v_user is null then
    raise exception '로그인이 필요합니다' using errcode = '28000';
  end if;

  -- 같은 사람이 동시에 두 번 결제해 적립금을 두 번 쓰는 일을 막음
  perform pg_advisory_xact_lock(hashtextextended(v_user::text, 0));

  insert into public.orders (user_id) values (v_user) returning id into v_order;

  -- 장바구니에서 꺼낸 것만 주문에 넣음 (주문하는 순간 다른 창에서 담은 상품이 사라지지 않게)
  with moved as (
    delete from public.cart_items where user_id = v_user
    returning variant_id, quantity
  )
  insert into public.order_items
    (order_id, product_id, variant_id, quantity, unit_price, discount_pct, buzz_at_purchase)
  select v_order, v.product_id, v.id, m.quantity, pp.price, pp.discount_pct, pp.buzz
  from moved m
  join public.product_variants v on v.id = m.variant_id
  join public.products_with_price pp on pp.id = v.product_id;

  if not found then
    raise exception '장바구니가 비어 있습니다' using errcode = 'P0001';
  end if;

  select coalesce(sum(unit_price * quantity), 0) into v_subtotal
  from public.order_items where order_id = v_order;

  select coalesce(sum(amount), 0) into v_balance
  from public.point_ledger where user_id = v_user;

  v_use := greatest(0, least(coalesce(p_use_points, 0), v_balance, v_subtotal));

  update public.orders
  set subtotal = v_subtotal, points_used = v_use, total = v_subtotal - v_use
  where id = v_order;

  if v_use > 0 then
    insert into public.point_ledger (user_id, amount, reason, order_id)
    values (v_user, -v_use, 'spend', v_order);
  end if;

  return v_order;
end;
$$;

create function public.point_balance()
returns int
language sql
stable
set search_path = ''
as $$
  select coalesce(sum(amount), 0)::int
  from public.point_ledger
  where user_id = (select auth.uid());
$$;

-- ───────── 권한: 누가 무엇을 할 수 있나 ─────────
alter table public.shop_settings enable row level security;
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.likes enable row level security;
alter table public.comments enable row level security;
alter table public.reviews enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.point_ledger enable row level security;

-- 누구나 읽기
create policy "누구나 규칙 보기" on public.shop_settings for select using (true);
create policy "누구나 별명 보기" on public.profiles for select using (true);
create policy "누구나 상품 보기" on public.products for select using (true);
create policy "누구나 옵션 보기" on public.product_variants for select using (true);
create policy "누구나 댓글 보기" on public.comments for select using (true);
create policy "누구나 후기 보기" on public.reviews for select using (true);

-- 좋아요: 본인 것만 보고, 누르고, 취소
create policy "내 좋아요 보기" on public.likes for select to authenticated
  using (user_id = (select auth.uid()));
create policy "좋아요 누르기" on public.likes for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "좋아요 취소" on public.likes for delete to authenticated
  using (user_id = (select auth.uid()));

-- 댓글: 본인 이름으로 쓰고, 본인 것만 삭제
create policy "댓글 쓰기" on public.comments for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "내 댓글 삭제" on public.comments for delete to authenticated
  using (user_id = (select auth.uid()));

-- 후기: 산 사람만, 상품당 1개
create policy "산 사람만 후기 쓰기" on public.reviews for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.order_items oi
      join public.orders o on o.id = oi.order_id
      where o.user_id = (select auth.uid())
        and oi.product_id = reviews.product_id
    )
  );
create policy "내 후기 삭제" on public.reviews for delete to authenticated
  using (user_id = (select auth.uid()));

-- 장바구니: 본인 것만
create policy "내 장바구니 보기" on public.cart_items for select to authenticated
  using (user_id = (select auth.uid()));
create policy "장바구니 담기" on public.cart_items for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "장바구니 수량 바꾸기" on public.cart_items for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "장바구니 빼기" on public.cart_items for delete to authenticated
  using (user_id = (select auth.uid()));

-- 주문 · 적립금: 본인 것 읽기만 (쓰기는 place_order 함수와 트리거만)
create policy "내 주문 보기" on public.orders for select to authenticated
  using (user_id = (select auth.uid()));
create policy "내 주문 상품 보기" on public.order_items for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.user_id = (select auth.uid())
  ));
create policy "내 적립금 보기" on public.point_ledger for select to authenticated
  using (user_id = (select auth.uid()));

-- 테이블 권한을 필요한 만큼만
revoke all on all tables in schema public from anon, authenticated;
grant select on public.shop_settings, public.profiles, public.products,
  public.product_variants, public.products_with_price, public.comments, public.reviews to anon, authenticated;
grant select, insert, delete on public.likes to authenticated;
grant insert, delete on public.comments, public.reviews to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select on public.orders, public.order_items, public.point_ledger to authenticated;

-- 함수 권한: 내부용 함수는 밖에서 부를 수 없게
revoke execute on function public.refresh_product_buzz(int) from public, anon, authenticated;
revoke execute on function public.on_buzz_change() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.place_order(int) from public, anon;
revoke execute on function public.point_balance() from public, anon;
grant execute on function public.place_order(int) to authenticated;
grant execute on function public.point_balance() to authenticated;

-- ───────── 상품 8개 (디자인 시안과 같은 구성) ─────────
insert into public.products (slug, name, description, kind, art, metal, tryon_key, base_price, base_buzz, sort_order) values
  ('solitaire-ring', '솔리테어 링', '한 알의 스톤을 높이 올려 세팅한 가장 기본적인 반지입니다. 매일 끼기 좋은 얇은 밴드로 만들었습니다.', 'ring', 'ring', 'gold', 'solitaire', 189000, 24, 1),
  ('drop-pendant-necklace', '드롭 펜던트 목걸이', '물방울 모양 펜던트가 쇄골 아래로 가볍게 떨어지는 목걸이입니다.', 'necklace', 'necklace', 'gold', 'pendant', 149000, 12, 2),
  ('mini-hoop-earrings', '미니 후프 귀걸이', '귓불에 붙듯이 감기는 작은 링 귀걸이입니다. 다른 귀걸이와 겹쳐 착용하기 좋습니다.', 'earring', 'hoop', 'silver', 'hoop', 68000, 40, 3),
  ('charm-bangle', '참 뱅글 팔찌', '둥근 참 하나가 달린 단단한 뱅글 팔찌입니다.', 'bracelet', 'bracelet', 'rose', 'bangle', 85000, 6, 4),
  ('twist-band-ring', '트위스트 밴드 링', '두 줄을 꼬아 만든 밴드 반지입니다. 스톤 없이 결만으로 빛을 냅니다.', 'ring', 'band', 'silver', 'twist', 79000, 0, 5),
  ('pearl-necklace', '진주 목걸이', '알이 고른 담수 진주를 한 줄로 엮은 목걸이입니다.', 'necklace', 'pearl', 'silver', 'pearl', 129000, 18, 6),
  ('teardrop-earrings', '티어드롭 귀걸이', '걸을 때마다 흔들리는 물방울 모양 드롭 귀걸이입니다.', 'earring', 'drop', 'rose', 'drop', 92000, 31, 7),
  ('ball-chain-bracelet', '볼 체인 팔찌', '작은 볼을 이어 만든 체인 팔찌입니다. 손목에 가볍게 감깁니다.', 'bracelet', 'beads', 'gold', 'beads', 74000, 3, 8);

update public.products set material = '담수 진주' where slug = 'pearl-necklace';

-- ───────── 옵션: 소재 3가지, 반지는 7~19호. 진주 목걸이는 소재를 고르지 않음 ─────────
insert into public.product_variants (product_id, metal, ring_size)
select p.id, m.metal, r.ring_size
from public.products p
cross join (values ('gold', 1), ('silver', 2), ('rose', 3)) as m (metal, ord)
left join generate_series(7, 19) as r (ring_size) on p.kind = 'ring'
where p.material is null or m.metal = p.metal
order by p.sort_order, m.ord, r.ring_size;
