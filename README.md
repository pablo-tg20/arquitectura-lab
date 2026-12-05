# Arquitectura Lab

Aplicación web interactiva para analizar y simular los componentes de una computadora (Proyecto Final Integrador · Arquitectura de Computadoras).

- **Frontend:** React + Vite + CSS puro (`frontend/`)
- **Backend:** Python + FastAPI (`backend/`)

La app es un **recorrido guiado de 7 etapas**. Cada uno de los 5 módulos obligatorios del proyecto tiene su propia etapa, y todo lo que decides se junta en un reporte final.

---

## 1. Requisitos (una sola vez)

| Programa | Descarga | Nota |
|---|---|---|
| Python 3.11 o superior | https://www.python.org/downloads/ | Marcar **"Add python.exe to PATH"** |
| Node.js LTS | https://nodejs.org | npm viene incluido |

## 2. Instalación

Doble clic en **`setup.bat`**. Crea el entorno virtual `backend/venv`, instala FastAPI, Uvicorn y Pydantic, e instala React y Vite en `frontend/node_modules`.

## 3. Arrancar y detener

| Archivo | Qué hace |
|---|---|
| `start.bat` | Abre dos ventanas: backend en el puerto **8001** y frontend en el **5174**. Luego abre **http://localhost:5174** |
| `stop.bat` | Detiene los dos servidores |
| `pruebas.bat` | Ejecuta las 28 pruebas de la lógica (no necesita el servidor) |
| `scripts/run-backend.bat` / `run-frontend.bat` | Arrancan cada servidor por separado |

En VS Code también puedes usar `Terminal → Run Task… → dev`.

> Se usan los puertos 8001/5174 (y no 8000/5173) para que la app pueda correr al mismo tiempo que otros proyectos de Vite y FastAPI.

---

## 4. Documento técnico

### Objetivo
Identificar, representar y simular el funcionamiento de los componentes de una computadora: chipset, componentes internos, aplicaciones y ambientes de servicio. Cada módulo recibe entradas del usuario, las procesa en el servidor y muestra resultados que se pueden comprobar.

### Alcance
- 12 componentes con ficha técnica, 5 tipos de sistema clasificados, 2 arquitecturas de tarjeta madre (moderna y clásica), 6 operaciones simulables, 6 tipos de aplicación, 6 ambientes de servicio y 10 preguntas de evaluación.
- Las cifras de hardware son **valores típicos aproximados** de equipos actuales; los anchos de banda son teóricos. La escala de demanda 1–10 es **didáctica**: compara aplicaciones entre sí y no es un benchmark.

### Módulos y cómo cumplen el PDF

| Etapa | Módulo del PDF | Interacciones | Procesamiento (backend) |
|---|---|---|---|
| 1. Inicio | — | Nombre del equipo (validado de 2 a 40 caracteres) | — |
| 2. Componentes | **1. Explorador de componentes** · Contenido B | Elegir sistema; **dibujo etiquetado de una tarjeta madre ATX** donde cada pieza se toca para abrir su ficha y se iluminan sus conexiones; buscar (sin importar acentos) y filtrar por categoría; abrir fichas; saltar entre componentes relacionados | `logica/explorador.py`: búsqueda, ficha con relaciones, clasificación de arquitectura (Von Neumann/Harvard, CISC/RISC, Flynn) y jerarquía de memoria |
| 3. Chipset | **2. Chipset y conexiones** · Contenido A | Diagrama de la tarjeta madre (moderna o clásica); tocar un bloque para ver su función y conexiones; **simular** 6 operaciones paso a paso | `logica/chipset.py`: arma la ruta, detecta si pasa por el chipset, encuentra el bus más lento y calcula el tiempo (`tamaño ÷ velocidad del bus más lento`) |
| 4. Aplicaciones | **3. Aplicaciones** · Contenido C | Paso 1: comparar 3 o más aplicaciones; paso 2: armar un **equipo de prueba** con deslizadores y ver si hay cuello de botella (solo se experimenta) | `logica/aplicaciones.py`: matriz de demandas, recurso principal, recomendación justificada y `cobertura = capacidad ÷ demanda` |
| 5. Ambientes | **4. Ambientes de servicio** · Contenido D | Elegir un ambiente, cantidad de equipos, horas, presupuesto y aplicaciones (se pueden sumar las del Módulo 3); recibir la propuesta y **compararla con el equipo de prueba** de la etapa anterior | `logica/ambientes.py`: demanda por recurso, nivel mínimo que la cubre, margen por presupuesto, medidas de disponibilidad y compatibilidad con la arquitectura de la etapa 2 |
| 6. Evaluación | **5. Evaluación** | Cuestionario de 10 preguntas con retroalimentación inmediata | `logica/evaluacion.py`: las respuestas correctas solo están en el servidor; revisa y califica (70 % aprueba) |
| 7. Resultado | — | Reporte con todas las decisiones, botón «Editar» por sección, imprimir/guardar PDF | — |

