import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useCheckout } from '../hooks/useCheckout.js'
import { formatearPrecio } from '../lib/formato.js'
import IndicadorProgreso from '../components/IndicadorProgreso.jsx'

const METODO_TARJETA = 'tarjeta'
const METODO_EFECTIVO = 'efectivo'

export default function Checkout() {
  const { items, total } = useCart()
  const { estado, pedido, error, pagarConTarjeta, pagarConEfectivo, reintentar } =
    useCheckout()

  const [paso, setPaso] = useState(1)
  const [envio, setEnvio] = useState({
    nombre: '',
    correo: '',
    direccion: '',
    ciudadCp: '',
    optInNoticias: false,
  })
  const [metodo, setMetodo] = useState(METODO_TARJETA)
  const [tarjeta, setTarjeta] = useState({
    numero: '',
    vencimiento: '',
    cvv: '',
  })

  if (estado === 'exito') {
    return <Confirmacion pedido={pedido} />
  }

  if (items.length === 0 && estado === 'idle') {
    return (
      <section className="px-4 pt-6 text-center">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p className="mt-6 text-neutral-600">
          Tu carrito está vacío. Agrega productos antes de pagar.
        </p>
        <Link to="/explorar" className="mt-4 inline-block text-[#c45c2a] underline">
          Explorar productos
        </Link>
      </section>
    )
  }

  function envioCompleto() {
    return (
      envio.nombre.trim() &&
      envio.correo.trim() &&
      envio.direccion.trim() &&
      envio.ciudadCp.trim()
    )
  }

  async function manejarPagar() {
    if (metodo === METODO_TARJETA) {
      await pagarConTarjeta({ tokenTarjeta: tarjeta.numero.replace(/\s+/g, '') })
    } else {
      await pagarConEfectivo()
    }
  }

  return (
    <section className="px-4 pt-6">
      <IndicadorProgreso pasoActual={paso} />

      {paso === 1 && (
        <PasoEnvio
          envio={envio}
          setEnvio={setEnvio}
          completo={envioCompleto()}
          onContinuar={() => setPaso(2)}
        />
      )}

      {paso === 2 && (
        <PasoPago
          items={items}
          total={total}
          metodo={metodo}
          setMetodo={setMetodo}
          tarjeta={tarjeta}
          setTarjeta={setTarjeta}
          estado={estado}
          error={error}
          onPagar={manejarPagar}
          onReintentar={reintentar}
          onVolver={() => setPaso(1)}
        />
      )}
    </section>
  )
}

function PasoEnvio({ envio, setEnvio, completo, onContinuar }) {
  function set(campo) {
    return (e) => setEnvio({ ...envio, [campo]: e.target.value })
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (completo) onContinuar()
      }}
      className="space-y-4"
    >
      <h1 className="text-xl font-semibold">Datos de envío</h1>
      <Campo
        id="nombre"
        label="Nombre completo"
        value={envio.nombre}
        onChange={set('nombre')}
      />
      <Campo
        id="correo"
        label="Correo"
        type="email"
        value={envio.correo}
        onChange={set('correo')}
      />
      <Campo
        id="direccion"
        label="Dirección"
        value={envio.direccion}
        onChange={set('direccion')}
      />
      <Campo
        id="ciudadCp"
        label="Ciudad / Código Postal"
        value={envio.ciudadCp}
        onChange={set('ciudadCp')}
      />

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={envio.optInNoticias}
          onChange={(e) =>
            setEnvio({ ...envio, optInNoticias: e.target.checked })
          }
          className="mt-0.5"
        />
        <span>Quiero recibir novedades por correo</span>
      </label>

      <button
        type="submit"
        disabled={!completo}
        className="w-full rounded bg-[#c45c2a] py-3 font-semibold text-white disabled:opacity-60"
      >
        Continuar al pago →
      </button>
    </form>
  )
}

