@echo off
rem run-frontend.bat: arranca solo el frontend (Vite) en el puerto 5174
rem Nos movemos a la carpeta frontend
cd /d "%~dp0..\frontend"

rem Si faltan las dependencias de Node, pedimos ejecutar setup.bat
if not exist "node_modules" (
  echo ERROR: faltan las dependencias de Node. Ejecuta primero setup.bat en la carpeta del proyecto.
  pause
  exit /b 1
)

echo Frontend escuchando en http://localhost:5174  ^(Ctrl + C para detenerlo^)
echo.
rem Levantamos el servidor de desarrollo de Vite
npm run dev
