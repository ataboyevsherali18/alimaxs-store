-- ============================================================
-- ALIMAXS — Supabase bazasi. SQL Editor'da BUTUNLAY ishga tushiring.
-- 1) Pastdagi 'ataboyevsherali18@EMAIL.COM' ni o‘z emailingizga almashtiring.
-- ============================================================

create table if not exists public.products (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  req text unique,                 -- takroriy yuborishdan himoya (idempotency)
  token text not null,             -- mijoz o‘z buyurtmasini ko‘rishi uchun maxfiy kalit
  phone text,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);
create index if not exists orders_phone_idx on public.orders (phone, created_at desc);

create table if not exists public.promos (
  code text primary key,
  kind text not null check (kind in ('pct','sum')),
  val numeric not null check (val > 0)
);

create table if not exists public.settings (
  key text primary key,
  value text
);

create table if not exists public.admins (
  email text primary key,
  name text,
  role text default 'Admin'
);

create sequence if not exists public.order_seq start 1001;

-- ---------- yordamchi: admin ekanligini tekshirish ----------
create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.admins
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;

-- ---------- RLS ----------
alter table public.products enable row level security;
alter table public.orders   enable row level security;
alter table public.promos   enable row level security;
alter table public.settings enable row level security;
alter table public.admins   enable row level security;

drop policy if exists products_read  on public.products;
drop policy if exists products_admin on public.products;
create policy products_read  on public.products for select to anon, authenticated
  using (coalesce((data ->> 'on')::int, 0) = 1 or public.is_admin());
create policy products_admin on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists settings_read  on public.settings;
drop policy if exists settings_admin on public.settings;
create policy settings_read  on public.settings for select to anon, authenticated using (true);
create policy settings_admin on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists orders_admin on public.orders;
create policy orders_admin on public.orders for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists promos_admin on public.promos;
create policy promos_admin on public.promos for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists admins_admin on public.admins;
create policy admins_admin on public.admins for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Promokodni tekshirish (ommaviy, kodlar ro‘yxati ochilmaydi) ----------
create or replace function public.check_promo(c text) returns jsonb
language sql security definer stable set search_path = public as $$
  select to_jsonb(x) from (
    select code, kind as type, val from public.promos where code = upper(trim(c))
  ) x
$$;

-- ---------- BUYURTMA BERISH (narx va ombor serverda tekshiriladi) ----------
create or replace function public.place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_req   text := left(coalesce(p ->> 'req', ''), 64);
  v_name  text := trim(coalesce(p ->> 'name', ''));
  v_phone text := trim(coalesce(p ->> 'phone', ''));
  v_addr  text := trim(coalesce(p ->> 'addr', ''));
  v_ch    text := coalesce(p ->> 'ch', 'wa');
  it      jsonb;
  prod    record;
  ex      record;
  pr      record;
  des     jsonb;
  v_q     int;
  v_opt   text;
  v_price numeric;
  v_stock int;
  v_vals  boolean;
  v_newvs jsonb;
  v_items jsonb := '[]'::jsonb;
  v_sub   numeric := 0;
  v_disc  numeric := 0;
  v_total numeric;
  v_id    text;
  v_tok   text;
  v_data  jsonb;
