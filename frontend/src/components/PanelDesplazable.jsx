// PanelDesplazable.jsx: caja con su propio deslizador (scroll) para leer información larga sin mover la página
// Muestra un aviso "Desliza para ver más" mientras quede contenido abajo

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react'
import Icono from './Iconos'
import './PanelDesplazable.css'

const PanelDesplazable = forwardRef(function PanelDesplazable({ children, className = '', reinicio, etiqueta }, ref) {
  const caja = useRef(null)
  const [quedaAbajo, setQuedaAbajo] = useState(false) // true si hay contenido oculto abajo
  const [bajo, setBajo] = useState(false) // true si ya se desplazó (para la sombra de arriba)
  useImperativeHandle(ref, () => caja.current) // el padre puede usar el elemento (por ejemplo, scrollTo)

  // Revisa si queda contenido por ver
  const revisar = useCallback(() => {
    const el = caja.current
    if (!el) return
    setQuedaAbajo(el.scrollHeight - el.scrollTop - el.clientHeight > 8)
    setBajo(el.scrollTop > 4)
  }, [])

  // Se vuelve a revisar cuando cambia el tamaño del contenido o de la ventana
  useEffect(() => {
    const el = caja.current
    if (!el) return
    revisar()
    const observador = new ResizeObserver(revisar)
    observador.observe(el)
    Array.from(el.children).forEach((hijo) => observador.observe(hijo))
    return () => observador.disconnect()
  }, [revisar, children])

  // Al cambiar de contenido (otra pieza elegida), el panel regresa arriba
  useEffect(() => {
    if (caja.current) caja.current.scrollTop = 0
    revisar()
  }, [reinicio, revisar])

  // Botón del aviso: baja un poco el panel
  const bajar = () => caja.current?.scrollBy({ top: caja.current.clientHeight * 0.7, behavior: 'smooth' })

  return (
    <div className={`panel-desplazable-envoltura ${bajo ? 'con-sombra-arriba' : ''} ${quedaAbajo ? 'con-sombra-abajo' : ''}`}>
      <div ref={caja} className={`panel-desplazable ${className}`} onScroll={revisar} tabIndex={0} aria-label={etiqueta}>
        {children}
      </div>
      {quedaAbajo && (
        <button className="desliza-mas" onClick={bajar} tabIndex={-1} aria-hidden="true">
          Desliza para ver más <Icono nombre="derecha" tamano={14} grosor={2.4} className="flecha-abajo" />
        </button>
      )}
    </div>
  )
})

export default PanelDesplazable
