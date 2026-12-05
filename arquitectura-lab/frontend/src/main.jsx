// main.jsx: punto de arranque; monta el componente <App /> dentro del <div id="root"> de index.html

import { StrictMode } from 'react' // modo estricto: avisa en consola de malas prácticas (solo en desarrollo)
import { createRoot } from 'react-dom/client' // conecta React con el HTML del navegador
import './index.css' // estilos globales y animaciones compartidas
import App from './App.jsx' // componente principal

// Buscamos el contenedor, lo convertimos en raíz de React y dibujamos la app
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
