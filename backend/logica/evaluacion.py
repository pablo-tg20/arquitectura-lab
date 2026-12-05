# evaluacion.py: lógica del Módulo 5 (cuestionario: entregar preguntas sin respuesta, revisar y calificar)

from datos.preguntas import PREGUNTAS
from logica.errores import ErrorEntrada

POR_ID = {p["id"]: p for p in PREGUNTAS}  # acceso rápido a una pregunta por su id
MINIMO_APROBATORIO = 70  # porcentaje para aprobar


# Preguntas sin la respuesta correcta (la respuesta solo la conoce el servidor)
def preguntas_publicas():
    return [{k: p[k] for k in ("id", "tema", "pregunta", "opciones", "pista")} for p in PREGUNTAS]


# Revisa una sola respuesta y regresa si es correcta y la explicación
def revisar(id_pregunta, opcion):
    if id_pregunta not in POR_ID:
        raise ErrorEntrada("La pregunta no existe.")
    p = POR_ID[id_pregunta]
    if not (0 <= opcion < len(p["opciones"])):
        raise ErrorEntrada("Elige una de las opciones.")
    return {"id": id_pregunta, "correcta": opcion == p["correcta"], "opcion_correcta": p["correcta"],
            "explicacion": p["explicacion"]}


# Califica el cuestionario completo
def calificar(respuestas):
    faltan = [p["id"] for p in PREGUNTAS if p["id"] not in respuestas]
    if faltan:
        raise ErrorEntrada(f"Faltan {len(faltan)} pregunta(s) por responder.")
    detalle = [revisar(i, respuestas[i]) for i in POR_ID]
    aciertos = sum(1 for d in detalle if d["correcta"])
    porcentaje = round(aciertos * 100 / len(PREGUNTAS))
    temas_a_repasar = sorted({POR_ID[d["id"]]["tema"] for d in detalle if not d["correcta"]})
    return {
        "aciertos": aciertos,
        "total": len(PREGUNTAS),
        "porcentaje": porcentaje,
        "aprobado": porcentaje >= MINIMO_APROBATORIO,
        "temas_a_repasar": temas_a_repasar,
        "detalle": detalle,
    }