begin
  -- takroriy so‘rov bo‘lsa, eski buyurtmani qaytaramiz
  if v_req <> '' then
    select o.id, o.token, o.data into ex from public.orders o where o.req = v_req;
    if found then
      return jsonb_build_object('id', ex.id, 'token', ex.token, 'order', ex.data);
    end if;
  end if;

  if length(v_name) < 2 or length(v_name) > 100 then raise exception 'Ism noto‘g‘ri'; end if;
  if length(regexp_replace(v_phone, '\D', '', 'g')) < 9 or length(v_phone) > 30 then
    raise exception 'Telefon raqami noto‘g‘ri';
  end if;
  if length(v_addr) < 4 or length(v_addr) > 300 then raise exception 'Manzil noto‘g‘ri'; end if;
  if v_ch not in ('wa', 'tg', 'ig') then v_ch := 'wa'; end if;
  if coalesce(jsonb_typeof(p -> 'items'), '') <> 'array' then raise exception 'Savat bo‘sh'; end if;
  if jsonb_array_length(p -> 'items') < 1 or jsonb_array_length(p -> 'items') > 30 then
    raise exception 'Savat bo‘sh yoki juda katta';
  end if;
  if (select count(*) from public.orders o where o.phone = v_phone
        and o.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Juda ko‘p buyurtma. Keyinroq urinib ko‘ring';
  end if;

  for it in select value from jsonb_array_elements(p -> 'items') loop
    v_q := coalesce((it ->> 'q')::int, 0);
    if v_q < 1 or v_q > 50 then raise exception 'Miqdor noto‘g‘ri'; end if;

    select * into prod from public.products where id = (it ->> 'pid') for update;
    if not found or coalesce((prod.data ->> 'on')::int, 0) <> 1 then
      raise exception 'Mahsulot topilmadi';
    end if;

    v_vals := jsonb_array_length(coalesce(prod.data -> 'vals', '[]'::jsonb)) > 0;
    v_opt  := coalesce(it ->> 'opt', '');

    if v_vals then
      if not jsonb_exists(coalesce(prod.data -> 'vs', '{}'::jsonb), v_opt) then
        raise exception 'Variant tanlanmagan: %', prod.data ->> 'n';
      end if;
      v_stock := coalesce((prod.data -> 'vs' ->> v_opt)::int, 0);
    else
      v_stock := coalesce((prod.data ->> 'st')::int, 0);
    end if;
    if v_stock < v_q then
      raise exception 'Omborda yetarli emas: %', prod.data ->> 'n';
    end if;

    v_price := (prod.data ->> 'p')::numeric;
    if coalesce((prod.data ->> 'dOn')::int, 0) = 1 and coalesce((prod.data ->> 'disc')::numeric, 0) > 0 then
      v_price := round(v_price * (1 - (prod.data ->> 'disc')::numeric / 100));
    end if;

    select d into des from jsonb_array_elements(coalesce(prod.data -> 'des', '[]'::jsonb)) d
      where d ->> 'id' = (it ->> 'des') limit 1;

    if v_vals then
      v_newvs := jsonb_set(prod.data -> 'vs', array[v_opt], to_jsonb(v_stock - v_q));
      update public.products
         set data = jsonb_set(jsonb_set(prod.data, '{vs}', v_newvs), '{st}',
                    to_jsonb((select coalesce(sum(value::int), 0) from jsonb_each_text(v_newvs)))),
             updated_at = now()
       where id = prod.id;
    else
      update public.products
         set data = jsonb_set(prod.data, '{st}', to_jsonb(v_stock - v_q)), updated_at = now()
       where id = prod.id;
    end if;

    v_items := v_items || jsonb_build_array(jsonb_build_object(
      'pid', prod.id, 'n', prod.data ->> 'n', 't', prod.data ->> 'type',
      'des', coalesce(des ->> 'n', ''), 'model', v_opt,
      'p', v_price, 'cost', coalesce((prod.data ->> 'c')::numeric, 0), 'q', v_q));
    v_sub := v_sub + v_price * v_q;
  end loop;

  if coalesce(p ->> 'promo', '') <> '' then
    select * into pr from public.promos where code = upper(trim(p ->> 'promo'));
    if found then
      if pr.kind = 'pct' then v_disc := round(v_sub * pr.val / 100);
      else v_disc := least(pr.val, v_sub);
      end if;
    end if;
  end if;
  v_total := v_sub - v_disc;

  v_id  := 'AL-' || nextval('public.order_seq');
  v_tok := replace(gen_random_uuid()::text, '-', '');
  v_data := jsonb_build_object(
    'id', v_id, 'name', v_name, 'phone', v_phone, 'addr', v_addr, 'ch', v_ch,
    'items', v_items, 'total', v_total, 'disc', v_disc,
    'status', 'Yangi', 'pay', '', 'ts', (extract(epoch from now()) * 1000)::bigint);

  insert into public.orders (id, req, token, phone, data)
  values (v_id, nullif(v_req, ''), v_tok, v_phone, v_data);

  return jsonb_build_object('id', v_id, 'token', v_tok, 'order', v_data);
end
$$;

-- ---------- Mijozning o‘z buyurtmalari (id + maxfiy kalit bo‘yicha) ----------
create or replace function public.my_orders(p jsonb) returns jsonb
language sql security definer stable set search_path = public as $$
  select coalesce(jsonb_agg(o.data order by o.created_at desc), '[]'::jsonb)
  from public.orders o
  join jsonb_array_elements(case when jsonb_typeof(p) = 'array' then p else '[]'::jsonb end) e
    on e ->> 'id' = o.id and e ->> 'token' = o.token
$$;

-- ---------- Admin: ombor qoldig‘ini atomik o‘zgartirish ----------
create or replace function public.adjust_stock(pid text, opt text, delta int) returns void
language plpgsql security definer set search_path = public as $$
declare
  prod record;
  v_vs jsonb;
  v_cur int;
begin
  if not public.is_admin() then raise exception 'Ruxsat yo‘q'; end if;
  select * into prod from public.products where id = pid for update;
  if not found then return; end if;
  if jsonb_array_length(coalesce(prod.data -> 'vals', '[]'::jsonb)) > 0 and coalesce(opt, '') <> '' then
    v_cur := coalesce((prod.data -> 'vs' ->> opt)::int, 0);
    v_vs  := jsonb_set(coalesce(prod.data -> 'vs', '{}'::jsonb), array[opt], to_jsonb(greatest(0, v_cur + delta)));
    update public.products
       set data = jsonb_set(jsonb_set(prod.data, '{vs}', v_vs), '{st}',
                  to_jsonb((select coalesce(sum(value::int), 0) from jsonb_each_text(v_vs)))),
           updated_at = now()
     where id = prod.id;
  else
    update public.products
       set data = jsonb_set(prod.data, '{st}', to_jsonb(greatest(0, coalesce((prod.data ->> 'st')::int, 0) + delta))),
           updated_at = now()
     where id = prod.id;
  end if;
end
$$;

-- ---------- Funksiyalarga ruxsat ----------
revoke all on function public.place_order(jsonb)         from public;
revoke all on function public.my_orders(jsonb)           from public;
revoke all on function public.check_promo(text)          from public;
revoke all on function public.adjust_stock(text,text,int) from public;
revoke all on function public.is_admin()                 from public;
grant execute on function public.place_order(jsonb)   to anon, authenticated;
grant execute on function public.my_orders(jsonb)     to anon, authenticated;
grant execute on function public.check_promo(text)    to anon, authenticated;
grant execute on function public.adjust_stock(text,text,int) to authenticated;
grant execute on function public.is_admin()           to anon, authenticated;

-- ---------- Rasmlar uchun ochiq bucket ----------
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do nothing;
drop policy if exists "products_img_read"   on storage.objects;
drop policy if exists "products_img_insert" on storage.objects;
drop policy if exists "products_img_update" on storage.objects;
drop policy if exists "products_img_delete" on storage.objects;
create policy "products_img_read"   on storage.objects for select using (bucket_id = 'products');
create policy "products_img_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'products' and public.is_admin());
create policy "products_img_update" on storage.objects for update to authenticated
  using (bucket_id = 'products' and public.is_admin());
create policy "products_img_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'products' and public.is_admin());

-- ---------- Boshlang‘ich ma’lumotlar ----------
insert into public.admins (email, name, role) values ('SIZNING@EMAIL.COM', 'Egasi', 'Super admin')
on conflict (email) do nothing;

insert into public.settings (key, value) values
  ('phone', '+998 90 000 00 00'), ('wa', '998900000000'), ('tg', 'alimaxs'),
  ('ig', 'alimaxs'), ('card', '8600 0000 0000 0000'), ('cardn', 'ISM FAMILIYA')
on conflict (key) do nothing;
