@echo off
echo ========================================
echo   HR Management Platform - Startup
echo ========================================
echo.

echo Starting HR Management Platform...
echo Backend will be available at: http://localhost:3001
echo.

echo Step 1: Installing dependencies (if needed)...
call npm install

echo.
echo Step 2: Initializing database...
call npm run init-db

echo.
echo Step 3: Starting backend server...
echo.
echo ========================================
echo   🚀 APPLICATION STARTED!
echo ========================================
echo.
echo Access your HR platform at:
echo http://localhost:3001
echo.
echo Press Ctrl+C to stop the server
echo ========================================
echo.

npm start