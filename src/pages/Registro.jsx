import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_CONTRASENA = 6

function validar({ nombre, correo, contrasena }) {
  const errores = {}
  if (!nombre.trim()) errores.nombre = 'El nombre es obligatorio.'
  if (!REGEX_CORREO.test(correo)) errores.correo = 'Ingresa un correo válido.'
  if (contrasena.length < MIN_CONTRASENA) {
    errores.contrasena = `La contraseña debe tener al menos ${MIN_CONTRASENA} caracteres.`
  }
  return errores
}

export default function Registro() {
  const { registrar, usuario } = useAuth()
  const navigate = useNavigate()
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [errores, setErrores] = useState({})
  const [errorServidor, setErrorServidor] = useState(null)
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    if (usuario) navigate('/', { replace: true })
  }, [usuario, navigate])

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setErrorServidor(null)
    const erroresValidacion = validar({ nombre, correo, contrasena })
    setErrores(erroresValidacion)
    if (Object.keys(erroresValidacion).length > 0) return

    setEnviando(true)
    const resultado = await registrar({ nombre, correo, contrasena })
    setEnviando(false)

    if (resultado.error) {
      setErrorServidor(resultado.error.mensaje)
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <section>
      <h1 className="text-2xl font-semibold">Crear cuenta</h1>
      <form noValidate onSubmit={manejarEnvio} className="mt-6 space-y-4">
        <div>
          <label htmlFor="nombre" className="block text-sm font-medium">
            Nombre
          </label>
          <input
            id="nombre"
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? 'error-nombre' : undefined}
          />
          {errores.nombre && (
            <p id="error-nombre" className="mt-1 text-sm text-red-600">
              {errores.nombre}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="correo" className="block text-sm font-medium">
            Correo
          </label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            aria-invalid={Boolean(errores.correo)}
            aria-describedby={errores.correo ? 'error-correo' : undefined}
          />
          {errores.correo && (
            <p id="error-correo" className="mt-1 text-sm text-red-600">
              {errores.correo}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="contrasena" className="block text-sm font-medium">
            Contraseña
          </label>
          <input
            id="contrasena"
            type="password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            className="mt-1 w-full rounded border border-neutral-300 px-3 py-2"
            aria-invalid={Boolean(errores.contrasena)}
            aria-describedby={errores.contrasena ? 'error-contrasena' : undefined}
          />
          {errores.contrasena && (
            <p id="error-contrasena" className="mt-1 text-sm text-red-600">
              {errores.contrasena}
            </p>
          )}
        </div>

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
          {enviando ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>

      <p className="mt-6 text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="text-[#c45c2a] underline">
          Inicia sesión
        </Link>
      </p>
    </section>
  )
}
