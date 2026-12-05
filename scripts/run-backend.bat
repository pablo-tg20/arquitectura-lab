@echo off
rem run-backend.bat: arranca solo el backend (FastAPI) en el puerto 8001
rem Nos movemos a la carpeta backend
cd /d "%~dp0..\backend"

rem Si no existe el entorno virtual, pedimos ejecutar setup.bat
if not exist "venv\Scripts\python.exe" (
  echo ERROR: no existe el entorno virtual. Ejecuta primero setup.bat en la carpeta del proyecto.
  pause
  exit /b 1
)

echo Backend escuchando en http://127.0.0.1:8001  ^(Ctrl + C para detenerlo^)
echo.
rem Uvicorn ejecuta la app de main.py y la recarga al guardar cambios
venv\Scripts\python.exe -m uvicorn main:app --reload --port 8001
