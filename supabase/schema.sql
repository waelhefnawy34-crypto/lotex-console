-- Lotex Console: cloud storage table (run once in Supabase > SQL Editor)
create table if not exists public.lotex_records (
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  coll text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (owner, coll, id)
);
create index if not exists lotex_records_owner_coll on public.lotex_records (owner, coll);
alter table public.lotex_records enable row level security;
drop policy if exists "lotex read own" on public.lotex_records;
drop policy if exists "lotex insert own" on public.lotex_records;
drop policy if exists "lotex update own" on public.lotex_records;
drop policy if exists "lotex delete own" on public.lotex_records;
create policy "lotex read own" on public.lotex_records for select to authenticated using (owner = auth.uid());
create policy "lotex insert own" on public.lotex_records for insert to authenticated with check (owner = auth.uid());
create policy "lotex update own" on public.lotex_records for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "lotex delete own" on public.lotex_records for delete to authenticated using (owner = auth.uid());
grant select, insert, update, delete on public.lotex_records to authenticated;
revoke all on public.lotex_records from anon;
