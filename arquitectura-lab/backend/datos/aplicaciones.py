# aplicaciones.py: recursos de hardware, niveles de configuración y demanda de cada tipo de aplicación (Módulo 3)
# Escala didáctica de 1 a 10: compara qué tanto exige cada aplicación; no es un benchmark real

# Los cinco recursos que se analizan
RECURSOS = [
    {"id": "cpu", "nombre": "Procesador"},
    {"id": "ram", "nombre": "Memoria RAM"},
    {"id": "gpu", "nombre": "GPU"},
    {"id": "almacenamiento", "nombre": "Almacenamiento"},
    {"id": "red", "nombre": "Entrada/salida y red"},
]

# Niveles de hardware disponibles por recurso; "capacidad" usa la misma escala 1-10 que la demanda
NIVELES = {
    "cpu": [
        {"id": "c2", "nombre": "2 núcleos · básico", "capacidad": 2},
        {"id": "c4", "nombre": "4 núcleos · gama de entrada", "capacidad": 4},
        {"id": "c8", "nombre": "6–8 núcleos · gama media", "capacidad": 7},
        {"id": "c16", "nombre": "12–16 núcleos · gama alta", "capacidad": 9},
        {"id": "c32", "nombre": "24+ núcleos · estación de trabajo / servidor", "capacidad": 10},
    ],
    "ram": [
        {"id": "r4", "nombre": "4 GB", "capacidad": 2},
        {"id": "r8", "nombre": "8 GB", "capacidad": 4},
        {"id": "r16", "nombre": "16 GB", "capacidad": 6},
        {"id": "r32", "nombre": "32 GB", "capacidad": 8},
        {"id": "r64", "nombre": "64 GB o más", "capacidad": 10},
    ],
    "gpu": [
        {"id": "g_int", "nombre": "Gráficos integrados", "capacidad": 3},
        {"id": "g_ent", "nombre": "GPU dedicada de entrada (4–6 GB)", "capacidad": 5},
        {"id": "g_med", "nombre": "GPU gama media (8 GB)", "capacidad": 7},
        {"id": "g_alt", "nombre": "GPU gama alta (12–16 GB)", "capacidad": 9},
        {"id": "g_pro", "nombre": "GPU profesional (24 GB o más)", "capacidad": 10},
    ],
    "almacenamiento": [
        {"id": "a_hdd", "nombre": "Disco duro HDD", "capacidad": 3},
        {"id": "a_sata", "nombre": "SSD SATA", "capacidad": 6},
        {"id": "a_nvme", "nombre": "SSD NVMe PCIe 4.0", "capacidad": 9},
        {"id": "a_raid", "nombre": "Varios NVMe en RAID", "capacidad": 10},
    ],
    "red": [
        {"id": "e_bas", "nombre": "Wi-Fi básico + USB 2.0", "capacidad": 3},
        {"id": "e_std", "nombre": "Ethernet 1 GbE + USB 3.x", "capacidad": 6},
        {"id": "e_alt", "nombre": "Ethernet 2.5–10 GbE + USB-C / Thunderbolt", "capacidad": 9},
    ],
}

