@echo off
echo ========================================
echo   Quick Fix for 401 Unauthorized Error
echo ========================================
echo.

REM Check if .env exists
if not exist "backend\.env" (
    echo [STEP 1] Creating backend/.env file...
    copy "backend\env.example" "backend\.env"
    echo.
    echo IMPORTANT: Please edit backend/.env and set your PostgreSQL password!
    echo Press any key to open .env in notepad...
    pause >nul
    notepad "backend\.env"
    echo.
    echo After setting your password, press any key to continue...
    pause >nul
) else (
    echo [STEP 1] backend/.env file already exists
)

echo.
echo [STEP 2] Setting up database...
cd backend\scripts
call setup-db.bat
cd ..\..

echo.
echo [STEP 3] Setup complete!
echo.
echo ========================================
echo   Next Steps:
echo ========================================
echo.
echo 1. Restart your backend server (Ctrl+C, then 'npm start')
echo 2. Try logging in with:
echo    Email: admin@gmail.com
echo    Password: admin123
echo.
echo ========================================
pause

