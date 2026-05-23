const PASOS = ['Envío', 'Pago', 'Confirmación']

export default function IndicadorProgreso({ pasoActual }) {
  return (
    <ol aria-label="Progreso del checkout" className="mb-6 flex items-center gap-2">
      {PASOS.map((etiqueta, idx) => {
        const numero = idx + 1
        const completado = numero < pasoActual
        const activo = numero === pasoActual
        return (
          <li key={etiqueta} className="flex flex-1 items-center gap-2">
            <span
              aria-current={activo ? 'step' : undefined}
              className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                completado || activo
                  ? 'bg-[#c45c2a] text-white'
                  : 'bg-neutral-200 text-neutral-500'
              }`}
            >
              {completado ? '✓' : numero}
            </span>
            <span
              className={`text-xs ${
                activo ? 'font-semibold' : 'text-neutral-500'
              }`}
            >
              {etiqueta}
            </span>
            {numero < PASOS.length && (
              <span className="h-px flex-1 bg-neutral-200" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
