// Marco.jsx: piezas fijas de la pantalla — encabezado, indicador de progreso, cabecera de etapa y barra de navegación

import { useEffect, useRef, useState } from 'react'
import Icono from './Iconos'
import { Destello } from './Piezas'
import { movimientoReducido } from '../hooks/useMovimiento'
import './Marco.css'

// Barra superior con el nombre de la app, el equipo y el estado del servidor
export function Encabezado({ nombre, servidor, alReiniciarTodo }) {
  const textos = { conectado: 'Servidor conectado', desconectado: 'Servidor desconectado', revisando: 'Buscando servidor…' }
  return (
    <header className="encabezado">
      <div className="marca">
        <span className="marca-logo">
          <Icono nombre="chip" tamano={22} grosor={2} />
        </span>
        <div>
          <strong>Arquitectura Lab</strong>
          <span>{nombre ? `Equipo: ${nombre}` : 'Simulador de arquitectura de computadoras'}</span>
        </div>
      </div>
      <div className="encabezado-derecha">
        <button className="boton boton-secundario encabezado-reiniciar" onClick={alReiniciarTodo} title="Reiniciar todo el recorrido">
          <Icono nombre="reiniciar" tamano={17} /> <span>Reiniciar todo</span>
        </button>
        <span className={`servidor servidor-${servidor}`} role="status">
          <span className="servidor-punto" /> {textos[servidor]}
        </span>
      </div>
    </header>
  )
}

