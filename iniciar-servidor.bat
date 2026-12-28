@echo off
title Apple Music Style - Servidor local (127.0.0.1:5500)
cd /d "%~dp0"
node scripts\serve.mjs
if errorlevel 1 (
  echo.
  echo El servidor termino con un error. Revisa el mensaje de arriba.
  pause
)
