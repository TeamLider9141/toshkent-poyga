@echo off
title Toshkent poyga serveri
cd /d "%~dp0"
node -v >nul 2>nul
if errorlevel 1 goto nonode
if exist node_modules\three\package.json if exist node_modules\ws\package.json goto run
echo Kutubxonalar yuklanmoqda, bu faqat birinchi safar...
call npm install --no-audit --no-fund --no-update-notifier
if errorlevel 1 goto nonet
:run
node server.js
goto end
:nonode
echo Node.js topilmadi. https://nodejs.org saytidan LTS nusxasini ornating, keyin qayta oching.
goto end
:nonet
echo Yuklanmadi. Internetni tekshirib, qayta oching.
:end
pause