// Indicador de progreso: burbujas por etapa y una línea que se va llenando
export function Progreso({ etapas, actual, maxima, completas, alIr }) {
  return (
    <nav className="progreso" aria-label="Etapas del recorrido">
      <div className="progreso-movil">
        Etapa {actual + 1} de {etapas.length} · <strong>{etapas[actual].corto}</strong>
      </div>
      <ol className="progreso-lista" style={{ '--fraccion': actual / (etapas.length - 1) }}>
        {etapas.map((etapa, i) => {
          const bloqueada = i > maxima
          const estado = i === actual ? 'actual' : bloqueada ? 'bloqueada' : completas[i] ? 'hecha' : 'pendiente'
          return (
            <li key={etapa.id} className={`paso paso-${estado}`} style={{ '--color-paso': etapa.color }}>
              <button
                onClick={() => alIr(i)}
                disabled={bloqueada}
                aria-current={i === actual ? 'step' : undefined}
                title={bloqueada ? 'Completa las etapas anteriores para desbloquearla' : etapa.titulo}
              >
                <span className="paso-burbuja">
                  {estado === 'hecha' ? (
                    <svg viewBox="0 0 24 24" className="paso-check" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : bloqueada ? (
                    <Icono nombre="candado" tamano={14} grosor={2.2} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="paso-nombre">{etapa.corto}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

// Barra lateral con los módulos (pantallas anchas): cada etapa con su color, estado y descripción
export function BarraLateral({ etapas, actual, maxima, completas, alIr, alReiniciarTodo }) {
  const hechas = completas.filter(Boolean).length
  return (
    <nav className="lateral" aria-label="Módulos del recorrido">
      <div className="lateral-avance">
        <span>Tu avance</span>
        <strong>
          {hechas} de {etapas.length}
        </strong>
        <div className="lateral-pista">
          <div className="lateral-relleno" style={{ width: `${(hechas / etapas.length) * 100}%` }} />
        </div>
      </div>
      <ol className="lateral-lista">
        {etapas.map((etapa, i) => {
          const bloqueada = i > maxima
          const estado = i === actual ? 'actual' : bloqueada ? 'bloqueada' : completas[i] ? 'hecha' : 'pendiente'
          return (
            <li key={etapa.id} className={`lateral-item lateral-${estado}`} style={{ '--color-paso': etapa.color, '--i': i }}>
              <button
                onClick={() => alIr(i)}
                disabled={bloqueada}
                aria-current={i === actual ? 'step' : undefined}
                title={bloqueada ? 'Completa las etapas anteriores para desbloquearla' : etapa.titulo}
              >
                <span className="lateral-burbuja">
                  {estado === 'hecha' ? (
                    <svg viewBox="0 0 24 24" className="paso-check" aria-hidden="true">
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  ) : bloqueada ? (
                    <Icono nombre="candado" tamano={14} grosor={2.2} />
                  ) : (
                    <Icono nombre={etapa.icono} tamano={18} grosor={2} />
                  )}
                </span>
                <span className="lateral-textos">
                  <span className="lateral-modulo">{etapa.modulo ? `Módulo ${etapa.modulo}` : i === 0 ? 'Comienzo' : 'Final'}</span>
                  <strong>{etapa.corto}</strong>
                </span>
                {estado === 'hecha' && <span className="solo-lector">(completada)</span>}
                {bloqueada && <span className="solo-lector">(bloqueada)</span>}
              </button>
            </li>
          )
        })}
      </ol>
      <p className="lateral-nota">Las etapas se desbloquean al completar la anterior. Puedes regresar a cualquiera ya visitada.</p>
      <button className="boton boton-secundario lateral-reiniciar" onClick={alReiniciarTodo}>
        <Icono nombre="reiniciar" tamano={17} /> Reiniciar todo
      </button>
    </nav>
  )
}

// Título de la etapa, qué hacer y qué falta para continuar
export function CabeceraEtapa({ indice, etapa, requisitos, resaltar, alReiniciar }) {
  return (
    <header className="cabecera-etapa">
      <div className="cabecera-numero" aria-hidden="true">
        <Icono nombre={etapa.icono} tamano={26} />
      </div>
      <div className="cabecera-textos">
        <span className="cabecera-modulo">
          Etapa {indice + 1}
          {etapa.modulo && ` · Módulo ${etapa.modulo} del proyecto`}
        </span>
        <h1 id="titulo-etapa" aria-label={etapa.titulo}>
          {/* Cada palabra entra por separado (animación .palabra) */}
          {etapa.titulo.split(' ').map((p, i, todas) => (
            <span key={i} className="palabra" style={{ '--i': i }} aria-hidden="true">
              {p}
              {i < todas.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>
        <p>{etapa.instruccion}</p>
        {requisitos.length > 0 && (
          <ul className={`requisitos ${resaltar ? 'requisitos-resaltar' : ''}`} aria-label="Para continuar necesitas">
            {requisitos.map((r) => (
              <li key={r.texto} className={r.listo ? 'listo' : ''}>
                <span className="requisito-caja">{r.listo && <Icono nombre="check" tamano={13} grosor={3} />}</span>
                {r.texto}
              </li>
            ))}
          </ul>
        )}
      </div>
      {alReiniciar && (
        <button className="boton boton-secundario cabecera-reiniciar" onClick={alReiniciar} title="Borra lo que hiciste en esta etapa">
          <Icono nombre="reiniciar" tamano={17} /> <span>Reiniciar etapa</span>
        </button>
      )}
    </header>
  )
}

// Barra inferior: regresar, qué falta y continuar
export function Navegacion({ indice, total, listo, pendiente, alAtras, alSiguiente, intentos }) {
  const [celebrar, setCelebrar] = useState(0) // aumenta cada vez que la etapa se completa
  const antes = useRef(listo)
  const boton = useRef(null) // botón Continuar (para sacudirlo)

  // Si se intenta continuar sin cumplir los requisitos, el botón se sacude (Web Animations API)
  useEffect(() => {
    if (!intentos || movimientoReducido()) return
    boton.current?.animate(
      [0, -8, 8, -6, 6, -3, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 420, easing: 'ease-out' },
    )
  }, [intentos])

  // Cuando la etapa pasa de incompleta a completa, lanzamos el destello
  useEffect(() => {
    if (listo && !antes.current) setCelebrar((n) => n + 1)
    antes.current = listo
  }, [listo])

  // Al cambiar de etapa no se celebra lo que ya estaba completo
  useEffect(() => {
    antes.current = listo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice])

  const esUltima = indice === total - 1
  return (
    <div className="navegacion">
      <div className="navegacion-interior">
        <button className="boton boton-secundario" onClick={alAtras} disabled={indice === 0}>
          <Icono nombre="izquierda" tamano={18} /> <span className="ocultar-movil">Anterior</span>
        </button>
        <p className={`navegacion-estado ${listo ? 'listo' : ''}`} aria-live="polite">
          {esUltima ? '¡Recorrido terminado!' : listo ? '¡Listo! Ya puedes continuar' : `Falta: ${pendiente}`}
        </p>
        {!esUltima && (
          <button
            ref={boton}
            className={`boton boton-principal boton-continuar ${listo ? 'habilitado' : 'incompleto'}`}
            onClick={alSiguiente}
            aria-disabled={!listo}
          >
            {listo && <span className="brillo" key={celebrar} aria-hidden="true" />}
            {celebrar > 0 && <Destello key={`d${celebrar}`} />}
            Continuar <Icono nombre="derecha" tamano={18} />
          </button>
        )}
      </div>
    </div>
  )
}
