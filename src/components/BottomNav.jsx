import { NavLink } from 'react-router-dom'

const destinos = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/explorar', label: 'Explorar' },
  { to: '/carrito', label: 'Carrito' },
  { to: '/cuenta', label: 'Cuenta' },
]

export default function BottomNav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 mx-auto flex max-w-[430px] items-center justify-around border-t border-neutral-200 bg-white py-3"
    >
      {destinos.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `text-sm ${isActive ? 'font-semibold text-[#c45c2a]' : 'text-neutral-600'}`
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
