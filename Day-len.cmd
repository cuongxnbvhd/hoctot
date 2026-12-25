@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo May chua cai Node.js. Tai tai https://nodejs.org & pause & exit /b 1)
node cong-cu\dong-goi.js || (echo. & echo Con loi o tren nen CHUA day len. Sua xong roi chay lai. & pause & exit /b 1)
git add -A
git diff --cached --quiet && (echo Khong co gi moi de day len. & pause & exit /b 0)
git commit -q -m "Cap nhat bai hoc" || (echo Chua ghi duoc ban moi. & pause & exit /b 1)
git push || (echo. & echo Chua day len duoc. Xem lai mang roi chay lai. & pause & exit /b 1)
echo.
echo Xong. Khoang vai phut nua iPad mo app khi co Wi-Fi se tu nhan bai moi.
pause
