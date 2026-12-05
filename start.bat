@echo off
rem start.bat: arranca el backend y el frontend en dos ventanas (requiere haber ejecutado setup.bat)
rem Nos movemos a la carpeta donde esta este archivo
cd /d "%~dp0"

rem Verificamos que exista el entorno virtual de Python
if not exist "backend\venv\Scripts\python.exe" (
  echo ERROR: falta el entorno virtual. Ejecuta primero setup.bat
  pause
  exit /b 1
)

rem Verificamos que esten instaladas las dependencias de Node
if not exist "frontend\node_modules" (
  echo ERROR: faltan las dependencias de Node. Ejecuta primero setup.bat
  pause
  exit /b 1
)

rem Abrimos una ventana para cada servidor
echo Arrancando backend ^(puerto 8001^) y frontend ^(puerto 5174^)...
start "Backend (FastAPI)" cmd /k "%~dp0scripts\run-backend.bat"
start "Frontend (Vite)" cmd /k "%~dp0scripts\run-frontend.bat"

echo.
echo Espera unos segundos y abre:  http://localhost:5174
echo Para detener todo: ejecuta stop.bat
rem Pausa de 3 segundos antes de cerrar esta ventana
ping -n 4 127.0.0.1 >nul
