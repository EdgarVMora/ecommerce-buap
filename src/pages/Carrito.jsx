import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { formatearPrecio } from '../lib/formato.js'

export default function Carrito() {
  const { items, total, totalItems, modificarCantidad, eliminar } = useCart()
  const [mensaje, setMensaje] = useState(null)
  const navigate = useNavigate()

  function cambiar(idProducto, nuevaCantidad) {
    const resultado = modificarCantidad(idProducto, nuevaCantidad)
    setMensaje(resultado.mensaje_estado === 'OK' ? null : resultado.mensaje_estado)
  }

  if (items.length === 0) {
    return (
      <section className="px-4 pt-6 text-center">
        <h1 className="text-2xl font-semibold">Mi carrito</h1>
        <p className="mt-6 text-neutral-600">Tu carrito está vacío.</p>
        <Link
          to="/explorar"
          className="mt-4 inline-block text-[#c45c2a] underline"
        >
          Explorar productos
        </Link>
      </section>
    )
  }

  return (
    <section className="px-4 pt-6">
      <header className="flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Mi carrito</h1>
        <span className="text-sm text-neutral-500">
          {totalItems} {totalItems === 1 ? 'artículo' : 'artículos'}
        </span>
      </header>

      <ul className="mt-4 divide-y divide-neutral-200">
        {items.map((item) => {
          const subtotal = item.precio * item.cantidad
          return (
            <li key={item.id} className="flex gap-3 py-4">
              {item.imagen_url ? (
                <img
                  src={item.imagen_url}
                  alt={item.nombre}
                  className="h-16 w-16 rounded object-cover"
                />
              ) : (
                <div
                  className="h-16 w-16 rounded bg-neutral-100"
                  aria-hidden="true"
                />
              )}

              <div className="flex-1">
                <h2 className="text-sm font-medium">{item.nombre}</h2>
                <p className="mt-1 text-sm text-neutral-600">
                  {formatearPrecio(item.precio)}
                </p>

                <div className="mt-2 flex items-center gap-3">
                  <div
                    className="flex items-center gap-3 rounded border border-neutral-300 px-2"
                    role="group"
                    aria-label={`Cantidad de ${item.nombre}`}
                  >
                    <button
                      type="button"
                      onClick={() => cambiar(item.id, item.cantidad - 1)}
                      disabled={item.cantidad <= 1}
                      aria-label={`Disminuir cantidad de ${item.nombre}`}
                      className="h-7 text-lg disabled:opacity-40"
                    >
                      −
                    </button>
                    <span aria-live="polite">{item.cantidad}</span>
                    <button
                      type="button"
                      onClick={() => cambiar(item.id, item.cantidad + 1)}
                      aria-label={`Aumentar cantidad de ${item.nombre}`}
                      className="h-7 text-lg"
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => eliminar(item.id)}
                    aria-label={`Eliminar ${item.nombre} del carrito`}
                    className="text-sm text-neutral-500 underline"
                  >
                    Eliminar
                  </button>
                </div>
              </div>

              <p className="text-sm font-semibold">{formatearPrecio(subtotal)}</p>
            </li>
          )
        })}
      </ul>

      {mensaje && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {mensaje}
        </p>
      )}

      <dl className="mt-6 space-y-1 border-t border-neutral-200 pt-4 text-sm">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatearPrecio(total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Envío</dt>
          <dd>Gratis</dd>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatearPrecio(total)}</dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={() => navigate('/checkout')}
        className="mt-6 w-full rounded bg-[#c45c2a] py-3 font-semibold text-white"
      >
        Proceder al pago — {formatearPrecio(total)}
      </button>
    </section>
  )
}
