// GuiaEtapa.jsx: mapa de los pasos de una etapa (qué se hace, en qué orden y cómo se conecta con la siguiente)

import Icono from './Iconos'
import './GuiaEtapa.css'

// pasos: [{ titulo, texto, icono, listo }]; puente: texto que explica la conexión con otra etapa
export default function GuiaEtapa({ pasos, puente }) {
  const actual = pasos.findIndex((p) => !p.listo) // primer paso sin terminar
  return (
    <section className="guia-etapa aparece" aria-label="Pasos de esta etapa">
      <ol>
        {pasos.map((p, i) => {
          const estado = p.listo ? 'listo' : i === actual ? 'actual' : 'pendiente'
          return (
            <li key={p.titulo} className={`guia-paso guia-${estado}`} style={{ '--i': i }}>
              <span className="guia-numero">{p.listo ? <Icono nombre="check" tamano={16} grosor={3} /> : i + 1}</span>
              <div>
                <strong>{p.titulo}</strong>
                <p>{p.texto}</p>
              </div>
            </li>
          )
        })}
      </ol>
      {puente && (
        <p className="guia-puente">
          <Icono nombre="derecha" tamano={16} grosor={2.4} /> {puente}
        </p>
      )}
    </section>
  )
}
