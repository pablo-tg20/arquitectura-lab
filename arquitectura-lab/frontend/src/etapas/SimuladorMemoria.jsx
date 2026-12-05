// SimuladorMemoria.jsx: Módulo 1, paso C — carrera entre memorias (velocidad) y prueba de apagado (volátil o no)

import { useEffect, useRef, useState } from 'react'
import Icono from '../components/Iconos'
import { movimientoReducido } from '../hooks/useMovimiento'
import './SimuladorMemoria.css'

const DURACION_MAXIMA = 4200 // ms que tarda la memoria más lenta en llegar (escala logarítmica)
const ORDEN_CARRILES = ['hdd', 'ram', 'cache', 'ssd'] // orden revuelto a propósito: el usuario descubre quién gana

// Tiempo de llegada de cada memoria en la animación (logaritmo: 1 ns y 8 ms caben en la misma pantalla)
const llegada = (ns, maximo) => ((Math.log10(ns) + 1) / (Math.log10(maximo) + 1)) * DURACION_MAXIMA

// "Si 1 nanosegundo durara 1 segundo...": convierte la latencia a una escala humana
function escalaHumana(ns) {
  const s = ns // 1 ns -> 1 s
  if (s < 60) return `${s} segundo${s === 1 ? '' : 's'}`
  if (s < 3600) return `${(s / 60).toFixed(1)} minutos`
  if (s < 86400) return `${Math.round(s / 3600)} horas`
  const dias = s / 86400
  return dias > 60 ? `${Math.round(dias / 30)} meses` : `${Math.round(dias)} días`
}

