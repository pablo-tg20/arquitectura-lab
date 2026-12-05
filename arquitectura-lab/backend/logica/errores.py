# errores.py: error que lanza la lógica cuando una entrada del usuario no es válida (main.py lo convierte en respuesta 400)


class ErrorEntrada(ValueError):
    """Entrada inválida; el mensaje se muestra tal cual al usuario."""
