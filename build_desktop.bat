@echo off
title Taskify - Building .exe Installer
color 0B
echo.
echo  ============================================
echo   TASKIFY - Building Windows .exe Installer
echo  ============================================
echo.
echo  Checking dependencies...
if not exist "node_modules" (
    color 0E
    echo  WARNING: node_modules not found!
    echo  Running install_dependencies.bat first...
    echo.
    call install_dependencies.bat
)
echo.
echo  Building Windows installer...
echo  (This may take 2-5 minutes - please wait...)
echo.

:: Create build folder and a placeholder icon if it doesn't exist
if not exist "build" mkdir build

:: Build the app
npm run dist

echo.
if %errorlevel% neq 0 (
    color 0C
    echo  ============================================
    echo   BUILD FAILED - See errors above.
    echo  ============================================
    echo.
    echo  TIP: If the error mentions 'icon.ico', create a build\
    echo  folder and place a 256x256 icon.ico file inside it.
    echo.
) else (
    color 0A
    echo  ============================================
    echo   BUILD SUCCESSFUL!
    echo  ============================================
    echo.
    echo  Your installer and portable .exe are ready in:
    echo    dist\
    echo.
    echo  Files created:
    echo    - Taskify Setup X.X.X.exe   (installer)
    echo    - Taskify X.X.X.exe         (portable - no install needed)
    echo.
    :: Open the dist folder in Windows Explorer
    explorer dist
)
pause
