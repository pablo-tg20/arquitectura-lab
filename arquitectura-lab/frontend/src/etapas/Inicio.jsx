// Inicio.jsx: etapa 1 — presenta el laboratorio y pide el nombre del equipo

import { useState } from 'react'
import Icono from '../components/Iconos'
import { ETAPAS } from '../estado/recorrido'
import './Inicio.css'

export default function Inicio({ s, actualizar, irA }) {
  const [tocado, setTocado] = useState(false) // true cuando el usuario ya salió del campo
  const largo = s.nombre.trim().length
  const error = tocado && (largo < 2 || largo > 40) ? 'El nombre debe tener entre 2 y 40 caracteres.' : ''

  // Enter en el campo = comenzar
  const comenzar = (e) => {
    e.preventDefault()
    setTocado(true)
    if (largo >= 2 && largo <= 40) irA(1)
  }

  return (
    <div className="inicio">
      <div className="inicio-hero tarjeta aparece">
        <div className="inicio-texto">
          <span className="chip chip-acento">Proyecto final · Arquitectura de Computadoras</span>
          <h2>Descubre cómo trabaja una computadora por dentro</h2>
          <p>
            En 5 módulos vas a explorar componentes, ver viajar los datos por la tarjeta madre, comparar aplicaciones y
            diseñar equipos para distintos ambientes. Cada decisión que tomes aparecerá en tu reporte final.
          </p>
          <form className="inicio-formulario" onSubmit={comenzar} noValidate>
            <div className={`campo ${error ? 'invalido' : ''}`}>
              <label htmlFor="nombre">Nombre del equipo o del alumno</label>
              <input
                id="nombre"
                value={s.nombre}
                maxLength={40}
                placeholder="Ej. Equipo 3"
                autoComplete="off"
                onChange={(e) => actualizar({ nombre: e.target.value })}
                onBlur={() => setTocado(true)}
                aria-invalid={Boolean(error)}
                aria-describedby="nombre-ayuda"
              />
              {error ? (
                <span className="campo-error" id="nombre-ayuda">{error}</span>
              ) : (
                <span className="campo-ayuda" id="nombre-ayuda">Aparecerá en tu reporte final.</span>
              )}
            </div>
            <button className="boton boton-principal" type="submit">
              Comenzar recorrido <Icono nombre="derecha" tamano={18} />
            </button>
          </form>
        </div>
        <Ilustracion />
      </div>

      <h3 className="inicio-subtitulo aparece" style={{ '--i': 2 }}>Así será tu recorrido</h3>
      <ol className="inicio-mapa">
        {ETAPAS.slice(1).map((etapa, i) => (
          <li key={etapa.id} className="inicio-paso aparece" style={{ '--i': i + 3 }}>
            <span className="inicio-paso-icono">
              <Icono nombre={etapa.icono} tamano={22} />
            </span>
            <div>
              <strong>{etapa.modulo ? `Módulo ${etapa.modulo}: ` : ''}{etapa.titulo}</strong>
              <p>{etapa.instruccion}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

// Chip animado: los datos viajan por las pistas hacia el procesador
function Ilustracion() {
  const pistas = [
    'M20 60 H80 V100', 'M20 140 H80', 'M20 220 H80 V180',
    'M300 60 H240 V100', 'M300 140 H240', 'M300 220 H240 V180',
    'M120 20 V80', 'M200 20 V80', 'M120 260 V200', 'M200 260 V200',
  ]
  return (
    <svg className="inicio-ilustracion" viewBox="0 0 320 280" role="img" aria-label="Procesador con datos viajando por sus pistas">
      <defs>
        <linearGradient id="chip-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6d28d9" />
          <stop offset="0.55" stopColor="#e11d48" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
      </defs>
      {pistas.map((d, i) => (
        <g key={d}>
          <path d={d} className="pista" />
          <path d={d} className="pista-dato" style={{ '--i': i }} />
        </g>
      ))}
      <rect x="80" y="80" width="160" height="120" rx="22" fill="url(#chip-grad)" className="chip-cuerpo" />
      <rect x="120" y="110" width="80" height="60" rx="12" fill="#fff" opacity="0.95" />
      <text x="160" y="147" textAnchor="middle" className="chip-texto">CPU</text>
    </svg>
  )
}
