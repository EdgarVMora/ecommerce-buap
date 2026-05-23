import { Link } from 'react-router-dom'

export default function Registro() {
  return (
    <section>
      <h1 className="text-2xl font-semibold">Crear cuenta</h1>
      <p className="mt-2 text-neutral-600">
        Formulario de registro (CU-1). Por implementar.
      </p>
      <p className="mt-6 text-sm">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="text-[#c45c2a] underline">
          Inicia sesión
        </Link>
      </p>
    </section>
  )
}