### Validaciones y estados
- Validación en el navegador (mensajes junto al campo) **y** en el servidor (`ErrorEntrada` → respuesta 400 con mensaje en español).
- Estados de **carga** (esqueletos), **error** (servidor apagado con botón «Reintentar»), **vacío** (búsqueda sin resultados con «Limpiar filtros») y **finalización** (reporte).
- El botón «Continuar» nunca bloquea en silencio: si falta algo, se sacude y marca en rojo el requisito pendiente.
- Si cambias una respuesta anterior, los resultados que dependen de ella se marcan como «desactualizados» hasta que los vuelvas a generar.
- **Cada vez que se abre (o se recarga) la app empieza limpia**: no se guarda el avance de usos anteriores.

### Tecnologías
React 18, Vite, CSS puro con animaciones (sin librerías extra), Python 3, FastAPI, Uvicorn y Pydantic.

### Dónde está cada cosa

```
arquitectura-lab/
├── backend/
│   ├── datos/               Solo información: componentes, sistemas, chipset, aplicaciones, ambientes, preguntas
│   ├── logica/              Funciones de cada módulo (no saben nada de la página)
│   ├── main.py              Servidor FastAPI: rutas y manejo de errores
│   ├── pruebas.py           28 pruebas de la lógica
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── App.jsx          Estado del recorrido, navegación y transiciones
│       ├── estado/          Etapas y requisitos para avanzar
│       ├── etapas/          Una vista por etapa (Inicio, Componentes, Chipset, ...)
│       ├── components/      Encabezado, progreso, navegación y piezas reutilizables
│       ├── hooks/           Carga de datos y preferencia de movimiento reducido
│       └── services/api.js  Todas las peticiones al backend
├── docs/                    Capturas y resultado de las pruebas
├── scripts/                 Arranque individual de cada servidor
└── setup.bat / start.bat / stop.bat / pruebas.bat
```

### Rutas del backend

| Método | Ruta | Módulo |
|---|---|---|
| GET | `/componentes?busqueda=&categoria=` · `/componentes/{id}` · `/sistemas` · `/sistemas/{id}` | 1 |
| GET / POST | `/chipset?modo=` · `/chipset/simular` | 2 |
| GET / POST | `/aplicaciones` · `/aplicaciones/comparar` · `/aplicaciones/cuello` | 3 |
| GET / POST | `/ambientes` · `/ambientes/proponer` | 4 |
| GET / POST | `/evaluacion/preguntas` · `/evaluacion/revisar` · `/evaluacion/calificar` | 5 |

Con el backend encendido, **http://127.0.0.1:8001/docs** muestra todas las rutas y permite probarlas.

---

## 5. Diagrama de navegación

```mermaid
flowchart LR
    A[1. Inicio<br/>nombre del equipo] --> B[2. Componentes<br/>sistema + 3 fichas]
    B --> C[3. Chipset<br/>1 simulación]
    C --> D[4. Aplicaciones<br/>comparar + cuello de botella]
    D --> E[5. Ambientes<br/>propuesta]
    E --> F[6. Evaluación<br/>cuestionario]
    F --> G[7. Resultado<br/>reporte]
    G -. Editar .-> B & C & D & E & F
```

