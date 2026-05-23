// Implementa: CP-06, CP-07, CP-08 (plan_de_pruebas.md §7.2)
// Característica 2 · CU-2 Catálogo · RU-02
// Incluye además un test complementario (refuerzo de CP-11) que verifica que
// el listado también marca "Agotado" cuando stock = 0; no aparece en la
// matriz del plan pero comparte el código del componente ProductoCard.

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../services/productoService.js', () => ({
  listarProductos: vi.fn(),
  obtenerProducto: vi.fn(),
}))

import { listarProductos } from '../services/productoService.js'
import { CartProvider } from '../context/CartContext.jsx'
import Explorar from '../pages/Explorar.jsx'

const PRODUCTOS_DEMO = [
  {
    id: 'p1',
    nombre: 'Blazer de Lino',
    descripcion: 'd1',
    precio: 128,
    stock: 12,
    imagen_url: null,
  },
  {
    id: 'p2',
    nombre: 'Tenis de Lona',
    descripcion: 'd2',
    precio: 64,
    stock: 25,
    imagen_url: null,
  },
  {
    id: 'p3',
    nombre: 'Camisa de Lino',
    descripcion: 'd3',
    precio: 42,
    stock: 0,
    imagen_url: null,
  },
]

function renderExplorar() {
  return render(
    <MemoryRouter>
      <CartProvider>
        <Explorar />
      </CartProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  window.localStorage.clear()
})

describe('Explorar · CU-2', () => {
  it('CP-06 · CU-2 flujo básico — renderiza los productos activos en la rejilla', async () => {
    listarProductos.mockResolvedValue({ productos: PRODUCTOS_DEMO })
    renderExplorar()

    expect(await screen.findByText('Blazer de Lino')).toBeInTheDocument()
    expect(screen.getByText('Tenis de Lona')).toBeInTheDocument()
    expect(screen.getByText('Camisa de Lino')).toBeInTheDocument()
  })

  it('Complemento (refuerzo CP-11) — marca "Agotado" en el listado si stock = 0', async () => {
    listarProductos.mockResolvedValue({ productos: PRODUCTOS_DEMO })
    renderExplorar()

    expect(await screen.findByText('Camisa de Lino')).toBeInTheDocument()
    expect(screen.getByText(/agotado/i)).toBeInTheDocument()
  })

  it('CP-07 · Búsqueda filtra por nombre del producto', async () => {
    listarProductos.mockResolvedValue({ productos: PRODUCTOS_DEMO })
    const user = userEvent.setup()
    renderExplorar()

    await screen.findByText('Blazer de Lino')
    await user.type(screen.getByLabelText(/buscar productos/i), 'lino')

    expect(screen.getByText('Blazer de Lino')).toBeInTheDocument()
    expect(screen.getByText('Camisa de Lino')).toBeInTheDocument()
    expect(screen.queryByText('Tenis de Lona')).not.toBeInTheDocument()
  })

  it('CP-08 · Estado vacío cuando ningún producto coincide con la búsqueda', async () => {
    listarProductos.mockResolvedValue({ productos: PRODUCTOS_DEMO })
    const user = userEvent.setup()
    renderExplorar()

    await screen.findByText('Blazer de Lino')
    await user.type(
      screen.getByLabelText(/buscar productos/i),
      'no-existe-nada',
    )

    expect(screen.getByText(/no se encontraron productos/i)).toBeInTheDocument()
  })
})
