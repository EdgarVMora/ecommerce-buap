// Implementa: CP-09, CP-10, CP-11, CP-45, CP-46 (plan_de_pruebas.md §7.2 y §7.7)
// Característica 2 · CU-2 · RU-02 (+ integración con Característica 3 / RU-03)

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../services/productoService.js', () => ({
  listarProductos: vi.fn(),
  obtenerProducto: vi.fn(),
}))

import { obtenerProducto } from '../services/productoService.js'
import { CartProvider } from '../context/CartContext.jsx'
import ProductoDetalle from '../pages/ProductoDetalle.jsx'

function renderDetalle(id = 'p1') {
  return render(
    <MemoryRouter initialEntries={[`/producto/${id}`]}>
      <CartProvider>
        <Routes>
          <Route path="/producto/:id" element={<ProductoDetalle />} />
        </Routes>
      </CartProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  window.localStorage.clear()
})

describe('ProductoDetalle · CU-2', () => {
  it('CP-09 · Detalle muestra nombre, descripción y stock disponible', async () => {
    obtenerProducto.mockResolvedValue({
      producto: {
        id: 'p1',
        nombre: 'Blazer de Lino',
        descripcion: 'Blazer ligero, ideal para clima cálido.',
        precio: 128,
        stock: 12,
        imagen_url: null,
      },
    })

    renderDetalle('p1')

    expect(await screen.findByRole('heading', { name: /blazer de lino/i })).toBeInTheDocument()
    expect(
      screen.getByText(/blazer ligero, ideal para clima cálido/i),
    ).toBeInTheDocument()
    expect(screen.getByText(/stock disponible: 12/i)).toBeInTheDocument()
  })

  it('CP-46 · Detalle marca "Agotado" cuando stock = 0 (etiqueta de stock)', async () => {
    obtenerProducto.mockResolvedValue({
      producto: {
        id: 'p2',
        nombre: 'Camisa de Lino',
        descripcion: 'desc',
        precio: 42,
        stock: 0,
        imagen_url: null,
      },
    })

    renderDetalle('p2')

    const ocurrencias = await screen.findAllByText(/agotado/i)
    expect(ocurrencias.length).toBeGreaterThanOrEqual(1)
  })

  it('CP-10 · CU-2 E1 — producto no encontrado muestra error y enlace de regreso', async () => {
    obtenerProducto.mockResolvedValue({
      error: { tipo: 'no_encontrado', mensaje: 'Producto no encontrado.' },
    })

    renderDetalle('p-inexistente')

    expect(
      await screen.findByText(/producto no encontrado/i),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /volver al catálogo/i }),
    ).toBeInTheDocument()
  })

  it('CP-45 · Botón "Agregar al carrito" agrega el producto y muestra confirmación', async () => {
    obtenerProducto.mockResolvedValue({
      producto: {
        id: 'p1',
        nombre: 'Blazer de Lino',
        descripcion: 'd',
        precio: 128,
        stock: 12,
        imagen_url: null,
      },
    })
    const user = userEvent.setup()
    renderDetalle('p1')

    await user.click(
      await screen.findByRole('button', { name: /agregar al carrito/i }),
    )
    expect(screen.getByText(/producto agregado al carrito/i)).toBeInTheDocument()
  })

  it('CP-11 · CU-2 E1 — botón queda deshabilitado y rotulado "Agotado" si stock = 0', async () => {
    obtenerProducto.mockResolvedValue({
      producto: {
        id: 'p1',
        nombre: 'Camisa de Lino',
        descripcion: 'd',
        precio: 42,
        stock: 0,
        imagen_url: null,
      },
    })

    renderDetalle('p1')

    const boton = await screen.findByRole('button', { name: /agotado/i })
    expect(boton).toBeDisabled()
  })
})
