-- =====================================================================
-- ESQUEMA INICIAL — E-commerce BUAP (MVP Iteración 1)
-- Base de datos: Supabase / PostgreSQL
-- Cómo usar: Dashboard de Supabase > SQL Editor > New query >
--            pegar todo este archivo > Run.
-- Trazabilidad: perfiles=Usuario/Cliente/Administrador · productos=Producto
--               pedidos=Pedido · detalle_pedido=DetallePedido
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. PERFILES  (extiende la tabla auth.users de Supabase Auth)
--    Guarda el nombre y el rol (cliente / admin) de cada usuario.
-- ---------------------------------------------------------------------
create table public.perfiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  nombre      text,
  rol         text not null default 'cliente'
              check (rol in ('cliente', 'admin')),
  creado_en   timestamptz not null default now()
);

-- Al registrarse un usuario en Auth, se crea su perfil automáticamente.
create or replace function public.crear_perfil_nuevo_usuario()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.perfiles (id, nombre)
  values (new.id, coalesce(new.raw_user_meta_data->>'nombre', ''));
  return new;
end;
$$;

create trigger al_crear_usuario
  after insert on auth.users
  for each row execute function public.crear_perfil_nuevo_usuario();

-- Función auxiliar: ¿el usuario actual es admin?
-- Es SECURITY DEFINER para evitar recursión infinita en las políticas RLS.
create or replace function public.es_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.perfiles
    where id = auth.uid() and rol = 'admin'
  );
$$;


-- ---------------------------------------------------------------------
-- 2. PRODUCTOS  (catálogo gestionado por el Administrador)
-- ---------------------------------------------------------------------
create table public.productos (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  descripcion  text,
  precio       numeric(10,2) not null check (precio >= 0),
  stock        integer not null default 0 check (stock >= 0),
  imagen_url   text,
  activo       boolean not null default true,
  creado_en    timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 3. PEDIDOS  (una orden por compra)
-- ---------------------------------------------------------------------
create table public.pedidos (
  id                   uuid primary key default gen_random_uuid(),
  id_usuario           uuid not null references public.perfiles(id),
  estado               text not null default 'pendiente'
                       check (estado in ('pagada', 'pendiente', 'rechazada')),
  total                numeric(10,2) not null check (total >= 0),
  numero_confirmacion  text,
  creado_en            timestamptz not null default now()
);


-- ---------------------------------------------------------------------
-- 4. DETALLE_PEDIDO  (líneas del pedido con SNAPSHOT de precio)
--    nombre_producto y precio_unitario se copian al momento de la compra
--    para garantizar la integridad histórica (RNF-PRO-03).
-- ---------------------------------------------------------------------
create table public.detalle_pedido (
  id               uuid primary key default gen_random_uuid(),
  id_pedido        uuid not null references public.pedidos(id) on delete cascade,
  id_producto      uuid references public.productos(id),
  nombre_producto  text not null,
  precio_unitario  numeric(10,2) not null,
  cantidad         integer not null check (cantidad > 0),
  subtotal         numeric(10,2) not null
);


-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- Regla general: nada es accesible hasta que una política lo permita.
-- =====================================================================
alter table public.perfiles       enable row level security;
alter table public.productos       enable row level security;
alter table public.pedidos         enable row level security;
alter table public.detalle_pedido  enable row level security;


-- --- PERFILES --------------------------------------------------------
-- Cada usuario lee su propio perfil; el admin lee todos.
create policy "perfiles_leer"
  on public.perfiles for select
  using (id = auth.uid() or public.es_admin());

-- Cada usuario actualiza solo su propio perfil.
create policy "perfiles_actualizar"
  on public.perfiles for update
  using (id = auth.uid());


-- --- PRODUCTOS -------------------------------------------------------
-- Cualquiera (incluido visitante) puede leer productos activos.
create policy "productos_leer_activos"
  on public.productos for select
  using (activo = true or public.es_admin());

-- Solo el admin puede crear, editar o eliminar productos (RU-05).
create policy "productos_admin_gestiona"
  on public.productos for all
  using (public.es_admin())
  with check (public.es_admin());


-- --- PEDIDOS ---------------------------------------------------------
-- El cliente ve sus pedidos; el admin ve todos (RU-06).
create policy "pedidos_ver"
  on public.pedidos for select
  using (id_usuario = auth.uid() or public.es_admin());

-- El cliente solo puede crear pedidos a su propio nombre.
create policy "pedidos_crear"
  on public.pedidos for insert
  with check (id_usuario = auth.uid());

-- Solo el admin actualiza el estado de un pedido.
create policy "pedidos_admin_actualiza"
  on public.pedidos for update
  using (public.es_admin());


-- --- DETALLE_PEDIDO --------------------------------------------------
-- Se puede ver el detalle si se puede ver el pedido padre.
create policy "detalle_ver"
  on public.detalle_pedido for select
  using (
    exists (
      select 1 from public.pedidos p
      where p.id = id_pedido
        and (p.id_usuario = auth.uid() or public.es_admin())
    )
  );

-- Se puede crear detalle solo para un pedido propio.
create policy "detalle_crear"
  on public.detalle_pedido for insert
  with check (
    exists (
      select 1 from public.pedidos p
      where p.id = id_pedido and p.id_usuario = auth.uid()
    )
  );


-- =====================================================================
-- DATOS DE EJEMPLO (seed)  — se insertan sin restricción porque el
-- SQL Editor corre con privilegios que omiten RLS.
-- =====================================================================
insert into public.productos (nombre, descripcion, precio, stock, imagen_url) values
  ('Blazer de Lino',         'Blazer ligero de lino, ideal para clima cálido.', 128.00, 12, 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80'),
  ('Tenis de Lona',          'Tenis casuales de lona con suela de goma.',        64.00, 25, 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&auto=format&fit=crop&q=80'),
  ('Cinturón de Piel',       'Cinturón de piel genuina con hebilla metálica.',   34.00, 40, 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80'),
  ('Camisa de Lino',         'Camisa de lino transpirable, corte regular.',      42.00, 30, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80'),
  ('Pantalón Chino',         'Pantalón chino de corte slim.',                    56.00, 18, 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80'),
  ('Suéter de Lana Merino',  'Suéter tejido de lana merino, cálido y ligero.',   96.00,  8, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&auto=format&fit=crop&q=80');


-- =====================================================================
-- CONVERTIR UN USUARIO EN ADMINISTRADOR
-- Ejecutar DESPUÉS de haber registrado el usuario desde la app.
-- Reemplaza el correo por el del administrador.
-- =====================================================================
-- update public.perfiles
-- set rol = 'admin'
-- where id = (select id from auth.users where email = 'admin@ejemplo.com');
