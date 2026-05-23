// Modelo · Característica 2 (Catálogo) y Característica 5 (Panel Admin).
// Único punto de acceso a la tabla productos.
//   - Lecturas de cliente: listarProductos / obtenerProducto (filtran activo).
//   - Operaciones admin: listarTodosProductos, crearProducto,
//     actualizarProducto, cambiarEstadoProducto. La RLS del esquema solo
//     permite estas operaciones cuando es_admin() = true.

import { supabase } from '../lib/supabaseClient.js'

const COLUMNAS = 'id, nombre, descripcion, precio, stock, imagen_url, activo'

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

// ---------------------------------------------------------------------------
// Operaciones de administrador (RU-05). RLS exige rol = 'admin'.
// ---------------------------------------------------------------------------

export async function listarTodosProductos() {
  const { data, error } = await supabase
    .from('productos')
    .select(COLUMNAS)
    .order('nombre', { ascending: true })

  if (error) return { error: { mensaje: error.message } }
  return { productos: data ?? [] }
}

export async function obtenerProductoAdmin(id) {
  const { data, error } = await supabase
    .from('productos')
    .select(COLUMNAS)
    .eq('id', id)
    .maybeSingle()

  if (error) return { error: { mensaje: error.message } }
  if (!data) {
    return { error: { tipo: 'no_encontrado', mensaje: 'Producto no encontrado.' } }
  }
  return { producto: data }
}

export async function crearProducto(datos) {
  const { data, error } = await supabase
    .from('productos')
    .insert({
      nombre: datos.nombre,
      descripcion: datos.descripcion || null,
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      imagen_url: datos.imagen_url || null,
      activo: datos.activo ?? true,
    })
    .select(COLUMNAS)
    .single()

  if (error) return { error: { mensaje: error.message } }
  return { producto: data }
}

export async function actualizarProducto(id, datos) {
  const { data, error } = await supabase
    .from('productos')
    .update({
      nombre: datos.nombre,
      descripcion: datos.descripcion || null,
      precio: Number(datos.precio),
      stock: Number(datos.stock),
      imagen_url: datos.imagen_url || null,
      activo: datos.activo ?? true,
    })
    .eq('id', id)
    .select(COLUMNAS)
    .single()

  if (error) return { error: { mensaje: error.message } }
  return { producto: data }
}

// "Eliminar" del wireframe se implementa como soft-delete (activo=false) para
// preservar la integridad histórica de detalle_pedido (RNF-PRO-03).
export async function cambiarEstadoProducto(id, activo) {
  const { data, error } = await supabase
    .from('productos')
    .update({ activo })
    .eq('id', id)
    .select(COLUMNAS)
    .single()

  if (error) return { error: { mensaje: error.message } }
  return { producto: data }
}
