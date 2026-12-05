// Ambientes.jsx: etapa 5 / Módulo 4 — elegir un ambiente de servicio y obtener una configuración justificada

import { useRef, useState } from 'react'
import Icono from '../components/Iconos'
import { Aviso, Ayuda, Cargando, ErrorCarga, IdeasClave, Medidor } from '../components/Piezas'
import { useCargar } from '../hooks/useCargar'
import { api } from '../services/api'
import { movimientoReducido } from '../hooks/useMovimiento'
import { firmaPropuesta } from '../estado/recorrido'
import GuiaEtapa from '../components/GuiaEtapa'
import ComparaEquipos from '../components/ComparaEquipos'
import { Escala, EtiquetaPropuesta, nivelTexto } from '../components/Escala'
import './Ambientes.css'

// Ícono de cada ambiente
const ICONO_AMBIENTE = {
  hogar: 'hogar',
  oficina: 'oficina_edificio',
  laboratorio: 'laboratorio',
  centro_datos: 'centro_datos',
  comercio: 'comercio',
  educativa: 'educativa',
}

// Nombre y color de cada necesidad
const NECESIDADES = [
  ['procesamiento', 'Procesamiento', 'var(--c-procesamiento)'],
  ['almacenamiento', 'Almacenamiento', 'var(--c-almacenamiento)'],
  ['disponibilidad', 'Disponibilidad', 'var(--c-comunicacion)'],
  ['perifericos', 'Periféricos', 'var(--c-entrada_salida)'],
]

export default function Ambientes({ s, actualizar }) {
  const catalogo = useCargar(() => api.ambientes())
  const apps = useCargar(() => api.aplicaciones()) // para mostrar nombres de aplicaciones
  if (catalogo.cargando || apps.cargando) return <div className="tarjeta"><Cargando filas={5} /></div>
  if (catalogo.error || apps.error) {
    return <ErrorCarga mensaje={catalogo.error || apps.error} reintentar={() => { catalogo.reintentar(); apps.reintentar() }} />
  }
  const nombreApp = Object.fromEntries(apps.datos.aplicaciones.map((a) => [a.id, a.nombre]))
  return <Formulario s={s} actualizar={actualizar} catalogo={catalogo.datos} nombreApp={nombreApp} hardware={apps.datos} />
}

