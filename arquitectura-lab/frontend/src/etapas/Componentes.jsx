// Componentes.jsx: etapa 2 / Módulo 1 — clasificar el sistema y explorar el catálogo de componentes

import { useEffect, useRef, useState } from 'react'
import Icono from '../components/Iconos'
import { Aviso, Cargando, ErrorCarga, IdeasClave } from '../components/Piezas'
import { useCargar } from '../hooks/useCargar'
import { movimientoReducido } from '../hooks/useMovimiento'
import { api } from '../services/api'
import TarjetaMadre from './TarjetaMadre'
import PanelDesplazable from '../components/PanelDesplazable'
import SimuladorMemoria from './SimuladorMemoria'
import ModelosMemoria from './ModelosMemoria'
import './TarjetaMadre.css'
import './Componentes.css'

export default function Componentes({ s, actualizar }) {
  return (
    <div className="columna">
      <SelectorSistema s={s} actualizar={actualizar} />
      <Catalogo s={s} actualizar={actualizar} />
      <MemoriaConDatos s={s} actualizar={actualizar} />
      <IdeasClave
        puntos={[
          'Cada componente cumple una función distinta y se comunica con otros a través de la tarjeta madre.',
          'Entre más cerca del procesador está una memoria, más rápida es… y también más pequeña y cara.',
          'Algunas memorias necesitan energía para conservar lo que guardan; otras no.',
          'El modelo de memoria (Von Neumann o Harvard) define si instrucciones y datos comparten el mismo camino.',
        ]}
      />
    </div>
  )
}

// Carga los datos de la jerarquía de memoria y muestra el simulador
function MemoriaConDatos({ s, actualizar }) {
  const datos = useCargar(() => api.componentes())
  if (datos.cargando) return <div className="tarjeta"><Cargando filas={4} /></div>
  if (datos.error) return <ErrorCarga mensaje={datos.error} reintentar={datos.reintentar} />
  return (
    <SimuladorMemoria
      jerarquia={datos.datos.jerarquia}
      probado={s.memoria}
      alProbar={(prueba) => actualizar((p) => ({ memoria: { ...p.memoria, [prueba]: true } }))}
    />
  )
}

// ---------- Paso A: elegir el sistema y ver su clasificación ----------
function SelectorSistema({ s, actualizar }) {
  const sistemas = useCargar(() => api.sistemas())
  const [cargando, setCargando] = useState(null) // id del sistema que se está clasificando
  const [error, setError] = useState('')

  // Pide la clasificación al servidor y la guarda en el recorrido
  const elegir = async (id) => {
    setCargando(id)
    setError('')
    try {
      const clasificacion = await api.clasificar(id)
      actualizar({ sistema: id, clasificacion })
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(null)
    }
  }

  return (
    <section className="tarjeta aparece" style={{ '--i': 0 }}>
      <h2 className="tarjeta-titulo">
        <span className="numero-paso">A</span> ¿Qué sistema vas a representar?
      </h2>
      <p className="tarjeta-sub">La app clasifica su arquitectura: modelo de memoria, juego de instrucciones y organización.</p>
      {sistemas.cargando && <Cargando filas={2} />}
      {sistemas.error && <ErrorCarga mensaje={sistemas.error} reintentar={sistemas.reintentar} />}
      {sistemas.datos && (
        <div className="opciones opciones-sistemas" role="radiogroup" aria-label="Sistema a representar">
          {sistemas.datos.map((sis, i) => (
            <button
              key={sis.id}
              role="radio"
              aria-checked={s.sistema === sis.id}
              className={`opcion aparece ${s.sistema === sis.id ? 'activa' : ''}`}
              style={{ '--i': i }}
              onClick={() => elegir(sis.id)}
              disabled={cargando !== null}
            >
              <span className="opcion-marca"><Icono nombre="check" tamano={14} grosor={3} /></span>
              <span className="opcion-icono">
                {cargando === sis.id ? <span className="girando" /> : <Icono nombre={sis.id} />}
              </span>
              <span className="opcion-nombre">{sis.nombre}</span>
              <span className="opcion-texto">{sis.resumen}</span>
            </button>
          ))}
        </div>
      )}
      {error && <Aviso tipo="error">{error}</Aviso>}
      {s.clasificacion && <Clasificacion datos={s.clasificacion} key={s.clasificacion.id} />}
    </section>
  )
}

