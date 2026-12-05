// Resultado.jsx: etapa 7 — reporte final con todas las decisiones del recorrido (portada, línea del recorrido y tarjetas)

import { useRef, useState } from 'react'
import Icono from '../components/Iconos'
import { Anillo, Contador } from '../components/Piezas'
import Confeti from '../components/Confeti'
import { useRevelar } from '../hooks/useRevelar'
import { ETAPAS } from '../estado/recorrido'
import { COLOR_APP } from './Aplicaciones'
import ComparaEquipos, { filasComparacion } from '../components/ComparaEquipos'
import { Escala } from '../components/Escala'
import { useCargar } from '../hooks/useCargar'
import { api } from '../services/api'
import './Resultado.css'

// Los 12 componentes del catálogo: nombre corto y categoría (para el mapa de cobertura)
const COMPONENTES = [
  ['cpu', 'CPU', 'procesamiento'], ['cache', 'Caché', 'memoria'], ['ram', 'RAM', 'memoria'],
  ['tarjeta_madre', 'Tarjeta madre', 'comunicacion'], ['chipset', 'Chipset', 'comunicacion'], ['ssd', 'SSD NVMe', 'almacenamiento'],
  ['hdd', 'Disco duro', 'almacenamiento'], ['gpu', 'GPU', 'graficos'], ['entrada', 'Entrada', 'entrada_salida'],
  ['salida', 'Salida', 'entrada_salida'], ['red', 'Red', 'entrada_salida'], ['fuente', 'Fuente', 'energia'],
]
// Buses de referencia para la escala de velocidades (GB/s aproximados)
const BUSES = [['USB 2.0', 0.06], ['SATA III', 0.6], ['USB 3.2', 1.2], ['PCIe 4.0 x4', 7.9], ['PCIe 4.0 x16', 31.5], ['DDR5', 89.6]]
const posicionLog = (gbs) => ((Math.log10(gbs) + 1.5) / 3.5) * 100 // 0.03 GB/s = 0 %, 100 GB/s = 100 %
const RECURSOS_CORTOS = { cpu: 'CPU', ram: 'RAM', gpu: 'GPU', almacenamiento: 'Alm.', red: 'E/S' }
const color = (indice) => ETAPAS[indice].color // color de cada módulo

// Insignia según la calificación del cuestionario
function insignia(porcentaje) {
  if (porcentaje >= 90) return { texto: 'Arquitecto experto', icono: 'trofeo' }
  if (porcentaje >= 70) return { texto: 'Arquitecto competente', icono: 'check' }
  return { texto: 'Arquitecto en formación', icono: 'rayo' }
}

