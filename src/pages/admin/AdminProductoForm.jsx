import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  actualizarProducto,
  crearProducto,
  obtenerProductoAdmin,
} from '../../services/productoService.js'

const VACIO = {
  nombre: '',
  descripcion: '',
  precio: '',
  stock: '',
  imagen_url: '',
  activo: true,
}

function validar(datos) {
  const errores = {}
  if (!datos.nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
  const precio = Number(datos.precio)
  if (!Number.isFinite(precio) || precio < 0) {
    errores.precio = 'El precio debe ser un número mayor o igual a 0.'
  }
  const stock = Number(datos.stock)
  if (!Number.isInteger(stock) || stock < 0) {
    errores.stock = 'El stock debe ser un entero mayor o igual a 0.'
  }
  return errores
}

export default function AdminProductoForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const esEdicion = Boolean(id)

  const [datos, setDatos] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [cargandoInicial, setCargandoInicial] = useState(esEdicion)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (!esEdicion) return
    let activo = true
    obtenerProductoAdmin(id).then((resultado) => {
      if (!activo) return
      if (resultado.error) {
        setErrorServidor(resultado.error.mensaje)
      } else {
        const p = resultado.producto
        setDatos({
          nombre: p.nombre ?? '',
          descripcion: p.descripcion ?? '',
          precio: String(p.precio ?? ''),
          stock: String(p.stock ?? ''),
          imagen_url: p.imagen_url ?? '',
          activo: p.activo ?? true,
        })
      }
      setCargandoInicial(false)
    })
    return () => {
      activo = false
    }
  }, [esEdicion, id])

  function set(campo) {
    return (e) =>
      setDatos((actual) => ({
        ...actual,
        [campo]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
      }))
  }

  async function manejarEnvio(e) {
    e.preventDefault()
    setErrorServidor(null)
    const erroresValidacion = validar(datos)
    setErrores(erroresValidacion)
    if (Object.keys(erroresValidacion).length > 0) return

    setEnviando(true)
    const resultado = esEdicion
      ? await actualizarProducto(id, datos)
      : await crearProducto(datos)
    setEnviando(false)

    if (resultado.error) {
      setErrorServidor(resultado.error.mensaje)
      return
    }
    navigate('/admin/productos', { replace: true })
  }

  if (cargandoInicial) {
    return (
      <p className="px-4 pt-6 text-neutral-600" role="status">
        Cargando producto…
      </p>
    )
  }

  return (
    <section className="px-4 pt-6">
      <Link to="/admin/productos" className="text-sm text-[#c45c2a] underline">
        ← Volver
      </Link>
      <h1 className="mt-2 text-xl font-semibold">
        {esEdicion ? 'Editar producto' : 'Nuevo producto'}
      </h1>

      <form noValidate onSubmit={manejarEnvio} className="mt-4 space-y-4">
        <Campo
          id="nombre"
          label="Nombre"
          value={datos.nombre}
          onChange={set('nombre')}
          error={errores.nombre}
        />
        <div>
          <label htmlFor="descripcion" className="block text-sm font-medium">
            Descripción
          </label>
          <textarea
            id="descripcion"
            value={datos.descripcion}
            onChange={set('descripcion')}
            rows={3}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Campo
            id="precio"
            label="Precio"
            type="number"
            step="0.01"
            value={datos.precio}
            onChange={set('precio')}
            error={errores.precio}
          />
          <Campo
            id="stock"
            label="Stock"
            type="number"
            step="1"
            value={datos.stock}
            onChange={set('stock')}
            error={errores.stock}
          />
        </div>
        <Campo
          id="imagen_url"
          label="URL de imagen (opcional)"
          value={datos.imagen_url}
          onChange={set('imagen_url')}
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            id="activo"
            type="checkbox"
            checked={datos.activo}
            onChange={set('activo')}
          />
          <span>Visible en el catálogo (activo)</span>
        </label>

        {errorServidor && (
          <p role="alert" className="text-sm text-red-600">
            {errorServidor}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded bg-[#c45c2a] py-3 font-semibold text-white disabled:opacity-60"
        >
          {enviando ? 'Guardando…' : esEdicion ? 'Guardar cambios' : 'Crear producto'}
        </button>
      </form>
    </section>
  )
}

function Campo({ id, label, type = 'text', value, onChange, error, step }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type={type}
        step={step}
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `error-${id}` : undefined}
        className="mt-1 w-full rounded border border-neutral-300 px-3 py-2 text-sm"
      />
      {error && (
        <p id={`error-${id}`} className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}
