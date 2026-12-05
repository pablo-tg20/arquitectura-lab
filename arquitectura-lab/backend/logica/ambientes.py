# ambientes.py: lógica del Módulo 4 (proponer una configuración de equipo según el ambiente de servicio)

import math

from datos.ambientes import AMBIENTES, HORAS_VALIDAS, PRESUPUESTOS
from datos.aplicaciones import NIVELES, RECURSOS
from datos.sistemas import SISTEMAS
from logica.aplicaciones import POR_ID as APPS
from logica.errores import ErrorEntrada

POR_ID = {a["id"]: a for a in AMBIENTES}  # acceso rápido a un ambiente por su id
SISTEMAS_POR_ID = {s["id"]: s for s in SISTEMAS}  # acceso rápido a un sistema por su id
USUARIOS_MAXIMOS = 5000  # límite del campo "número de equipos / usuarios"


# Revisa todas las entradas del formulario y lanza un mensaje claro si algo falla
def validar(id_ambiente, cantidad, horas, presupuesto, aplicaciones, id_sistema):
    if id_ambiente not in POR_ID:
        raise ErrorEntrada("Elige un ambiente de servicio.")
    if not isinstance(cantidad, int) or not (1 <= cantidad <= USUARIOS_MAXIMOS):
        raise ErrorEntrada(f"La cantidad debe ser un número entero entre 1 y {USUARIOS_MAXIMOS}.")
    if horas not in HORAS_VALIDAS:
        raise ErrorEntrada("Las horas de operación deben ser 8, 12 o 24.")
    if presupuesto not in PRESUPUESTOS:
        raise ErrorEntrada("Elige un presupuesto: bajo, medio o alto.")
    for a in aplicaciones:
        if a not in APPS:
            raise ErrorEntrada(f"No existe la aplicación '{a}'.")
    if id_sistema is not None and id_sistema not in SISTEMAS_POR_ID:
        raise ErrorEntrada(f"No existe el sistema '{id_sistema}'.")


# Calcula la demanda de cada recurso y de dónde viene (qué aplicación o necesidad la provoca)
def calcular_demanda(ambiente, apps, disponibilidad, cantidad):
    demanda = {}
    for r in RECURSOS:
        app_mayor = max(apps, key=lambda a: a["demanda"][r["id"]])
        demanda[r["id"]] = {"valor": app_mayor["demanda"][r["id"]], "origen": app_mayor["nombre"]}

    # El ambiente también exige procesamiento y almacenamiento propios
    necesidades = ambiente["necesidades"]
    if necesidades["procesamiento"] > demanda["cpu"]["valor"]:
        demanda["cpu"] = {"valor": necesidades["procesamiento"], "origen": f"el ambiente {ambiente['nombre']}"}
    if necesidades["almacenamiento"] > demanda["almacenamiento"]["valor"]:
        demanda["almacenamiento"] = {"valor": necesidades["almacenamiento"], "origen": f"el ambiente {ambiente['nombre']}"}

    # Alta disponibilidad o muchos equipos piden una red más robusta
    if disponibilidad >= 9 and demanda["red"]["valor"] < 9:
        demanda["red"] = {"valor": 9, "origen": "la alta disponibilidad"}
    elif cantidad >= 30 and demanda["red"]["valor"] < 6:
        demanda["red"] = {"valor": 6, "origen": "la cantidad de equipos en red"}
    return demanda


# Elige el nivel de cada recurso: el mínimo que cubre la demanda, más un margen según el presupuesto
def elegir_niveles(demanda, presupuesto):
    principal = max(demanda, key=lambda r: demanda[r]["valor"])  # recurso más exigido
    elegidos = {}
    for r in RECURSOS:
        niveles = NIVELES[r["id"]]
        valor = demanda[r["id"]]["valor"]
        indice = next((i for i, n in enumerate(niveles) if n["capacidad"] >= valor), len(niveles) - 1)
        margen = False
        if presupuesto == "alto" and valor >= 3:
            margen = True  # presupuesto alto: un nivel extra en todo lo que realmente se usa
        elif presupuesto == "medio" and r["id"] == principal:
            margen = True  # presupuesto medio: margen solo en el recurso más exigido
        if margen and indice < len(niveles) - 1:
            indice += 1
        else:
            margen = False
        elegidos[r["id"]] = {"nivel": niveles[indice], "margen": margen}
    return elegidos


