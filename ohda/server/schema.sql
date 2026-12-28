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
