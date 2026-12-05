// Confeti.jsx: lluvia de confeti en un <canvas> para celebrar el final del recorrido (dura unos 3.5 s)

import { useEffect, useRef } from 'react'
import { movimientoReducido } from '../hooks/useMovimiento'

const COLORES = ['#6d28d9', '#c026d3', '#e11d48', '#f97316', '#eab308', '#16a34a', '#0d9488']
const DURACION = 3500 // ms

export default function Confeti() {
  const lienzo = useRef(null)

  useEffect(() => {
    if (movimientoReducido()) return // sin confeti si se pidió reducir movimiento
    const canvas = lienzo.current
    const ctx = canvas.getContext('2d')
    const escala = window.devicePixelRatio || 1
    const ancho = window.innerWidth
    const alto = window.innerHeight
    canvas.width = ancho * escala
    canvas.height = alto * escala
    ctx.scale(escala, escala)

    // Cada papelito sale disparado desde las esquinas inferiores hacia arriba
    const piezas = Array.from({ length: 170 }, (_, i) => {
      const izquierda = i % 2 === 0
      return {
        x: izquierda ? -10 : ancho + 10,
        y: alto * 0.75,
        vx: (izquierda ? 1 : -1) * (4 + Math.random() * 9),
        vy: -(9 + Math.random() * 11),
        giro: Math.random() * Math.PI,
        vgiro: (Math.random() - 0.5) * 0.3,
        ancho: 6 + Math.random() * 7,
        alto: 8 + Math.random() * 10,
        color: COLORES[i % COLORES.length],
        circulo: Math.random() < 0.25,
      }
    })

    const inicio = performance.now()
    let cuadro
    const dibujar = (ahora) => {
      const t = ahora - inicio
      ctx.clearRect(0, 0, ancho, alto)
      ctx.globalAlpha = t > DURACION - 800 ? Math.max(0, (DURACION - t) / 800) : 1 // se desvanece al final
      for (const p of piezas) {
        p.vy += 0.32 // gravedad
        p.vx *= 0.985 // resistencia del aire
        p.x += p.vx
        p.y += p.vy
        p.giro += p.vgiro
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.giro)
        ctx.fillStyle = p.color
        if (p.circulo) {
          ctx.beginPath()
          ctx.arc(0, 0, p.ancho / 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.fillRect(-p.ancho / 2, -p.alto / 2, p.ancho, p.alto * Math.abs(Math.cos(p.giro * 2))) // "voltea" al girar
        }
        ctx.restore()
      }
      if (t < DURACION) cuadro = requestAnimationFrame(dibujar)
      else ctx.clearRect(0, 0, ancho, alto)
    }
    cuadro = requestAnimationFrame(dibujar)
    return () => cancelAnimationFrame(cuadro)
  }, [])

  return <canvas ref={lienzo} className="confeti" aria-hidden="true" />
}
