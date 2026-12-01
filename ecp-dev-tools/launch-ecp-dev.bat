@echo off
REM ECP Dev Tools Launcher - Handles paths with spaces
REM This batch file can be run from anywhere and will properly launch the PowerShell scripts

echo ===============================================
echo ECP Development Tools Launcher
echo ===============================================

set "SCRIPT_DIR=%~dp0"
set "MANUAL_SCRIPT=%SCRIPT_DIR%manual\manual-start-ecp-portal-dev-server.ps1"
set "AUTO_SCRIPT=%SCRIPT_DIR%auto-start-ecp-portal-dev-server.ps1"

echo.
echo Available options:
echo 1. Manual Start (Interactive)
echo 2. Auto Start (Automated)
echo 3. Exit
echo.

set /p choice="Enter your choice (1-3): "

if "%choice%"=="1" (
    echo Starting Manual Script...
    powershell.exe -ExecutionPolicy Bypass -File "%MANUAL_SCRIPT%"
) else if "%choice%"=="2" (
    echo Starting Auto Script...
    powershell.exe -ExecutionPolicy Bypass -File "%AUTO_SCRIPT%"
) else if "%choice%"=="3" (
    echo Goodbye!
    exit /b 0
) else (
    echo Invalid choice. Please run the script again.
    pause
    exit /b 1
)

echo.
echo Script execution completed.
pause