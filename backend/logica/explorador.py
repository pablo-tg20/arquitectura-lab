# explorador.py: lógica del Módulo 1 (buscar componentes, ver su ficha y clasificar la arquitectura de un sistema)

import unicodedata

from datos.componentes import CATEGORIAS, COMPONENTES, JERARQUIA
from datos.sistemas import SISTEMAS
from logica.errores import ErrorEntrada

POR_ID = {c["id"]: c for c in COMPONENTES}  # acceso rápido a un componente por su id


# Quita acentos y pasa a minúsculas para que "cache" encuentre "caché"
def normalizar(texto):
    sin_acentos = unicodedata.normalize("NFD", texto)
    return "".join(c for c in sin_acentos if unicodedata.category(c) != "Mn").lower().strip()


# Regresa los componentes que coinciden con el texto y la categoría
def buscar_componentes(busqueda="", categoria="todas"):
    if len(busqueda) > 40:
        raise ErrorEntrada("La búsqueda puede tener como máximo 40 caracteres.")
    if categoria != "todas" and categoria not in CATEGORIAS:
        raise ErrorEntrada(f"La categoría '{categoria}' no existe.")
    texto = normalizar(busqueda)
    resultado = []
    for c in COMPONENTES:
        if categoria != "todas" and c["categoria"] != categoria:
            continue  # no es de la categoría elegida
        donde_buscar = normalizar(c["nombre"] + " " + c["funcion"] + " " + c["descripcion"])
        if texto in donde_buscar:
            resultado.append(c)
    return resultado


# Ficha completa de un componente con los nombres de los elementos con los que se comunica
def ficha_componente(id_componente):
    if id_componente not in POR_ID:
        raise ErrorEntrada(f"No existe el componente '{id_componente}'.")
    c = POR_ID[id_componente]
    relaciones = [{"id": i, "nombre": POR_ID[i]["nombre"]} for i in c["comunica_con"]]
    return {**c, "categoria_nombre": CATEGORIAS[c["categoria"]], "relaciones": relaciones}


# Clasificación de arquitectura del sistema elegido, con los nombres de sus componentes clave
def clasificar_sistema(id_sistema):
    sistema = next((s for s in SISTEMAS if s["id"] == id_sistema), None)
    if sistema is None:
        raise ErrorEntrada(f"No existe el sistema '{id_sistema}'.")
    clave = [{"id": i, "nombre": POR_ID[i]["nombre"]} for i in sistema["componentes_clave"]]
    return {**sistema, "componentes_clave": clave}


# Datos para la comparación caché / RAM / almacenamiento: cuántas veces más lento que la caché
def jerarquia_memoria():
    base = JERARQUIA[0]["latencia_ns"]
    return [{**n, "veces_mas_lento": round(n["latencia_ns"] / base)} for n in JERARQUIA]
