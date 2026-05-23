// Implementa: CP-21, CP-22, CP-23, CP-24 (plan_de_pruebas.md §7.3)
// Característica 3 · CU-2 A1 · RU-03 (UI de la página Carrito).

import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { CartProvider } from '../context/CartContext.jsx'
import Carrito from '../pages/Carrito.jsx'

function precargarCarrito(items) {
  window.localStorage.setItem('carrito-buap-v1', JSON.stringify(items))
}

function renderCarrito() {
  return render(
    <MemoryRouter>
      <CartProvider>
        <Carrito />
      </CartProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('Carrito · CU-2 A1', () => {
  it('CP-21 · Página Carrito — estado vacío con enlace a explorar', () => {
    renderCarrito()
    expect(screen.getByText(/tu carrito está vacío/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /explorar productos/i }),
    ).toBeInTheDocument()
  })

  it('CP-22 · Página Carrito — lista líneas y muestra subtotal/total', () => {
    precargarCarrito([
      {
        id: 'p1',
        nombre: 'Blazer de Lino',
        precio: 100,
        stock_disponible: 10,
        cantidad: 2,
        imagen_url: null,
      },
      {
        id: 'p2',
        nombre: 'Tenis de Lona',
        precio: 50,
        stock_disponible: 5,
        cantidad: 1,
        imagen_url: null,
      },
    ])
    renderCarrito()

    expect(screen.getByText('Blazer de Lino')).toBeInTheDocument()
    expect(screen.getByText('Tenis de Lona')).toBeInTheDocument()
    expect(screen.getAllByText(/\$250/)[0]).toBeInTheDocument()
  })

  it('CP-23 · Página Carrito — pulsar + aumenta la cantidad de la línea', async () => {
    precargarCarrito([
      {
        id: 'p1',
        nombre: 'Blazer de Lino',
        precio: 100,
        stock_disponible: 10,
        cantidad: 1,
        imagen_url: null,
      },
    ])
    const user = userEvent.setup()
    renderCarrito()

    await user.click(
      screen.getByRole('button', { name: /aumentar cantidad de blazer/i }),
    )
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('CP-24 · Página Carrito — botón Eliminar quita la línea', async () => {
    precargarCarrito([
      {
        id: 'p1',
        nombre: 'Blazer de Lino',
        precio: 100,
        stock_disponible: 10,
        cantidad: 1,
        imagen_url: null,
      },
    ])
    const user = userEvent.setup()
    renderCarrito()

    await user.click(
      screen.getByRole('button', { name: /eliminar blazer de lino/i }),
    )
    expect(screen.getByText(/tu carrito está vacío/i)).toBeInTheDocument()
  })
})
