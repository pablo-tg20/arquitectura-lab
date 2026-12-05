# aplicaciones.py: lógica del Módulo 3 (comparar aplicaciones, recomendar hardware y detectar cuellos de botella)

from datos.aplicaciones import APLICACIONES, NIVELES, RECURSOS
from logica.errores import ErrorEntrada

POR_ID = {a["id"]: a for a in APLICACIONES}  # acceso rápido a una aplicación por su id
NOMBRE_RECURSO = {r["id"]: r["nombre"] for r in RECURSOS}  # "cpu" -> "Procesador"


# Nivel más económico cuya capacidad cubre la demanda
def nivel_minimo(recurso, demanda):
    for nivel in NIVELES[recurso]:
        if nivel["capacidad"] >= demanda:
            return nivel
    return NIVELES[recurso][-1]  # si ninguno alcanza, el más alto


# Configuración recomendada para una aplicación, con la razón de cada pieza
def recomendar(aplicacion):
    piezas = []
    for r in RECURSOS:
        demanda = aplicacion["demanda"][r["id"]]
        nivel = nivel_minimo(r["id"], demanda)
        piezas.append({
            "recurso": r["id"],
            "recurso_nombre": r["nombre"],
            "nivel": nivel["nombre"],
            "demanda": demanda,
            "motivo": aplicacion["motivos"][r["id"]],
        })
    return piezas


# Compara de 3 a 6 aplicaciones: matriz de demandas, recurso principal y conclusiones por recurso
def comparar(ids):
    if len(set(ids)) != len(ids):
        raise ErrorEntrada("Hay aplicaciones repetidas en la selección.")
    if len(ids) < 3:
        raise ErrorEntrada(f"Elige al menos 3 aplicaciones para comparar (llevas {len(ids)}).")
    desconocidas = [i for i in ids if i not in POR_ID]
    if desconocidas:
        raise ErrorEntrada(f"No existe la aplicación '{desconocidas[0]}'.")

    elegidas = [POR_ID[i] for i in ids]
    filas = []
    for a in elegidas:
        principal = max(RECURSOS, key=lambda r: a["demanda"][r["id"]])  # recurso que más exige
        filas.append({
            "id": a["id"],
            "nombre": a["nombre"],
            "demanda": a["demanda"],
            "total": sum(a["demanda"].values()),
            "recurso_principal": principal["nombre"],
            "recomendacion": recomendar(a),
        })

    conclusiones = []
    for r in RECURSOS:
        mayor = max(elegidas, key=lambda a: a["demanda"][r["id"]])
        menor = min(elegidas, key=lambda a: a["demanda"][r["id"]])
        conclusiones.append(
            f"{r['nombre']}: {mayor['nombre']} es la que más exige ({mayor['demanda'][r['id']]}/10) "
            f"y {menor['nombre']} la que menos ({menor['demanda'][r['id']]}/10)."
        )
    mas_exigente = max(filas, key=lambda f: f["total"])
    return {"recursos": RECURSOS, "filas": filas, "conclusiones": conclusiones, "mas_exigente": mas_exigente["nombre"]}


# Simula una aplicación sobre una configuración: cobertura = capacidad ÷ demanda; la menor cobertura es el cuello de botella
def cuello_de_botella(id_aplicacion, configuracion):
    if id_aplicacion not in POR_ID:
        raise ErrorEntrada("Elige una aplicación para simular.")
    aplicacion = POR_ID[id_aplicacion]

    analisis = []
    for r in RECURSOS:
        id_nivel = configuracion.get(r["id"])
        nivel = next((n for n in NIVELES[r["id"]] if n["id"] == id_nivel), None)
        if nivel is None:
            raise ErrorEntrada(f"Elige un nivel válido para {r['nombre']}.")
        demanda = aplicacion["demanda"][r["id"]]
        cobertura = nivel["capacidad"] / demanda
        if cobertura < 0.8:
            estado = "limita"
        elif cobertura <= 1.6:
            estado = "adecuado"
        else:
            estado = "sobrado"
        analisis.append({
            "recurso": r["id"],
            "recurso_nombre": r["nombre"],
            "nivel": nivel["nombre"],
            "capacidad": nivel["capacidad"],
            "demanda": demanda,
            "cobertura": round(cobertura, 2),
            "estado": estado,
        })

    cuello = min(analisis, key=lambda x: x["cobertura"])  # el eslabón más débil
    rendimiento = round(min(cuello["cobertura"], 1.0) * 100)  # 100 % = la app corre como se espera
    sobrados = [x["recurso_nombre"] for x in analisis if x["estado"] == "sobrado"]

    if cuello["cobertura"] >= 1:
        conclusion = f"Ningún componente limita: la configuración cubre lo que pide {aplicacion['nombre']}."
        mejora = None
    else:
        sugerido = nivel_minimo(cuello["recurso"], cuello["demanda"])
        conclusion = (
            f"{cuello['recurso_nombre']} es el cuello de botella: ofrece {cuello['capacidad']}/10 y la aplicación pide "
            f"{cuello['demanda']}/10. Los demás componentes tendrán que esperarlo."
        )
        mejora = f"Sube {cuello['recurso_nombre']} a «{sugerido['nombre']}» para eliminar este cuello de botella."

    return {
        "aplicacion": aplicacion["nombre"],
        "analisis": analisis,
        "cuello": cuello,
        "rendimiento": rendimiento,
        "conclusion": conclusion,
        "mejora": mejora,
        "sobrados": sobrados,
    }
