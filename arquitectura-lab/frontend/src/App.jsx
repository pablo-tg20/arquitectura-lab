// App.jsx: componente principal; guarda el recorrido del usuario, controla la etapa visible y las transiciones

import { useCallback, useEffect, useRef, useState } from 'react'
import { BarraLateral, CabeceraEtapa, Encabezado, Navegacion, Progreso } from './components/Marco'
import Cortina from './components/Cortina'
import Confirmacion from './components/Confirmacion'
import { useInteraccion } from './hooks/useInteraccion'
import Inicio from './etapas/Inicio'
import Componentes from './etapas/Componentes'
import Chipset from './etapas/Chipset'
import Aplicaciones from './etapas/Aplicaciones'
import Ambientes from './etapas/Ambientes'
import Evaluacion from './etapas/Evaluacion'
import Resultado from './etapas/Resultado'
import { ETAPAS, ESTADO_INICIAL, camposAlReiniciar, completa, etapaMaxima, limpiarGuardado, requisitos } from './estado/recorrido'
import { verificarServidor } from './services/api'
import { movimientoReducido } from './hooks/useMovimiento'
import './App.css'

// Componente de cada etapa, en el mismo orden que ETAPAS
const VISTAS = [Inicio, Componentes, Chipset, Aplicaciones, Ambientes, Evaluacion, Resultado]
const CUBRIR = 650 // ms que tarda el círculo de color en cubrir la pantalla (debe coincidir con Cortina.css)
const PAUSA = 450 // ms que se muestra el nombre de la etapa siguiente
const DESCUBRIR = 750 // ms que tarda la cortina en subir (debe coincidir con Cortina.css)

