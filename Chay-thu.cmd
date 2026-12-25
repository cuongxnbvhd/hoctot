@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo May chua cai Node.js. Tai tai https://nodejs.org & pause & exit /b 1)
start "" http://localhost:8123
node cong-cu\may-chu.js --mang
pause
