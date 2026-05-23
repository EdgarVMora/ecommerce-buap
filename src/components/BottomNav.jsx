import { NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'

const destinos = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/explorar', label: 'Explorar' },
  { to: '/carrito', label: 'Carrito' },
  { to: '/cuenta', label: 'Cuenta' },
]

export default function BottomNav() {
  const { totalItems } = useCart()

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
            `relative text-sm ${isActive ? 'font-semibold text-[#c45c2a]' : 'text-neutral-600'}`
          }
        >
          {label}
          {to === '/carrito' && totalItems > 0 && (
            <span
              aria-label={`${totalItems} artículos en el carrito`}
              className="absolute -top-2 -right-4 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c45c2a] px-1 text-[10px] font-semibold text-white"
            >
              {totalItems}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
