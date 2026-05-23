// Modelo · Característica 2 (Catálogo) · RU-02 · CU-2
// Único punto de acceso a la tabla productos. Devuelve solo productos
// activos al cliente; el panel admin (RU-05) usará otras consultas.

import { supabase } from '../lib/supabaseClient.js'

const COLUMNAS = 'id, nombre, descripcion, precio, stock, imagen_url'

export async function listarProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select(COLUMNAS)
    .eq('activo', true)
    .order('nombre', { ascending: true })

  if (error) return { error: { mensaje: error.message } }
  return { productos: data ?? [] }
}

export async function obtenerProducto(id) {
  const { data, error } = await supabase
    .from('productos')
    .select(COLUMNAS)
    .eq('id', id)
    .eq('activo', true)
    .maybeSingle()

  if (error) return { error: { mensaje: error.message } }
  if (!data) {
    return { error: { tipo: 'no_encontrado', mensaje: 'Producto no encontrado.' } }
  }
  return { producto: data }
}
