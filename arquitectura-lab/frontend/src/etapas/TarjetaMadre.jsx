// TarjetaMadre.jsx: dibujo etiquetado de una tarjeta madre ATX; cada pieza se puede tocar para abrir su ficha
// El dibujo solo muestra la pieza elegida y sus conexiones (lo ya consultado se marca en la lista de abajo)

import Icono from '../components/Iconos'

// Categoría de cada componente (define su color, igual que en el catálogo)
const CATEGORIA = {
  cpu: 'procesamiento', cache: 'memoria', ram: 'memoria', tarjeta_madre: 'comunicacion', chipset: 'comunicacion',
  ssd: 'almacenamiento', hdd: 'almacenamiento', gpu: 'graficos', entrada: 'entrada_salida', salida: 'entrada_salida',
  red: 'entrada_salida', fuente: 'energia',
}

// Piezas del dibujo: id del componente, rectángulos [x, y, ancho, alto], etiqueta [texto, x, y] y punto de "consultado"
const PIEZAS = [
  { id: 'red', nombre: 'Puerto de red', rects: [[18, 30, 54, 42]], etiqueta: ['LAN', 45, 56], marca: [72, 30] },
  { id: 'entrada', nombre: 'Puertos USB (entrada)', rects: [[18, 82, 54, 62]], etiqueta: ['USB', 45, 118], marca: [72, 82] },
  { id: 'salida', nombre: 'Salidas de video y audio', rects: [[18, 154, 54, 50]], etiqueta: ['Video', 45, 184], marca: [72, 154] },
  { id: 'cpu', nombre: 'Socket del procesador', rects: [[150, 34, 132, 132]], etiqueta: ['CPU', 216, 62], marca: [282, 34] },
  { id: 'cache', nombre: 'Caché (dentro del CPU)', rects: [[180, 94, 72, 42]], etiqueta: ['Caché', 216, 120], marca: [252, 94], interna: true },
  { id: 'ram', nombre: 'Ranuras de RAM', rects: [[310, 26, 11, 172], [328, 26, 11, 172], [346, 26, 11, 172], [364, 26, 11, 172]], etiqueta: ['RAM', 342, 216], marca: [375, 26] },
  { id: 'fuente', nombre: 'Conector de la fuente', rects: [[524, 60, 30, 116]], etiqueta: ['Fuente', 539, 194], marca: [554, 60] },
  { id: 'ssd', nombre: 'Ranura M.2 (SSD NVMe)', rects: [[140, 196, 160, 24]], etiqueta: ['SSD M.2', 220, 213], marca: [300, 196] },
  { id: 'gpu', nombre: 'Ranura PCIe x16 (GPU)', rects: [[60, 262, 300, 18]], etiqueta: ['GPU · PCIe x16', 210, 300], marca: [360, 262] },
  { id: 'chipset', nombre: 'Chipset', rects: [[404, 238, 64, 64]], etiqueta: ['Chipset', 436, 274], marca: [468, 238] },
  { id: 'hdd', nombre: 'Puertos SATA (disco duro)', rects: [[500, 252, 54, 44]], etiqueta: ['SATA', 527, 314], marca: [554, 252] },
]

// Pistas de cobre: [componente A, componente B, trazo]
const PISTAS = [
  ['cpu', 'cache', 'M216 136 V166'],
  ['cpu', 'ram', 'M282 100 H310'],
  ['cpu', 'ssd', 'M200 166 V196'],
  ['cpu', 'gpu', 'M166 166 V180 H132 V262'],
  ['cpu', 'chipset', 'M262 166 V182 H436 V238'],
  ['chipset', 'hdd', 'M468 274 H500'],
  ['chipset', 'red', 'M420 238 V226 H98 V51 H72'],
  ['chipset', 'entrada', 'M404 244 H112 V113 H72'],
  ['chipset', 'salida', 'M404 260 H84 V196 H72'],
  ['gpu', 'salida', 'M60 271 H44 V204'],
  ['fuente', 'tarjeta_madre', 'M524 118 H496'],
]

