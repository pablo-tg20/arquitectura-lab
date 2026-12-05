@echo off
rem stop.bat: detiene el backend (puerto 8001) y el frontend (puerto 5174)

echo Deteniendo servidores...

rem PowerShell busca los procesos de uvicorn y vite de esta carpeta y los que usan los puertos 8001 y 5174, y los cierra

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$root = '%~dp0'.ToLower();" ^
  "$procs = Get-CimInstance Win32_Process | Where-Object { $_.ProcessId -ne $PID -and $_.Name -match '^(python|node)\.exe$' -and $_.CommandLine -and $_.CommandLine.ToLower().Contains($root) -and ($_.CommandLine -match 'uvicorn|vite') };" ^
  "foreach ($p in $procs) { taskkill /F /T /PID $p.ProcessId 2>$null | Out-Null };" ^
  "foreach ($port in 8001,5174) { Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue | ForEach-Object { taskkill /F /T /PID $_.OwningProcess 2>$null | Out-Null } }"

echo.
echo Listo: servidores detenidos.
ping -n 3 127.0.0.1 >nul
