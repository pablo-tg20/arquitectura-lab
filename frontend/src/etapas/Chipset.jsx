// Chipset.jsx: etapa 3 / Módulo 2 — diagrama interactivo de la tarjeta madre y simulador del recorrido de los datos

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Icono, { trazoIcono } from '../components/Iconos'
import { Aviso, Ayuda, Cargando, ErrorCarga, IdeasClave } from '../components/Piezas'
import { useCargar } from '../hooks/useCargar'
import { movimientoReducido, useMovimientoReducido } from '../hooks/useMovimiento'
import { api } from '../services/api'
import PanelDesplazable from '../components/PanelDesplazable'
import './Chipset.css'

const PAUSA_REPRODUCCION = 2400 // ms entre pasos en modo automático
const ANCHO_NODO = 176
const ALTO_NODO = 64

export default function Chipset({ s, actualizar }) {
  const [modo, setModo] = useState('moderna') // 'moderna' o 'clasica'
  const [nodo, setNodo] = useState(null) // nodo seleccionado en el diagrama
  const [sim, setSim] = useState(null) // resultado de la simulación
  const [paso, setPaso] = useState(0) // paso que se está mostrando
  const [reproduciendo, setReproduciendo] = useState(false)
  const reducido = useMovimientoReducido()
  const escenario = useRef(null) // tarjeta con diagrama + explicación (se lleva a la vista al simular)
  const panel = useRef(null) // columna de la explicación
  const diagrama = useCargar(() => api.diagrama(modo), [modo])
  const terminado = Boolean(sim) && paso === sim.pasos.length - 1

  // Al cambiar de modo, la simulación anterior ya no corresponde al dibujo
  const cambiarModo = (nuevo) => {
    setModo(nuevo)
    setSim(null)
    setNodo(null)
    setReproduciendo(false)
  }

  // Reproducción automática: avanza un paso cada cierto tiempo hasta el final
  useEffect(() => {
    if (!reproduciendo || !sim) return
    if (paso >= sim.pasos.length - 1) return setReproduciendo(false)
    const t = setTimeout(() => setPaso((p) => p + 1), PAUSA_REPRODUCCION)
    return () => clearTimeout(t)
  }, [reproduciendo, paso, sim])

  // Al llegar al último paso, la columna de explicación baja hasta las conclusiones
  useEffect(() => {
    if (terminado && panel.current) panel.current.scrollTo({ top: panel.current.scrollHeight, behavior: reducido ? 'auto' : 'smooth' })
  }, [terminado, reducido])

  // Recibe una simulación nueva y la guarda también en el recorrido
  const alSimular = (resultado) => {
    setSim(resultado)
    setPaso(0)
    setReproduciendo(!reducido) // con movimiento reducido el usuario avanza a mano
    setNodo(null)
    // Llevamos la vista a la tarjeta donde se ven juntos el diagrama y la explicación
    const destino = window.innerWidth < 900 ? escenario.current?.querySelector('.escenario-rejilla') : escenario.current
    setTimeout(() => destino?.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'start' }), 50)
    actualizar((p) => ({
      simulaciones: [
        {
          operacion: resultado.operacion,
          modo: resultado.modo,
          pasos: resultado.total_pasos,
          lento: resultado.enlace_mas_lento,
          tiempo: resultado.tiempo,
          usa_chipset: resultado.usa_chipset,
        },
        ...p.simulaciones,
      ].slice(0, 8),
    }))
  }

  return (
    <div className="columna">
      {diagrama.datos && <Controles datos={diagrama.datos} modo={modo} cambiarModo={cambiarModo} sim={sim} alSimular={alSimular} />}

      <section className={`tarjeta escenario aparece ${sim ? 'con-simulacion' : ''}`} style={{ '--i': 1 }} ref={escenario}>
        <div className="fila-separada escenario-cabeza">
          <h2 className="tarjeta-titulo">
            <span className="numero-paso">B</span> Observa el recorrido
          </h2>
          <div className="fila">
            {/* Deja el diagrama como al principio: sin recorrido ni bloque elegido */}
            {(sim || nodo) && (
              <button
                className="boton boton-texto"
                onClick={() => {
                  setSim(null)
                  setNodo(null)
                  setReproduciendo(false)
                }}
              >
                <Icono nombre="reiniciar" tamano={15} /> Limpiar diagrama
              </button>
            )}
            {diagrama.datos && <span className="chip chip-acento">{diagrama.datos.nombre}</span>}
          </div>
        </div>
        {diagrama.cargando && !diagrama.datos && <Cargando filas={6} />}
        {diagrama.error && <ErrorCarga mensaje={diagrama.error} reintentar={diagrama.reintentar} />}
        {diagrama.datos && (
          <div className="escenario-rejilla">
            {/* Izquierda: el dibujo. Derecha: lo que está pasando. Así se ven los dos al mismo tiempo */}
            <div className="escenario-diagrama">
              <Diagrama datos={diagrama.datos} nodo={nodo} alElegir={(id) => setNodo(id === nodo ? null : id)} sim={sim} paso={paso} />
              <Leyenda />
            </div>
            <aside aria-live="polite" className="escenario-lado">
              <PanelDesplazable ref={panel} className="escenario-panel" reinicio={`${nodo}-${sim?.operacion}-${sim?.modo}`} etiqueta="Explicación (se desplaza por separado)">
              {nodo ? (
                <InfoNodo datos={diagrama.datos} id={nodo} alCerrar={() => setNodo(null)} hayPaso={Boolean(sim)} />
              ) : sim ? (
                <>
                  <Narracion sim={sim} paso={paso} setPaso={setPaso} reproduciendo={reproduciendo} setReproduciendo={setReproduciendo} />
                  {terminado && <Resumen sim={sim} />}
                </>
              ) : (
                <div className="panel-guia">
                  <Icono nombre="chipset" tamano={34} grosor={1.5} />
                  <p>
                    <strong>{diagrama.datos.nombre}.</strong> {diagrama.datos.resumen}
                  </p>
                  <p className="campo-ayuda">Elige una acción arriba y presiona «Simular», o toca un bloque del diagrama para ver su función y sus conexiones.</p>
                  {/* Preguntas para observar con intención (no dan la respuesta) */}
                  <div className="para-observar">
                    <strong>Mientras simulas, observa:</strong>
                    <ul>
                      <li>¿Qué componentes se conectan directo al CPU y cuáles pasan por el chipset?</li>
                      <li>Cuando pulsas una tecla, ¿cómo se entera el CPU?</li>
                      <li>¿Qué bus frena cada recorrido? ¿Cambia en la tarjeta clásica?</li>
                    </ul>
                  </div>
                </div>
              )}
              </PanelDesplazable>
            </aside>
          </div>
        )}
      </section>
      {s.simulaciones.length > 0 && <Historial simulaciones={s.simulaciones} />}
      <IdeasClave
        puntos={[
          'No todos los componentes hablan con el CPU igual: unos tienen conexión directa y otros pasan por un intermediario.',
          'Los dispositivos de entrada avisan al CPU con una señal llamada interrupción.',
          'Los datos solo avanzan tan rápido como el bus más lento de su camino.',
          'En la arquitectura clásica casi todo pasaba por el puente norte; hoy el CPU absorbió parte de ese trabajo.',
        ]}
      />
    </div>
  )
}

