// Aplicaciones.jsx: etapa 4 / Módulo 3 — comparar requerimientos de aplicaciones y simular cuellos de botella

import { useCallback, useEffect, useRef, useState } from 'react'
import Icono from '../components/Iconos'
import { Anillo, Aviso, Ayuda, Cargando, ErrorCarga, IdeasClave } from '../components/Piezas'
import { useCargar } from '../hooks/useCargar'
import { api } from '../services/api'
import { movimientoReducido } from '../hooks/useMovimiento'
import { firmaComparacion, firmaCuello } from '../estado/recorrido'
import GuiaEtapa from '../components/GuiaEtapa'
import { Escala, EtiquetaTuEquipo, nivelTexto } from '../components/Escala'
import './Aplicaciones.css'

// Lleva la vista hasta un elemento (sin animación si se pidió reducir movimiento)
const mostrar = (elemento) =>
  setTimeout(() => elemento?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth', block: 'start' }), 80)

// Color fijo de cada aplicación en las gráficas
export const COLOR_APP = {
  oficina: '#7c3aed',
  videojuegos: '#e11d48',
  edicion_video: '#f97316',
  base_datos: '#0d9488',
  simulacion: '#c026d3',
  programacion: '#16a34a',
}

export default function Aplicaciones({ s, actualizar }) {
  const catalogo = useCargar(() => api.aplicaciones())
  if (catalogo.cargando) return <div className="tarjeta"><Cargando filas={5} /></div>
  if (catalogo.error) return <ErrorCarga mensaje={catalogo.error} reintentar={catalogo.reintentar} />
  const comparado = Boolean(s.comparacion) && s.firmaComparacion === firmaComparacion(s)
  const probado = Boolean(s.cuello) && s.firmaCuello === firmaCuello(s)
  return (
    <div className="columna">
      <GuiaEtapa
        pasos={[
          { titulo: 'Compara aplicaciones', texto: 'Elige 3 o más y descubre de qué recurso depende cada una.', listo: comparado },
          { titulo: 'Prueba un equipo', texto: 'Arma una computadora con los deslizadores y revisa si le alcanza a una aplicación.', listo: probado },
        ]}
        puente="Aquí solo experimentas. En el Módulo 4 (Ambientes) podrás sumar estas aplicaciones a un caso real y verás si tu equipo de prueba serviría en ese lugar."
      />
      <Comparador s={s} actualizar={actualizar} catalogo={catalogo.datos} />
      <CuelloBotella s={s} actualizar={actualizar} catalogo={catalogo.datos} />
      <IdeasClave
        puntos={[
          'Cada tipo de aplicación exige más de unos recursos que de otros; la gráfica muestra de cuál depende cada una.',
          'La cantidad de datos que se procesan a la vez (texto, imágenes, video) cambia mucho lo que necesita el equipo.',
          'Recomendar hardware es elegir el nivel más económico que cubre lo que pide la aplicación.',
          'Si un solo componente no alcanza, el equipo completo trabaja a su ritmo.',
        ]}
      />
    </div>
  )
}

// ---------- Paso A: elegir y comparar aplicaciones ----------
function Comparador({ s, actualizar, catalogo }) {
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const resultado = useRef(null) // gráfica de la comparación
  const vigente = s.comparacion && s.firmaComparacion === firmaComparacion(s)

  // Agrega o quita una aplicación de la selección
  const alternar = (id) => {
    setError('')
    actualizar((p) => {
      const apps = p.apps.includes(id) ? p.apps.filter((a) => a !== id) : [...p.apps, id]
      const ambiente = { ...p.ambiente, apps: p.ambiente.apps.filter((a) => apps.includes(a)) } // la etapa 5 solo usa apps elegidas
      return { apps, ambiente }
    })
  }

  // Valida y pide la comparación al servidor
  const comparar = async () => {
    if (s.apps.length < 3) return setError(`Elige al menos 3 aplicaciones (llevas ${s.apps.length}).`)
    setError('')
    setCargando(true)
    try {
      const comparacion = await api.comparar(s.apps)
      actualizar((p) => ({ comparacion, firmaComparacion: firmaComparacion(p) }))
      mostrar(resultado.current)
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  return (
    <section className="tarjeta aparece" style={{ '--i': 0 }}>
      <div className="fila-separada">
        <div>
          <h2 className="tarjeta-titulo">
            <span className="numero-paso">1</span> ¿Qué necesita cada aplicación?
          </h2>
          <p className="tarjeta-sub">Elige 3 o más tipos de aplicación y compáralos para ver qué recursos de hardware exige cada una.</p>
        </div>
        <span className={`chip ${s.apps.length >= 3 ? 'chip-exito' : ''}`}>{s.apps.length} de {catalogo.aplicaciones.length} · mínimo 3</span>
      </div>

      <div className="opciones">
        {catalogo.aplicaciones.map((a, i) => {
          const activa = s.apps.includes(a.id)
          return (
            <button
              key={a.id}
              className={`opcion aparece ${activa ? 'activa' : ''}`}
              style={{ '--i': i, '--acento': COLOR_APP[a.id], '--acento-fuerte': COLOR_APP[a.id], '--acento-suave': `${COLOR_APP[a.id]}1a` }}
              aria-pressed={activa}
              onClick={() => alternar(a.id)}
            >
              <span className="opcion-marca"><Icono nombre="check" tamano={14} grosor={3} /></span>
              <span className="opcion-icono"><Icono nombre={a.id} /></span>
              <span className="opcion-nombre">{a.nombre}</span>
              <span className="opcion-texto">{a.ejemplos}</span>
            </button>
          )
        })}
      </div>

      <div className="fila acciones">
        <button className="boton boton-principal" onClick={comparar} disabled={cargando}>
          {cargando ? <span className="girando" /> : <Icono nombre="rayo" tamano={18} />} Comparar aplicaciones
        </button>
        {s.comparacion && !vigente && !error && (
          <Aviso tipo="aviso">Cambiaste la selección: presiona «Comparar aplicaciones» para actualizar el resultado.</Aviso>
        )}
      </div>
      {error && <Aviso tipo="error">{error}</Aviso>}

      <div ref={resultado} className="ancla">
        {s.comparacion && <ResultadoComparacion datos={s.comparacion} viejo={!vigente} key={s.firmaComparacion} />}
      </div>
    </section>
  )
}

// Gráfica de barras agrupadas por recurso + recomendaciones
function ResultadoComparacion({ datos, viejo }) {
  const [abierta, setAbierta] = useState(datos.filas[0].id) // app cuya recomendación se muestra
  const fila = datos.filas.find((f) => f.id === abierta) || datos.filas[0]
  return (
    <div className={`comparacion ${viejo ? 'desactualizada' : ''}`}>
      <div className="fila-separada">
        <h3>¿Cuánto exige cada aplicación de cada recurso?</h3>
        <ul className="leyenda-apps">
          {datos.filas.map((f) => (
            <li key={f.id}>
              <span style={{ background: COLOR_APP[f.id] }} /> {f.nombre}
            </li>
          ))}
        </ul>
      </div>

      <p className="como-leer">
        <strong>Cómo leer la gráfica:</strong> cada renglón es un recurso de hardware y cada barra de color es una aplicación. Entre más larga la
        barra, más necesita esa aplicación de ese recurso.
      </p>
      <Escala que="cuánto exige cada aplicación de cada recurso" />
      <div className="grafica" role="table" aria-label="Demanda de cada aplicación por recurso">
        {datos.recursos.map((r, ri) => (
          <div className="grafica-grupo" role="row" key={r.id}>
            <span className="grafica-recurso" role="rowheader">{r.nombre}</span>
            <div className="grafica-barras">
              {datos.filas.map((f, fi) => (
                <div className="grafica-barra" role="cell" key={f.id} title={`${f.nombre}: ${f.demanda[r.id]}/10`}>
                  {/* La pista mide 10 puntos; la barra ocupa su valor */}
                  <div className="gb-pista">
                    <div
                      className="grafica-relleno"
                      style={{ width: `${f.demanda[r.id] * 10}%`, background: COLOR_APP[f.id], '--i': ri * 2 + fi }}
                    />
                  </div>
                  <span>
                    {f.demanda[r.id]} · {nivelTexto(f.demanda[r.id])}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {/* Eje con la escala debajo de las barras */}
        <div className="grafica-grupo grafica-eje" aria-hidden="true">
          <span />
          <div className="eje-numeros">
            {[0, 2, 4, 6, 8, 10].map((n) => (
              <span key={n} style={{ left: `${n * 10}%` }}>{n}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="rejilla-2">
        <div className="conclusiones">
          <h3>Conclusiones</h3>
          <p className="destacado">
            La más exigente en total es <strong>{datos.mas_exigente}</strong>.
          </p>
          <ul>
            {datos.filas.map((f) => (
              <li key={f.id}>
                <strong>{f.nombre}</strong> depende sobre todo de: {f.recurso_principal}.
              </li>
            ))}
            {datos.conclusiones.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
        <div className="recomendacion">
          <h3>Configuración recomendada</h3>
          <div className="segmentos" role="tablist">
            {datos.filas.map((f) => (
              <button key={f.id} role="tab" aria-selected={abierta === f.id} className={`segmento ${abierta === f.id ? 'activo' : ''}`} onClick={() => setAbierta(f.id)}>
                {f.nombre}
              </button>
            ))}
          </div>
          <ul className="piezas" key={fila.id} role="tabpanel">
            {fila.recomendacion.map((p, i) => (
              <li key={p.recurso} className="aparece" style={{ '--i': i }}>
                <span className="pieza-recurso">{p.recurso_nombre}</span>
                <strong>{p.nivel}</strong>
                <small>{p.motivo}</small>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="campo-ayuda">
        Escala didáctica para comparar entre aplicaciones (1 = casi no lo usa, 10 = lo exige al máximo). La recomendación es el nivel más
        económico cuya capacidad cubre la demanda.
      </p>
    </div>
  )
}

// ---------- Paso B: simulador de cuello de botella ----------
function CuelloBotella({ s, actualizar, catalogo }) {
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const app = s.appCuello || s.apps[0] || catalogo.aplicaciones[0].id // app elegida (o la primera)
  const vigente = s.cuello && s.firmaCuello === firmaCuello({ ...s, appCuello: app })
  const resultado = useRef(null) // columna del resultado (en celular se baja hasta ella la primera vez)

  // Cambia el nivel de un recurso (deslizador)
  const cambiarNivel = (recurso, indice) => {
    actualizar((p) => ({ config: { ...p.config, [recurso]: catalogo.niveles[recurso][indice].id } }))
  }

  // Pide el análisis al servidor
  const simular = useCallback(async (primeraVez = false) => {
    setError('')
    setCargando(true)
    try {
      const cuello = await api.cuello(app, s.config)
      actualizar((p) => ({ cuello, appCuello: app, firmaCuello: firmaCuello({ ...p, appCuello: app }) }))
      if (primeraVez && window.innerWidth < 900) mostrar(resultado.current) // en celular el resultado queda abajo
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, [app, s.config, actualizar])

  // Después de la primera simulación, cada cambio de deslizador recalcula solo (así se ve el efecto al instante)
  useEffect(() => {
    if (!s.cuello || vigente) return
    const t = setTimeout(() => simular(), 350)
    return () => clearTimeout(t)
  }, [s.cuello, vigente, simular])

  return (
    <section className="tarjeta aparece" style={{ '--i': 1 }}>
      <h2 className="tarjeta-titulo">
        <span className="numero-paso">2</span> Prueba un equipo: ¿le alcanza? <EtiquetaTuEquipo />
      </h2>
      <p className="tarjeta-sub">
        Arma una computadora con los deslizadores y comprueba si algún componente frena a la aplicación (cuello de botella). Es tu equipo de
        prueba: en el Módulo 4 (Ambientes) lo compararás con el que recomienda la app.
      </p>

      <div className="rejilla-lateral cuello">
        <div className="columna pegajoso controles-cuello">
          <div>
            <span className="etiqueta">1. Aplicación a ejecutar</span>
            <div className="segmentos segmentos-apps">
              {catalogo.aplicaciones.map((a) => (
                <button key={a.id} className={`segmento ${app === a.id ? 'activo' : ''}`} aria-pressed={app === a.id} onClick={() => actualizar({ appCuello: a.id })}>
                  {a.nombre}
                </button>
              ))}
            </div>
          </div>
          <div className="deslizadores">
            <span className="etiqueta">2. Arma tu equipo (mueve cada deslizador)</span>
            {catalogo.recursos.map((r) => {
              const niveles = catalogo.niveles[r.id]
              const indice = Math.max(0, niveles.findIndex((n) => n.id === s.config[r.id]))
              return (
                <label key={r.id} className="deslizador">
                  <span className="deslizador-cabeza">
                    <span>{r.nombre}</span>
                    <strong>{niveles[indice].nombre}</strong>
                  </span>
                  <input
                    type="range"
                    min="0"
                    max={niveles.length - 1}
                    step="1"
                    value={indice}
                    onChange={(e) => cambiarNivel(r.id, Number(e.target.value))}
                    style={{ '--avance': `${(indice / (niveles.length - 1)) * 100}%` }}
                    aria-valuetext={niveles[indice].nombre}
                  />
                </label>
              )
            })}
          </div>
          {!s.cuello ? (
            <button className="boton boton-principal" onClick={() => simular(true)} disabled={cargando}>
              {cargando ? <span className="girando" /> : <Icono nombre="play" tamano={18} />} Simular rendimiento
            </button>
          ) : (
            // Resumen en vivo junto a los deslizadores: se ve el efecto aunque el resultado completo quede abajo
            <div className={`resumen-vivo estado-${s.cuello.rendimiento >= 100 ? 'bien' : s.cuello.rendimiento >= 70 ? 'medio' : 'mal'}`} aria-live="polite">
              {cargando ? <span className="girando" /> : <strong>{s.cuello.rendimiento}%</strong>}
              <span>
                {s.cuello.cuello.cobertura >= 1 ? 'Sin cuello de botella' : `Limita: ${s.cuello.cuello.recurso_nombre}`}
                <small>Se recalcula al mover los deslizadores</small>
              </span>
            </div>
          )}
          {error && <Aviso tipo="error">{error}</Aviso>}
        </div>

        <div ref={resultado} className="ancla">
          {!s.cuello && (
            <div className="ficha ficha-vacia">
              <Icono nombre="rayo" tamano={40} grosor={1.4} />
              <p>Ajusta la configuración y presiona «Simular rendimiento».</p>
            </div>
          )}
          {s.cuello && <ResultadoCuello datos={s.cuello} viejo={!vigente} key={s.firmaCuello} />}
        </div>
      </div>
    </section>
  )
}

// Resultado del simulador: anillo de rendimiento y cobertura de cada recurso
function ResultadoCuello({ datos, viejo }) {
  const color = datos.rendimiento >= 100 ? 'var(--exito)' : datos.rendimiento >= 70 ? '#e09b00' : 'var(--error)'
  const estados = { limita: ['Limita', 'chip-error'], adecuado: ['Adecuado', 'chip-exito'], sobrado: ['Sobrado', 'chip-aviso'] }
  return (
    <div className={`resultado-cuello ${viejo ? 'desactualizada' : ''}`}>
      <div className="resultado-cuello-cabeza">
        <Anillo porcentaje={datos.rendimiento} color={color} etiqueta="rendimiento" tamano={128} />
        <div>
          <span className="etiqueta-mini">{datos.aplicacion}</span>
          <p className="destacado">{datos.conclusion}</p>
          {datos.mejora && <p className="mejora"><Icono nombre="rayo" tamano={16} /> {datos.mejora}</p>}
        </div>
      </div>
      {/* Leyenda: qué es la barra y qué es la línea */}
      <div className="leyenda-cuello">
        <span><i className="lc-barra" /> Lo que ofrece tu equipo</span>
        <span><i className="lc-linea" /> Lo que pide {datos.aplicacion}</span>
      </div>
      <ul className="coberturas">
        {datos.analisis.map((x, i) => (
          <li key={x.recurso} className={`aparece ${datos.cuello.recurso === x.recurso && x.estado === 'limita' ? 'es-cuello' : ''}`} style={{ '--i': i }}>
            <div className="fila-separada">
              <strong>{x.recurso_nombre}</strong>
              <span className={`chip ${estados[x.estado][1]}`}>{estados[x.estado][0]} · {Math.round(x.cobertura * 100)}%</span>
            </div>
            {/* Barra = capacidad del equipo; marca = lo que pide la aplicación */}
            <div className="cobertura-pista">
              <div className={`cobertura-relleno estado-${x.estado}`} style={{ width: `${x.capacidad * 10}%`, '--i': i }} />
              <span className="cobertura-marca" style={{ left: `${x.demanda * 10}%` }} title={`La aplicación pide ${x.demanda}/10`} />
            </div>
            <small>
              Tu equipo ({x.nivel}) ofrece <b>{x.capacidad} · {nivelTexto(x.capacidad)}</b> · la aplicación pide{' '}
              <b>
                {x.demanda} · {nivelTexto(x.demanda)}
              </b>
              {x.capacidad < x.demanda ? ` → le faltan ${x.demanda - x.capacidad}` : x.capacidad > x.demanda ? ` → le sobran ${x.capacidad - x.demanda}` : ' → justo'}
            </small>
          </li>
        ))}
      </ul>
      {datos.sobrados.length > 0 && (
        <p className="campo-ayuda">Te sobra capacidad en: {datos.sobrados.join(', ')}. Podrías ahorrar ahí sin perder rendimiento.</p>
      )}
      <Ayuda>
        <p>Para cada recurso se calcula qué tanto cubre el equipo lo que pide la aplicación:</p>
        <p className="formula">cobertura = capacidad del componente ÷ demanda de la aplicación</p>
        <p>Menos de 80 % = limita · 80 % a 160 % = adecuado · más de 160 % = sobrado.</p>
        <p>El rendimiento lo marca el componente con menor cobertura (como el eslabón más débil de una cadena):</p>
        <p className="formula">rendimiento = mínimo(cobertura más baja, 100 %)</p>
      </Ayuda>
    </div>
  )
}
