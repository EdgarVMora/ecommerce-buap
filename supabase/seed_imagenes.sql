-- =====================================================================
-- SEED DE IMÁGENES — productos demo del MVP
-- Ejecutar en Supabase > SQL Editor cada vez que quieras refrescar las
-- imágenes de los productos demo. Es idempotente: solo hace UPDATE por
-- nombre, así que puedes correrlo las veces que sea.
--
-- Fotos: Unsplash (uso libre). Si alguna URL llegara a dejar de
-- responder, la app ya muestra un placeholder limpio gracias al
-- onError de <ImagenProducto/>. Puedes editar cualquier URL desde el
-- panel admin sin tocar SQL.
-- =====================================================================

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Blazer de Lino';

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Tenis de Lona';

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Cinturón de Piel';

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Camisa de Lino';

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Pantalón Chino';

update public.productos
   set imagen_url = 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&auto=format&fit=crop&q=80'
 where nombre = 'Suéter de Lana Merino';
