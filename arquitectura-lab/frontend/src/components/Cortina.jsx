// Cortina.jsx: transición entre etapas — un círculo de color crece desde donde hiciste clic, muestra el nombre
// de la etapa siguiente y luego se levanta como cortina para descubrirla

import './Cortina.css'

// fase: 'cubre' (el círculo crece) o 'descubre' (la cortina sube)
export default function Cortina({ fase, x, y, etapa, numero }) {
  return (
    <div
      className={`cortina cortina-${fase}`}
      style={{ '--x': `${x}px`, '--y': `${y}px`, '--c1': etapa.color, '--c2': etapa.color2 }}
      aria-hidden="true"
    >
      {/* Círculos decorativos que flotan dentro de la cortina */}
      <span className="cortina-orbe o1" />
      <span className="cortina-orbe o2" />
      <span className="cortina-orbe o3" />
      <div className="cortina-texto">
        <span className="cortina-numero">{String(numero).padStart(2, '0')}</span>
        <span className="cortina-titulo">
          {etapa.modulo ? `Módulo ${etapa.modulo} · ` : ''}
          {etapa.titulo}
        </span>
      </div>
    </div>
  )
}
