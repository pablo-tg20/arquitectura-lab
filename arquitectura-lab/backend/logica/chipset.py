# chipset.py: lógica del Módulo 2 (diagrama de conexiones y simulación del recorrido de los datos)

from datos.chipset import ENLACES, MODOS, NODOS, OPERACIONES
from logica.errores import ErrorEntrada

TAMANO_MAXIMO_MB = 100_000  # 100 GB: límite del archivo que se puede simular


# Revisa que el modo exista
def validar_modo(modo):
    if modo not in MODOS:
        raise ErrorEntrada("El modo debe ser 'moderna' o 'clasica'.")


# Busca el enlace que une dos nodos (sin importar el sentido)
def buscar_enlace(modo, desde, hacia):
    for e in ENLACES[modo]:
        if {e["a"], e["b"]} == {desde, hacia}:
            return e
    return None


# Diagrama completo: nodos con la lista de nodos con los que se comunica cada uno
def diagrama(modo):
    validar_modo(modo)
    nodos = []
    for n in NODOS[modo]:
        vecinos = []
        for e in ENLACES[modo]:
            if n["id"] in (e["a"], e["b"]):
                otro = e["b"] if e["a"] == n["id"] else e["a"]
                vecinos.append({"id": otro, "enlace": e["nombre"]})
        nodos.append({**n, "conexiones": vecinos})
    enlaces = [{**e, "id": f"{e['a']}-{e['b']}"} for e in ENLACES[modo]]
    operaciones = [{k: o[k] for k in ("id", "nombre", "descripcion", "transferencia")} for o in OPERACIONES]
    return {"modo": modo, **MODOS[modo], "nodos": nodos, "enlaces": enlaces, "operaciones": operaciones}


# Simula una operación: arma los pasos, encuentra el enlace más lento y estima el tiempo de transferencia
def simular(id_operacion, modo, tamano_mb=None):
    validar_modo(modo)
    operacion = next((o for o in OPERACIONES if o["id"] == id_operacion), None)
    if operacion is None:
        raise ErrorEntrada("Elige una operación de la lista.")
    if operacion["transferencia"]:
        if tamano_mb is None:
            raise ErrorEntrada("Escribe el tamaño de los datos en MB.")
        if not (1 <= tamano_mb <= TAMANO_MAXIMO_MB):
            raise ErrorEntrada(f"El tamaño debe estar entre 1 y {TAMANO_MAXIMO_MB:,} MB.")

    pasos = []
    for numero, (desde, hacia, texto) in enumerate(operacion["pasos"][modo], start=1):
        enlace = buscar_enlace(modo, desde, hacia)
        pasos.append({
            "numero": numero,
            "desde": desde,
            "hacia": hacia,
            "enlace_id": f"{enlace['a']}-{enlace['b']}",
            "enlace": enlace["nombre"],
            "ancho_banda": enlace["ancho_banda"],
            "texto": texto,
        })

    # El enlace con menor ancho de banda limita la velocidad de todo el recorrido
    con_velocidad = [p for p in pasos if p["ancho_banda"] is not None]
    lento = min(con_velocidad, key=lambda p: p["ancho_banda"]) if con_velocidad else None
    usa_chipset = any(n in ("pch", "nb", "sb") for p in pasos for n in (p["desde"], p["hacia"]))

    tiempo = None
    if operacion["transferencia"] and lento:
        segundos = tamano_mb / (lento["ancho_banda"] * 1000)  # MB ÷ (GB/s × 1000) = segundos
        tiempo = {
            "segundos": round(segundos, 3),
            "formula": f"{tamano_mb:g} MB ÷ {lento['ancho_banda'] * 1000:g} MB/s = {segundos:.3f} s",
        }

    return {
        "operacion": operacion["nombre"],
        "modo": modo,
        "pasos": pasos,
        "total_pasos": len(pasos),
        "usa_chipset": usa_chipset,
        "enlace_mas_lento": {"nombre": lento["enlace"], "ancho_banda": lento["ancho_banda"]} if lento else None,
        "tiempo": tiempo,
    }
