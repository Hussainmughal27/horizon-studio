-- =====================================================================
-- Horizon Web Studio: database setup (run ONCE in Supabase > SQL Editor)
-- Safe to run again: it will not delete your projects or visitor data.
-- =====================================================================

-- ---------- 1. Who is an admin? ------------------------------------
-- Only people listed here can change anything. Nobody can add themselves
-- through the website: rows are added only from this SQL Editor.
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

drop policy if exists "admin can read own row" on public.admins;
create policy "admin can read own row" on public.admins
  for select to authenticated using (user_id = auth.uid());

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public, pg_temp
as $$ select exists (select 1 from public.admins where user_id = auth.uid()); $$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 2. Projects ---------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  title       text not null check (length(btrim(title)) between 1 and 120),
  description text not null default '' check (length(description) <= 5000),
  image       text not null default '' check (image = '' or image ~ '^(https://|assets/)'),
  width       integer not null default 1600 check (width  between 1 and 10000),
  height      integer not null default 900  check (height between 1 and 10000),
  live        text not null default '' check (live   = '' or live   ~* '^https?://'),
  source      text not null default '' check (source = '' or source ~* '^https?://'),
  published   boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists projects_order_idx on public.projects (published, sort_order);

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists projects_touch on public.projects;
create trigger projects_touch before update on public.projects
  for each row execute function public.touch_updated_at();

alter table public.projects enable row level security;

-- Visitors see published projects only. Admins see everything.
drop policy if exists "read projects"   on public.projects;
drop policy if exists "admin insert"    on public.projects;
drop policy if exists "admin update"    on public.projects;
drop policy if exists "admin delete"    on public.projects;

create policy "read projects" on public.projects
  for select to anon, authenticated using (published = true or public.is_admin());
create policy "admin insert" on public.projects
  for insert to authenticated with check (public.is_admin());
create policy "admin update" on public.projects
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete" on public.projects
  for delete to authenticated using (public.is_admin());

revoke all on public.projects from anon, authenticated;
grant select on public.projects to anon;
grant select, insert, update, delete on public.projects to authenticated;

-- ---------- 3. Page views (your private analytics) ------------------
-- No IP address and no name is stored. visitor_id is a random code kept in
-- the visitor's browser.
create table if not exists public.page_views (
  id            bigint generated always as identity primary key,
  created_at    timestamptz not null default now(),
  visitor_id    text not null check (length(visitor_id) between 8 and 64),
  session_id    text not null check (length(session_id) between 8 and 64),
  path          text not null check (length(path) between 1 and 300),
  referrer_host text not null default '' check (length(referrer_host) <= 200),
  source        text not null default 'direct' check (length(source) <= 200),
  channel       text not null default 'Direct'
                check (channel in ('Direct','Search','Social','Email','Referral','Campaign')),
  utm_medium    text not null default '' check (length(utm_medium) <= 100),
  utm_campaign  text not null default '' check (length(utm_campaign) <= 100),
  country       text not null default 'Unknown' check (country = 'Unknown' or country ~ '^[A-Z]{2}$'),
  device        text not null default 'Unknown' check (device in ('Mobile','Tablet','Desktop','Unknown'))
);
create index if not exists page_views_created_idx on public.page_views (created_at);

-- If Supabase tells us the visitor's country in the request, trust that
-- over whatever the browser sent.
create or replace function public.page_views_fill()
returns trigger language plpgsql as $$
declare hdr text;
begin
  begin
    hdr := upper(coalesce(current_setting('request.headers', true)::json ->> 'cf-ipcountry', ''));
  exception when others then
    hdr := '';
  end;
  if hdr ~ '^[A-Z]{2}$' and hdr not in ('XX', 'T1') then new.country := hdr; end if;
  return new;
end $$;

drop trigger if exists page_views_fill_trg on public.page_views;
create trigger page_views_fill_trg before insert on public.page_views
  for each row execute function public.page_views_fill();

alter table public.page_views enable row level security;

drop policy if exists "anyone can record a visit" on public.page_views;
create policy "anyone can record a visit" on public.page_views
  for insert to anon, authenticated with check (true);
-- No SELECT policy on purpose: visitors can add rows but never read them.

revoke all on public.page_views from anon, authenticated;
grant insert on public.page_views to anon, authenticated;

