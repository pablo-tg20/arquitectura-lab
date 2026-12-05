// Escala.jsx: explica la escala de 1 a 10 que usan las gráficas y etiquetas "Tu equipo" / "Propuesta de la app"

import Icono from './Iconos'
import './Escala.css'

// Convierte un valor de 1 a 10 en palabras
export function nivelTexto(valor) {
  if (valor <= 3) return 'Bajo'
  if (valor <= 6) return 'Medio'
  if (valor <= 8) return 'Alto'
  return 'Muy alto'
}

// Franja con las cuatro zonas de la escala y qué significa
export function Escala({ que = 'qué tanto se exige o se ofrece cada recurso' }) {
  const zonas = [
    ['1–3', 'Bajo', 'z1'],
    ['4–6', 'Medio', 'z2'],
    ['7–8', 'Alto', 'z3'],
    ['9–10', 'Muy alto', 'z4'],
  ]
  return (
    <div className="escala" aria-label="Cómo leer la escala de 1 a 10">
      <div className="escala-zonas">
        {zonas.map(([rango, nombre, clase]) => (
          <span key={clase} className={`escala-zona ${clase}`}>
            <b>{nombre}</b>
            <small>{rango}</small>
          </span>
        ))}
      </div>
      <p>
        <Icono nombre="info" tamano={14} /> Escala de 1 a 10 para comparar {que}. No son GB ni GHz: es una medida relativa entre opciones.
      </p>
    </div>
  )
}

// Etiqueta fija para lo que armó el usuario
export function EtiquetaTuEquipo({ texto = 'Tu equipo · lo armaste tú' }) {
  return (
    <span className="etiqueta-equipo eq-tuyo">
      <Icono nombre="editar" tamano={14} grosor={2.2} /> {texto}
    </span>
  )
}

// Etiqueta fija para lo que recomienda la app
export function EtiquetaPropuesta({ texto = 'Propuesta de la app' }) {
  return (
    <span className="etiqueta-equipo eq-propuesta">
      <Icono nombre="rayo" tamano={14} grosor={2.2} /> {texto}
    </span>
  )
}
