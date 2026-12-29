-- Modus Sport: ejecutar una vez en Supabase > SQL Editor.
create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (length(nombre) between 1 and 200),
  categoria text not null default '',
  precio integer check (precio >= 0),
  precio_antes integer check (precio_antes >= 0),
  fotos jsonb not null default '[]',
  tallas jsonb not null default '[]',
  colores jsonb not null default '[]',
  descripcion text not null default '',
  visible boolean not null default true,
  posicion integer not null default 0,
  creado timestamptz not null default now()
);
create table if not exists public.ajustes (id integer primary key check (id = 1), datos jsonb not null default '{}');
create table if not exists public.administradores (usuario uuid primary key references auth.users (id) on delete cascade);

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.administradores where usuario = (select auth.uid())) $$;

alter table public.productos enable row level security;
alter table public.ajustes enable row level security;
alter table public.administradores enable row level security; -- sin políticas: nadie la lee ni la cambia desde la web

revoke all on public.productos, public.ajustes, public.administradores from anon, authenticated;
grant select on public.productos, public.ajustes to anon, authenticated;
grant insert, update, delete on public.productos, public.ajustes to authenticated;
grant execute on function public.es_admin() to anon, authenticated;

drop policy if exists "ver productos" on public.productos;
drop policy if exists "admin productos" on public.productos;
drop policy if exists "ver ajustes" on public.ajustes;
drop policy if exists "admin ajustes" on public.ajustes;
create policy "ver productos" on public.productos for select using (visible or public.es_admin());
create policy "admin productos" on public.productos for all to authenticated using (public.es_admin()) with check (public.es_admin());
create policy "ver ajustes" on public.ajustes for select using (true);
create policy "admin ajustes" on public.ajustes for all to authenticated using (public.es_admin()) with check (public.es_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 5242880, array['image/jpeg']) on conflict (id) do nothing;
drop policy if exists "admin fotos" on storage.objects;
create policy "admin fotos" on storage.objects for all to authenticated
using (bucket_id = 'fotos' and public.es_admin()) with check (bucket_id = 'fotos' and public.es_admin());

-- Prendas iniciales. Tallas de ejemplo: ajústalas en el panel.
insert into public.productos (nombre, categoria, precio, fotos, tallas, descripcion, posicion)
select n, c, p, jsonb_build_array('img/' || f || '.jpg'), '[{"n":"S","hay":true},{"n":"M","hay":true},{"n":"L","hay":true},{"n":"XL","hay":true}]', d, o
from (values
 ('Camiseta Santa Fe Campeones 2026-2','Camisetas',null::integer,'camiseta-campeones','La undécima. Blanca con mangas rojas y león dorado en la espalda.',0),
 ('Camiseta Santa Fe élite roja','Camisetas',140000,'camiseta-elite','Línea élite, con cuello tipo polo y hombros blancos.',1),
 ('Chaqueta Santa Fe','Chaquetas',160000,'chaqueta-santa-fe','Roja con franja blanca, cremallera completa y bolsillos.',2),
 ('Camiseta Víspera Cardenal','Camisetas',null,'vispera-cardenal','Prenda navideña de colección, manga larga.',3),
 ('Camiseta Santa Fe Fagundez 9','Camisetas',null,'camiseta-fagundez','Roja con laterales blancos, estampada con nombre y número.',4)
) v(n,c,p,f,d,o)
where not exists (select 1 from public.productos);