function Formulario({ s, actualizar, catalogo, nombreApp, hardware }) {
  const [errorCantidad, setErrorCantidad] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const propuestaRef = useRef(null) // tarjeta de la propuesta (se lleva a la vista al generarla)
  const datos = s.ambiente
  const ambiente = catalogo.ambientes.find((a) => a.id === datos.id)
  const vigente = s.propuesta && s.firmaPropuesta === firmaPropuesta(s)
  const etiquetaCantidad = datos.id === 'centro_datos' ? 'Usuarios simultáneos' : 'Número de equipos'

  // Cambia un campo del formulario del ambiente
  const cambiar = (cambios) => actualizar((p) => ({ ambiente: { ...p.ambiente, ...cambios } }))

  // Revisa que la cantidad sea un entero dentro del rango
  const validarCantidad = (texto = datos.cantidad) => {
    const n = Number(texto)
    if (!texto.trim()) return 'Escribe una cantidad.'
    if (!Number.isInteger(n)) return 'Usa un número entero, sin decimales.'
    if (n < 1 || n > catalogo.maximo) return `Debe estar entre 1 y ${catalogo.maximo.toLocaleString('es-MX')}.`
    return ''
  }

  // Valida todo y pide la propuesta al servidor
  const proponer = async () => {
    if (!datos.id) return setError('Primero elige un ambiente de servicio.')
    const problema = validarCantidad()
    setErrorCantidad(problema)
    if (problema) return setError('Corrige la cantidad para continuar.')
    setError('')
    setCargando(true)
    try {
      const propuesta = await api.proponer({
        ambiente: datos.id,
        cantidad: Number(datos.cantidad),
        horas: datos.horas,
        presupuesto: datos.presupuesto,
        aplicaciones: datos.apps,
        sistema: s.sistema,
      })
      actualizar((p) => ({ propuesta, firmaPropuesta: firmaPropuesta(p) }))
      setTimeout(() => propuestaRef.current?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth', block: 'start' }), 80)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  const extras = s.apps.filter((a) => !ambiente?.aplicaciones_tipicas.includes(a)) // apps del Módulo 3 que se pueden agregar

  const nombresModulo3 = s.apps.map((a) => nombreApp[a]).join(', ') // aplicaciones que se compararon en el Módulo 3
  return (
    <div className="columna">
      <GuiaEtapa
        pasos={[
          { titulo: 'Elige el lugar', texto: 'Cada ambiente da más importancia a cosas distintas.', listo: Boolean(datos.id) },
          { titulo: 'Describe el caso', texto: 'Cuántos equipos, cuántas horas, presupuesto y aplicaciones.', listo: Boolean(datos.id) && !validarCantidad() },
          { titulo: 'Recibe la propuesta', texto: 'La app elige cada pieza, explica por qué y la compara con tu equipo de prueba.', listo: Boolean(vigente) },
        ]}
        puente={`Lo que traes del Módulo 3 (Aplicaciones): las aplicaciones que comparaste${nombresModulo3 ? ` (${nombresModulo3})` : ''}, que puedes sumar al caso, y tu equipo de prueba, que al final se compara con la propuesta.`}
      />
      <section className="tarjeta aparece" style={{ '--i': 0 }}>
        <h2 className="tarjeta-titulo">
          <span className="numero-paso">1</span> ¿Dónde se va a usar el equipo?
        </h2>
        <p className="tarjeta-sub">Cada ambiente tiene necesidades distintas de procesamiento, almacenamiento, disponibilidad y periféricos.</p>
        <div className="opciones" role="radiogroup" aria-label="Ambiente de servicio">
          {catalogo.ambientes.map((a, i) => (
            <button
              key={a.id}
              role="radio"
              aria-checked={datos.id === a.id}
              className={`opcion aparece ${datos.id === a.id ? 'activa' : ''}`}
              style={{ '--i': i }}
              onClick={() => { cambiar({ id: a.id, apps: datos.apps.filter((x) => !a.aplicaciones_tipicas.includes(x)) }); setError('') }}
            >
              <span className="opcion-marca"><Icono nombre="check" tamano={14} grosor={3} /></span>
              <span className="opcion-icono"><Icono nombre={ICONO_AMBIENTE[a.id]} /></span>
              <span className="opcion-nombre">{a.nombre}</span>
              <span className="opcion-texto">{a.descripcion}</span>
            </button>
          ))}
        </div>
        <ComparaAmbientes ambientes={catalogo.ambientes} elegido={datos.id} alElegir={(id) => {
            const a = catalogo.ambientes.find((x) => x.id === id)
            cambiar({ id, apps: datos.apps.filter((x) => !a.aplicaciones_tipicas.includes(x)) })
          }} />
        {ambiente && (
          <div className="necesidades" key={ambiente.id}>
            <span className="etiqueta-mini">¿Qué tan importante es cada cosa en {ambiente.nombre}?</span>
            {NECESIDADES.map(([id, nombre, color], i) => (
              <Medidor key={id} etiqueta={nombre} valor={ambiente.necesidades[id]} color={color} indice={i} sufijo={` · ${nivelTexto(ambiente.necesidades[id])}`} />
            ))}
            <Escala que="qué tan importante es cada necesidad en ese lugar" />
          </div>
        )}
      </section>

      <section className="tarjeta aparece" style={{ '--i': 1 }}>
        <h2 className="tarjeta-titulo">
          <span className="numero-paso">2</span> Describe el caso práctico
        </h2>
        <p className="tarjeta-sub">Con estos datos la app calcula la configuración y explica cada decisión.</p>
        <div className="formulario-ambiente">
          <div className={`campo ${errorCantidad ? 'invalido' : ''}`}>
            <label htmlFor="cantidad">{etiquetaCantidad}</label>
            <input
              id="cantidad"
              type="number"
              inputMode="numeric"
              min="1"
              max={catalogo.maximo}
              value={datos.cantidad}
              onChange={(e) => { cambiar({ cantidad: e.target.value }); if (errorCantidad) setErrorCantidad(validarCantidad(e.target.value)) }}
              onBlur={() => setErrorCantidad(validarCantidad())}
              aria-invalid={Boolean(errorCantidad)}
              aria-describedby="cantidad-ayuda"
            />
            {errorCantidad ? (
              <span className="campo-error" id="cantidad-ayuda">{errorCantidad}</span>
            ) : (
              <span className="campo-ayuda" id="cantidad-ayuda">Entre 1 y {catalogo.maximo.toLocaleString('es-MX')}.</span>
            )}
          </div>
          <div className="campo">
            <span className="etiqueta" id="horas">Horas de operación al día</span>
            <div className="segmentos" role="group" aria-labelledby="horas">
              {catalogo.horas.map((h) => (
                <button key={h} className={`segmento ${datos.horas === h ? 'activo' : ''}`} aria-pressed={datos.horas === h} onClick={() => cambiar({ horas: h })}>
                  {h} h
                </button>
              ))}
            </div>
          </div>
          <div className="campo">
            <span className="etiqueta" id="presupuesto">Presupuesto</span>
            <div className="segmentos" role="group" aria-labelledby="presupuesto">
              {Object.entries(catalogo.presupuestos).map(([id, nombre]) => (
                <button key={id} className={`segmento ${datos.presupuesto === id ? 'activo' : ''}`} aria-pressed={datos.presupuesto === id} onClick={() => cambiar({ presupuesto: id })}>
                  {nombre}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="apps-ambiente">
          <span className="etiqueta">Aplicaciones que se usarán</span>
          {!ambiente && <p className="campo-ayuda">Elige un ambiente para ver sus aplicaciones típicas.</p>}
          {ambiente && (
            <div className="chips">
              {ambiente.aplicaciones_tipicas.map((a) => (
                <span key={a} className="chip chip-acento" title="Incluida por el ambiente">
                  <Icono nombre="check" tamano={14} grosor={2.6} /> {nombreApp[a]}
                </span>
              ))}
              {extras.map((a) => {
                const activa = datos.apps.includes(a)
                return (
                  <button
                    key={a}
                    className={`chip chip-boton ${activa ? 'chip-acento' : ''}`}
                    aria-pressed={activa}
                    onClick={() => cambiar({ apps: activa ? datos.apps.filter((x) => x !== a) : [...datos.apps, a] })}
                  >
                    {activa ? '−' : '+'} {nombreApp[a]}
                  </button>
                )
              })}
            </div>
          )}
          {ambiente && (
            <p className="campo-ayuda">
              Las que tienen palomita las usa siempre este ambiente. Con «+» puedes sumar las que comparaste en el Módulo 3: la propuesta tomará
              en cuenta la más exigente.
            </p>
          )}
        </div>

        {error && <Aviso tipo="error">{error}</Aviso>}
        <div className="fila acciones">
          <button className="boton boton-principal" onClick={proponer} disabled={cargando}>
            {cargando ? <span className="girando" /> : <Icono nombre="rayo" tamano={18} />} Proponer configuración
          </button>
          {s.propuesta && !vigente && <Aviso tipo="aviso">Cambiaste los datos: vuelve a generar la propuesta.</Aviso>}
        </div>
      </section>

      <div ref={propuestaRef} className="ancla">
        {s.propuesta && <Propuesta p={s.propuesta} viejo={!vigente} key={s.firmaPropuesta} />}
      </div>
      {s.propuesta && vigente && (
        <ComparaConPrueba p={s.propuesta} config={s.config} hardware={hardware} app={s.cuello?.aplicacion} />
      )}
      <IdeasClave
        puntos={[
          'El lugar donde se usa el equipo cambia lo que más importa: rendimiento, almacenamiento, disponibilidad o periféricos.',
          'Mientras más grave sea que el equipo se detenga, más medidas de respaldo y redundancia necesita.',
          'Un mismo programa puede pedir equipos distintos según cuántas personas lo usen y cuántas horas.',
          'La arquitectura (PC, servidor, móvil…) debe corresponder al ambiente de servicio.',
        ]}
      />
    </div>
  )
}

// Tarjeta del paso 4: tu equipo del Módulo 3 frente a la propuesta de la app
function ComparaConPrueba({ p, config, hardware, app }) {
  return (
    <section className="tarjeta compara-prueba aparece">
      <h2 className="tarjeta-titulo">
        <span className="numero-paso">4</span> Tu equipo contra la propuesta
      </h2>
      <p className="tarjeta-sub">
        Arriba (violeta) la computadora que armaste con los deslizadores en el Módulo 3{app ? `, probada con ${app}` : ''}; abajo (verde) la que
        propone la app. La línea oscura marca lo que necesita {p.ambiente}: si la barra la alcanza, ese componente es suficiente.
      </p>
      <ComparaEquipos piezas={p.piezas} config={config} niveles={hardware.niveles} ambiente={p.ambiente} />
    </section>
  )
}

// Tabla de calor: las cuatro necesidades de los seis ambientes, para compararlos de un vistazo
function ComparaAmbientes({ ambientes, elegido, alElegir }) {
  return (
    <div className="compara-ambientes">
      <span className="etiqueta-mini">Compara los ambientes (1 = poco, 10 = crítico) · toca una fila para elegirlo</span>
      <div className="ca-tabla" role="table">
        <div className="ca-fila ca-cabeza" role="row">
          <span role="columnheader">Ambiente</span>
          {NECESIDADES.map(([id, nombre]) => <span key={id} role="columnheader">{nombre}</span>)}
        </div>
        {ambientes.map((a) => (
          <button key={a.id} className={`ca-fila ${elegido === a.id ? 'elegida' : ''}`} role="row" onClick={() => alElegir(a.id)}>
            <span role="rowheader" className="ca-nombre">
              <Icono nombre={ICONO_AMBIENTE[a.id]} tamano={16} /> {a.nombre}
            </span>
            {NECESIDADES.map(([id, , color]) => (
              <span key={id} role="cell" className="ca-celda" style={{ '--v': a.necesidades[id] / 10, '--cc': color }}>
                {a.necesidades[id]}
              </span>
            ))}
          </button>
        ))}
      </div>
    </div>
  )
}

// Configuración propuesta con su justificación
export function Propuesta({ p, viejo }) {
  return (
    <section className={`tarjeta propuesta ${viejo ? 'desactualizada' : ''}`} aria-live="polite">
      <div className="propuesta-cabeza">
        <span className="propuesta-icono"><Icono nombre="trofeo" tamano={28} /></span>
        <div>
          <span className="propuesta-etiquetas">
            <EtiquetaPropuesta />
            <span className="etiqueta-mini">Paso 3 · Equipo recomendado para {p.ambiente}</span>
          </span>
          <h2>{p.arquitectura} · {p.equipos.texto}</h2>
          <p className="campo-ayuda">
            Operación de {p.horas} h al día · presupuesto {p.presupuesto.toLowerCase()} · aplicaciones: {p.aplicaciones.join(', ')}
          </p>
        </div>
      </div>

      {p.compatibilidad && <Aviso tipo={p.compatibilidad.adecuado ? 'exito' : 'aviso'}>{p.compatibilidad.texto}</Aviso>}

      <div className="rejilla-lateral">
        <div className="columna">
          <h3>Configuración del equipo</h3>
          <ul className="piezas">
            {p.piezas.map((x, i) => (
              <li key={x.recurso} className="aparece" style={{ '--i': i }}>
                <span className="pieza-recurso">{x.recurso_nombre}</span>
                <strong>{x.nivel}</strong>
                <small>{x.motivo}</small>
              </li>
            ))}
          </ul>
        </div>
        <div className="columna">
          <div>
            <h3>Necesidades del ambiente</h3>
            <div className="necesidades">
              {NECESIDADES.map(([id, nombre, color], i) => (
                <Medidor key={id} etiqueta={nombre} valor={p.necesidades[id]} color={color} indice={i} sufijo={` · ${nivelTexto(p.necesidades[id])}`} />
              ))}
            </div>
          </div>
          <div>
            <h3>Disponibilidad</h3>
            <ul className="lista-check">
              {p.disponibilidad.map((d) => <li key={d}>{d}</li>)}
            </ul>
          </div>
          <div>
            <h3>Periféricos</h3>
            <div className="chips">
              {p.perifericos.map((x) => <span key={x} className="chip">{x}</span>)}
            </div>
          </div>
          {p.infraestructura.length > 0 && (
            <div>
              <h3>Infraestructura de red</h3>
              <ul className="lista-check">
                {p.infraestructura.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
          )}
        </div>
      </div>

      <Ayuda titulo="¿Cómo se eligió cada pieza?">
        <p>1. Para cada recurso se toma la demanda más alta entre las aplicaciones del ambiente y las necesidades propias del ambiente.</p>
        <p>2. Se elige el nivel más económico cuya capacidad cubre esa demanda.</p>
        <p>3. Presupuesto medio: un nivel extra en el recurso más exigido. Presupuesto alto: un nivel extra en todo lo que se usa.</p>
        <p>4. Más horas de operación suben la disponibilidad (12 h ≥ 6/10, 24 h ≥ 8/10), lo que agrega UPS, RAID o fuentes redundantes.</p>
      </Ayuda>
    </section>
  )
}
