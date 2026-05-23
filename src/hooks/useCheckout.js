// Controlador · Característica 4 (Checkout) · CU-3
// Implementa la especificación estructurada Procesar_Pago_Checkout
// (Entrega 1, sec 3.6):
//   precondición:  carrito no vacío + usuario autenticado + total > 0
//   acción:        invocar pasarela; si OK, crear pedido + detalle_pedido
//   postcondición: pedido en estado 'pagada' vinculado al usuario
//   efectos colaterales: vaciar el carrito
//
// Nota MVP: el descuento de stock en BD queda fuera de esta iteración
// (RLS solo permite a admin actualizar productos; se requeriría un trigger
// en BD o una Edge Function — explícitamente fuera del alcance del MVP).

import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { pasarelaPagos } from '../services/payments/index.js'
import { crearPedido } from '../services/pedidoService.js'

const SIN_SESION = 'Debes iniciar sesión para pagar.'
const CARRITO_VACIO = 'El carrito está vacío.'

export function useCheckout() {
  const { usuario } = useAuth()
  const { items, total, vaciar } = useCart()
  const [estado, setEstado] = useState('idle') // idle | procesando | exito | error
  const [pedido, setPedido] = useState(null)
  const [error, setError] = useState(null)

  function validarPrecondiciones() {
    if (!usuario) return { ok: false, mensaje: SIN_SESION }
    if (items.length === 0 || total <= 0) return { ok: false, mensaje: CARRITO_VACIO }
    return { ok: true }
  }

  async function persistir({ estadoPedido, numeroConfirmacion }) {
    return crearPedido({
      idUsuario: usuario.id,
      items,
      total,
      estado: estadoPedido,
      numeroConfirmacion,
    })
  }

  async function pagarConTarjeta({ tokenTarjeta }) {
    const pre = validarPrecondiciones()
    if (!pre.ok) {
      setEstado('error')
      setError({ mensaje: pre.mensaje })
      return
    }

    setEstado('procesando')
    setError(null)

    const respuesta = await pasarelaPagos.procesarPago({
      token: tokenTarjeta,
      total,
      idUsuario: usuario.id,
    })

    if (!respuesta.estadoTransaccion) {
      // E1: Pago rechazado — no se crea pedido, se permite reintentar.
      setEstado('error')
      setError({ mensaje: respuesta.mensaje })
      return
    }

    const resultado = await persistir({
      estadoPedido: 'pagada',
      numeroConfirmacion: respuesta.numeroConfirmacion,
    })

    if (resultado.error) {
      setEstado('error')
      setError(resultado.error)
      return
    }

    vaciar()
    setPedido(resultado.pedido)
    setEstado('exito')
  }

  // CU-3 A1: pago en efectivo / contra entrega → pedido en estado 'pendiente'.
  async function pagarConEfectivo() {
    const pre = validarPrecondiciones()
    if (!pre.ok) {
      setEstado('error')
      setError({ mensaje: pre.mensaje })
      return
    }

    setEstado('procesando')
    setError(null)

    const resultado = await persistir({
      estadoPedido: 'pendiente',
      numeroConfirmacion: null,
    })

    if (resultado.error) {
      setEstado('error')
      setError(resultado.error)
      return
    }

    vaciar()
    setPedido(resultado.pedido)
    setEstado('exito')
  }

  function reintentar() {
    setEstado('idle')
    setError(null)
  }

  return {
    estado,
    pedido,
    error,
    pagarConTarjeta,
    pagarConEfectivo,
    reintentar,
  }
}
