@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo May chua cai Node.js. Tai tai https://nodejs.org & pause & exit /b 1)
node cong-cu\dong-goi.js
pause