Cada etapa se desbloquea al cumplir los requisitos de la anterior. Los módulos aparecen en una **barra a la izquierda** (en celular y tablet, arriba en versión compacta); desde ahí se puede regresar a cualquier etapa ya desbloqueada.

## 6. Diagrama de arquitectura (comunicación de componentes representada)

```mermaid
flowchart TB
    MON[Monitor] --- GPU
    GPU -- PCIe 4.0 x16 ≈ 31.5 GB/s --- CPU
    CPU -- DDR5 doble canal ≈ 89.6 GB/s --- RAM
    CPU -- PCIe 4.0 x4 ≈ 7.9 GB/s --- SSD[SSD NVMe]
    CPU -- DMI 4.0 x8 ≈ 15.8 GB/s --- PCH[Chipset PCH]
    PCH -- SATA III ≈ 0.6 GB/s --- HDD[Disco SATA]
    PCH -- USB 3.2 ≈ 1.2 GB/s --- USB[Teclado / USB]
    PCH -- 2.5 GbE ≈ 0.31 GB/s --- RED[Red]
    PCH -- HD Audio --- AUD[Audio]
    PCH -- SPI --- UEFI[Firmware UEFI]
```

## 7. Diagrama de la aplicación (software)

```mermaid
flowchart LR
    U[Usuario] --> R[React + Vite<br/>localhost:5174]
    R -- JSON por HTTP --> F[FastAPI<br/>127.0.0.1:8001]
    F --> L[logica/*.py]
    L --> D[datos/*.py]
```

---

## 8. Manual breve de usuario

1. Ejecuta `start.bat` y abre **http://localhost:5174**. Arriba a la derecha debe decir «Servidor conectado».
2. **Inicio:** escribe el nombre de tu equipo y presiona «Comenzar recorrido».
3. **Componentes:** elige el sistema que vas a representar (verás su clasificación y la comparación Von Neumann/Harvard), abre al menos 3 componentes y usa el simulador de memoria (carrera y apagado): toca las piezas del dibujo de la tarjeta madre (el fondo abre la ficha de la placa) o usa la lista. Las pistas animadas muestran con qué se conecta la pieza elegida y el punto verde marca las que ya consultaste. Usa la búsqueda o los filtros; en cada ficha, «Se comunica con» te lleva a otro componente.
4. **Chipset:** elige «Moderna» o «Clásica», toca bloques del diagrama para ver sus conexiones, elige una acción, escribe el tamaño de los datos si lo pide y presiona «Simular recorrido». Usa Pausar/Anterior/Siguiente para ir a tu ritmo; al final aparece «¿Qué pasó?». Repite en el otro modo para comparar en «Tus simulaciones».
5. **Aplicaciones (solo experimentas):** marca 3 o más aplicaciones y presiona «Comparar aplicaciones». Luego arma un equipo de prueba con los deslizadores y presiona «Simular rendimiento» para ver si le alcanza a una aplicación.
6. **Ambientes:** elige un ambiente, llena el caso práctico (puedes sumar las aplicaciones que comparaste) y presiona «Proponer configuración». Abre «¿Cómo se eligió cada pieza?» para ver el criterio y revisa la tabla «¿Te serviría tu equipo de prueba?», que compara tu equipo de la etapa anterior con lo que necesita ese lugar.
7. **Evaluación:** responde las 10 preguntas y presiona «Ver calificación».
8. **Resultado:** revisa tu reporte, usa «Editar» para cambiar algo o «Imprimir o guardar PDF».

Para empezar de cero: «Reiniciar todo» en la barra lateral (o en el encabezado en celular), o «Empezar de nuevo» en el reporte. Para repetir solo una etapa: «Reiniciar etapa».

## 9. Evidencias de pruebas

- `docs/resultado-pruebas.txt`: resultado de `pruebas.bat` (28 de 28 aprobadas).
- `docs/capturas/`: capturas del recorrido completo, de validaciones (cantidad inválida, búsqueda sin resultados) y de la vista en celular.

