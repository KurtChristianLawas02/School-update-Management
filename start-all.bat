@echo off
echo ========================================
echo   Starting Capstone Project Servers
echo ========================================
echo.

echo [1/3] Checking Node.js installation...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)
echo ✓ Node.js is installed
echo.

echo [2/3] Starting Backend Server...
start "Backend Server" cmd /k "cd backend && echo Starting Backend on http://localhost:5000 && npm start"
timeout /t 3 /nobreak >nul
echo ✓ Backend server started
echo.

echo [3/3] Starting Frontend Server...
start "Frontend Server" cmd /k "echo Starting Frontend on http://localhost:5173 && npm run dev"
timeout /t 2 /nobreak >nul
echo ✓ Frontend server started
echo.

echo ========================================
echo   ✓ Both servers are starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo API:      http://localhost:5000/api
echo Health:   http://localhost:5000/health
echo.
echo Press any key to exit (servers will keep running)...
pause >nul


