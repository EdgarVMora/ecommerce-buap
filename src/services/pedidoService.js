// Modelo · Característica 4 (Checkout) · CU-3 · RU-04
// Persistencia de Pedido + DetallePedido. El snapshot de nombre/precio se
// guarda en detalle_pedido en BD (RNF-PRO-03 integridad histórica de precios).

import { supabase } from '../lib/supabaseClient.js'

export async function crearPedido({
  idUsuario,
  items,
  total,
  estado,
  numeroConfirmacion = null,
}) {
  const { data: pedido, error: errorPedido } = await supabase
    .from('pedidos')
    .insert({
      id_usuario: idUsuario,
      estado,
      total,
      numero_confirmacion: numeroConfirmacion,
    })
    .select('id, estado, total, numero_confirmacion, creado_en')
    .single()

  if (errorPedido) {
    return { error: { mensaje: errorPedido.message } }
  }

  const detalles = items.map((it) => ({
    id_pedido: pedido.id,
    id_producto: it.id,
    nombre_producto: it.nombre,
    precio_unitario: it.precio,
    cantidad: it.cantidad,
    subtotal: it.precio * it.cantidad,
  }))

  const { error: errorDetalle } = await supabase
    .from('detalle_pedido')
    .insert(detalles)

  if (errorDetalle) {
    // El pedido se creó pero el detalle falló; reportamos para que el
    // controlador decida (en el MVP, mostramos error al usuario).
    return { error: { mensaje: errorDetalle.message }, pedido }
  }

  return { pedido }
}

export async function listarPedidosUsuario(idUsuario) {
  const { data, error } = await supabase
    .from('pedidos')
    .select('id, estado, total, numero_confirmacion, creado_en')
    .eq('id_usuario', idUsuario)
    .order('creado_en', { ascending: false })

  if (error) return { error: { mensaje: error.message } }
  return { pedidos: data ?? [] }
}

// Característica 6 (RU-06): admin ve todos los pedidos.
// RLS lo permite solo cuando es_admin() = true.
export async function listarTodosPedidos() {
  const { data, error } = await supabase
    .from('pedidos')
    .select(
      'id, estado, total, numero_confirmacion, creado_en, id_usuario, perfiles ( nombre )',
    )
    .order('creado_en', { ascending: false })

  if (error) return { error: { mensaje: error.message } }
  return { pedidos: data ?? [] }
}