export default function SimuladorMemoria({ jerarquia, probado, alProbar }) {
  const [corriendo, setCorriendo] = useState(false)
  const [lugares, setLugares] = useState({}) // id -> lugar de llegada (1, 2, 3, 4)
  const [apagado, setApagado] = useState(false)
  const [vuelta, setVuelta] = useState(0) // número de carrera (reinicia la animación del dato)
  const temporizadores = useRef([])
  const pista = useRef(null) // zona de los carriles (en celular se lleva a la vista al empezar)
  const porId = Object.fromEntries(jerarquia.map((m) => [m.id, m]))
  const maximo = Math.max(...jerarquia.map((m) => m.latencia_ns))
  const terminada = Object.keys(lugares).length === jerarquia.length

  // Limpia los temporizadores al salir de la etapa
  useEffect(() => () => temporizadores.current.forEach(clearTimeout), [])

  // Inicia la carrera: cada memoria "llega" al CPU en su tiempo
  const competir = () => {
    temporizadores.current.forEach(clearTimeout)
    setApagado(false)
    setLugares({})
    setCorriendo(true)
    setVuelta((v) => v + 1)
    if (window.innerWidth < 900) pista.current?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth', block: 'start' })
    const ordenadas = [...jerarquia].sort((a, b) => a.latencia_ns - b.latencia_ns)
    const rapido = movimientoReducido()
    temporizadores.current = ordenadas.map((m, i) =>
      setTimeout(
        () => {
          setLugares((l) => ({ ...l, [m.id]: i + 1 }))
          if (i === ordenadas.length - 1) {
            setCorriendo(false)
            alProbar('carrera')
          }
        },
        rapido ? 0 : llegada(m.latencia_ns, maximo),
      ),
    )
  }

  // Apaga o enciende la computadora para ver qué memorias conservan sus datos
  const alternarEnergia = () => {
    setApagado((a) => !a)
    if (!apagado) alProbar('apagado')
  }

  return (
    <section className="tarjeta memoria aparece" style={{ '--i': 2 }}>
      <div className="fila-separada">
        <div>
          <h2 className="tarjeta-titulo">
            <span className="numero-paso">C</span> Simulador de memoria: ¿dónde está el dato?
          </h2>
          <p className="tarjeta-sub">
            Cuando el CPU necesita un dato, lo busca en distintas memorias. Ponlas a competir para ver cuál lo entrega primero y apaga la computadora para
            ver cuáles lo conservan.
          </p>
        </div>
        <div className="fila">
          <span className={`chip ${probado.carrera ? 'chip-exito' : ''}`}>{probado.carrera ? '✓' : '○'} Carrera</span>
          <span className={`chip ${probado.apagado ? 'chip-exito' : ''}`}>{probado.apagado ? '✓' : '○'} Apagado</span>
        </div>
      </div>

      <div className="fila memoria-controles">
        <button className="boton boton-principal" onClick={competir} disabled={corriendo}>
          {corriendo ? <span className="girando" /> : <Icono nombre="play" tamano={18} />} {terminada ? 'Repetir carrera' : 'Poner a competir'}
        </button>
        <button className={`boton ${apagado ? 'boton-principal' : 'boton-secundario'}`} onClick={alternarEnergia} disabled={corriendo}>
          <Icono nombre="rayo" tamano={18} /> {apagado ? 'Encender de nuevo' : 'Apagar la computadora'}
        </button>
      </div>

      <div className={`carriles ${apagado ? 'sin-energia' : ''}`} ref={pista}>
        {/* Meta: el CPU espera el dato a la izquierda */}
        <div className="meta-cpu" aria-hidden="true">
          <Icono nombre="cpu" tamano={26} />
          <span>CPU</span>
        </div>
        {ORDEN_CARRILES.map((id) => {
          const m = porId[id]
          if (!m) return null
          const lugar = lugares[id]
          const duracion = movimientoReducido() ? 0 : llegada(m.latencia_ns, maximo)
          return (
            <div key={id} className={`carril ${corriendo || lugar ? 'en-carrera' : ''} ${lugar ? 'llego' : ''}`} style={{ '--duracion': `${duracion}ms` }}>
              <div className="carril-info">
                <span className="carril-icono"><Icono nombre={id} tamano={22} /></span>
                <div>
                  <strong>{m.nombre}</strong>
                  <small>{m.ubicacion} · {m.tecnologia}</small>
                </div>
              </div>
              {/* key={vuelta}: en cada carrera la pista se crea de nuevo y su color se pinta otra vez desde cero */}
              <div className="carril-pista" key={vuelta}>
                {/* El dato viaja de la memoria (derecha) al CPU (izquierda) */}
                <span className="dato" />
                {lugar && <span className={`lugar lugar-${lugar}`}>{lugar}°</span>}
              </div>
              <div className="carril-resultado">
                {lugar ? (
                  <>
                    <strong>{m.texto}</strong>
                    <small>Si 1 ns durara 1 s: {escalaHumana(m.latencia_ns)}</small>
                  </>
                ) : (
                  <small>{corriendo ? 'Buscando…' : 'Capacidad típica: ' + m.capacidad}</small>
                )}
              </div>
              {/* Datos guardados: se borran al apagar si la memoria es volátil */}
              <div className={`carril-datos ${apagado && m.volatil ? 'borrados' : ''}`} aria-live="polite">
                {[0, 1, 2, 3, 4].map((n) => <i key={n} style={{ '--n': n }} />)}
                <span>{apagado ? (m.volatil ? 'Se borró al apagar' : 'Conserva sus datos') : m.volatil ? 'Con energía' : 'Guardado'}</span>
              </div>
            </div>
          )
        })}
      </div>

      {terminada && !apagado && (
        <p className="memoria-nota aparece">
          <Icono nombre="info" tamano={16} /> La barra usa escala logarítmica: cada tramo equivale a 10 veces más tiempo. Fíjate también en la capacidad
          de cada una: ¿qué relación hay entre velocidad y tamaño?
        </p>
      )}
      {apagado && (
        <p className="memoria-nota aparece">
          <Icono nombre="info" tamano={16} /> Sin energía, las memorias que necesitan electricidad para mantener sus datos los pierden. Por eso los
          programas se guardan en el almacenamiento y se copian a la memoria al usarlos.
        </p>
      )}
    </section>
  )
}
