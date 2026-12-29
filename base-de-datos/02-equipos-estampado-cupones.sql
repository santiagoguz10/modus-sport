-- Equipos, estampado y cupones. Solo agrega: no borra ni cambia lo que ya existe.
create table if not exists public.equipos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique check (length(trim(nombre)) between 1 and 60),
  color text not null default '#c9161c' check (color ~ '^#[0-9a-fA-F]{6}$'),
  posicion integer not null default 0
);
alter table public.productos
  add column if not exists equipo_id uuid references public.equipos (id) on delete restrict,
  add column if not exists estampado_nombre integer check (estampado_nombre >= 0), -- null = no se ofrece
  add column if not exists estampado_numero integer check (estampado_numero >= 0);
create index if not exists productos_equipo on public.productos (equipo_id);

create table if not exists public.cupones (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{3,20}$'),
  porcentaje integer not null check (porcentaje between 1 and 100),
  vence date not null,
  activo boolean not null default true,
  creado timestamptz not null default now()
);

alter table public.equipos enable row level security;
alter table public.cupones enable row level security;
revoke all on public.equipos, public.cupones from anon, authenticated;
grant select on public.equipos to anon, authenticated;
grant insert, update, delete on public.equipos to authenticated;
grant select, insert, update, delete on public.cupones to authenticated;

drop policy if exists "ver equipos" on public.equipos;
drop policy if exists "admin equipos" on public.equipos;
drop policy if exists "admin cupones" on public.cupones;
create policy "ver equipos" on public.equipos for select using (true);
create policy "admin equipos" on public.equipos for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "admin cupones" on public.cupones for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- El cliente solo puede preguntar por un cupón que ya conoce; la lista no es pública.
create or replace function public.validar_cupon(p_codigo text) returns table (codigo text, porcentaje integer, vence date)
language sql stable security definer set search_path = ''
as $$ select c.codigo, c.porcentaje, c.vence from public.cupones c
  where c.codigo = upper(trim(p_codigo)) and c.activo and c.vence >= (now() at time zone 'America/Bogota')::date $$;
revoke all on function public.validar_cupon(text) from public;
grant execute on function public.validar_cupon(text) to anon, authenticated;

insert into public.equipos (nombre) values ('Santa Fe') on conflict (nombre) do nothing;
update public.productos set equipo_id = (select id from public.equipos where nombre = 'Santa Fe')
where equipo_id is null and (nombre ilike '%santa fe%' or nombre ilike '%cardenal%');
