// useInteraccion.js: efectos que siguen al cursor — luz sobre tarjetas, inclinación 3D de opciones y botones "magnéticos"
// Solo se activan con mouse (no en pantallas táctiles) y si el sistema no pide reducir movimiento

import { useEffect } from 'react'
import { movimientoReducido } from './useMovimiento'

const LUZ = '.tarjeta, .bloque, .opcion, .pieza' // elementos con luz que sigue al cursor
const INCLINAR = '.opcion, .pieza, .cifra' // elementos que se inclinan en 3D
const MAGNETICO = '.boton-principal' // botones que se acercan un poco al cursor

export function useInteraccion() {
  useEffect(() => {
    const conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!conMouse || movimientoReducido()) return

    let cuadro = null
    let ultimo = null // último evento pendiente de procesar
    const tocados = new Set() // elementos con estilos aplicados (para limpiarlos al salir)

    // Aplica los estilos según la posición del cursor (una vez por cuadro de animación)
    const procesar = () => {
      cuadro = null
      const e = ultimo
      const activos = new Set()

      const luz = e.target.closest?.(LUZ)
      if (luz) {
        const r = luz.getBoundingClientRect()
        luz.style.setProperty('--mx', `${e.clientX - r.left}px`)
        luz.style.setProperty('--my', `${e.clientY - r.top}px`)
        activos.add(luz)
      }

      const inclinar = e.target.closest?.(INCLINAR)
      if (inclinar) {
        const r = inclinar.getBoundingClientRect()
        const x = (e.clientX - r.left) / r.width - 0.5 // -0.5 a 0.5
        const y = (e.clientY - r.top) / r.height - 0.5
        inclinar.style.setProperty('--ry', `${x * 14}deg`)
        inclinar.style.setProperty('--rx', `${-y * 14}deg`)
        activos.add(inclinar)
      }

      const iman = e.target.closest?.(MAGNETICO)
      if (iman && !iman.disabled) {
        const r = iman.getBoundingClientRect()
        iman.style.setProperty('--mag-x', `${(e.clientX - r.left - r.width / 2) * 0.22}px`)
        iman.style.setProperty('--mag-y', `${(e.clientY - r.top - r.height / 2) * 0.35}px`)
        activos.add(iman)
      }

      // Los elementos que el cursor ya dejó regresan a su posición normal
      tocados.forEach((el) => {
        if (!activos.has(el)) {
          ;['--rx', '--ry', '--mag-x', '--mag-y'].forEach((v) => el.style.removeProperty(v))
          tocados.delete(el)
        }
      })
      activos.forEach((el) => tocados.add(el))
    }

    const mover = (e) => {
      ultimo = e
      if (!cuadro) cuadro = requestAnimationFrame(procesar)
    }

    document.addEventListener('pointermove', mover, { passive: true })
    return () => {
      document.removeEventListener('pointermove', mover)
      if (cuadro) cancelAnimationFrame(cuadro)
    }
  }, [])
}
