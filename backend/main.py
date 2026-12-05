# main.py: servidor FastAPI; une las rutas de la página con la lógica de cada módulo
# Para arrancarlo: python -m uvicorn main:app --reload --port 8001

import os  # para leer variables de entorno (las usa Render)

from fastapi import FastAPI, Request  # clase principal del framework y petición entrante
from fastapi.exceptions import RequestValidationError  # error cuando el JSON no tiene la forma esperada
from fastapi.middleware.cors import CORSMiddleware  # permite que la página (otro puerto) hable con este servidor
from fastapi.responses import JSONResponse  # respuesta JSON con código de estado propio
from pydantic import BaseModel  # define la forma de los datos que llegan

from datos.ambientes import AMBIENTES, HORAS_VALIDAS, PRESUPUESTOS
from datos.aplicaciones import APLICACIONES, NIVELES, RECURSOS
from datos.componentes import CATEGORIAS
from datos.sistemas import SISTEMAS
from logica import ambientes, aplicaciones, chipset, evaluacion, explorador
from logica.errores import ErrorEntrada

app = FastAPI(title="Arquitectura Lab")  # objeto que representa el servidor (uvicorn busca "app")

# [INTERFAZ] páginas autorizadas a hacer peticiones a este servidor:
# en tu computadora, la de Vite (puerto 5174); en Render, la(s) URL(s) escritas en ORIGENES_PERMITIDOS separadas por comas
ORIGENES = ["http://localhost:5174", "http://127.0.0.1:5174"]
ORIGENES += [o.strip().rstrip("/") for o in os.environ.get("ORIGENES_PERMITIDOS", "").split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGENES,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Entrada inválida detectada por la lógica -> 400 con el mensaje en español
@app.exception_handler(ErrorEntrada)
def error_entrada(_: Request, error: ErrorEntrada):
    return JSONResponse(status_code=400, content={"detalle": str(error)})


# JSON con tipos equivocados (texto donde va un número, etc.) -> 400 con mensaje comprensible
@app.exception_handler(RequestValidationError)
def error_formato(_: Request, error: RequestValidationError):
    campo = error.errors()[0]["loc"][-1] if error.errors() else "datos"
    return JSONResponse(status_code=400, content={"detalle": f"El campo «{campo}» tiene un valor con formato incorrecto."})


# ---------- Formas de los datos que manda la página ----------
class Simulacion(BaseModel):
    operacion: str
    modo: str = "moderna"
    tamano_mb: float | None = None


class Comparacion(BaseModel):
    ids: list[str]


class Cuello(BaseModel):
    aplicacion: str
    configuracion: dict[str, str]


class Propuesta(BaseModel):
    ambiente: str
    cantidad: int
    horas: int
    presupuesto: str
    aplicaciones: list[str] = []
    sistema: str | None = None


class Respuesta(BaseModel):
    pregunta: int
    opcion: int


class Cuestionario(BaseModel):
    respuestas: dict[int, int]


# [INTERFAZ] la página la consulta para mostrar "Servidor conectado"
@app.get("/health")
def salud():
    return {"status": "ok"}


# ---------- Módulo 1: explorador de componentes ----------
@app.get("/componentes")
def listar_componentes(busqueda: str = "", categoria: str = "todas"):
    encontrados = explorador.buscar_componentes(busqueda, categoria)
    resumen = [{k: c[k] for k in ("id", "nombre", "categoria", "funcion")} for c in encontrados]
    return {"categorias": CATEGORIAS, "componentes": resumen, "jerarquia": explorador.jerarquia_memoria()}


@app.get("/componentes/{id_componente}")
def ver_componente(id_componente: str):
    return explorador.ficha_componente(id_componente)


@app.get("/sistemas")
def listar_sistemas():
    return [{k: s[k] for k in ("id", "nombre", "resumen")} for s in SISTEMAS]


@app.get("/sistemas/{id_sistema}")
def clasificar(id_sistema: str):
    return explorador.clasificar_sistema(id_sistema)


# ---------- Módulo 2: chipset y conexiones ----------
@app.get("/chipset")
def ver_diagrama(modo: str = "moderna"):
    return chipset.diagrama(modo)


@app.post("/chipset/simular")
def simular(datos: Simulacion):
    return chipset.simular(datos.operacion, datos.modo, datos.tamano_mb)


# ---------- Módulo 3: aplicaciones ----------
@app.get("/aplicaciones")
def listar_aplicaciones():
    lista = [{k: a[k] for k in ("id", "nombre", "ejemplos", "descripcion")} for a in APLICACIONES]
    return {"recursos": RECURSOS, "niveles": NIVELES, "aplicaciones": lista}


@app.post("/aplicaciones/comparar")
def comparar(datos: Comparacion):
    return aplicaciones.comparar(datos.ids)


@app.post("/aplicaciones/cuello")
def cuello(datos: Cuello):
    return aplicaciones.cuello_de_botella(datos.aplicacion, datos.configuracion)


# ---------- Módulo 4: ambientes de servicio ----------
@app.get("/ambientes")
def listar_ambientes():
    lista = [{k: a[k] for k in ("id", "nombre", "descripcion", "necesidades", "aplicaciones_tipicas")} for a in AMBIENTES]
    return {"ambientes": lista, "horas": HORAS_VALIDAS, "presupuestos": PRESUPUESTOS, "maximo": ambientes.USUARIOS_MAXIMOS}


@app.post("/ambientes/proponer")
def proponer(datos: Propuesta):
    return ambientes.proponer(datos.ambiente, datos.cantidad, datos.horas, datos.presupuesto, datos.aplicaciones, datos.sistema)


# ---------- Módulo 5: evaluación ----------
@app.get("/evaluacion/preguntas")
def preguntas():
    return evaluacion.preguntas_publicas()


@app.post("/evaluacion/revisar")
def revisar(datos: Respuesta):
    return evaluacion.revisar(datos.pregunta, datos.opcion)


@app.post("/evaluacion/calificar")
def calificar(datos: Cuestionario):
    return evaluacion.calificar(datos.respuestas)
