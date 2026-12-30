-- 회원 기능: 장바구니를 계정에 저장하고, 회원이 한 주문을 알아볼 수 있게 합니다.

-- ───────── 호수를 아직 고르지 않은 반지 ─────────
-- 시착 화면에서 담은 반지는 호수가 비어 있습니다. 계정 장바구니에 담을 수만 있고, 주문할 수는 없는 옵션입니다.
insert into public.product_variants (product_id, metal)
select p.id, m.metal
from public.products p
cross join (values ('gold'), ('silver'), ('rose')) as m (metal)
where p.kind = 'ring';

-- ───────── 장바구니 담기 · 빼기 ─────────
-- 화면에서 쓰는 [{slug, metal, size}] 목록을 옵션 번호와 개수로 바꿉니다.
create function public.cart_variants(p_items jsonb)
returns table (variant_id int, quantity int)
language sql
stable
set search_path = ''
as $$
  select v.id, count(*)::int
  from jsonb_to_recordset(p_items) as i (slug text, metal text, size int)
  join public.products p on p.slug = i.slug
  join public.product_variants v
    on v.product_id = p.id
   and (v.metal = i.metal or p.material is not null)  -- 진주 목걸이는 소재를 고르지 않음
   and v.ring_size is not distinct from case when p.kind = 'ring' then i.size end
  group by v.id;
$$;

-- 한 번에 처리해서, 여러 기기에서 동시에 담아도 개수가 어긋나지 않습니다. 본인 것만 바뀝니다(cart_items의 정책).
create function public.change_cart(p_add jsonb, p_remove jsonb)
returns void
language plpgsql
set search_path = ''
as $$
begin
  delete from public.cart_items c
  using public.cart_variants(p_remove) r
  where c.user_id = (select auth.uid()) and c.variant_id = r.variant_id and c.quantity <= r.quantity;

  update public.cart_items c
  set quantity = c.quantity - r.quantity
  from public.cart_variants(p_remove) r
  where c.user_id = (select auth.uid()) and c.variant_id = r.variant_id and c.quantity > r.quantity;

  insert into public.cart_items as c (user_id, variant_id, quantity)
  select (select auth.uid()), a.variant_id, least(a.quantity, 10)
  from public.cart_variants(p_add) a
  on conflict (user_id, variant_id) do update
  set quantity = least(c.quantity + excluded.quantity, 10);
end;
$$;

revoke execute on function public.cart_variants(jsonb) from public, anon;
revoke execute on function public.change_cart(jsonb, jsonb) from public, anon;
grant execute on function public.cart_variants(jsonb) to authenticated;
grant execute on function public.change_cart(jsonb, jsonb) to authenticated;

-- ───────── 회원 주문 ─────────
-- 비회원 주문은 비어 있습니다. 탈퇴해도 주문 기록은 남습니다.
alter table public.checkouts
  add column user_id uuid references public.profiles (id) on delete set null;
create index checkouts_user_idx on public.checkouts (user_id, created_at desc);

-- place_order는 결제를 확인하지 않고 주문을 만듭니다. 토스페이먼츠 결제와 연결할 때까지 회원이 직접 부르지 못하게 닫아 둡니다.
revoke execute on function public.place_order(int) from authenticated;
