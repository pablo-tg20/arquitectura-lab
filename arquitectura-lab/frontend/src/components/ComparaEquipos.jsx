// ComparaEquipos.jsx: compara, recurso por recurso, el equipo que armó el usuario (Módulo 3) con la propuesta de la app (Módulo 4)
// Barra violeta = tu equipo · barra verde = propuesta · línea oscura = lo que necesita el ambiente

import { Aviso } from './Piezas'
import { EtiquetaPropuesta, EtiquetaTuEquipo, nivelTexto } from './Escala'
import './ComparaEquipos.css'

// Arma las filas con el nivel elegido por el usuario para cada recurso
export function filasComparacion(piezas, config, niveles) {
  return piezas.map((pieza) => {
    const tuyo = niveles[pieza.recurso].find((n) => n.id === config[pieza.recurso]) || niveles[pieza.recurso][0]
    return { ...pieza, tuyo, alcanza: tuyo.capacidad >= pieza.demanda }
  })
}

export default function ComparaEquipos({ piezas, config, niveles, ambiente, compacto = false }) {
  const filas = filasComparacion(piezas, config, niveles)
  const faltan = filas.filter((f) => !f.alcanza)
  return (
    <div className={`compara-equipos ${compacto ? 'compacto' : ''}`}>
      <div className="ce-leyenda">
        <EtiquetaTuEquipo texto="Tu equipo (Módulo 3)" />
        <EtiquetaPropuesta texto="Propuesta de la app (Módulo 4)" />
        <span className="ce-necesita"><i /> Lo que necesita {ambiente}</span>
      </div>

      <ul className="ce-filas">
        {filas.map((f, i) => (
          <li key={f.recurso} style={{ '--i': i }}>
            <div className="ce-cabeza">
              <strong>{f.recurso_nombre}</strong>
              <span className={`chip ${f.alcanza ? 'chip-exito' : 'chip-error'}`}>
                {f.alcanza ? '✓ Tu equipo alcanza' : `✗ Le faltan ${f.demanda - f.tuyo.capacidad}`}
              </span>
            </div>
            {/* Dos barras sobre la misma escala con la marca de lo que se necesita */}
            <div className="ce-barras">
              <div className="ce-pista">
                <span className="ce-barra eq-tuyo" style={{ width: `${f.tuyo.capacidad * 10}%` }} />
                <span className="ce-marca" style={{ left: `${f.demanda * 10}%` }} />
              </div>
              <div className="ce-pista">
                <span className="ce-barra eq-propuesta" style={{ width: `${f.capacidad * 10}%` }} />
                <span className="ce-marca" style={{ left: `${f.demanda * 10}%` }} />
              </div>
            </div>
            <div className="ce-textos">
              <span className="eq-tuyo">Tú: {f.tuyo.nombre} · {f.tuyo.capacidad} ({nivelTexto(f.tuyo.capacidad)})</span>
              <span className="eq-propuesta">App: {f.nivel} · {f.capacidad} ({nivelTexto(f.capacidad)})</span>
              <span className="necesita">Se necesita: {f.demanda} ({nivelTexto(f.demanda)})</span>
            </div>
          </li>
        ))}
      </ul>

      {faltan.length === 0 ? (
        <Aviso tipo="exito">Tu equipo sí alcanzaría en {ambiente}: en todos los recursos llega o pasa la línea de lo que se necesita.</Aviso>
      ) : (
        <Aviso tipo="aviso">
          Tu equipo no llega a la línea en: <strong>{faltan.map((f) => f.recurso_nombre).join(', ')}</strong>. Por eso la propuesta de la app sube
          {faltan.length === 1 ? ' ese componente' : ' esos componentes'} hasta cubrir lo que necesita {ambiente}.
        </Aviso>
      )}
    </div>
  )
}
