import { Link } from 'react-router-dom'

export default function Login() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Iniciar sesión</h1>
      <p className="mt-2 text-neutral-600">
        Formulario de login (CU-1). Por implementar.
      </p>
      <p className="mt-6 text-sm">
        ¿No tienes cuenta?{' '}
        <Link to="/registro" className="text-[#c45c2a] underline">
          Regístrate
        </Link>
      </p>
    </section>
  )
}
