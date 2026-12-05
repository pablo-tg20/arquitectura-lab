@echo off
rem pruebas.bat: ejecuta las pruebas de la logica de los 5 modulos (no necesita el servidor)
cd /d "%~dp0backend"

rem Verificamos que exista el entorno virtual de Python
if not exist "venv\Scripts\python.exe" (
  echo ERROR: falta el entorno virtual. Ejecuta primero setup.bat
  pause
  exit /b 1
)

venv\Scripts\python.exe pruebas.py
echo.
pause
