@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%GIONG_DOC%"=="" set "GIONG_DOC=D:\Hoc-Tot-giong-doc"
if not exist "%GIONG_DOC%\moi-truong\Scripts\python.exe" (echo Khong thay bo giong doc o %GIONG_DOC% & pause & exit /b 1)
set "HF_HOME=%GIONG_DOC%\mo-hinh"
set HF_HUB_OFFLINE=1
set PYTHONUTF8=1
"%GIONG_DOC%\moi-truong\Scripts\python.exe" cong-cu\tao-giong.py %*
pause
