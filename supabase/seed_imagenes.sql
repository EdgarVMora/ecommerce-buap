-- =====================================================================
-- SEED DE IMÁGENES — productos demo del MVP
-- Ejecutar UNA VEZ en Supabase > SQL Editor para que los productos ya
-- cargados muestren imagen real en el catálogo.
-- Usa Lorem Picsum (https://picsum.photos): cada seed devuelve siempre
-- la misma foto, así cada producto queda visualmente estable.
-- Puedes reemplazar las URLs en el panel admin cuando quieras.
-- =====================================================================

update public.productos
   set imagen_url = 'https://picsum.photos/seed/blazer-lino/600/600'
 where nombre = 'Blazer de Lino';

update public.productos
   set imagen_url = 'https://picsum.photos/seed/tenis-lona/600/600'
 where nombre = 'Tenis de Lona';

update public.productos
   set imagen_url = 'https://picsum.photos/seed/cinturon-piel/600/600'
 where nombre = 'Cinturón de Piel';

update public.productos
   set imagen_url = 'https://picsum.photos/seed/camisa-lino/600/600'
 where nombre = 'Camisa de Lino';

update public.productos
   set imagen_url = 'https://picsum.photos/seed/pantalon-chino/600/600'
 where nombre = 'Pantalón Chino';

update public.productos
   set imagen_url = 'https://picsum.photos/seed/sueter-lana/600/600'
 where nombre = 'Suéter de Lana Merino';