// ---------- Diagrama SVG ----------
function Diagrama({ datos, nodo, alElegir, sim, paso }) {
  const porId = Object.fromEntries(datos.nodos.map((n) => [n.id, n]))
  const actual = sim?.pasos[paso] // paso que se está animando
  const contenedor = useRef(null)

  // En celular el diagrama es más ancho que la pantalla: lo deslizamos para centrar el bus que se está usando
  useEffect(() => {
    const caja = contenedor.current
    if (!caja || !actual || caja.scrollWidth <= caja.clientWidth) return
    const medio = (porId[actual.desde].x + porId[actual.hacia].x) / 2 // punto medio en coordenadas del dibujo
    const izquierda = ((medio - 50) / 800) * caja.scrollWidth - caja.clientWidth / 2
    caja.scrollTo({ left: Math.max(0, izquierda), behavior: movimientoReducido() ? 'auto' : 'smooth' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actual?.numero, sim])
  const recorridos = new Set(sim ? sim.pasos.slice(0, paso).map((p) => p.enlace_id) : []) // enlaces ya usados
  const enRuta = new Set(sim ? sim.pasos.slice(0, paso + 1).flatMap((p) => [p.desde, p.hacia]) : [])
  const delNodo = new Set(nodo ? datos.enlaces.filter((e) => e.a === nodo || e.b === nodo).map((e) => e.id) : [])

  return (
    <div className={`diagrama ${sim ? 'simulando' : ''}`} ref={contenedor}>
      <svg viewBox="50 25 800 540" role="group" aria-label={`Diagrama de la tarjeta madre (${datos.nombre})`}>
        {/* Enlaces (buses) */}
        {datos.enlaces.map((e) => {
          const a = porId[e.a]
          const b = porId[e.b]
          const esActual = actual?.enlace_id === e.id
          const clase = esActual ? 'actual' : recorridos.has(e.id) ? 'recorrido' : delNodo.has(e.id) ? 'resaltado' : ''
          return (
            <g key={e.id} className={`enlace ${clase}`}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="enlace-base" />
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="enlace-flujo" />
            </g>
          )
        })}

        {/* Nodos (componentes) */}
        {datos.nodos.map((n) => {
          const clases = ['nodo', `tipo-${n.tipo}`]
          if (nodo === n.id) clases.push('elegido')
          if (enRuta.has(n.id)) clases.push('en-ruta')
          if (actual && (actual.desde === n.id || actual.hacia === n.id)) clases.push('activo')
          return (
            <g
              key={n.id}
              className={clases.join(' ')}
              transform={`translate(${n.x - ANCHO_NODO / 2} ${n.y - ALTO_NODO / 2})`}
              role="button"
              tabIndex={0}
              aria-pressed={nodo === n.id}
              aria-label={`${n.nombre}: ${n.funcion}`}
              onClick={() => alElegir(n.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), alElegir(n.id))}
            >
              <g className="nodo-cuerpo">
                <rect width={ANCHO_NODO} height={ALTO_NODO} rx="16" />
                {/* Ícono como SVG anidado (más estable que foreignObject en celulares) */}
                <svg className="nodo-icono" x="12" y="19" width="26" height="26" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={trazoIcono(n.componente)} />
                </svg>
                <text x="46" y="38">{n.nombre}</text>
              </g>
            </g>
          )
        })}

        {/* Etiqueta del enlace que se está usando */}
        {actual && <EtiquetaEnlace paso={actual} porId={porId} />}

        {/* Paquete de datos que viaja */}
        {actual && <Paquete desde={porId[actual.desde]} hacia={porId[actual.hacia]} clave={`${sim.operacion}-${paso}`} />}
      </svg>
    </div>
  )
}

// Nombre y velocidad del bus en el punto medio del enlace activo
function EtiquetaEnlace({ paso, porId }) {
  const a = porId[paso.desde]
  const b = porId[paso.hacia]
  const x = (a.x + b.x) / 2
  const y = (a.y + b.y) / 2
  const texto = paso.ancho_banda ? `${paso.enlace} · ${paso.ancho_banda} GB/s` : paso.enlace
  const ancho = texto.length * 7.9 + 26
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="etiqueta-enlace" key={paso.numero}>
        <rect x={-ancho / 2} y="-15" width={ancho} height="30" rx="15" />
        <text y="5" textAnchor="middle">{texto}</text>
      </g>
    </g>
  )
}

