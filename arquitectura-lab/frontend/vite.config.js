// vite.config.js: configuración del servidor de desarrollo de Vite

import { defineConfig } from 'vite' // ayuda a escribir la configuración con autocompletado
import react from '@vitejs/plugin-react' // plugin que entiende JSX y recarga React al guardar

// Exportamos la configuración
export default defineConfig({
  plugins: [react()], // activamos el soporte de React
  server: {
    port: 5174, // puerto del frontend (el backend permite este origen en CORS)
    strictPort: true, // si el puerto está ocupado, avisa en lugar de cambiarlo
  },
})
