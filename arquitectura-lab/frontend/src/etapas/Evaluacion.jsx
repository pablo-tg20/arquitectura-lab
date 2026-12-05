// Evaluacion.jsx: etapa 6 / Módulo 5 — cuestionario con retroalimentación inmediata y calificación final

import { useState } from 'react'
import Icono from '../components/Iconos'
import { Anillo, Aviso, Cargando, Destello, ErrorCarga } from '../components/Piezas'
import { useCargar } from '../hooks/useCargar'
import { api } from '../services/api'
import './Evaluacion.css'

export default function Evaluacion({ s, actualizar, irA }) {
  const preguntas = useCargar(() => api.preguntas())
  if (preguntas.cargando) return <div className="tarjeta"><Cargando filas={5} /></div>
  if (preguntas.error) return <ErrorCarga mensaje={preguntas.error} reintentar={preguntas.reintentar} />
  if (s.calificacion) return <Calificacion s={s} actualizar={actualizar} preguntas={preguntas.datos} />
  return <Cuestionario s={s} actualizar={actualizar} preguntas={preguntas.datos} irA={irA} />
}

// Una pregunta a la vez
function Cuestionario({ s, actualizar, preguntas, irA }) {
  const primeraSinResponder = Math.max(0, preguntas.findIndex((p) => !s.respuestas[p.id]))
  const [actual, setActual] = useState(primeraSinResponder)
  const [enviando, setEnviando] = useState(null) // opción que se está revisando
  const [error, setError] = useState('')
  const [verPista, setVerPista] = useState(false) // muestra en qué módulo se aprende el tema
  const pregunta = preguntas[actual]
  const respuesta = s.respuestas[pregunta.id]
  const respondidas = preguntas.filter((p) => s.respuestas[p.id]).length
  const todas = respondidas === preguntas.length

  // Envía la opción elegida al servidor para revisarla
  const responder = async (opcion) => {
    if (respuesta || enviando !== null) return // ya respondida
    setEnviando(opcion)
    setError('')
    try {
      const r = await api.revisar(pregunta.id, opcion)
      actualizar((p) => ({ respuestas: { ...p.respuestas, [pregunta.id]: { ...r, opcion } } }))
    } catch (e) {
      setError(e.message)
    } finally {
      setEnviando(null)
    }
  }

  // Pide la calificación final
  const calificar = async () => {
    setError('')
    try {
      const respuestas = Object.fromEntries(Object.entries(s.respuestas).map(([id, r]) => [id, r.opcion]))
      actualizar({ calificacion: await api.calificar(respuestas) })
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section className="tarjeta cuestionario aparece">
      <div className="fila-separada">
        <span className="chip chip-acento">
          Pregunta {actual + 1} de {preguntas.length} · {pregunta.tema}
        </span>
        <span className="campo-ayuda">{respondidas} respondidas</span>
      </div>

      {/* Puntos de progreso: verde = correcta, rojo = incorrecta */}
      <div className="puntos" role="tablist" aria-label="Preguntas">
        {preguntas.map((p, i) => {
          const r = s.respuestas[p.id]
          const estado = r ? (r.correcta ? 'bien' : 'mal') : i === actual ? 'actual' : ''
          return (
            <button
              key={p.id}
              role="tab"
              aria-selected={i === actual}
              aria-label={`Pregunta ${i + 1}${r ? (r.correcta ? ', correcta' : ', incorrecta') : ''}`}
              className={`punto ${estado} ${i === actual ? 'seleccionado' : ''}`}
              onClick={() => { setActual(i); setVerPista(false) }}
            />
          )
        })}
      </div>

      <div className="pregunta" key={pregunta.id}>
        <h2>{pregunta.pregunta}</h2>
        {/* Pista: dice dónde repasar, no cuál es la respuesta */}
        {!respuesta && pregunta.pista && (
          <div className="pista">
            {!verPista ? (
              <button className="boton boton-texto" onClick={() => setVerPista(true)}>
                <Icono nombre="info" tamano={16} /> ¿No estás seguro? Ver dónde repasar
              </button>
            ) : (
              <div className="pista-caja">
                <Icono nombre="info" tamano={18} />
                <p>
                  <strong>Módulo {pregunta.pista.modulo}:</strong> {pregunta.pista.texto}
                </p>
                <button className="boton boton-secundario" onClick={() => irA(pregunta.pista.modulo)}>
                  Ir al módulo {pregunta.pista.modulo} <Icono nombre="derecha" tamano={16} />
                </button>
              </div>
            )}
          </div>
        )}
        <div className="respuestas">
          {pregunta.opciones.map((texto, i) => {
            let clase = ''
            if (respuesta) {
              if (i === respuesta.opcion_correcta) clase = 'correcta'
              else if (i === respuesta.opcion) clase = 'incorrecta'
              else clase = 'apagada'
            }
            return (
              <button
                key={texto}
                className={`respuesta aparece ${clase}`}
                style={{ '--i': i }}
                onClick={() => responder(i)}
                disabled={Boolean(respuesta) || enviando !== null}
                aria-pressed={respuesta?.opcion === i}
              >
                <span className="respuesta-letra">{enviando === i ? <span className="girando" /> : 'ABCD'[i]}</span>
                <span>{texto}</span>
                {clase === 'correcta' && respuesta.opcion === i && <Destello cantidad={12} />}
              </button>
            )
          })}
        </div>

        {respuesta && (
          <Aviso tipo={respuesta.correcta ? 'exito' : 'error'}>
            <strong>{respuesta.correcta ? '¡Correcto! ' : 'No es correcto. '}</strong>
            {respuesta.explicacion}
          </Aviso>
        )}
        {error && <Aviso tipo="error">{error}</Aviso>}
      </div>

      <div className="fila-separada">
        <button className="boton boton-secundario" onClick={() => { setActual(actual - 1); setVerPista(false) }} disabled={actual === 0}>
          <Icono nombre="izquierda" tamano={18} /> Anterior
        </button>
        {todas ? (
          <button className="boton boton-principal" onClick={calificar}>
            <Icono nombre="trofeo" tamano={18} /> Ver calificación
          </button>
        ) : (
          <button
            className="boton boton-principal"
            onClick={() => { setActual(Math.min(actual + 1, preguntas.length - 1)); setVerPista(false) }}
            disabled={!respuesta || actual === preguntas.length - 1}
          >
            Siguiente pregunta <Icono nombre="derecha" tamano={18} />
          </button>
        )}
      </div>
      {!respuesta && <p className="campo-ayuda centrado">Elige una opción para ver si es correcta y por qué.</p>}
    </section>
  )
}

// Resultado del cuestionario
function Calificacion({ s, actualizar, preguntas }) {
  const c = s.calificacion
  const color = c.aprobado ? 'var(--exito)' : 'var(--error)'
  const texto = Object.fromEntries(preguntas.map((p) => [p.id, p.pregunta]))
  return (
    <section className="tarjeta calificacion aparece">
      <div className="calificacion-cabeza">
        <Anillo porcentaje={c.porcentaje} color={color} etiqueta="aciertos" tamano={150} />
        <div>
          <span className={`chip ${c.aprobado ? 'chip-exito' : 'chip-error'}`}>{c.aprobado ? 'Aprobado' : 'Necesitas repasar'}</span>
          <h2>
            {c.aciertos} de {c.total} respuestas correctas
          </h2>
          <p className="campo-ayuda">
            {c.temas_a_repasar.length ? `Temas a repasar: ${c.temas_a_repasar.join(', ')}.` : '¡Dominaste todos los temas!'} Se aprueba con 70 %.
          </p>
          <button className="boton boton-secundario" onClick={() => actualizar({ respuestas: {}, calificacion: null })}>
            <Icono nombre="reiniciar" tamano={18} /> Reintentar cuestionario
          </button>
        </div>
      </div>
      <ol className="repaso">
        {c.detalle.map((d, i) => (
          <li key={d.id} className={`aparece ${d.correcta ? 'bien' : 'mal'}`} style={{ '--i': i }}>
            <span className="repaso-icono"><Icono nombre={d.correcta ? 'check' : 'alerta'} tamano={16} grosor={2.4} /></span>
            <div>
              <strong>{texto[d.id]}</strong>
              <p>{d.explicacion}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
