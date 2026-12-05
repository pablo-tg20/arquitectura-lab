// Iconos.jsx: íconos de línea en SVG (heredan el color del texto con currentColor)

// Trazos de cada ícono en una cuadrícula de 24 x 24
const TRAZOS = {
  // Componentes
  cpu: 'M8 8h8v8H8zM4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3',
  cache: 'M4 7h16v10H4zM8 7v10M12 7v10M16 7v10M2 12h2M20 12h2',
  ram: 'M2 7h20v9H2zM6 10h2v3H6zM11 10h2v3h-2zM16 10h2v3h-2zM4 16v3M8 16v3M12 16v3M16 16v3M20 16v3',
  tarjeta_madre: 'M3 3h18v18H3zM7 7h5v5H7zM15 7h3M15 10h3M7 16h10M14 13h4v5',
  chipset: 'M6 6h12v12H6zM9 9h6v6H9zM12 2v4M12 18v4M2 12h4M18 12h4',
  ssd: 'M3 8h18v8H3zM6 11h7M17 12h.01M19 12h.01',
  hdd: 'M4 4h16v16H4zM12 13m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 13l3-5M7 17h.01',
  gpu: 'M2 7h18v10H2zM20 9h2v6h-2M8 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 10h3M14 14h3M5 17v3',
  entrada: 'M2 7h20v11H2zM6 11h.01M10 11h.01M14 11h.01M18 11h.01M7 15h10',
  salida: 'M3 4h18v12H3zM8 20h8M12 16v4',
  red: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01',
  fuente: 'M3 5h18v14H3zM13 8l-3 4h4l-3 4M17 9v6',
  // Sistemas
  pc_escritorio: 'M2 4h14v10H2zM6 18h6M9 14v4M18 4h4v16h-4zM20 8h.01',
  laptop: 'M4 5h16v10H4zM2 19h20l-2-4H4z',
  servidor: 'M3 3h18v6H3zM3 9h18v6H3zM3 15h18v6H3zM7 6h.01M7 12h.01M7 18h.01',
  smartphone: 'M7 2h10v20H7zM11 18h2',
  microcontrolador: 'M5 5h14v14H5zM9 9h6v6H9zM8 2v3M12 2v3M16 2v3M8 19v3M12 19v3M16 19v3',
  // Aplicaciones
  oficina: 'M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6',
  videojuegos: 'M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7A4 4 0 0 0 2.7 9.2l-.7 6.3A2.5 2.5 0 0 0 6.5 17L9 14h6l2.5 3a2.5 2.5 0 0 0 4.5-1.5l-.7-6.3A4 4 0 0 0 17.3 5z',
  edicion_video: 'M2 6h14v12H2zM16 10l6-3v10l-6-3',
  base_datos: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  simulacion: 'M12 2l9 5v10l-9 5-9-5V7zM12 22V12M21 7l-9 5-9-5',
  programacion: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
  // Ambientes
  hogar: 'M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6',
  oficina_edificio: 'M4 21V3h11v18M15 9h5v12M8 7h3M8 11h3M8 15h3M2 21h20',
  laboratorio: 'M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4A1.5 1.5 0 0 0 20 19l-6-10V3M7 15h10',
  centro_datos: 'M3 3h18v6H3zM3 9h18v6H3zM3 15h18v6H3zM7 6h.01M7 12h.01M7 18h.01M14 6h4M14 12h4M14 18h4',
  comercio: 'M3 9l1.5-5h15L21 9M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8M10 21v-5h4v5',
  educativa: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6',
  // Interfaz
  chip: 'M7 7h10v10H7zM10 10h4v4h-4zM9 2v5M15 2v5M9 17v5M15 17v5M2 9h5M2 15h5M17 9h5M17 15h5',
  check: 'M4 12.5l5 5L20 6.5',
  pregunta: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7M12 17h.01',
  trofeo: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4',
  derecha: 'M5 12h14M13 6l6 6-6 6',
  izquierda: 'M19 12H5M11 6l-6 6 6 6',
  buscar: 'M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-5-5',
  play: 'M7 4l13 8-13 8z',
  pausa: 'M7 4h4v16H7zM14 4h4v16h-4z',
  reiniciar: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',
  imprimir: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z',
  alerta: 'M12 3l10 18H2zM12 10v4M12 17.5h.01',
  info: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v6M12 7.5h.01',
  rayo: 'M13 2L4 14h7l-1 8 9-12h-7z',
  editar: 'M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4',
  candado: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
  servidor_apagado: 'M3 3l18 18M8.5 3H21v6h-6.5M3 9v6h12M3 15v6h18v-3',
}

// Trazo de un ícono (para dibujarlo dentro de otro SVG, como el diagrama del chipset)
export const trazoIcono = (nombre) => TRAZOS[nombre] || TRAZOS.chip

// Dibuja un ícono por nombre; tamano en píxeles
export default function Icono({ nombre, tamano = 22, grosor = 1.8, className = '' }) {
  const d = TRAZOS[nombre] || TRAZOS.chip // si no existe, se usa el de chip
  return (
    <svg
      className={`icono ${className}`}
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  )
}
