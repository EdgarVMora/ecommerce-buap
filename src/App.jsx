import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import { CartProvider } from './context/CartContext.jsx'
import Layout from './components/Layout.jsx'
import AuthLayout from './components/AuthLayout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminRoute from './components/AdminRoute.jsx'
import Inicio from './pages/Inicio.jsx'
import Explorar from './pages/Explorar.jsx'
import ProductoDetalle from './pages/ProductoDetalle.jsx'
import Carrito from './pages/Carrito.jsx'
import Checkout from './pages/Checkout.jsx'
import Cuenta from './pages/Cuenta.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import AdminInicio from './pages/admin/AdminInicio.jsx'
import AdminProductos from './pages/admin/AdminProductos.jsx'
import AdminProductoForm from './pages/admin/AdminProductoForm.jsx'
import AdminPedidos from './pages/admin/AdminPedidos.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/registro" element={<Registro />} />
            </Route>

            <Route element={<Layout />}>
              <Route path="/" element={<Inicio />} />
              <Route path="/explorar" element={<Explorar />} />
              <Route path="/producto/:id" element={<ProductoDetalle />} />
              <Route path="/carrito" element={<Carrito />} />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <Checkout />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/cuenta"
                element={
                  <ProtectedRoute>
                    <Cuenta />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminInicio />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/productos"
                element={
                  <AdminRoute>
                    <AdminProductos />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/productos/nuevo"
                element={
                  <AdminRoute>
                    <AdminProductoForm />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/productos/:id/editar"
                element={
                  <AdminRoute>
                    <AdminProductoForm />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/pedidos"
                element={
                  <AdminRoute>
                    <AdminPedidos />
                  </AdminRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