// Círculo que se desliza del nodo origen al destino
function Paquete({ desde, hacia, clave }) {
  const [pos, setPos] = useState({ x: desde.x, y: desde.y, animar: false })

  // Primero se coloca en el origen sin transición y en el siguiente cuadro se mueve al destino
  useLayoutEffect(() => {
    setPos({ x: desde.x, y: desde.y, animar: false })
    let cuadro2
    const cuadro1 = requestAnimationFrame(() => {
      cuadro2 = requestAnimationFrame(() => setPos({ x: hacia.x, y: hacia.y, animar: true }))
    })
    return () => {
      cancelAnimationFrame(cuadro1)
      cancelAnimationFrame(cuadro2)
    }
  }, [clave, desde.x, desde.y, hacia.x, hacia.y])

  return (
    <g className={`paquete ${pos.animar ? 'en-movimiento' : ''}`} style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      <circle r="20" className="paquete-halo" />
      <circle r="11" className="paquete-nucleo" />
      <circle r="4" fill="#fff" />
    </g>
  )
}

// Colores de cada tipo de componente
function Leyenda() {
  const tipos = [
    ['procesamiento', 'Procesamiento'],
    ['memoria', 'Memoria'],
    ['comunicacion', 'Chipset y firmware'],
    ['almacenamiento', 'Almacenamiento'],
    ['graficos', 'Gráficos'],
    ['entrada_salida', 'Entrada/salida'],
  ]
  return (
    <ul className="leyenda" aria-label="Colores del diagrama">
      {tipos.map(([id, nombre]) => (
        <li key={id}>
          <span style={{ background: `var(--c-${id})` }} /> {nombre}
        </li>
      ))}
    </ul>
  )
}