# Tipos de aplicación: demanda por recurso y por qué la necesita
APLICACIONES = [
    {
        "id": "oficina",
        "nombre": "Ofimática",
        "ejemplos": "Procesador de textos, hojas de cálculo, navegador, videollamadas",
        "descripcion": "Tareas ligeras que usan pocos recursos a la vez.",
        "demanda": {"cpu": 3, "ram": 3, "gpu": 1, "almacenamiento": 4, "red": 4},
        "motivos": {
            "cpu": "Cálculos sencillos; casi siempre trabaja un núcleo a la vez.",
            "ram": "Con 8 GB caben el sistema, el navegador y los documentos.",
            "gpu": "Solo dibuja ventanas y texto: basta con gráficos integrados.",
            "almacenamiento": "Un SSD hace que el sistema y los programas abran rápido.",
            "red": "Necesita conexión estable para correo, nube y videollamadas.",
        },
    },
    {
        "id": "videojuegos",
        "nombre": "Videojuegos",
        "ejemplos": "Juegos 3D de acción, carreras o mundo abierto",
        "descripcion": "Debe generar decenas de imágenes por segundo en tiempo real.",
        "demanda": {"cpu": 7, "ram": 6, "gpu": 9, "almacenamiento": 7, "red": 5},
        "motivos": {
            "cpu": "Calcula física, IA y lógica en cada cuadro; importa la frecuencia alta.",
            "ram": "16 GB evitan pausas al cargar mapas y texturas.",
            "gpu": "Es el recurso principal: dibuja millones de píxeles por cuadro.",
            "almacenamiento": "Un NVMe reduce los tiempos de carga de los mundos.",
            "red": "En línea importa más la latencia estable que la velocidad.",
        },
    },
    {
        "id": "edicion_video",
        "nombre": "Edición de video",
        "ejemplos": "DaVinci Resolve, Premiere Pro, edición 4K",
        "descripcion": "Procesa enormes cantidades de fotogramas y efectos.",
        "demanda": {"cpu": 9, "ram": 8, "gpu": 7, "almacenamiento": 8, "red": 6},
        "motivos": {
            "cpu": "Decodificar y exportar video usa todos los núcleos.",
            "ram": "La línea de tiempo y los efectos guardan muchos fotogramas en memoria.",
            "gpu": "Acelera efectos, corrección de color y codificación por hardware.",
            "almacenamiento": "El video 4K pesa decenas de GB; se necesita lectura rápida y mucho espacio.",
            "red": "Se mueven archivos grandes a discos externos o a la nube.",
        },
    },
    {
        "id": "base_datos",
        "nombre": "Base de datos",
        "ejemplos": "MySQL, PostgreSQL, SQL Server en un servidor",
        "descripcion": "Atiende muchas consultas de varios usuarios al mismo tiempo.",
        "demanda": {"cpu": 8, "ram": 9, "gpu": 1, "almacenamiento": 10, "red": 8},
        "motivos": {
            "cpu": "Muchas consultas simultáneas se reparten entre muchos núcleos.",
            "ram": "Mantener datos e índices en RAM evita leer el disco a cada consulta.",
            "gpu": "No la usa: no dibuja gráficos.",
            "almacenamiento": "Lecturas y escrituras constantes; RAID da velocidad y protege contra fallas.",
            "red": "Todos los clientes llegan por la red; se necesita alta velocidad.",
        },
    },
    {
        "id": "simulacion",
        "nombre": "Simulación y CAD",
        "ejemplos": "SolidWorks, MATLAB, simulación de procesos",
        "descripcion": "Cálculos numéricos pesados y modelos 3D.",
        "demanda": {"cpu": 9, "ram": 8, "gpu": 7, "almacenamiento": 7, "red": 4},
        "motivos": {
            "cpu": "Las simulaciones resuelven millones de ecuaciones; usan muchos núcleos.",
            "ram": "Modelos y mallas grandes deben caber completos en memoria.",
            "gpu": "Muestra los modelos 3D con fluidez y acelera algunos cálculos.",
            "almacenamiento": "Proyectos y resultados grandes se abren y guardan rápido en NVMe.",
            "red": "Uso normal de red.",
        },
    },
    {
        "id": "programacion",
        "nombre": "Programación",
        "ejemplos": "VS Code, compiladores, servidores locales, máquinas virtuales ligeras",
        "descripcion": "Editar, compilar y probar código.",
        "demanda": {"cpu": 6, "ram": 6, "gpu": 2, "almacenamiento": 7, "red": 4},
        "motivos": {
            "cpu": "Compilar proyectos grandes aprovecha varios núcleos.",
            "ram": "Editor, navegador, base de datos local y emuladores corren al mismo tiempo.",
            "gpu": "Basta con gráficos integrados (salvo desarrollo de juegos o IA).",
            "almacenamiento": "Miles de archivos pequeños se leen mucho más rápido en NVMe.",
            "red": "Descarga de librerías y uso de repositorios.",
        },
    },
]
