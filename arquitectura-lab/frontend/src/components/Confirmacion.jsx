// Confirmacion.jsx: ventana para confirmar acciones que borran información (reiniciar una etapa o todo)

import { useEffect, useRef } from 'react'
import Icono from './Iconos'
import './Confirmacion.css'

export default function Confirmacion({ titulo, texto, textoBoton, alConfirmar, alCancelar }) {
  const cancelar = useRef(null)

  // Al abrir, el foco va a "Cancelar" (la opción segura); Escape cierra la ventana
  useEffect(() => {
    cancelar.current?.focus()
    const tecla = (e) => e.key === 'Escape' && alCancelar()
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [alCancelar])

  return (
    <div className="confirmacion-fondo" onClick={alCancelar}>
      <div
        className="confirmacion"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmacion-titulo"
        aria-describedby="confirmacion-texto"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="confirmacion-icono"><Icono nombre="reiniciar" tamano={26} grosor={2} /></span>
        <h2 id="confirmacion-titulo">{titulo}</h2>
        <p id="confirmacion-texto">{texto}</p>
        <div className="confirmacion-botones">
          <button ref={cancelar} className="boton boton-secundario" onClick={alCancelar}>
            Cancelar
          </button>
          <button className="boton boton-peligro" onClick={alConfirmar}>
            <Icono nombre="reiniciar" tamano={18} /> {textoBoton}
          </button>
        </div>
      </div>
    </div>
  )
}