// Función y conexiones del nodo elegido
function InfoNodo({ datos, id, alCerrar, hayPaso }) {
  const n = datos.nodos.find((x) => x.id === id)
  if (!n) return null
  const nombre = (otro) => datos.nodos.find((x) => x.id === otro)?.nombre
  const enlace = (otro) => datos.enlaces.find((e) => (e.a === id && e.b === otro) || (e.b === id && e.a === otro))
  return (
    <div className="info-nodo" key={id} style={{ '--color': `var(--c-${n.tipo})` }} aria-live="polite">
      <div className="info-nodo-cabeza">
        <span className="ficha-icono"><Icono nombre={n.componente} tamano={24} /></span>
        <div>
          <h3>{n.nombre}</h3>
          <p>{n.funcion}</p>
        </div>
      </div>
      <button className="boton boton-texto info-nodo-cerrar" onClick={alCerrar}>
        <Icono nombre="izquierda" tamano={16} /> {hayPaso ? 'Volver a la simulación' : 'Cerrar'}
      </button>
      <span className="etiqueta-mini">Se comunica con</span>
      <ul className="conexiones">
        {n.conexiones.map((c, i) => {
          const e = enlace(c.id)
          return (
            <li key={c.id} className="aparece" style={{ '--i': i }}>
              <strong>{nombre(c.id)}</strong>
              <span>{c.enlace}{e?.ancho_banda ? ` · ≈ ${e.ancho_banda} GB/s` : ''}</span>
              <small>{e?.detalle}</small>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- Controles: qué simular ----------
function Controles({ datos, modo, cambiarModo, sim, alSimular }) {
  const [operacion, setOperacion] = useState('')
  const [tamano, setTamano] = useState('500')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const elegida = datos.operaciones.find((o) => o.id === operacion)

  // Valida en el navegador antes de pedir la simulación al servidor
  const simular = async () => {
    if (!elegida) return setError('Elige primero qué quieres que haga la computadora.')
    const mb = Number(tamano)
    if (elegida.transferencia && (!tamano.trim() || !Number.isFinite(mb) || mb < 1 || mb > 100000)) {
      return setError('El tamaño debe ser un número entre 1 y 100,000 MB.')
    }
    setError('')
    setCargando(true)
    try {
      alSimular(await api.simular(operacion, modo, elegida.transferencia ? mb : null))
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="tarjeta controles aparece" style={{ '--i': 0 }}>
      <div className="fila-separada">
        <h2 className="tarjeta-titulo">
          <span className="numero-paso">A</span> Elige qué simular
        </h2>
        <div className="segmentos" role="group" aria-label="Tipo de tarjeta madre">
          <button className={`segmento ${modo === 'moderna' ? 'activo' : ''}`} aria-pressed={modo === 'moderna'} onClick={() => cambiarModo('moderna')}>
            Moderna (CPU + PCH)
          </button>
          <button className={`segmento ${modo === 'clasica' ? 'activo' : ''}`} aria-pressed={modo === 'clasica'} onClick={() => cambiarModo('clasica')}>
            Clásica (puentes)
          </button>
        </div>
      </div>

      <fieldset className="operaciones">
        <legend className="solo-lector">¿Qué hace la computadora?</legend>
        {datos.operaciones.map((o, i) => (
          <label key={o.id} className={`operacion ${operacion === o.id ? 'activa' : ''}`} style={{ '--tono': `var(--tono-${i % 6})` }}>
            <input type="radio" name="operacion" value={o.id} checked={operacion === o.id} onChange={() => { setOperacion(o.id); setError('') }} />
            <span>{o.nombre}</span>
          </label>
        ))}
      </fieldset>

      <div className="controles-pie">
        <p className="operacion-descripcion" key={elegida?.id || 'nada'}>
          {elegida ? elegida.descripcion : 'Toca una de las acciones para ver qué componentes participan.'}
        </p>
        {elegida?.transferencia && (
          <label className="campo campo-tamano">
            <span className="etiqueta">Tamaño (MB)</span>
            <input type="number" min="1" max="100000" inputMode="numeric" value={tamano} onChange={(e) => setTamano(e.target.value)} />
          </label>
        )}
        <button className="boton boton-principal" onClick={simular} disabled={cargando}>
          {cargando ? <span className="girando" /> : <Icono nombre="play" tamano={18} />}
          {sim ? 'Simular de nuevo' : 'Simular'}
        </button>
      </div>
      {error && <Aviso tipo="error">{error}</Aviso>}
    </section>
  )
}

// Explicación del paso actual con controles de reproducción
function Narracion({ sim, paso, setPaso, reproduciendo, setReproduciendo }) {
  const actual = sim.pasos[paso]
  const ultimo = paso === sim.pasos.length - 1
  const mover = (n) => {
    setReproduciendo(false)
    setPaso(Math.max(0, Math.min(sim.pasos.length - 1, n)))
  }
  return (
    <div className="narracion">
      <div className="narracion-puntos" aria-hidden="true">
        {sim.pasos.map((p, i) => (
          <span key={p.numero} className={i < paso ? 'hecho' : i === paso ? 'actual' : ''} />
        ))}
      </div>
      <div className="narracion-cuerpo">
      <div className="narracion-paso" key={paso} aria-live="polite">
        <span className="etiqueta-mini">
          Paso {actual.numero} de {sim.total_pasos}
        </span>
        <p>{actual.texto}</p>
        <span className="chip chip-acento">
          Bus: {actual.enlace}
          {actual.ancho_banda ? ` · ≈ ${actual.ancho_banda} GB/s` : ''}
        </span>
      </div>
      <div className="narracion-controles">
        <button className="boton boton-secundario boton-icono" onClick={() => mover(paso - 1)} disabled={paso === 0} aria-label="Paso anterior">
          <Icono nombre="izquierda" tamano={18} />
        </button>
        {ultimo ? (
          <button className="boton boton-secundario" onClick={() => { setPaso(0); setReproduciendo(true) }}>
            <Icono nombre="reiniciar" tamano={18} /> Repetir
          </button>
        ) : (
          <button className="boton boton-secundario" onClick={() => setReproduciendo(!reproduciendo)}>
            <Icono nombre={reproduciendo ? 'pausa' : 'play'} tamano={18} /> {reproduciendo ? 'Pausar' : 'Reproducir'}
          </button>
        )}
        <button className="boton boton-secundario boton-icono" onClick={() => mover(paso + 1)} disabled={ultimo} aria-label="Paso siguiente">
          <Icono nombre="derecha" tamano={18} />
        </button>
      </div>
      </div>
    </div>
  )
}

// Conclusiones de la simulación (aparecen al llegar al último paso)
function Resumen({ sim }) {
  return (
    <div className="resumen-sim">
      <h3>
        <Icono nombre="rayo" tamano={18} /> ¿Qué pasó?
      </h3>
      <ul>
        <li>
          Los datos hicieron <strong>{sim.total_pasos} saltos</strong> entre componentes.
        </li>
        <li>
          {sim.usa_chipset ? 'Pasaron por el chipset: ' : 'No pasaron por el chipset: '}
          {sim.usa_chipset
            ? 'el chipset fue el intermediario con un dispositivo de entrada/salida.'
            : 'el CPU se comunica directo con la RAM y el SSD por sus propias líneas.'}
        </li>
        {sim.enlace_mas_lento && (
          <li>
            El bus más lento fue <strong>{sim.enlace_mas_lento.nombre}</strong> (≈ {sim.enlace_mas_lento.ancho_banda} GB/s): es el cuello de botella del recorrido.
          </li>
        )}
        {sim.tiempo && (
          <li>
            Tiempo teórico de transferencia: <strong>{sim.tiempo.segundos.toLocaleString('es-MX')} s</strong>.
          </li>
        )}
      </ul>
      {sim.tiempo && (
        <Ayuda>
          <p>Los datos solo pueden avanzar tan rápido como el bus más lento del camino, así que el tiempo es:</p>
          <p className="formula">tiempo = tamaño ÷ velocidad del bus más lento</p>
          <p className="formula">{sim.tiempo.formula}</p>
          <p>Es un valor ideal: en la práctica hay latencias y el dispositivo puede ser más lento que su bus.</p>
        </Ayuda>
      )}
    </div>
  )
}

// Tabla con las simulaciones hechas (permite comparar moderna vs clásica)
function Historial({ simulaciones }) {
  return (
    <section className="tarjeta aparece" style={{ '--i': 2 }}>
      <h2 className="tarjeta-titulo">Tus simulaciones</h2>
      <p className="tarjeta-sub">Simula la misma acción en modo moderno y clásico para comparar.</p>
      <div className="tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th>Acción</th>
              <th>Arquitectura</th>
              <th>Saltos</th>
              <th>Bus más lento</th>
              <th>Tiempo teórico</th>
            </tr>
          </thead>
          <tbody>
            {simulaciones.map((x, i) => (
              <tr key={i} className={i === 0 ? 'fila-nueva' : ''}>
                <td>{x.operacion}</td>
                <td>{x.modo === 'moderna' ? 'Moderna' : 'Clásica'}</td>
                <td>{x.pasos}</td>
                <td>{x.lento ? `${x.lento.nombre} (${x.lento.ancho_banda} GB/s)` : '—'}</td>
                <td>{x.tiempo ? `${x.tiempo.segundos.toLocaleString('es-MX')} s` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
