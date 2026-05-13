@echo off
echo ========================================
echo   Starting Both Servers
echo ========================================
echo.

echo Starting Backend Server...
cd backend
start "Backend Server (Port 5000)" cmd /k "npm start"
cd ..

timeout /t 3 /nobreak >nul

echo Starting Frontend Server...
start "Frontend Server (Port 5173)" cmd /k "npm run dev"

echo.
echo ========================================
echo   Both Servers Starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit (servers will keep running)
pause >nul