-- ---------- 4. The numbers shown in the admin dashboard -------------
create or replace function public.analytics_report(p_days integer default 30, p_tz text default 'UTC')
returns jsonb
language plpgsql stable security definer
set search_path = public, pg_temp
as $$
declare
  v_days  integer := least(greatest(coalesce(p_days, 30), 1), 365);
  v_tz    text    := coalesce(nullif(p_tz, ''), 'UTC');
  v_today date    := (now() at time zone v_tz)::date;
  v_since timestamptz := ((v_today - (v_days - 1))::timestamp) at time zone v_tz;
  v_prev  timestamptz := ((v_today - (2 * v_days - 1))::timestamp) at time zone v_tz;
  result  jsonb;
begin
  if not public.is_admin() then
    raise exception 'Not allowed' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'days', v_days,
    'totals', (select jsonb_build_object('views', count(*), 'visitors', count(distinct visitor_id), 'sessions', count(distinct session_id),
                        'mobile', count(distinct visitor_id) filter (where device = 'Mobile'))
               from public.page_views where created_at >= v_since),
    'previous', (select jsonb_build_object('views', count(*), 'visitors', count(distinct visitor_id), 'sessions', count(distinct session_id))
                 from public.page_views where created_at >= v_prev and created_at < v_since),
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('day', g.d, 'views', coalesce(v.views, 0), 'visitors', coalesce(v.visitors, 0)) order by g.d), '[]'::jsonb)
              from (select gs::date as d
                    from generate_series((v_today - (v_days - 1))::timestamp, v_today::timestamp, interval '1 day') gs) g
              left join (select (created_at at time zone v_tz)::date as day, count(*) as views, count(distinct visitor_id) as visitors
                         from public.page_views where created_at >= v_since group by 1) v on v.day = g.d),
    'pages', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
                select path, count(*) as views, count(distinct visitor_id) as visitors
                from public.page_views where created_at >= v_since
                group by path order by views desc, path limit 10) t),
    'sources', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
                select source, channel, count(distinct session_id) as sessions, count(distinct visitor_id) as visitors
                from public.page_views where created_at >= v_since
                group by source, channel order by sessions desc, source limit 10) t),
    'channels', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
                select channel, count(distinct session_id) as sessions
                from public.page_views where created_at >= v_since
                group by channel order by sessions desc, channel) t),
    'countries', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
                select country, count(distinct visitor_id) as visitors, count(*) as views
                from public.page_views where created_at >= v_since
                group by country order by visitors desc, country limit 15) t),
    'devices', (select coalesce(jsonb_agg(t), '[]'::jsonb) from (
                select device, count(distinct visitor_id) as visitors
                from public.page_views where created_at >= v_since
                group by device order by visitors desc, device) t)
  ) into result;

  return result;
end $$;

revoke all on function public.analytics_report(integer, text) from public, anon;
grant execute on function public.analytics_report(integer, text) to authenticated;

-- ---------- 5. Image storage ----------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update
  set public = true, file_size_limit = 5242880,
      allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'];

drop policy if exists "admin can add images"    on storage.objects;
drop policy if exists "admin can see images"    on storage.objects;
drop policy if exists "admin can change images" on storage.objects;
drop policy if exists "admin can delete images" on storage.objects;

create policy "admin can add images" on storage.objects
  for insert to authenticated with check (bucket_id = 'project-images' and public.is_admin());
create policy "admin can see images" on storage.objects
  for select to authenticated using (bucket_id = 'project-images' and public.is_admin());
create policy "admin can change images" on storage.objects
  for update to authenticated using (bucket_id = 'project-images' and public.is_admin())
  with check (bucket_id = 'project-images' and public.is_admin());
create policy "admin can delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'project-images' and public.is_admin());

-- ---------- 6. Your three existing projects -------------------------
-- Same text, links and images as js/data.js, so nothing changes on the site.
insert into public.projects (slug, title, description, image, width, height, live, source, published, sort_order) values
 ('spider-web', 'Spider Web',
  'A creative personal portfolio featuring a spider-inspired visual identity, interactive cursor effects, and an immersive dark interface.',
  'assets/projects/spider_web_png.png', 1490, 735, 'https://hussainmughal27.github.io/Spiderweb-portfolio/', '', true, 1),
 ('horizon', 'Horizon',
  'A cinematic web experience inspired by the event horizon, combining creative visuals and modern web design.',
  'assets/projects/web_horizon.png', 1535, 863, 'https://hussainmughal27.github.io/horizon-web-studio/', '', true, 2),
 ('ahmed-homeo', 'Ahmed Homeo',
  'A professional website for a homeopathic pharmacy, designed to present its business and services online.',
  'assets/projects/ahemedhomeo.png', 1202, 652, 'https://hussainmughal27.github.io/ahmed-pharmacy/', 'https://github.com/Hussainmughal27/ahmed-pharmacy/', true, 3)
on conflict (slug) do nothing;
