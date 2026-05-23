import { Link } from 'react-router-dom'
import { useCatalog } from '../hooks/useCatalog.js'
import ProductoCard from '../components/ProductoCard.jsx'

const HERO_URL =
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=900&auto=format&fit=crop&q=80'

const VALORES = [
  { titulo: 'Envío gratis', detalle: 'En todos los pedidos' },
  { titulo: 'Pago seguro', detalle: 'Transacciones cifradas' },
  { titulo: 'Calidad', detalle: 'Materiales seleccionados' },
]

export default function Inicio() {
  const { productos, cargando } = useCatalog()
  const destacados = productos.slice(0, 4)

  return (
    <div className="pb-2">
      {/* Hero */}
      <section
        className="relative h-[420px] w-full overflow-hidden bg-neutral-900"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.7) 100%), url(${HERO_URL})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        aria-label="Hero del catálogo"
      >
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 text-white">
          <p
            className="font-display text-4xl leading-none text-white/90"
            style={{ fontFamily: '"Caveat", system-ui, sans-serif' }}
          >
            Nueva temporada
          </p>
          <h1 className="text-3xl font-bold leading-tight">
            Esenciales con
            <br />
            personalidad.
          </h1>
          <p className="text-sm text-white/80">
            Piezas cuidadas, sin pretensiones, listas para tu día a día.
          </p>
          <Link
            to="/explorar"
            className="mt-1 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#c45c2a] transition hover:bg-neutral-100"
          >
            Explorar catálogo →
          </Link>
        </div>
      </section>

      {/* Productos destacados */}
      <section className="px-2.5 pt-8">
        <header className="flex items-end justify-between px-1.5">
          <div>
            <p
              className="text-xl text-neutral-500"
              style={{ fontFamily: '"Caveat", system-ui, sans-serif' }}
            >
              Lo más reciente
            </p>
            <h2 className="text-lg font-semibold">Productos destacados</h2>
          </div>
          <Link
            to="/explorar"
            className="text-xs font-semibold text-[#c45c2a] underline"
          >
            Ver todo
          </Link>
        </header>

        {cargando ? (
          <p className="mt-6 px-1.5 text-sm text-neutral-600" role="status">
            Cargando productos…
          </p>
        ) : destacados.length === 0 ? (
          <p className="mt-6 px-1.5 text-sm text-neutral-600">
            Aún no hay productos disponibles.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {destacados.map((producto) => (
              <ProductoCard key={producto.id} producto={producto} />
            ))}
          </div>
        )}
      </section>

      {/* Banner secundario */}
      <section className="mx-2.5 mt-8 overflow-hidden rounded-xl bg-[#c45c2a] text-white">
        <div className="flex items-center gap-4 p-5">
          <div className="flex-1">
            <p
              className="text-2xl leading-none"
              style={{ fontFamily: '"Caveat", system-ui, sans-serif' }}
            >
              Recién llegado
            </p>
            <h3 className="mt-1 text-lg font-bold leading-snug">
              Pieza estrella de la temporada
            </h3>
            <Link
              to="/explorar"
              className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#c45c2a]"
            >
              Descubrir →
            </Link>
          </div>
          <img
            src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=240&auto=format&fit=crop&q=80"
            alt=""
            aria-hidden="true"
            className="h-24 w-24 rounded-lg object-cover"
            loading="lazy"
          />
        </div>
      </section>

      {/* Value props */}
      <section className="mt-8 grid grid-cols-3 gap-1 border-y border-neutral-200 bg-white px-2 py-5 text-center">
        {VALORES.map((v) => (
          <div key={v.titulo} className="px-1">
            <p className="text-xs font-semibold text-[#c45c2a]">{v.titulo}</p>
            <p className="mt-1 text-[10px] leading-tight text-neutral-500">
              {v.detalle}
            </p>
          </div>
        ))}
      </section>

      <p
        className="mt-6 px-4 text-center text-[10px] uppercase tracking-widest text-neutral-400"
        style={{ fontFamily: '"Space Mono", ui-monospace, monospace' }}
      >
        e-commerce buap · mvp · primavera 2026
      </p>
    </div>
  )
}