## 10. Diseño visual y acomodo

- Los módulos están en una **barra lateral izquierda** con el avance total, el color de cada etapa y su estado (terminada, actual o bloqueada).
- Cada etapa tiene **dos colores propios** (violeta/naranja, fucsia/ámbar, coral/ámbar, naranja/rosa, verde/amarillo, turquesa/coral), y el indicador de progreso conserva el color de cada etapa terminada.
- **Chipset:** arriba se elige qué simular; abajo, el diagrama y la explicación paso a paso aparecen **lado a lado** y el diagrama se ajusta a la altura de la pantalla, así se ve cómo cambia mientras se lee. En celular la explicación queda justo debajo y el diagrama se desliza solo hacia el bus que se está usando.
- **Cuello de botella:** después de la primera simulación, el resultado se recalcula al mover los deslizadores y un resumen en vivo aparece junto a ellos.
- Al comparar, proponer o simular, la vista baja sola hasta el resultado.
- **Dibujos limpios:** la tarjeta madre y el diagrama del chipset solo muestran lo que estás viendo ahora. Tocar otra vez la pieza la quita, y hay botones «Quitar selección» y «Limpiar diagrama». Lo ya consultado se marca con palomita en la lista de componentes.
- **Reinicios:** «Reiniciar etapa» (arriba a la derecha de cada etapa) borra solo esa etapa; «Reiniciar todo» (barra lateral o encabezado en celular) regresa a la bienvenida. Ambos piden confirmación.
- **Paneles con deslizador propio:** la ficha técnica (Módulo 1) y la explicación del chipset (Módulo 2) se quedan fijas junto a su diagrama y se desplazan por separado, así el dibujo nunca se pierde de vista. Un aviso «Desliza para ver más» indica cuando hay más información.
- Probado en 1366×730 (laptop), 1920×1000, 820×1180 (tablet) y 390×844 (celular) sin desbordes.

### Animaciones
- **Transición tipo portal** (≈ 1.9 s): al cambiar de etapa, un círculo con los colores de la etapa siguiente crece desde donde hiciste clic, muestra su número y nombre, y se levanta como cortina.
- **Títulos palabra por palabra** con desenfoque y giro 3D.
- **Luz que sigue al cursor** en las tarjetas, **inclinación 3D** en las opciones y **botones magnéticos** que se acercan al puntero (solo con mouse).
- **Borde de colores giratorio** en la opción elegida.
- **Reporte final:** portada con degradado en movimiento, confeti al llegar, contadores, línea del recorrido que se dibuja y tarjetas que aparecen al desplazarse.

### Tu equipo y la propuesta (Módulos 3 y 4)
- En el **Módulo 3** armas **tu equipo** con los deslizadores (etiqueta violeta «Tu equipo · lo armaste tú»); solo se experimenta.
- En el **Módulo 4** la app genera la **propuesta** (etiqueta verde «Propuesta de la app») y la compara con tu equipo recurso por recurso: barra violeta = tu equipo, barra verde = propuesta, línea oscura = lo que necesita el ambiente.
- Todas las gráficas usan una **escala de 1 a 10** con leyenda (Bajo 1–3, Medio 4–6, Alto 7–8, Muy alto 9–10) y cada valor muestra su número y su palabra.

### Reporte final
Portada con insignia según la calificación, anillo de evaluación y cifras clave; **línea del recorrido** con una frase por módulo; y tarjetas tipo *bento* por módulo: cobertura de los 12 componentes, simulaciones con escala logarítmica de buses, **mapa de calor** de demanda por aplicación, configuración del ambiente con barras de capacidad contra demanda, resultado por pregunta, conclusión y, al final, **«Lo que armaste contra lo que propuso la app»** con un marcador (por ejemplo 2/5 contra 5/5). Se imprime o guarda en PDF con todo visible.

### Qué se aprende en cada módulo (para poder responder la evaluación)
Cada pregunta del cuestionario tiene un lugar en la app donde se aprende con una interacción, sin dar la respuesta directa. En la evaluación, «Ver dónde repasar» indica ese lugar y lleva al módulo.

