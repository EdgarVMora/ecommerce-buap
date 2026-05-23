import { useCatalog } from '../hooks/useCatalog.js'
import ProductoCard from '../components/ProductoCard.jsx'

export default function Explorar() {
  const { productos, total, cargando, error, query, setQuery } = useCatalog()

  return (
    <section className="px-2.5 pt-4">
      <div className="px-1.5">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar…"
          aria-label="Buscar productos"
          className="w-full rounded border border-neutral-300 px-3 py-2 text-sm"
        />
      </div>

      <header className="mt-4 flex items-baseline justify-between px-1.5">
        <h1 className="text-xl font-semibold">Productos</h1>
        {!cargando && !error && (
          <span className="text-sm text-neutral-500">
            {productos.length} de {total}
          </span>
        )}
      </header>

      {cargando ? (
        <p className="mt-6 px-1.5 text-neutral-600" role="status">
          Cargando productos…
        </p>
      ) : error ? (
        <p className="mt-6 px-1.5 text-red-600" role="alert">
          {error}
        </p>
      ) : productos.length === 0 ? (
        <p className="mt-6 px-1.5 text-neutral-600">
          No se encontraron productos.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {productos.map((producto) => (
            <ProductoCard key={producto.id} producto={producto} />
          ))}
        </div>
      )}
    </section>
  )
}
