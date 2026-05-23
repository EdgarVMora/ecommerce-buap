// Pruebas Característica 3 (página Carrito).
// Verifica render con líneas, controles +/-/eliminar y estado vacío.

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
  it('muestra estado vacío cuando no hay items', () => {
    renderCarrito()
    expect(screen.getByText(/tu carrito está vacío/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /explorar productos/i }),
    ).toBeInTheDocument()
  })

  it('lista las líneas con sus subtotales y el total general', () => {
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

  it('aumenta la cantidad al pulsar +', async () => {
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

  it('elimina la línea con el botón Eliminar', async () => {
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
