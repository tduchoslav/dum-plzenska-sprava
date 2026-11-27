create table public.building (
  id smallint primary key default 1 check (id = 1),
  name text not null check (length(trim(name)) > 0)
);

alter table public.building enable row level security;

revoke all on public.building from anon, authenticated;
grant select on public.building to anon, authenticated;

create policy "Building name is publicly readable"
  on public.building
  for select
  to anon, authenticated
  using (true);

insert into public.building (id, name)
values (1, 'sprava bytoveho domu Plzenska 3229');