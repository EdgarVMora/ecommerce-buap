import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, it, expect, beforeEach } from 'vitest'
import { CartProvider } from '../context/CartContext.jsx'
import BottomNav from '../components/BottomNav.jsx'

function renderBottomNav() {
  return render(
    <MemoryRouter>
      <CartProvider>
        <BottomNav />
      </CartProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('BottomNav', () => {
  it('renderiza los 4 destinos del wireframe', () => {
    renderBottomNav()
    expect(screen.getByRole('link', { name: /inicio/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /explorar/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /carrito/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /cuenta/i })).toBeInTheDocument()
  })

  it('no muestra badge cuando el carrito está vacío', () => {
    renderBottomNav()
    expect(
      screen.queryByLabelText(/artículos en el carrito/i),
    ).not.toBeInTheDocument()
  })

  it('muestra el badge con el total de artículos del carrito', () => {
    window.localStorage.setItem(
      'carrito-buap-v1',
      JSON.stringify([
        {
          id: 'p1',
          nombre: 'X',
          precio: 10,
          stock_disponible: 5,
          cantidad: 3,
          imagen_url: null,
        },
      ]),
    )
    renderBottomNav()
    expect(screen.getByLabelText(/3 artículos en el carrito/i)).toBeInTheDocument()
  })
})
