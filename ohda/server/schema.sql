-- عهدة المشتريات: لا وصول مباشر من المتصفح، كل الطلبات تمر عبر دالة ohda
create table public.ohda_links (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  token text,
  name text not null,
  role text not null default 'employee' check (role in ('owner','employee')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.ohda_docs (
  coll text not null check (coll in ('custodies','invoices')),
  id text not null,
  link_id uuid not null references public.ohda_links(id),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (coll, id)
);
create index ohda_docs_link on public.ohda_docs (link_id, coll);
alter table public.ohda_links enable row level security;
alter table public.ohda_docs enable row level security;
revoke all on public.ohda_links, public.ohda_docs from anon, authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ohda', 'ohda', false, 5242880, array['image/jpeg']);

-- عداد القراءات اليومي حتى لا يتجاوز الحد المجاني
create table public.ohda_reads (day date primary key, n int not null);
alter table public.ohda_reads enable row level security;
revoke all on public.ohda_reads from anon, authenticated;
create function public.ohda_count_read() returns int language sql security invoker set search_path = '' as
$$ insert into public.ohda_reads values ((now() at time zone 'utc')::date, 1) on conflict (day) do update set n = public.ohda_reads.n + 1 returning n $$;
revoke execute on function public.ohda_count_read() from public, anon, authenticated;
grant execute on function public.ohda_count_read() to service_role;
grant select, insert, update on public.ohda_reads to service_role;