# Medidas para que el equipo no se detenga, según la disponibilidad requerida
def medidas_disponibilidad(disponibilidad):
    if disponibilidad >= 9:
        return ["RAM ECC (corrige errores de memoria)", "Discos en RAID 10", "Fuentes de poder redundantes",
                "UPS (no-break) y planta de energía", "Monitoreo 24/7 y respaldos automáticos"]
    if disponibilidad >= 8:
        return ["UPS (no-break) para no perder ventas en un apagón", "Discos en RAID 1 (espejo)",
                "Respaldo diario automático"]
    if disponibilidad >= 6:
        return ["UPS para los equipos críticos", "Respaldo en NAS o en la nube"]
    return ["Respaldo periódico en disco externo o en la nube"]


# Propuesta completa de configuración para el ambiente elegido
def proponer(id_ambiente, cantidad, horas, presupuesto, aplicaciones, id_sistema=None):
    validar(id_ambiente, cantidad, horas, presupuesto, aplicaciones, id_sistema)
    ambiente = POR_ID[id_ambiente]
    ids_apps = list(dict.fromkeys(ambiente["aplicaciones_tipicas"] + aplicaciones))  # sin repetidos, en orden
    apps = [APPS[i] for i in ids_apps]

    # Más horas de operación = más importante que no falle
    disponibilidad = ambiente["necesidades"]["disponibilidad"]
    if horas == 24:
        disponibilidad = max(disponibilidad, 8)
    elif horas == 12:
        disponibilidad = max(disponibilidad, 6)

    demanda = calcular_demanda(ambiente, apps, disponibilidad, cantidad)
    elegidos = elegir_niveles(demanda, presupuesto)

    piezas = []
    for r in RECURSOS:
        d = demanda[r["id"]]
        e = elegidos[r["id"]]
        motivo = f"La demanda más alta es {d['valor']}/10 por {d['origen']}; este nivel ofrece {e['nivel']['capacidad']}/10."
        if e["margen"]:
            motivo += " Se subió un nivel por el presupuesto, para tener margen de crecimiento."
        piezas.append({"recurso": r["id"], "recurso_nombre": r["nombre"], "nivel": e["nivel"]["nombre"],
                       "demanda": d["valor"], "capacidad": e["nivel"]["capacidad"], "motivo": motivo})

    # Cuántos equipos y qué infraestructura de red
    if id_ambiente == "centro_datos":
        servidores = math.ceil(cantidad / 200) + 1
        equipos = {"cantidad": servidores, "texto": f"{servidores} servidores: 1 por cada 200 usuarios simultáneos + 1 de respaldo (estimación didáctica)."}
    else:
        equipos = {"cantidad": cantidad, "texto": f"{cantidad} equipo(s) con esta configuración."}
    infraestructura = []
    if id_ambiente != "centro_datos" and cantidad >= 5:
        infraestructura.append("Switch Ethernet para conectar los equipos por cable")
    if id_ambiente != "centro_datos" and cantidad >= 20:
        infraestructura.append("Servidor de archivos o NAS y switch administrable")

    # ¿La arquitectura de la etapa 1 sirve para este ambiente?
    base = SISTEMAS_POR_ID[ambiente["arquitectura_base"]]
    compatibilidad = None
    if id_sistema:
        elegido = SISTEMAS_POR_ID[id_sistema]
        adecuado = id_ambiente in elegido["ambientes"]
        if adecuado:
            texto = f"La arquitectura que elegiste ({elegido['nombre']}) es adecuada para {ambiente['nombre']}."
        else:
            texto = (f"La arquitectura que elegiste ({elegido['nombre']}) no es la más adecuada para {ambiente['nombre']}; "
                     f"la propuesta usa {base['nombre']} ({base['clasificacion']['juego_instrucciones']}).")
        compatibilidad = {"adecuado": adecuado, "texto": texto}

    necesidades = {**ambiente["necesidades"], "disponibilidad": disponibilidad}
    return {
        "ambiente": ambiente["nombre"],
        "arquitectura": base["nombre"],
        "necesidades": necesidades,
        "aplicaciones": [a["nombre"] for a in apps],
        "piezas": piezas,
        "equipos": equipos,
        "disponibilidad": medidas_disponibilidad(disponibilidad),
        "perifericos": ambiente["perifericos"],
        "infraestructura": infraestructura,
        "compatibilidad": compatibilidad,
        "presupuesto": PRESUPUESTOS[presupuesto],
        "horas": horas,
    }
