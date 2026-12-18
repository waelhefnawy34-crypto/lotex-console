-- Lotex Console: قواعد أمان إضافية للموظفين (شغّله مرة واحدة بعد members.sql)
-- Supabase > SQL Editor > New query > الصق > Run
-- النتيجة: الموظف الذي يدخل ببريده يقرأ ويكتب بيانات المطعم، لكنه لا يقدر يعدّل
-- المستخدمين أو الأدوار (ولا يرفع صلاحياته) حتى لو حاول من خارج البرنامج. المالك فقط.

create or replace function public.lotex_can_write(o uuid, c text) returns boolean
  language sql stable security definer set search_path = public as $$
  select o = auth.uid() or (c not in ('users','roles') and public.lotex_can(o))
$$;
revoke all on function public.lotex_can_write(uuid, text) from public, anon;
grant execute on function public.lotex_can_write(uuid, text) to authenticated;

drop policy if exists "lotex insert own" on public.lotex_records;
drop policy if exists "lotex update own" on public.lotex_records;
drop policy if exists "lotex delete own" on public.lotex_records;
create policy "lotex insert own" on public.lotex_records for insert to authenticated
  with check (public.lotex_can_write(owner, coll));
create policy "lotex update own" on public.lotex_records for update to authenticated
  using (public.lotex_can_write(owner, coll)) with check (public.lotex_can_write(owner, coll));
create policy "lotex delete own" on public.lotex_records for delete to authenticated
  using (public.lotex_can_write(owner, coll));

-- لا أحد غير المسجّلين يصل لأي شيء
revoke all on public.lotex_records from anon;
revoke all on public.lotex_members from anon;

-- رقم نسخة القواعد (البرنامج يقرأه في الإعدادات ← الأمان)
create or replace function public.lotex_sec_version() returns int
  language sql stable as $$ select 2 $$;
revoke all on function public.lotex_sec_version() from public, anon;
grant execute on function public.lotex_sec_version() to authenticated;
