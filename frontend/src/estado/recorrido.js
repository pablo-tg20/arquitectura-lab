// recorrido.js: etapas del recorrido, estado inicial y requisitos para avanzar (el avance no se guarda: cada vez se empieza limpio)

const CLAVE = 'arquitectura-lab-v1' // nombre que usaban versiones anteriores para guardar el avance

// Etapas en orden; "modulo" indica qué módulo obligatorio del PDF cubre
export const ETAPAS = [
  { id: 'inicio', color: '#6d28d9', color2: '#f97316', corto: 'Inicio', titulo: 'Bienvenida', modulo: null, icono: 'chip',
    instruccion: 'Conoce cómo funciona el laboratorio y escribe el nombre de tu equipo.' },
  { id: 'componentes', color: '#c026d3', color2: '#f59e0b', corto: 'Componentes', titulo: 'Explorador de componentes', modulo: 1, icono: 'cpu',
    instruccion: 'Elige qué sistema vas a representar y consulta las fichas de sus componentes.' },
  { id: 'chipset', color: '#e11d48', color2: '#f59e0b', corto: 'Chipset', titulo: 'Chipset y conexiones', modulo: 2, icono: 'chipset',
    instruccion: 'Explora la tarjeta madre y simula por dónde viajan los datos.' },
  { id: 'aplicaciones', color: '#ea580c', color2: '#db2777', corto: 'Aplicaciones', titulo: 'Aplicaciones y recursos', modulo: 3, icono: 'videojuegos',
    instruccion: 'Descubre qué hardware necesita cada tipo de programa y prueba si un equipo alcanza. Aquí solo experimentas.' },
  { id: 'ambientes', color: '#16a34a', color2: '#eab308', corto: 'Ambientes', titulo: 'Ambientes de servicio', modulo: 4, icono: 'comercio',
    instruccion: 'Ahora manda el lugar: la app combina sus necesidades con las aplicaciones que comparaste y propone el equipo.' },
  { id: 'evaluacion', color: '#0d9488', color2: '#f43f5e', corto: 'Evaluación', titulo: 'Evaluación', modulo: 5, icono: 'pregunta',
    instruccion: 'Responde el cuestionario para comprobar lo que aprendiste.' },
  { id: 'resultado', color: '#7c3aed', color2: '#f59e0b', corto: 'Resultado', titulo: 'Tu reporte', modulo: null, icono: 'trofeo',
    instruccion: 'Revisa todas tus decisiones. Puedes regresar a cualquier etapa para cambiarlas.' },
]

// Configuración inicial del simulador de cuello de botella (equipo de gama media)
export const CONFIG_INICIAL = { cpu: 'c8', ram: 'r16', gpu: 'g_int', almacenamiento: 'a_sata', red: 'e_std' }

// Estado vacío del recorrido
export const ESTADO_INICIAL = {
  etapa: 0, // etapa que se muestra
  nombre: '', // nombre del equipo o usuario
  sistema: null, // id del sistema elegido en la etapa 2
  clasificacion: null, // respuesta del servidor con la clasificación de arquitectura
  vistos: [], // ids de componentes consultados
  memoria: { carrera: false, apagado: false }, // pruebas hechas en el simulador de memoria
  simulaciones: [], // resumen de las simulaciones del chipset
  apps: [], // ids de aplicaciones elegidas
  comparacion: null, // resultado de la comparación
  firmaComparacion: '', // apps con las que se hizo la comparación (para detectar cambios)
  appCuello: null, // aplicación del simulador de cuello de botella
  config: CONFIG_INICIAL, // niveles de hardware del simulador
  cuello: null, // resultado del simulador
  firmaCuello: '', // datos con los que se simuló
  ambiente: { id: null, cantidad: '10', horas: 8, presupuesto: 'medio', apps: [] }, // formulario de la etapa 5
  propuesta: null, // configuración propuesta por el servidor
  firmaPropuesta: '', // datos con los que se generó la propuesta
  respuestas: {}, // id de pregunta -> { opcion, correcta, opcion_correcta, explicacion }
  calificacion: null, // resultado final del cuestionario
}

// Firmas: texto que resume las entradas; si cambia, el resultado ya no está vigente
export const firmaComparacion = (s) => [...s.apps].sort().join(',')
export const firmaCuello = (s) => JSON.stringify([s.appCuello, s.config])
export const firmaPropuesta = (s) => JSON.stringify([s.ambiente, s.sistema])

// Requisitos de cada etapa: lista de { texto, listo }
export function requisitos(indice, s) {
  switch (ETAPAS[indice].id) {
    case 'inicio': {
      const largo = s.nombre.trim().length
      return [{ texto: 'Escribe el nombre de tu equipo (2 a 40 caracteres)', listo: largo >= 2 && largo <= 40 }]
    }
    case 'componentes':
      return [
        { texto: 'Elige el sistema a representar', listo: Boolean(s.sistema) },
        { texto: `Consulta 3 componentes (${Math.min(s.vistos.length, 3)}/3)`, listo: s.vistos.length >= 3 },
        { texto: 'Prueba la carrera y el apagado de memoria', listo: s.memoria.carrera && s.memoria.apagado },
      ]
    case 'chipset':
      return [{ texto: 'Simula al menos un recorrido de datos', listo: s.simulaciones.length > 0 }]
    case 'aplicaciones':
      return [
        { texto: 'Compara 3 o más aplicaciones', listo: Boolean(s.comparacion) && s.firmaComparacion === firmaComparacion(s) },
        { texto: 'Simula un cuello de botella', listo: Boolean(s.cuello) && s.firmaCuello === firmaCuello(s) },
      ]
    case 'ambientes':
      return [{ texto: 'Genera la propuesta de configuración', listo: Boolean(s.propuesta) && s.firmaPropuesta === firmaPropuesta(s) }]
    case 'evaluacion':
      return [{ texto: 'Termina el cuestionario', listo: Boolean(s.calificacion) }]
    default:
      return []
  }
}

// true si la etapa tiene todos sus requisitos cumplidos
export const completa = (indice, s) => requisitos(indice, s).every((r) => r.listo)

// Última etapa a la que se puede llegar: la primera que aún no está completa
export function etapaMaxima(s) {
  for (let i = 0; i < ETAPAS.length; i++) if (!completa(i, s)) return i
  return ETAPAS.length - 1
}

// Borra el avance que hayan dejado versiones anteriores de la app (que sí lo guardaban en el navegador)
export function limpiarGuardado() {
  try {
    localStorage.removeItem(CLAVE)
  } catch {
    /* sin almacenamiento disponible: no hay nada que borrar */
  }
}

// Campos que vuelven a su valor inicial al reiniciar una etapa (las etapas siguientes quedan bloqueadas otra vez)
export function camposAlReiniciar(idEtapa, s) {
  switch (idEtapa) {
    case 'inicio':
      return { nombre: '' }
    case 'componentes':
      return { sistema: null, clasificacion: null, vistos: [], memoria: ESTADO_INICIAL.memoria }
    case 'chipset':
      return { simulaciones: [] }
    case 'aplicaciones':
      return {
        apps: [], comparacion: null, firmaComparacion: '', appCuello: null, config: CONFIG_INICIAL, cuello: null, firmaCuello: '',
        ambiente: { ...s.ambiente, apps: [] }, // la etapa de ambientes usaba estas aplicaciones
      }
    case 'ambientes':
      return { ambiente: ESTADO_INICIAL.ambiente, propuesta: null, firmaPropuesta: '' }
    case 'evaluacion':
      return { respuestas: {}, calificacion: null }
    default:
      return null // el reporte no tiene nada propio que reiniciar
  }
}