| Pregunta | Dónde se aprende |
|---|---|
| Función del chipset | Módulo 2: diagrama y simulaciones (qué dispositivos dependen del chipset) |
| Orden de velocidad de las memorias | Módulo 1: **simulador de memoria**, carrera entre caché, RAM, SSD y disco duro |
| Diferencia entre RAM y almacenamiento | Módulo 1: **simulador de memoria**, botón «Apagar la computadora» |
| Relación CPU, RAM y periféricos | Módulo 2: simulación «Pulsar una tecla» (interrupciones) |
| Edición de video vs ofimática | Módulo 3: comparación con el motivo de cada recurso |
| Componente prioritario para videojuegos | Módulo 3: recurso del que depende cada aplicación |
| Características de un servidor | Módulo 4: tabla comparativa de ambientes y propuesta para centro de datos |
| Cuello de botella | Módulo 3: simulador de cuello de botella (y bus más lento en el Módulo 2) |
| A dónde se conecta la GPU | Módulo 2: diagrama moderno (conexiones directas al CPU) |
| Von Neumann vs Harvard | Módulo 1: dibujos animados de ambos modelos al clasificar el sistema |

Además, cada módulo termina con **«Ideas clave»** y el Módulo 2 sugiere qué observar antes de simular.

## 11. Accesibilidad y animaciones

- Todas las acciones funcionan con teclado y tienen foco visible.
- Si el sistema tiene activado **«reducir movimiento»**, no hay cortina ni confeti, las transiciones se vuelven instantáneas, el simulador no avanza solo (se usa Anterior/Siguiente) y los efectos del cursor se desactivan.

## 12. Subir a GitHub y publicar en Render

### a) Subir el proyecto a GitHub
1. En GitHub crea un repositorio **vacío** (sin README), por ejemplo `arquitectura-lab`.
2. Abre una terminal en la carpeta del proyecto (donde está `start.bat`) y ejecuta:

```
git init
git add .
git commit -m "Arquitectura Lab: proyecto final"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/arquitectura-lab.git
git push -u origin main
```

`.gitignore` ya excluye `backend/venv`, `frontend/node_modules` y `frontend/dist`, así que solo se sube el código.

### b) Publicar en Render (gratis)
El archivo `render.yaml` ya describe los dos servicios: el **backend** (`arquitectura-lab-api`, Python) y la **página** (`arquitectura-lab`, sitio estático).

1. Entra a https://render.com e inicia sesión con tu cuenta de GitHub.
2. **New → Blueprint**, elige tu repositorio y presiona **Apply**. Render crea y compila los dos servicios.
3. Cuando terminen, abre **https://arquitectura-lab.onrender.com**.
4. Si Render te dio otras direcciones (por ejemplo, si el nombre ya estaba ocupado), corrige dos variables en el panel de Render:
   - En `arquitectura-lab` (página): `VITE_API_URL` = URL del backend. Después usa **Manual Deploy → Clear build cache & deploy**, porque esta variable se usa al compilar.
   - En `arquitectura-lab-api` (backend): `ORIGENES_PERMITIDOS` = URL de la página.
5. Cada `git push` a `main` vuelve a desplegar automáticamente.

> **Plan gratuito:** el backend se apaga después de 15 minutos sin uso y la primera visita tarda en despertarlo (puede ser cerca de un minuto). Antes de presentar, abre la página un par de minutos antes. Mientras despierta, la app muestra un aviso y el botón «Reintentar».

## 13. Problemas comunes

| Síntoma | Solución |
|---|---|
| «Servidor desconectado» o «No pudimos cargar esta sección» | El backend no está corriendo: ejecuta `start.bat` o revisa su ventana. |
| `Port 8001 is already in use` o Vite dice que el 5174 está ocupado | Ejecuta `stop.bat` y vuelve a arrancar. |
| PowerShell no deja ejecutar `npm` | Usa `cmd` o ejecuta `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. |