function App() {
  // Estado del recorrido: siempre empieza limpio al abrir la app
  const [s, setS] = useState(ESTADO_INICIAL)
  const [cortina, setCortina] = useState(null) // transición en curso: { fase, x, y, destino } o null
  const [confirmar, setConfirmar] = useState(null) // 'etapa' o 'todo' mientras se pide confirmación
  const [reinicios, setReinicios] = useState(0) // cambia al reiniciar para volver a montar la etapa limpia
  const puntero = useRef({ x: 0, y: 0, cuando: 0 }) // último clic (la transición nace desde ahí)
  const [direccion, setDireccion] = useState('adelante') // hacia dónde se mueve el recorrido
  const [intentos, setIntentos] = useState(0) // intentos de continuar sin cumplir requisitos
  const [resaltar, setResaltar] = useState(false) // resalta los requisitos pendientes un momento
  const [servidor, setServidor] = useState('revisando') // estado del backend para el encabezado
  const temporizador = useRef([])
  useInteraccion() // luz, inclinación 3D y botones magnéticos que siguen al cursor

  // Guardamos dónde fue el último clic o toque para que la transición salga desde ese punto
  useEffect(() => {
    const anotar = (e) => (puntero.current = { x: e.clientX, y: e.clientY, cuando: Date.now() })
    window.addEventListener('pointerdown', anotar, { passive: true })
    return () => window.removeEventListener('pointerdown', anotar)
  }, [])

  // Mezcla cambios en el estado (objeto o función que recibe el estado anterior)
  const actualizar = useCallback((cambios) => {
    setS((previo) => ({ ...previo, ...(typeof cambios === 'function' ? cambios(previo) : cambios) }))
  }, [])

  // Al abrir, borramos cualquier avance que hubiera guardado una versión anterior
  useEffect(() => limpiarGuardado(), [])

  // Revisamos el servidor al abrir y cada 10 segundos
  useEffect(() => {
    const revisar = async () => setServidor((await verificarServidor()) ? 'conectado' : 'desconectado')
    revisar()
    const intervalo = setInterval(revisar, 10000)
    return () => clearInterval(intervalo)
  }, [])

  const maxima = etapaMaxima(s) // última etapa desbloqueada
  const lista = requisitos(s.etapa, s) // requisitos de la etapa actual
  const listo = completa(s.etapa, s)
  const completas = ETAPAS.map((_, i) => i <= maxima && completa(i, s)) // el reporte solo cuenta como hecho si ya se alcanzó

  // Cambia de etapa: la cortina de color cubre la pantalla, se cambia la etapa detrás y la cortina sube
  const irA = useCallback(
    (destino) => {
      if (destino === s.etapa || destino < 0 || destino >= ETAPAS.length || destino > etapaMaxima(s)) return
      if (cortina) return // ya hay una transición en curso
      setDireccion(destino > s.etapa ? 'adelante' : 'atras')
      const cambiar = () => {
        actualizar({ etapa: destino })
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
      if (movimientoReducido()) return cambiar() // sin transición

      // Si el clic fue hace poco, la cortina nace ahí; si se usó el teclado, desde el centro
      const reciente = Date.now() - puntero.current.cuando < 1000
      const x = reciente ? puntero.current.x : window.innerWidth / 2
      const y = reciente ? puntero.current.y : window.innerHeight / 2
      temporizador.current.forEach(clearTimeout)
      setCortina({ fase: 'cubre', x, y, destino })
      temporizador.current = [
        setTimeout(() => {
          cambiar()
          setCortina((c) => c && { ...c, fase: 'descubre' })
        }, CUBRIR + PAUSA),
        setTimeout(() => setCortina(null), CUBRIR + PAUSA + DESCUBRIR),
      ]
    },
    [s, actualizar, cortina],
  )

  // Limpia los temporizadores si la app se cierra a media transición
  useEffect(() => () => temporizador.current.forEach(clearTimeout), [])

  // Botón Continuar: si falta algo, explica qué en lugar de bloquear en silencio
  const siguiente = () => {
    if (listo) return irA(s.etapa + 1)
    setIntentos((n) => n + 1)
    setResaltar(true)
    setTimeout(() => setResaltar(false), 900)
  }

  // Borra todo y regresa a la bienvenida
  const reiniciar = () => {
    setDireccion('atras')
    setS({ ...ESTADO_INICIAL })
    setReinicios((n) => n + 1)
    setConfirmar(null)
    window.scrollTo({ top: 0 })
  }

  // Borra solo lo de la etapa actual (las siguientes se vuelven a bloquear hasta completarla)
  const reiniciarEtapa = () => {
    actualizar((p) => camposAlReiniciar(ETAPAS[p.etapa].id, p) || {})
    setReinicios((n) => n + 1)
    setConfirmar(null)
    window.scrollTo({ top: 0, behavior: movimientoReducido() ? 'auto' : 'smooth' })
  }
  const cerrarConfirmacion = useCallback(() => setConfirmar(null), [])

  const etapa = ETAPAS[s.etapa]
  const Vista = VISTAS[s.etapa]
  const pendiente = lista.find((r) => !r.listo)?.texto ?? ''

  return (
    <div className="app" data-etapa={etapa.id}>
      <div className="fondo-decorativo" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <Encabezado nombre={s.nombre.trim()} servidor={servidor} alReiniciarTodo={() => setConfirmar('todo')} />
      {/* En celular los módulos se muestran arriba en versión compacta */}
      <Progreso etapas={ETAPAS} actual={s.etapa} maxima={maxima} completas={completas} alIr={irA} />

      <div className="cuerpo">
        {/* En pantallas anchas los módulos van en una barra a la izquierda */}
        <BarraLateral etapas={ETAPAS} actual={s.etapa} maxima={maxima} completas={completas} alIr={irA} alReiniciarTodo={() => setConfirmar('todo')} />
        <main className="escenario">
          <section key={`${s.etapa}-${reinicios}`} className={`etapa entra-${direccion}`} aria-labelledby="titulo-etapa">
            <CabeceraEtapa
              indice={s.etapa}
              etapa={etapa}
              requisitos={lista}
              resaltar={resaltar}
              alReiniciar={camposAlReiniciar(etapa.id, s) ? () => setConfirmar('etapa') : null}
            />
            <Vista s={s} actualizar={actualizar} irA={irA} reiniciar={reiniciar} />
          </section>
        </main>
      </div>

      {confirmar === 'etapa' && (
        <Confirmacion
          titulo={`¿Reiniciar «${etapa.titulo}»?`}
          texto="Se borrará lo que hiciste en esta etapa. Las etapas siguientes se volverán a desbloquear cuando la completes de nuevo."
          textoBoton="Reiniciar etapa"
          alConfirmar={reiniciarEtapa}
          alCancelar={cerrarConfirmacion}
        />
      )}
      {confirmar === 'todo' && (
        <Confirmacion
          titulo="¿Reiniciar todo el recorrido?"
          texto="Se borrarán todas tus respuestas y regresarás a la bienvenida."
          textoBoton="Reiniciar todo"
          alConfirmar={reiniciar}
          alCancelar={cerrarConfirmacion}
        />
      )}
      {cortina && <Cortina fase={cortina.fase} x={cortina.x} y={cortina.y} etapa={ETAPAS[cortina.destino]} numero={cortina.destino + 1} />}

      <Navegacion
        indice={s.etapa}
        total={ETAPAS.length}
        listo={listo}
        pendiente={pendiente}
        alAtras={() => irA(s.etapa - 1)}
        alSiguiente={siguiente}
        intentos={intentos}
      />
    </div>
  )
}

export default App
