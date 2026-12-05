// ModelosMemoria.jsx: compara los modelos Von Neumann y Harvard con dibujos animados; resalta el del sistema elegido

import './ModelosMemoria.css'

// Dibujo de un modelo: CPU a la izquierda y una o dos memorias a la derecha, con datos que viajan por los buses
function Dibujo({ harvard }) {
  return (
    <svg viewBox="0 0 300 150" role="img" aria-label={harvard ? 'Dos memorias, dos buses' : 'Una memoria, un bus'}>
      <rect x="10" y="45" width="80" height="60" rx="12" className="mm-cpu" />
      <text x="50" y="80" textAnchor="middle" className="mm-texto blanco">CPU</text>
      {harvard ? (
        <>
          <path d="M90 62 H190" className="mm-bus" />
          <path d="M90 88 H190" className="mm-bus" />
          <circle r="6" className="mm-dato instr" style={{ '--y': '62px' }} />
          <circle r="6" className="mm-dato datos" style={{ '--y': '88px' }} />
          <rect x="190" y="18" width="100" height="52" rx="10" className="mm-memoria" />
          <text x="240" y="40" textAnchor="middle" className="mm-texto">Memoria de</text>
          <text x="240" y="56" textAnchor="middle" className="mm-texto">instrucciones</text>
          <rect x="190" y="80" width="100" height="52" rx="10" className="mm-memoria otra" />
          <text x="240" y="102" textAnchor="middle" className="mm-texto">Memoria de</text>
          <text x="240" y="118" textAnchor="middle" className="mm-texto">datos</text>
        </>
      ) : (
        <>
          <path d="M90 75 H190" className="mm-bus" />
          <circle r="6" className="mm-dato instr turno1" style={{ '--y': '75px' }} />
          <circle r="6" className="mm-dato datos turno2" style={{ '--y': '75px' }} />
          <rect x="190" y="35" width="100" height="80" rx="10" className="mm-memoria" />
          <text x="240" y="70" textAnchor="middle" className="mm-texto">Una sola</text>
          <text x="240" y="86" textAnchor="middle" className="mm-texto">memoria</text>
        </>
      )}
    </svg>
  )
}

export default function ModelosMemoria({ sistema }) {
  const usaHarvard = sistema === 'microcontrolador' // los demás sistemas usan Von Neumann (con caché L1 dividida)
  return (
    <div className="modelos">
      <span className="etiqueta-mini">¿Cómo viajan instrucciones y datos?</span>
      <div className="modelos-rejilla">
        {[false, true].map((harvard) => {
          const elegido = harvard === usaHarvard
          return (
            <figure key={String(harvard)} className={`modelo ${elegido ? 'elegido' : ''}`}>
              {elegido && <span className="modelo-tuyo">Tu sistema</span>}
              <Dibujo harvard={harvard} />
              <figcaption>
                <strong>{harvard ? 'Harvard' : 'Von Neumann'}</strong>
                <span>
                  {/* Puntos de color iguales a los del dibujo */}
                  Las <i className="mm-punto instr">●</i> instrucciones y los <i className="mm-punto datos">●</i> datos{' '}
                  {harvard
                    ? 'tienen cada uno su memoria y su bus: viajan al mismo tiempo.'
                    : 'comparten la misma memoria y el mismo bus: tienen que turnarse.'}
                </span>
              </figcaption>
            </figure>
          )
        })}
      </div>
    </div>
  )
}
