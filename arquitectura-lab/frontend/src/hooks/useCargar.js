// useCargar.js: hook que pide datos al backend y expone los estados de carga y error

import { useCallback, useEffect, useState } from 'react'

// funcion: función async que regresa los datos; claves: cuándo volver a pedirlos
export function useCargar(funcion, claves = []) {
  const [estado, setEstado] = useState({ datos: null, cargando: true, error: null })
  const [intento, setIntento] = useState(0) // aumenta al presionar "Reintentar"

  useEffect(() => {
    let vigente = true // evita guardar datos si el componente ya cambió
    setEstado((e) => ({ ...e, cargando: true, error: null }))
    funcion()
      .then((datos) => vigente && setEstado({ datos, cargando: false, error: null }))
      .catch((error) => vigente && setEstado({ datos: null, cargando: false, error: error.message }))
    return () => {
      vigente = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...claves, intento])

  const reintentar = useCallback(() => setIntento((n) => n + 1), [])
  return { ...estado, reintentar }
}