// Ficha de clasificación de la arquitectura
function Clasificacion({ datos }) {
  const filas = [
    ['Modelo de memoria', datos.clasificacion.modelo],
    ['Juego de instrucciones', datos.clasificacion.juego_instrucciones],
    ['Organización', datos.clasificacion.organizacion],
    ['Paralelismo (Flynn)', datos.clasificacion.paralelismo],
    ['Tipo de sistema', datos.clasificacion.tipo],
  ]
  return (
    <div className="clasificacion" aria-live="polite">
      <div className="clasificacion-cabeza">
        <Icono nombre={datos.id} tamano={28} />
        <div>
          <span className="etiqueta-mini">Clasificación de arquitectura</span>
          <h3>{datos.nombre}</h3>
        </div>
      </div>
      <dl className="clasificacion-tabla">
        {filas.map(([etiqueta, valor], i) => (
          <div key={etiqueta} className="aparece" style={{ '--i': i }}>
            <dt>{etiqueta}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <p className="clasificacion-nota">{datos.explicacion}</p>
      <ModelosMemoria sistema={datos.id} />
      <div className="chips">
        <span className="etiqueta-mini">Componentes clave:</span>
        {datos.componentes_clave.map((c) => (
          <span key={c.id} className="chip chip-acento">{c.nombre}</span>
        ))}
      </div>
    </div>
  )
}

// ---------- Paso B: catálogo con búsqueda, filtro y ficha técnica ----------
function Catalogo({ s, actualizar }) {
  const [texto, setTexto] = useState('') // lo que escribe el usuario
  const [busqueda, setBusqueda] = useState('') // texto que se manda al servidor (con retraso)
  const [categoria, setCategoria] = useState('todas')
  const [elegido, setElegido] = useState(s.vistos[s.vistos.length - 1] || null) // componente abierto
  const panelFicha = useRef(null) // panel de la ficha (en celular se baja hasta él)

  // Espera 250 ms después de teclear para no pedir en cada letra
  useEffect(() => {
    const t = setTimeout(() => setBusqueda(texto.trim()), 250)
    return () => clearTimeout(t)
  }, [texto])

  const lista = useCargar(() => api.componentes(busqueda, categoria), [busqueda, categoria])
  const [categorias, setCategorias] = useState(null) // se guardan aparte para no parpadear al filtrar
  useEffect(() => {
    if (lista.datos && !categorias) setCategorias(lista.datos.categorias)
  }, [lista.datos, categorias])

  // Abre un componente y lo marca como consultado
  const abrir = (id) => {
    setElegido(id)
    if (!s.vistos.includes(id)) actualizar((p) => ({ vistos: [...p.vistos, id] }))
    if (window.innerWidth < 900) {
      // En pantallas angostas la ficha queda abajo del dibujo: llevamos la vista hasta ella
      setTimeout(() => panelFicha.current?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth', block: 'start' }), 60)
    }
  }

  const limpiar = () => {
    setTexto('')
    setCategoria('todas')
  }

  return (
    <section className="tarjeta aparece" style={{ '--i': 1 }}>
      <div className="fila-separada">
        <div>
          <h2 className="tarjeta-titulo">
            <span className="numero-paso">B</span> Catálogo de componentes
          </h2>
          <p className="tarjeta-sub">Toca una pieza de la tarjeta madre (o de la lista) para ver su ficha técnica y con qué se comunica.</p>
        </div>
        <span className={`chip ${s.vistos.length >= 3 ? 'chip-exito' : ''}`}>
          {s.vistos.length} consultado{s.vistos.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="catalogo-filtros">
        <label className="buscador">
          <Icono nombre="buscar" tamano={18} />
          <span className="solo-lector">Buscar componente</span>
          <input
            type="search"
            value={texto}
            maxLength={40}
            placeholder="Buscar: memoria, gráficos, USB…"
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        {categorias && (
          <div className="segmentos" role="group" aria-label="Filtrar por categoría">
            {[['todas', 'Todas'], ...Object.entries(categorias)].map(([id, nombre]) => (
              <button key={id} className={`segmento ${categoria === id ? 'activo' : ''}`} aria-pressed={categoria === id} onClick={() => setCategoria(id)}>
                {nombre}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rejilla-lateral catalogo">
        <div>
          {lista.cargando && !lista.datos && <Cargando filas={4} />}
          {lista.error && <ErrorCarga mensaje={lista.error} reintentar={lista.reintentar} />}
          {lista.datos && (
            <TarjetaMadre
              elegido={elegido}
              alElegir={(id) => (id === elegido ? setElegido(null) : abrir(id))} // tocar la misma pieza la quita
              alLimpiar={() => setElegido(null)}
            />
          )}
          {lista.datos && lista.datos.componentes.length === 0 && (
            <div className="vacio">
              <p>
                Ningún componente coincide con <strong>«{busqueda}»</strong>
                {categoria !== 'todas' && ' en esta categoría'}.
              </p>
              <button className="boton boton-secundario" onClick={limpiar}>Limpiar búsqueda y filtros</button>
            </div>
          )}
          {lista.datos && (
            <div className={`mosaico ${lista.cargando ? 'actualizando' : ''}`}>
              {lista.datos.componentes.map((c, i) => (
                <button
                  key={c.id}
                  className={`pieza aparece ${elegido === c.id ? 'activa' : ''}`}
                  style={{ '--i': i, '--color': `var(--c-${c.categoria})` }}
                  onClick={() => abrir(c.id)}
                  aria-pressed={elegido === c.id}
                >
                  <span className="pieza-icono"><Icono nombre={c.id} tamano={24} /></span>
                  <span className="pieza-nombre">{c.nombre}</span>
                  {s.vistos.includes(c.id) && <span className="pieza-visto" title="Consultado"><Icono nombre="check" tamano={12} grosor={3} /></span>}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* La ficha se queda fija junto al dibujo y tiene su propio deslizador */}
        <div className="pegajoso panel-ficha" ref={panelFicha}>
          <PanelDesplazable className="ficha-desplazable" reinicio={elegido} etiqueta="Ficha técnica (se desplaza por separado)">
            {elegido ? <Ficha id={elegido} alAbrir={abrir} key={elegido} /> : <FichaVacia />}
          </PanelDesplazable>
          <button
            className="boton boton-secundario solo-movil"
            onClick={() => document.querySelector('.tarjeta-madre')?.scrollIntoView({ behavior: movimientoReducido() ? 'auto' : 'smooth', block: 'center' })}
          >
            Volver al dibujo de la tarjeta madre
          </button>
        </div>
      </div>
    </section>
  )
}

// Mensaje cuando aún no se abre ningún componente
function FichaVacia() {
  return (
    <div className="ficha ficha-vacia">
      <Icono nombre="cpu" tamano={40} grosor={1.4} />
      <p>Toca una pieza de la tarjeta madre para ver su ficha técnica.</p>
    </div>
  )
}

// Ficha técnica de un componente
function Ficha({ id, alAbrir }) {
  const ficha = useCargar(() => api.ficha(id), [id])
  if (ficha.cargando) return <div className="ficha"><Cargando filas={5} /></div>
  if (ficha.error) return <ErrorCarga mensaje={ficha.error} reintentar={ficha.reintentar} />
  const f = ficha.datos
  return (
    <article className="ficha" style={{ '--color': `var(--c-${f.categoria})` }} aria-live="polite">
      <div className="ficha-cabeza">
        <span className="ficha-icono"><Icono nombre={f.id} tamano={30} /></span>
        <div>
          <span className="ficha-categoria">{f.categoria_nombre}</span>
          <h3>{f.nombre}</h3>
        </div>
      </div>
      <p className="ficha-funcion">{f.funcion}</p>
      <p className="ficha-texto">{f.descripcion}</p>
      <dl className="ficha-tabla">
        {f.caracteristicas.map((c) => (
          <div key={c.etiqueta}>
            <dt>{c.etiqueta}</dt>
            <dd>{c.valor}</dd>
          </div>
        ))}
      </dl>
      <div className="ficha-bloque">
        <span className="etiqueta-mini">¿Cómo participa?</span>
        <p>{f.participacion}</p>
      </div>
      <div className="ficha-bloque ficha-analogia">
        <span className="etiqueta-mini">Para recordarlo</span>
        <p>{f.analogia}</p>
      </div>
      <div className="ficha-bloque">
        <span className="etiqueta-mini">Se comunica con</span>
        <div className="chips">
          {f.relaciones.map((r) => (
            <button key={r.id} className="chip chip-boton" onClick={() => alAbrir(r.id)}>
              {r.nombre} <Icono nombre="derecha" tamano={14} />
            </button>
          ))}
        </div>
      </div>
    </article>
  )
}