// Con quién se comunica cada pieza (igual que "comunica_con" en backend/datos/componentes.py)
const RELACIONES = {
  cpu: ['cache', 'ram', 'gpu', 'ssd', 'chipset'],
  cache: ['cpu', 'ram'],
  ram: ['cpu', 'cache', 'tarjeta_madre'],
  tarjeta_madre: ['cpu', 'ram', 'chipset', 'gpu', 'ssd', 'fuente'],
  chipset: ['cpu', 'hdd', 'entrada', 'salida', 'red', 'tarjeta_madre'],
  ssd: ['cpu', 'ram'],
  hdd: ['chipset'],
  gpu: ['cpu', 'salida', 'tarjeta_madre'],
  entrada: ['chipset'],
  salida: ['gpu', 'chipset'],
  red: ['chipset'],
  fuente: ['tarjeta_madre'],
}

export default function TarjetaMadre({ elegido, alElegir, alLimpiar }) {
  const relacionados = RELACIONES[elegido] || []

  // Enter o Espacio eligen la pieza cuando se navega con teclado
  const teclado = (id) => (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      alElegir(id)
    }
  }

  // Clases de una pieza según su estado
  const clase = (id) =>
    [
      'tm-pieza',
      elegido === id ? 'elegida' : '',
      relacionados.includes(id) ? 'relacionada' : '',
    ].join(' ')

  const color = (id) => ({ '--color': `var(--c-${CATEGORIA[id]})` })

  return (
    <figure className="tarjeta-madre">
      {/* Escape quita la selección */}
      <svg viewBox="0 0 580 380" role="group" aria-label="Tarjeta madre: toca una pieza para ver su ficha" onKeyDown={(e) => e.key === 'Escape' && alLimpiar()}>
        {/* Placa: tocar el fondo abre la ficha de la tarjeta madre */}
        <g
          className={clase('tarjeta_madre')}
          style={color('tarjeta_madre')}
          role="button"
          tabIndex={0}
          aria-label="Tarjeta madre"
          aria-pressed={elegido === 'tarjeta_madre'}
          onClick={() => alElegir('tarjeta_madre')}
          onKeyDown={teclado('tarjeta_madre')}
        >
          <rect className="tm-placa" x="6" y="8" width="568" height="364" rx="18" />
          <text className="tm-etiqueta tm-placa-etiqueta" x="26" y="352">Tarjeta madre ATX (toca el fondo)</text>
        </g>

        {/* Detalles decorativos: ranuras PCIe x1, pila del reloj y chip del firmware */}
        <g className="tm-decoracion" aria-hidden="true">
          <rect x="60" y="318" width="140" height="10" rx="3" />
          <rect x="220" y="318" width="140" height="10" rx="3" />
          <circle cx="436" cy="338" r="14" />
          <rect x="396" y="316" width="22" height="16" rx="2" />
          <text x="407" y="350" textAnchor="middle">UEFI</text>
        </g>

        {/* Pistas: se animan cuando conectan con la pieza elegida */}
        {PISTAS.map(([a, b, d]) => (
          <path key={d} d={d} className={`tm-pista ${elegido && (a === elegido || b === elegido) ? 'activa' : ''}`} />
        ))}

        {PIEZAS.map((p) => (
          <g
            key={p.id}
            className={clase(p.id)}
            style={color(p.id)}
            role="button"
            tabIndex={0}
            aria-label={p.nombre}
            aria-pressed={elegido === p.id}
            onClick={(e) => {
              e.stopPropagation()
              alElegir(p.id)
            }}
            onKeyDown={teclado(p.id)}
          >
            <title>{p.nombre}</title>
            {p.rects.map(([x, y, w, h]) => (
              <rect key={`${x}-${y}`} className={`tm-forma ${p.interna ? 'interna' : ''}`} x={x} y={y} width={w} height={h} rx="5" />
            ))}
            <text className="tm-etiqueta" x={p.etiqueta[1]} y={p.etiqueta[2]} textAnchor="middle">
              {p.etiqueta[0]}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>
        <span><i className="tm-muestra-pista" /> Conexión con la pieza elegida</span>
        <span><i className="tm-muestra-relacion" /> Componente relacionado</span>
        {elegido ? (
          <button className="boton boton-texto tm-limpiar" onClick={alLimpiar}>
            <Icono nombre="reiniciar" tamano={15} /> Quitar selección
          </button>
        ) : (
          <span className="tm-indicacion">Toca una pieza (o tócala otra vez para quitarla)</span>
        )}
      </figcaption>
    </figure>
  )
}
