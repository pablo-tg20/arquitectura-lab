@echo off
rem setup.bat: instalacion desde cero (se ejecuta una sola vez)
rem Nos movemos a la carpeta donde esta este archivo
cd /d "%~dp0"

echo ==========================================
echo   Instalacion de Arquitectura Lab
echo ==========================================
echo.

rem Buscamos Python: primero el lanzador "py" y si no existe "python"
set PY=
where py >nul 2>nul
if not errorlevel 1 set PY=py -3
if not defined PY (
  where python >nul 2>nul
  if not errorlevel 1 set PY=python
)
rem Si no hay Python, avisamos y salimos
if not defined PY (
  echo ERROR: no se encontro Python. Instalalo desde https://www.python.org/downloads/ marcando "Add python.exe to PATH".
  pause
  exit /b 1
)

rem Comprobamos que Node.js y npm esten instalados
where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: no se encontro Node.js / npm. Instalalo desde https://nodejs.org ^(version LTS^).
  pause
  exit /b 1
)

rem Paso 1: crear el entorno virtual de Python (si ya existe se reutiliza)
echo [1/3] Creando el entorno virtual de Python...
if exist "backend\venv\Scripts\python.exe" (
  echo       Ya existia: se reutiliza.
) else (
  %PY% -m venv backend\venv
  if errorlevel 1 (
    echo ERROR: no se pudo crear el entorno virtual.
    pause
    exit /b 1
  )
)
echo.

rem Paso 2: instalar FastAPI, Uvicorn y Pydantic dentro del entorno virtual
echo [2/3] Instalando librerias del backend ^(FastAPI, Uvicorn, Pydantic^)...
backend\venv\Scripts\python.exe -m pip install --upgrade pip
backend\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
if errorlevel 1 (
  echo ERROR: fallo la instalacion de las librerias de Python.
  pause
  exit /b 1
)
echo.

rem Paso 3: instalar React y Vite en frontend\node_modules
echo [3/3] Instalando dependencias del frontend ^(React, Vite^)...
cd frontend
call npm install
if errorlevel 1 (
  echo ERROR: fallo npm install.
  cd ..
  pause
  exit /b 1
)
cd ..
echo.

echo ==========================================
echo   Listo. Ahora ejecuta start.bat
echo ==========================================
pause
