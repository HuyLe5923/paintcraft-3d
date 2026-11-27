@echo off
title PaintCraft 3D - Local Dev Server
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
    node server.mjs --open
) else (
    echo Khong tim thay Node.js, dang chay bang Python tai http://127.0.0.1:5500 ...
    start "" http://127.0.0.1:5500
    python -m http.server 5500 --bind 127.0.0.1
)
pause
