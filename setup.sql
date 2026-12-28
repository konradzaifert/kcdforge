create table if not exists public.forge_book (
 id integer primary key check(id=1),
 rev bigint not null default 0,
 data jsonb
);
insert into public.forge_book(id) values (1) on conflict do nothing;
alter table public.forge_book enable row level security;
revoke all on public.forge_book from anon, authenticated;
grant select, update(data,rev) on public.forge_book to anon;
drop policy if exists read_book on public.forge_book;
drop policy if exists write_book on public.forge_book;
create policy read_book on public.forge_book for select to anon using (id=1);
create policy write_book on public.forge_book for update to anon using (id=1) with check (id=1);
