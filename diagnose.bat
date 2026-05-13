@echo off
echo ========================================
echo   System Diagnostic Tool
echo ========================================
echo.

echo [1] Checking if backend is running...
curl -s http://localhost:5000/health >nul 2>&1
if %errorlevel%==0 (
    echo    ✓ Backend is RUNNING
) else (
    echo    ✗ Backend is NOT RUNNING
    echo      Solution: cd backend ^&^& npm start
)
echo.

echo [2] Checking if .env file exists...
if exist "backend\.env" (
    echo    ✓ backend/.env EXISTS
) else (
    echo    ✗ backend/.env MISSING
    echo      Solution: cd backend ^&^& cp env.example .env
)
echo.

echo [3] Checking if frontend is running...
curl -s http://localhost:5173 >nul 2>&1
if %errorlevel%==0 (
    echo    ✓ Frontend is RUNNING
) else (
    echo    ✗ Frontend is NOT RUNNING
    echo      Solution: npm run dev
)
echo.

echo [4] Testing login API...
curl -s -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"admin@gmail.com\",\"password\":\"admin123\"}" > temp_response.txt 2>&1
findstr /C:"success" temp_response.txt >nul 2>&1
if %errorlevel%==0 (
    echo    ✓ Login API WORKS
    echo      Response:
    type temp_response.txt
) else (
    echo    ✗ Login API FAILED
    echo      Response:
    type temp_response.txt
    echo.
    echo      Possible issues:
    echo      - Database not seeded (run: cd backend ^&^& npm run seed)
    echo      - Wrong DB password in backend/.env
    echo      - Database doesn't exist
)
del temp_response.txt >nul 2>&1
echo.

echo ========================================
echo   Diagnostic Complete
echo ========================================
echo.
echo Common Solutions:
echo   1. Create .env:    cd backend ^&^& cp env.example .env
echo   2. Setup database: cd backend\scripts ^&^& setup-db.bat
echo   3. Start backend:  cd backend ^&^& npm start
echo   4. Start frontend: npm run dev
echo.
pause

