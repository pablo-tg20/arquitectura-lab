// Piezas.jsx: componentes pequeños reutilizables (carga, error, medidor, ayuda, contador, anillo, destello)

import { useEffect, useState } from 'react'
import Icono from './Iconos'
import { movimientoReducido } from '../hooks/useMovimiento'
import { ES_LOCAL } from '../services/api'
import './Piezas.css'

// Esqueleto gris animado mientras llegan los datos
export function Cargando({ filas = 3, texto = 'Cargando…' }) {
  return (
    <div className="cargando" role="status" aria-live="polite">
      <span className="solo-lector">{texto}</span>
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="esqueleto" style={{ width: `${100 - i * 12}%` }} />
      ))}
    </div>
  )
}

// Error al cargar datos, con botón para reintentar
export function ErrorCarga({ mensaje, reintentar }) {
  return (
    <div className="error-carga" role="alert">
      <div className="error-carga-icono">
        <Icono nombre="servidor_apagado" tamano={30} />
      </div>
      <div>
        <h3>No pudimos cargar esta sección</h3>
        <p>{mensaje}</p>
        <p className="campo-ayuda">
          {ES_LOCAL ? 'Si el servidor está apagado, ejecuta start.bat y vuelve a intentar.' : 'Si la app estuvo sin uso, el servidor tarda en despertar: espera unos segundos.'}
        </p>
      </div>
      {reintentar && (
        <button className="boton boton-secundario" onClick={reintentar}>
          <Icono nombre="reiniciar" tamano={18} /> Reintentar
        </button>
      )}
    </div>
  )
}

// Aviso de color con ícono (tipo: error, aviso, exito, info)
export function Aviso({ tipo = 'info', children }) {
  const icono = { error: 'alerta', aviso: 'alerta', exito: 'check', info: 'info' }[tipo]
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono nombre={icono} tamano={20} />
      <div>{children}</div>
    </div>
  )
}

// Barra horizontal con un valor de 0 a maximo
export function Medidor({ etiqueta, valor, maximo = 10, color, indice = 0, sufijo = '' }) {
  return (
    <div className="medidor" style={{ '--color': color, '--i': indice }}>
      <span>{etiqueta}</span>
      <div className="medidor-pista" role="meter" aria-valuemin={0} aria-valuemax={maximo} aria-valuenow={valor} aria-label={etiqueta}>
        <div className="medidor-relleno" style={{ width: `${(valor / maximo) * 100}%` }} />
      </div>
      <span className="medidor-valor">
        {valor}
        {sufijo}
      </span>
    </div>
  )
}

// Explicación desplegable para revelar detalles solo si el usuario los pide
export function Ayuda({ titulo = '¿Cómo se calcula?', children }) {
  return (
    <details className="ayuda">
      <summary>
        <Icono nombre="info" tamano={18} /> {titulo}
      </summary>
      <div className="ayuda-cuerpo">{children}</div>
    </details>
  )
}

// Número que cuenta desde 0 hasta el valor final
export function Contador({ valor, duracion = 900 }) {
  const [mostrado, setMostrado] = useState(movimientoReducido() ? valor : 0)
  useEffect(() => {
    if (movimientoReducido()) return setMostrado(valor) // sin animación: valor final directo
    let cuadro
    const inicio = performance.now()
    const paso = (ahora) => {
      const t = Math.min((ahora - inicio) / duracion, 1)
      setMostrado(Math.round(valor * (1 - Math.pow(1 - t, 3)))) // curva que frena al final
      if (t < 1) cuadro = requestAnimationFrame(paso)
    }
    cuadro = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(cuadro)
  }, [valor, duracion])
  return <>{mostrado}</>
}

// Anillo de progreso con el porcentaje al centro
export function Anillo({ porcentaje, tamano = 140, color = 'var(--acento)', etiqueta }) {
  const radio = 52
  const circunferencia = 2 * Math.PI * radio
  return (
    <div className="anillo" style={{ width: tamano, height: tamano }}>
      <svg viewBox="0 0 120 120" role="img" aria-label={`${etiqueta || 'Progreso'}: ${porcentaje}%`}>
        <circle cx="60" cy="60" r={radio} className="anillo-fondo" />
        <circle
          cx="60"
          cy="60"
          r={radio}
          className="anillo-valor"
          style={{ stroke: color, strokeDasharray: circunferencia, '--vacio': circunferencia, strokeDashoffset: circunferencia * (1 - porcentaje / 100) }}
        />
      </svg>
      <div className="anillo-texto">
        <strong>
          <Contador valor={porcentaje} />%
        </strong>
        {etiqueta && <span>{etiqueta}</span>}
      </div>
    </div>
  )
}

// Resumen de conceptos del módulo (sin dar respuestas directas del cuestionario)
export function IdeasClave({ puntos, i = 4 }) {
  return (
    <section className="ideas-clave aparece" style={{ '--i': i }} aria-label="Ideas clave del módulo">
      <div className="ideas-cabeza">
        <span className="ideas-icono"><Icono nombre="rayo" tamano={20} grosor={2} /></span>
        <div>
          <h3>Ideas clave de este módulo</h3>
          <p>Lo que deberías poder explicar con tus propias palabras.</p>
        </div>
      </div>
      <ol>
        {puntos.map((p, n) => (
          <li key={n} style={{ '--n': n }}>{p}</li>
        ))}
      </ol>
    </section>
  )
}

// Ráfaga de partículas para celebrar (se dibuja una vez y desaparece)
export function Destello({ cantidad = 14 }) {
  if (movimientoReducido()) return null // sin partículas si se pidió reducir movimiento
  return (
    <span className="destello" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, i) => (
        <span key={i} style={{ '--angulo': `${(360 / cantidad) * i}deg`, '--d': `${38 + (i % 3) * 14}px`, '--n': i % 4 }} />
      ))}
    </span>
  )
}
