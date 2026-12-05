// useMovimiento.js: indica si el sistema pide "reducir movimiento" para desactivar animaciones largas

import { useEffect, useState } from 'react'

const consulta = '(prefers-reduced-motion: reduce)' // preferencia de accesibilidad del sistema operativo

// Lectura directa (útil fuera de componentes)
export const movimientoReducido = () => window.matchMedia?.(consulta).matches ?? false

// Hook: se actualiza si el usuario cambia la preferencia con la app abierta
export function useMovimientoReducido() {
  const [reducido, setReducido] = useState(movimientoReducido)
  useEffect(() => {
    const media = window.matchMedia(consulta)
    const alCambiar = () => setReducido(media.matches)
    media.addEventListener('change', alCambiar)
    return () => media.removeEventListener('change', alCambiar)
  }, [])
  return reducido
}
