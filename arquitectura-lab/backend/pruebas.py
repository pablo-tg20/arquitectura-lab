# pruebas.py: pruebas de la lógica de los 5 módulos (no necesita el servidor). Ejecutar: python pruebas.py

from logica import ambientes, aplicaciones, chipset, evaluacion, explorador
from logica.errores import ErrorEntrada

resultados = []  # (nombre de la prueba, pasó o no, error)


# Ayuda: assert como función para usarlo dentro de lambda
def assert_(condicion):
    assert condicion, "la condición no se cumplió"


# Registra una prueba: ejecuta la función y anota si pasó
def prueba(nombre, funcion):
    try:
        funcion()
        resultados.append((nombre, True, ""))
    except Exception as e:  # cualquier falla cuenta como prueba no aprobada
        resultados.append((nombre, False, f"{type(e).__name__}: {e}"))


# Comprueba que una llamada lance ErrorEntrada
def espera_error(funcion, *args):
    try:
        funcion(*args)
    except ErrorEntrada:
        return
    raise AssertionError("se esperaba un error de entrada")


# ---------- Módulo 1 ----------
prueba("Búsqueda sin acentos ('cache') encuentra la caché",
       lambda: assert_(any(c["id"] == "cache" for c in explorador.buscar_componentes("cache"))))
prueba("Filtro por categoría almacenamiento",
       lambda: assert_({c["id"] for c in explorador.buscar_componentes("", "almacenamiento")} == {"ssd", "hdd"}))
prueba("Categoría inexistente da error", lambda: espera_error(explorador.buscar_componentes, "", "xyz"))
prueba("Ficha del CPU incluye relaciones",
       lambda: assert_("Memoria RAM" in [r["nombre"] for r in explorador.ficha_componente("cpu")["relaciones"]]))
prueba("Arduino se clasifica como Harvard",
       lambda: assert_("Harvard" in explorador.clasificar_sistema("microcontrolador")["clasificacion"]["modelo"]))
prueba("Jerarquía: RAM 80 veces más lenta que L1",
       lambda: assert_(explorador.jerarquia_memoria()[1]["veces_mas_lento"] == 80))

# ---------- Módulo 2 ----------
prueba("Todas las operaciones usan enlaces existentes",
       lambda: [chipset.simular(o["id"], m, 100) for o in chipset.OPERACIONES for m in ("moderna", "clasica")])
prueba("Copiar a USB (moderna): el cuello es USB 3.2",
       lambda: assert_(chipset.simular("copiar_usb", "moderna", 1200)["enlace_mas_lento"]["nombre"] == "USB 3.2 Gen 2"))
prueba("1200 MB por USB 3.2 tardan 1 s",
       lambda: assert_(chipset.simular("copiar_usb", "moderna", 1200)["tiempo"]["segundos"] == 1.0))
prueba("Abrir archivo moderno no pasa por el chipset",
       lambda: assert_(chipset.simular("abrir_archivo", "moderna", 10)["usa_chipset"] is False))
prueba("Tamaño 0 MB da error", lambda: espera_error(chipset.simular, "abrir_archivo", "moderna", 0))
prueba("Modo inválido da error", lambda: espera_error(chipset.diagrama, "futurista"))

# ---------- Módulo 3 ----------
prueba("Comparar menos de 3 apps da error", lambda: espera_error(aplicaciones.comparar, ["oficina", "videojuegos"]))
prueba("Videojuegos: recurso principal GPU",
       lambda: assert_(aplicaciones.comparar(["oficina", "videojuegos", "base_datos"])["filas"][1]["recurso_principal"] == "GPU"))
prueba("Recomendación de base de datos usa RAID",
       lambda: assert_(any(p["nivel"] == "Varios NVMe en RAID" for p in aplicaciones.recomendar(aplicaciones.POR_ID["base_datos"]))))
prueba("Videojuegos con gráficos integrados: cuello en GPU",
       lambda: assert_(aplicaciones.cuello_de_botella("videojuegos", {"cpu": "c16", "ram": "r32", "gpu": "g_int",
                                                                      "almacenamiento": "a_nvme", "red": "e_alt"})["cuello"]["recurso"] == "gpu"))
prueba("Ofimática en equipo de gama media: 100 %",
       lambda: assert_(aplicaciones.cuello_de_botella("oficina", {"cpu": "c8", "ram": "r16", "gpu": "g_int",
                                                                  "almacenamiento": "a_sata", "red": "e_std"})["rendimiento"] == 100))
prueba("Nivel inválido da error",
       lambda: espera_error(aplicaciones.cuello_de_botella, "oficina", {"cpu": "c999"}))

# ---------- Módulo 4 ----------
prueba("Centro de datos 24 h: RAM ECC y 6 servidores para 1000 usuarios",
       lambda: assert_((p := ambientes.proponer("centro_datos", 1000, 24, "medio", [], "servidor"))["equipos"]["cantidad"] == 6
                       and "RAM ECC" in p["disponibilidad"][0]))
prueba("Comercio: periféricos de punto de venta",
       lambda: assert_("Lector de código de barras" in ambientes.proponer("comercio", 2, 12, "bajo", [], None)["perifericos"]))
prueba("Laboratorio con videojuegos sube la GPU",
       lambda: assert_(ambientes.proponer("laboratorio", 30, 12, "bajo", ["videojuegos"], None)["piezas"][2]["demanda"] == 9))
prueba("Smartphone no es adecuado para centro de datos",
       lambda: assert_(ambientes.proponer("centro_datos", 50, 24, "alto", [], "smartphone")["compatibilidad"]["adecuado"] is False))
prueba("Cantidad 0 da error", lambda: espera_error(ambientes.proponer, "hogar", 0, 8, "bajo", [], None))
prueba("Horas inválidas dan error", lambda: espera_error(ambientes.proponer, "hogar", 1, 10, "bajo", [], None))

# ---------- Módulo 5 ----------
prueba("Las preguntas públicas no revelan la respuesta",
       lambda: assert_(all("correcta" not in p for p in evaluacion.preguntas_publicas())))
prueba("Todas correctas = 100 % aprobado",
       lambda: assert_((c := evaluacion.calificar({p["id"]: p["correcta"] for p in evaluacion.PREGUNTAS}))["porcentaje"] == 100 and c["aprobado"]))
prueba("Cuestionario incompleto da error", lambda: espera_error(evaluacion.calificar, {1: 0}))
prueba("Cada pregunta indica en qué módulo se aprende (pista)",
       lambda: assert_(all(1 <= p["pista"]["modulo"] <= 4 and p["pista"]["texto"] for p in evaluacion.preguntas_publicas())))


# Muestra el reporte de pruebas
aprobadas = sum(1 for _, ok, _ in resultados if ok)
for nombre, ok, error in resultados:
    print(("[OK]    " if ok else "[FALLA] ") + nombre + (f"  -> {error}" if error else ""))
print(f"\n{aprobadas} de {len(resultados)} pruebas aprobadas")
