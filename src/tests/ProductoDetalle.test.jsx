// Pruebas CU-2 (detalle) · Característica 2.
// Cubre render normal, indicador de "Agotado" y caso "no encontrado"
// (vertiente de E1: producto no disponible).

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

vi.mock('../services/productoService.js', () => ({
  listarProductos: vi.fn(),
  obtenerProducto: vi.fn(),
}))

import { obtenerProducto } from '../services/productoService.js'
import ProductoDetalle from '../pages/ProductoDetalle.jsx'

function renderDetalle(id = 'p1') {
  return render(
    <MemoryRouter initialEntries={[`/producto/${id}`]}>
      <Routes>
        <Route path="/producto/:id" element={<ProductoDetalle />} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('ProductoDetalle · CU-2', () => {
  it('muestra nombre, descripción y stock disponible', async () => {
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

  it('marca "Agotado" cuando stock es 0', async () => {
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

    expect(await screen.findByText(/agotado/i)).toBeInTheDocument()
  })

  it('muestra error y enlace de regreso si el producto no existe (E1)', async () => {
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
})