export default function Resultado({ s, irA, reiniciar }) {
  const [confirmar, setConfirmar] = useState(false) // segundo clic para borrar todo
  const raiz = useRef(null)
  const fecha = new Date().toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
  const cal = s.calificacion
  const p = s.propuesta
  const medalla = insignia(cal?.porcentaje ?? 0)
  const hardware = useCargar(() => api.aplicaciones()) // niveles de hardware para comparar tu equipo con la propuesta
  useRevelar(raiz, [hardware.datos]) // las tarjetas aparecen al desplazarse (también la del final, que llega después)

  // Una frase por módulo para la línea del recorrido
  const ultima = s.simulaciones[0]
  const ruta = [
    { etapa: 1, titulo: 'Componentes', texto: s.clasificacion?.nombre ?? '—', detalle: `${s.vistos.length} de 12 consultados` },
    { etapa: 2, titulo: 'Chipset', texto: ultima ? ultima.operacion : '—', detalle: ultima?.lento ? `Cuello: ${ultima.lento.nombre}` : `${s.simulaciones.length} simulación(es)` },
    { etapa: 3, titulo: 'Aplicaciones', texto: s.comparacion ? `${s.comparacion.mas_exigente} exige más` : '—', detalle: s.cuello ? `Rendimiento simulado: ${s.cuello.rendimiento}%` : '' },
    { etapa: 4, titulo: 'Ambientes', texto: p?.ambiente ?? '—', detalle: p ? `${p.equipos.cantidad} equipo(s) · ${p.arquitectura}` : '' },
    { etapa: 5, titulo: 'Evaluación', texto: cal ? `${cal.aciertos} de ${cal.total} correctas` : '—', detalle: medalla.texto },
  ]

  return (
    <div className="reporte" ref={raiz}>
      <Confeti />

      {/* ---------- Portada ---------- */}
      <section className="portada">
        <span className="portada-orbe a" aria-hidden="true" />
        <span className="portada-orbe b" aria-hidden="true" />
        <span className="portada-orbe c" aria-hidden="true" />
        <div className="portada-texto">
          <span className="portada-etiqueta">Reporte final · Arquitectura Lab · {fecha}</span>
          <h2>
            ¡Recorrido completado,
            <br />
            <span className="portada-nombre">{s.nombre.trim()}!</span>
          </h2>
          <p>Diseñaste, simulaste y evaluaste una computadora de principio a fin. Aquí está todo lo que decidiste.</p>
          <span className="insignia">
            <Icono nombre={medalla.icono} tamano={18} grosor={2.2} /> {medalla.texto}
          </span>
        </div>
        <div className="portada-anillo">
          <Anillo porcentaje={cal?.porcentaje ?? 0} color="#fff" etiqueta="evaluación" tamano={170} />
        </div>
        <ul className="cifras">
          <Cifra icono="cpu" valor={s.vistos.length} total={12} texto="componentes consultados" i={0} />
          <Cifra icono="chipset" valor={s.simulaciones.length} texto="simulaciones de datos" i={1} />
          <Cifra icono="videojuegos" valor={s.apps.length} total={6} texto="aplicaciones comparadas" i={2} />
          <Cifra icono="comercio" valor={p?.equipos.cantidad ?? 0} texto={`equipos propuestos · ${p?.ambiente ?? ''}`} i={3} />
        </ul>
      </section>

      {/* ---------- Línea del recorrido ---------- */}
      <section className="ruta revelar" aria-label="Resumen por módulo">
        <h3 className="seccion-titulo">Tu recorrido</h3>
        <ol>
          {ruta.map((r, i) => (
            <li key={r.titulo} style={{ '--c': color(r.etapa), '--i': i }}>
              <button className="ruta-nodo" onClick={() => irA(r.etapa)} title={`Ir a ${r.titulo}`}>
                <Icono nombre={ETAPAS[r.etapa].icono} tamano={20} grosor={2} />
              </button>
              <span className="ruta-modulo">Módulo {i + 1} · {r.titulo}</span>
              <strong>{r.texto}</strong>
              {r.detalle && <small>{r.detalle}</small>}
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Tarjetas tipo bento ---------- */}
      <div className="bento">
        <Bloque clase="b-arquitectura" titulo="Arquitectura y componentes" etapa={1} irA={irA}>
          {s.clasificacion && (
            <dl className="datos">
              <dt>Sistema</dt>
              <dd>{s.clasificacion.nombre}</dd>
              <dt>Modelo</dt>
              <dd>{s.clasificacion.clasificacion.modelo}</dd>
              <dt>Instrucciones</dt>
              <dd>{s.clasificacion.clasificacion.juego_instrucciones}</dd>
              <dt>Paralelismo</dt>
              <dd>{s.clasificacion.clasificacion.paralelismo}</dd>
            </dl>
          )}
          <span className="etiqueta-mini">Cobertura del catálogo ({s.vistos.length}/12)</span>
          <ul className="cobertura">
            {COMPONENTES.map(([id, nombre, cat], i) => {
              const visto = s.vistos.includes(id)
              return (
                <li key={id} className={visto ? 'visto' : ''} style={{ '--cc': `var(--c-${cat})`, '--i': i }} title={visto ? 'Consultado' : 'Sin consultar'}>
                  <Icono nombre={id} tamano={18} />
                  <span>{nombre}</span>
                </li>
              )
            })}
          </ul>
        </Bloque>

        <Bloque clase="b-chipset" titulo="Chipset y comunicación" etapa={2} irA={irA}>
          <p className="bloque-intro">Velocidad del bus más lento de cada recorrido (escala logarítmica): ahí está el cuello de botella.</p>
          <ul className="sims">
            {s.simulaciones.slice(0, 5).map((x, i) => {
              const ancho = x.lento ? posicionLog(x.lento.ancho_banda) : 0
              return (
                <li key={i} style={{ '--i': i }}>
                  <div className="fila-separada">
                    <strong>{x.operacion}</strong>
                    <span className={`chip ${x.modo === 'moderna' ? 'chip-acento' : ''}`}>{x.modo === 'moderna' ? 'Moderna' : 'Clásica'}</span>
                  </div>
                  {x.lento ? (
                    <>
                      <div className="sim-pista">
                        <div className="sim-barra" style={{ width: `${Math.max(6, ancho)}%` }} />
                      </div>
                      <small>
                        {x.pasos} saltos · más lento: {x.lento.nombre} ({x.lento.ancho_banda} GB/s)
                        {x.tiempo && ` · ${x.tiempo.segundos.toLocaleString('es-MX')} s`}
                      </small>
                    </>
                  ) : (
                    <small>{x.pasos} saltos · señal de control (sin transferencia de datos)</small>
                  )}
                </li>
              )
            })}
          </ul>
          {/* Escala de referencia: dónde queda cada bus común, del más lento al más rápido */}
          <div className="escala-buses" aria-label="Velocidad de buses comunes">
            <span className="etiqueta-mini">Velocidad de buses comunes</span>
            <div className="eb-pista">
              {BUSES.map(([nombre, gbs], i) => (
                <span key={nombre} className={`eb-marca ${i % 2 ? 'abajo' : ''}`} style={{ left: `${posicionLog(gbs)}%`, '--i': i }}>
                  <i />
                  <b>{nombre}</b>
                  <small>{gbs} GB/s</small>
                </span>
              ))}
            </div>
          </div>
          {s.simulaciones.length < 2 && (
            <p className="consejo">
              <Icono nombre="info" tamano={16} /> Consejo: simula la misma acción en modo clásico para comparar cuánto más rápida es una tarjeta madre moderna.
            </p>
          )}
        </Bloque>

        <Bloque clase="b-aplicaciones" titulo="Aplicaciones y recursos" etapa={3} irA={irA}>
          {s.comparacion && (
            <div className="mapa-calor" role="table" aria-label="Demanda de recursos por aplicación">
              <div className="mc-fila mc-cabeza" role="row">
                <span role="columnheader" />
                {Object.values(RECURSOS_CORTOS).map((r) => <span key={r} role="columnheader">{r}</span>)}
              </div>
              {s.comparacion.filas.map((f) => (
                <div className="mc-fila" role="row" key={f.id}>
                  <span className="mc-app" role="rowheader">
                    <i style={{ background: COLOR_APP[f.id] }} /> {f.nombre}
                  </span>
                  {Object.keys(RECURSOS_CORTOS).map((r) => (
                    <span key={r} role="cell" className="mc-celda" style={{ '--v': f.demanda[r] / 10, '--ca': COLOR_APP[f.id] }}>
                      {f.demanda[r]}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {s.cuello && (
            <div className="cuello-mini">
              <Anillo porcentaje={s.cuello.rendimiento} tamano={92} color={s.cuello.rendimiento >= 100 ? 'var(--exito)' : s.cuello.rendimiento >= 70 ? '#d48a00' : 'var(--error)'} />
              <div>
                <span className="etiqueta-mini">Tu equipo de prueba con {s.cuello.aplicacion} · rendimiento</span>
                <p>{s.cuello.conclusion}</p>
              </div>
            </div>
          )}
        </Bloque>

        <Bloque clase="b-ambiente" titulo="Ambiente de servicio" etapa={4} irA={irA}>
          {p && (
            <>
              <p className="bloque-intro">
                <strong>{p.ambiente}</strong> · {p.arquitectura} · {p.horas} h al día · presupuesto {p.presupuesto.toLowerCase()}
              </p>
              <p className="leyenda-mini">
                <i className="lm-barra" /> nivel propuesto <i className="lm-linea" /> lo que se necesita (escala 1 a 10)
              </p>
              <ul className="piezas-mini">
                {p.piezas.map((x, i) => (
                  <li key={x.recurso} style={{ '--i': i }}>
                    <span className="pm-recurso">{x.recurso_nombre}</span>
                    <strong>{x.nivel}</strong>
                    <span className="pm-pista" title={`Ofrece ${x.capacidad}/10 · se necesita ${x.demanda}/10`}>
                      <span className="pm-barra" style={{ width: `${x.capacidad * 10}%` }} />
                      <span className="pm-marca" style={{ left: `${x.demanda * 10}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
              <div className="chips">
                {p.disponibilidad.map((d) => <span key={d} className="chip chip-exito">{d}</span>)}
              </div>
            </>
          )}
        </Bloque>

        <Bloque clase="b-evaluacion" titulo="Evaluación" etapa={5} irA={irA}>
          {cal && (
            <div className="eval">
              <Anillo porcentaje={cal.porcentaje} tamano={120} color={cal.aprobado ? 'var(--exito)' : 'var(--error)'} etiqueta="aciertos" />
              <div>
                <p>
                  <strong>
                    {cal.aciertos} de {cal.total}
                  </strong>{' '}
                  correctas · {cal.aprobado ? 'Aprobado' : 'Necesita repaso'}
                </p>
                <ol className="puntos-eval" aria-label="Resultado por pregunta">
                  {cal.detalle.map((d, i) => (
                    <li key={d.id} className={d.correcta ? 'bien' : 'mal'} style={{ '--i': i }} title={`Pregunta ${i + 1}: ${d.correcta ? 'correcta' : 'incorrecta'}`}>
                      {i + 1}
                    </li>
                  ))}
                </ol>
                <p className="campo-ayuda">
                  {cal.temas_a_repasar.length ? `Repasar: ${cal.temas_a_repasar.join(', ')}` : 'Sin temas pendientes de repaso.'}
                </p>
              </div>
            </div>
          )}
        </Bloque>

        <section className="bloque b-conclusion revelar">
          <h3>
            <Icono nombre="rayo" tamano={20} /> Conclusión
          </h3>
          <p>
            Representaste <mark>{s.clasificacion?.nombre}</mark> ({s.clasificacion?.clasificacion.juego_instrucciones}). En la tarjeta madre viste que
            RAM, GPU y SSD se conectan directo al CPU, mientras que el <mark>chipset</mark> atiende los dispositivos más lentos.
            {s.cuello && (
              <>
                {' '}En el simulador de {s.cuello.aplicacion}, el recurso con menor cobertura fue <mark>{s.cuello.cuello.recurso_nombre}</mark>: el
                componente más lento marca el ritmo de todo el equipo.
              </>
            )}
            {p && (
              <>
                {' '}Para <mark>{p.ambiente}</mark> se propuso un equipo cuyo nivel en cada recurso cubre la demanda más alta de sus aplicaciones.
              </>
            )}
          </p>
        </section>
      </div>

      {/* ---------- Al final: lo que armaste contra lo que propuso la app ---------- */}
      {p && hardware.datos && <VersusFinal p={p} s={s} niveles={hardware.datos.niveles} irA={irA} />}

      <div className="fila acciones-finales no-imprimir">
        <button className="boton boton-principal" onClick={() => window.print()}>
          <Icono nombre="imprimir" tamano={18} /> Imprimir o guardar PDF
        </button>
        {!confirmar ? (
          <button className="boton boton-secundario" onClick={() => setConfirmar(true)}>
            <Icono nombre="reiniciar" tamano={18} /> Empezar de nuevo
          </button>
        ) : (
          <div className="confirmar">
            <span>Se borrarán todas tus respuestas. ¿Continuar?</span>
            <button className="boton boton-secundario" onClick={() => setConfirmar(false)}>Cancelar</button>
            <button className="boton boton-peligro" onClick={reiniciar}>Sí, borrar y empezar</button>
          </div>
        )}
      </div>
    </div>
  )
}

// Sección final: tu equipo (Módulo 3) contra la propuesta (Módulo 4), con un marcador de cuántos recursos alcanzan
function VersusFinal({ p, s, niveles, irA }) {
  const filas = filasComparacion(p.piezas, s.config, niveles)
  const alcanzan = filas.filter((f) => f.alcanza).length
  return (
    <section className="bloque versus revelar" style={{ '--c': '#16a34a' }}>
      <div className="bloque-cabeza">
        <span className="bloque-icono"><Icono nombre="rayo" tamano={22} /></span>
        <div>
          <span className="bloque-modulo">Módulos 3 y 4</span>
          <h3>Lo que armaste contra lo que propuso la app</h3>
        </div>
        <button className="boton boton-texto no-imprimir" onClick={() => irA(3)}>
          <Icono nombre="editar" tamano={16} /> Cambiar mi equipo
        </button>
      </div>
      <div className="versus-marcador">
        <div className="vm-lado eq-tuyo">
          <span>Tu equipo</span>
          <strong>
            {alcanzan}/{filas.length}
          </strong>
          <small>recursos alcanzan lo que necesita {p.ambiente}</small>
        </div>
        <span className="vm-vs">VS</span>
        <div className="vm-lado eq-propuesta">
          <span>Propuesta de la app</span>
          <strong>
            {filas.length}/{filas.length}
          </strong>
          <small>la app elige siempre un nivel que cubre la necesidad</small>
        </div>
      </div>
      <ComparaEquipos piezas={p.piezas} config={s.config} niveles={niveles} ambiente={p.ambiente} compacto />
      <Escala que="lo que ofrece cada equipo y lo que necesita el ambiente" />
    </section>
  )
}

// Cifra de la portada (con contador animado y barra si tiene un total)
function Cifra({ icono, valor, total, texto, i }) {
  return (
    <li className="cifra" style={{ '--i': i }}>
      <span className="cifra-icono"><Icono nombre={icono} tamano={20} grosor={2} /></span>
      <strong>
        <Contador valor={valor} />
        {total && <small>/{total}</small>}
      </strong>
      <span>{texto}</span>
      {total && (
        <span className="cifra-pista">
          <span style={{ width: `${(valor / total) * 100}%` }} />
        </span>
      )}
    </li>
  )
}

// Tarjeta del reporte con el color de su módulo y botón para regresar a editarlo
function Bloque({ clase, titulo, etapa, irA, children }) {
  return (
    <section className={`bloque revelar ${clase}`} style={{ '--c': color(etapa) }}>
      <div className="bloque-cabeza">
        <span className="bloque-icono"><Icono nombre={ETAPAS[etapa].icono} tamano={22} /></span>
        <div>
          <span className="bloque-modulo">Módulo {ETAPAS[etapa].modulo}</span>
          <h3>{titulo}</h3>
        </div>
        <button className="boton boton-texto no-imprimir" onClick={() => irA(etapa)}>
          <Icono nombre="editar" tamano={16} /> Editar
        </button>
      </div>
      {children}
    </section>
  )
}
