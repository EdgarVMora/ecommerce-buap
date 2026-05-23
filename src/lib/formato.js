const FORMATEADOR_MXN = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
})

export function formatearPrecio(precio) {
  return FORMATEADOR_MXN.format(Number(precio))
}
