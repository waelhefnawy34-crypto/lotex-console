-- Lotex Console: دخول الموظفين بالبريد على بيانات المطعم
-- شغّله مرة واحدة: Supabase > SQL Editor > New query > الصق > Run
create table if not exists public.lotex_members (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  primary key (owner, email)
);
alter table public.lotex_members enable row level security;
drop policy if exists "members owner manage" on public.lotex_members;
drop policy if exists "members self read" on public.lotex_members;
create policy "members owner manage" on public.lotex_members for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());
create policy "members self read" on public.lotex_members for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
grant select, insert, update, delete on public.lotex_members to authenticated;
revoke all on public.lotex_members from anon;

create or replace function public.lotex_can(o uuid) returns boolean
  language sql stable security definer set search_path = public as $$
  select o = auth.uid() or exists (
    select 1 from public.lotex_members m
    where m.owner = o and lower(m.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;
revoke all on function public.lotex_can(uuid) from public, anon;
grant execute on function public.lotex_can(uuid) to authenticated;

drop policy if exists "lotex read own" on public.lotex_records;
drop policy if exists "lotex insert own" on public.lotex_records;
drop policy if exists "lotex update own" on public.lotex_records;
drop policy if exists "lotex delete own" on public.lotex_records;
create policy "lotex read own" on public.lotex_records for select to authenticated using (public.lotex_can(owner));
create policy "lotex insert own" on public.lotex_records for insert to authenticated with check (public.lotex_can(owner));
create policy "lotex update own" on public.lotex_records for update to authenticated using (public.lotex_can(owner)) with check (public.lotex_can(owner));
create policy "lotex delete own" on public.lotex_records for delete to authenticated using (public.lotex_can(owner));
