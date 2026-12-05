# ambientes.py: ambientes de servicio y sus necesidades (Módulo 4). Solo datos.
# Necesidades en escala 1-10: procesamiento, almacenamiento, disponibilidad (qué tan grave es que se detenga) y periféricos

AMBIENTES = [
    {
        "id": "hogar",
        "nombre": "Hogar",
        "descripcion": "Tareas escolares, entretenimiento y uso familiar.",
        "necesidades": {"procesamiento": 4, "almacenamiento": 4, "disponibilidad": 3, "perifericos": 5},
        "aplicaciones_tipicas": ["oficina"],
        "perifericos": ["Monitor", "Teclado y mouse", "Impresora multifunción", "Router Wi-Fi", "Cámara web y bocinas"],
        "arquitectura_base": "pc_escritorio",
    },
    {
        "id": "oficina",
        "nombre": "Oficina",
        "descripcion": "Trabajo administrativo con documentos compartidos.",
        "necesidades": {"procesamiento": 5, "almacenamiento": 5, "disponibilidad": 6, "perifericos": 6},
        "aplicaciones_tipicas": ["oficina"],
        "perifericos": ["Monitores (ideal dos por persona)", "Impresora de red", "Diadema para llamadas", "Switch Ethernet", "NAS para respaldos"],
        "arquitectura_base": "pc_escritorio",
    },
    {
        "id": "laboratorio",
        "nombre": "Laboratorio de cómputo",
        "descripcion": "Prácticas de ingeniería: programación, simulación y CAD.",
        "necesidades": {"procesamiento": 7, "almacenamiento": 6, "disponibilidad": 6, "perifericos": 5},
        "aplicaciones_tipicas": ["programacion", "simulacion"],
        "perifericos": ["Proyector", "Monitores de 24\"", "Switch Ethernet", "Software para restaurar los equipos"],
        "arquitectura_base": "pc_escritorio",
    },
    {
        "id": "centro_datos",
        "nombre": "Centro de datos",
        "descripcion": "Servidores que atienden a muchos usuarios las 24 horas.",
        "necesidades": {"procesamiento": 10, "almacenamiento": 10, "disponibilidad": 10, "perifericos": 2},
        "aplicaciones_tipicas": ["base_datos"],
        "perifericos": ["Racks", "Consola KVM", "UPS de gran capacidad", "Aire acondicionado de precisión", "Switches de 10 GbE"],
        "arquitectura_base": "servidor",
    },
    {
        "id": "comercio",
        "nombre": "Comercio (punto de venta)",
        "descripcion": "Caja registradora, inventario y cobro con tarjeta.",
        "necesidades": {"procesamiento": 3, "almacenamiento": 3, "disponibilidad": 8, "perifericos": 9},
        "aplicaciones_tipicas": ["oficina"],
        "perifericos": ["Lector de código de barras", "Impresora de tickets", "Terminal de pago", "Cajón de dinero", "Monitor táctil"],
        "arquitectura_base": "pc_escritorio",
    },
    {
        "id": "educativa",
        "nombre": "Institución educativa",
        "descripcion": "Aulas y áreas administrativas de una escuela.",
        "necesidades": {"procesamiento": 4, "almacenamiento": 4, "disponibilidad": 6, "perifericos": 7},
        "aplicaciones_tipicas": ["oficina", "programacion"],
        "perifericos": ["Proyector o pantalla interactiva", "Cámara y micrófono", "Bocinas", "Impresora", "Puntos de acceso Wi-Fi"],
        "arquitectura_base": "pc_escritorio",
    },
]

# Opciones válidas de los formularios del Módulo 4
HORAS_VALIDAS = [8, 12, 24]
PRESUPUESTOS = {"bajo": "Bajo", "medio": "Medio", "alto": "Alto"}
