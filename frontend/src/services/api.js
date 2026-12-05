// api.js: todas las peticiones al backend (FastAPI) en un solo lugar

const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001' // dirección del backend
const cache = new Map() // guarda las respuestas GET para no volver a pedirlas al regresar a una etapa
export const ES_LOCAL = /localhost|127\.0\.0\.1/.test(BASE) // true si el backend corre en esta computadora

// Hace la petición y convierte cualquier falla en un mensaje entendible
async function pedir(ruta, opciones = {}) {
  let respuesta
  try {
    respuesta = await fetch(BASE + ruta, { headers: { 'Content-Type': 'application/json' }, ...opciones })
  } catch {
    // En la computadora el servidor se abre con start.bat; en Render el plan gratuito "duerme" y tarda en despertar
    throw new Error(
      ES_LOCAL
        ? 'No se pudo conectar con el servidor. Revisa que start.bat siga abierto.'
        : 'El servidor está despertando (en el plan gratuito puede tardar cerca de un minuto). Espera un momento y presiona «Reintentar».',
    )
  }
  const datos = await respuesta.json().catch(() => ({})) // si no es JSON, objeto vacío
  if (!respuesta.ok) throw new Error(datos.detalle || `El servidor respondió con un error (${respuesta.status}).`)
  return datos
}

// GET con memoria: la segunda vez responde al instante
async function obtener(ruta) {
  if (cache.has(ruta)) return cache.get(ruta)
  const datos = await pedir(ruta)
  cache.set(ruta, datos)
  return datos
}

// POST con cuerpo JSON
const enviar = (ruta, cuerpo) => pedir(ruta, { method: 'POST', body: JSON.stringify(cuerpo) })

// [INTERFAZ] true si el backend responde (para el indicador del encabezado)
export async function verificarServidor() {
  try {
    await pedir('/health')
    return true
  } catch {
    return false
  }
}

// Módulo 1: componentes y sistemas
export const api = {
  componentes: (busqueda = '', categoria = 'todas') =>
    obtener(`/componentes?busqueda=${encodeURIComponent(busqueda)}&categoria=${categoria}`),
  ficha: (id) => obtener(`/componentes/${id}`),
  sistemas: () => obtener('/sistemas'),
  clasificar: (id) => obtener(`/sistemas/${id}`),

  // Módulo 2: chipset
  diagrama: (modo) => obtener(`/chipset?modo=${modo}`),
  simular: (operacion, modo, tamano_mb) => enviar('/chipset/simular', { operacion, modo, tamano_mb }),

  // Módulo 3: aplicaciones
  aplicaciones: () => obtener('/aplicaciones'),
  comparar: (ids) => enviar('/aplicaciones/comparar', { ids }),
  cuello: (aplicacion, configuracion) => enviar('/aplicaciones/cuello', { aplicacion, configuracion }),

  // Módulo 4: ambientes
  ambientes: () => obtener('/ambientes'),
  proponer: (datos) => enviar('/ambientes/proponer', datos),

  // Módulo 5: evaluación
  preguntas: () => obtener('/evaluacion/preguntas'),
  revisar: (pregunta, opcion) => enviar('/evaluacion/revisar', { pregunta, opcion }),
  calificar: (respuestas) => enviar('/evaluacion/calificar', { respuestas }),
}
