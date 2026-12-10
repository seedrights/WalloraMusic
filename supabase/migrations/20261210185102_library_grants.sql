-- Manual access is distinct from Whop billing, and is managed only by the admin function.
create table if not exists public.library_grants (
  email text primary key check (email = lower(trim(email)) and char_length(email) between 3 and 254),
  plan text not null check (plan in ('Club', 'House', 'Vibe')),
  created_at timestamptz not null default now()
);
alter table public.library_grants enable row level security;
revoke all on public.library_grants from anon, authenticated;
grant select on public.library_grants to authenticated;
drop policy if exists "Users can read their own grant" on public.library_grants;
create policy "Users can read their own grant" on public.library_grants for select to authenticated
using (email = lower(coalesce((select auth.jwt()) ->> 'email', '')));
