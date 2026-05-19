@echo off
title Taskify - Installing Dependencies
color 0B
echo.
echo  ============================================
echo   TASKIFY - Installing Desktop App Packages
echo  ============================================
echo.
echo  [1/2] Checking for Node.js...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    color 0C
    echo.
    echo  ERROR: Node.js is not installed!
    echo  Please download and install it from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo  [OK] Node.js found:
node -v
echo.
echo  [2/2] Installing Electron and build tools...
echo  (This may take a few minutes - please wait...)
echo.
npm install
echo.
if %errorlevel% neq 0 (
    color 0C
    echo  ERROR: npm install failed. Please check your internet connection.
    echo.
    pause
    exit /b 1
)
color 0A
echo.
echo  ============================================
echo   SUCCESS! Dependencies installed.
echo  ============================================
echo.
echo  You can now run:
echo    - run_desktop.bat    (to test the app)
echo    - build_desktop.bat  (to create the .exe)
echo.
pause
