// useRevelar.js: agrega la clase "visible" a los elementos .revelar cuando entran en pantalla (aparecen al desplazarse)

import { useEffect } from 'react'
import { movimientoReducido } from './useMovimiento'

// claves: valores que, al cambiar, agregan elementos nuevos que también deben observarse
export function useRevelar(contenedor, claves = []) {
  useEffect(() => {
    const raiz = contenedor.current
    if (!raiz) return
    const elementos = raiz.querySelectorAll('.revelar:not(.visible)')
    // Sin animaciones (o sin soporte), todo se muestra de inmediato
    if (movimientoReducido() || !('IntersectionObserver' in window)) {
      elementos.forEach((el) => el.classList.add('visible'))
      return
    }
    const observador = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('visible')
            observador.unobserve(e.target) // solo se anima la primera vez
          }
        }),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    )
    elementos.forEach((el) => observador.observe(el))
    return () => observador.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contenedor, ...claves])
}