function PasoPago({
  items,
  total,
  metodo,
  setMetodo,
  tarjeta,
  setTarjeta,
  estado,
  error,
  onPagar,
  onReintentar,
  onVolver,
}) {
  const procesando = estado === 'procesando'
  const fallo = estado === 'error'

  function setCampo(campo) {
    return (e) => setTarjeta({ ...tarjeta, [campo]: e.target.value })
  }

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold">Pago</h1>

      <section aria-label="Resumen del pedido" className="rounded border border-neutral-200 p-3">
        <h2 className="mb-2 text-sm font-semibold">Resumen del pedido</h2>
        <ul className="space-y-1 text-sm">
          {items.map((it) => (
            <li key={it.id} className="flex justify-between">
              <span>
                {it.cantidad}× {it.nombre}
              </span>
              <span>{formatearPrecio(it.precio * it.cantidad)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 flex justify-between border-t border-neutral-200 pt-2 text-sm font-semibold">
          <span>Total</span>
          <span>{formatearPrecio(total)}</span>
        </p>
      </section>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Método de pago</legend>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="metodo"
            value={METODO_TARJETA}
            checked={metodo === METODO_TARJETA}
            onChange={() => setMetodo(METODO_TARJETA)}
          />
          Tarjeta (simulada)
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="metodo"
            value={METODO_EFECTIVO}
            checked={metodo === METODO_EFECTIVO}
            onChange={() => setMetodo(METODO_EFECTIVO)}
          />
          Efectivo contra entrega
        </label>
      </fieldset>

      {metodo === METODO_TARJETA && (
        <div className="space-y-3">
          <Campo
            id="numero"
            label="Número de tarjeta"
            value={tarjeta.numero}
            onChange={setCampo('numero')}
            placeholder="1234 5678 9012 3456"
            ayuda="Datos simulados; no se almacena ninguna información."
          />
          <div className="grid grid-cols-2 gap-3">
            <Campo
              id="vencimiento"
              label="Vencimiento"
              value={tarjeta.vencimiento}
              onChange={setCampo('vencimiento')}
              placeholder="MM/AA"
            />
            <Campo
              id="cvv"
              label="CVV"
              value={tarjeta.cvv}
              onChange={setCampo('cvv')}
              placeholder="123"
            />
          </div>
        </div>
      )}

      {fallo && error && (
        <div
          role="alert"
          className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error.mensaje}
          <button
            type="button"
            onClick={onReintentar}
            className="ml-2 underline"
          >
            Reintentar
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onVolver}
          disabled={procesando}
          className="flex-1 rounded border border-neutral-300 py-3 text-sm font-medium disabled:opacity-60"
        >
          ← Volver
        </button>
        <button
          type="button"
          onClick={onPagar}
          disabled={procesando || (metodo === METODO_TARJETA && !tarjeta.numero.trim())}
          className="flex-[2] rounded bg-[#c45c2a] py-3 font-semibold text-white disabled:opacity-60"
        >
          {procesando ? 'Procesando…' : `Realizar pago — ${formatearPrecio(total)} 🔒`}
        </button>
      </div>
    </div>
  )
}

function Confirmacion({ pedido }) {
  return (
    <section className="px-4 pt-6 text-center">
      <IndicadorProgreso pasoActual={3} />
      <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
        ✓
      </div>
      <h1 className="mt-4 text-2xl font-semibold">¡Pedido confirmado!</h1>
      <p className="mt-2 text-sm text-neutral-600">
        Estado: <span className="font-medium">{pedido.estado}</span>
      </p>
      {pedido.numero_confirmacion && (
        <p className="mt-1 text-sm text-neutral-600">
          Número de confirmación:{' '}
          <span className="font-mono">{pedido.numero_confirmacion}</span>
        </p>
      )}
      <p className="mt-1 text-sm text-neutral-600">
        Total: <span className="font-semibold">{formatearPrecio(pedido.total)}</span>
      </p>
      <Link
        to="/explorar"
        className="mt-8 inline-block w-full rounded bg-[#c45c2a] py-3 font-semibold text-white"
      >
        Seguir comprando
      </Link>
    </section>
  )
}

function Campo({ id, label, type = 'text', value, onChange, placeholder, ayuda }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm"
      />
      {ayuda && <p className="mt-1 text-xs text-neutral-500">{ayuda}</p>}
    </div>
  )
}
