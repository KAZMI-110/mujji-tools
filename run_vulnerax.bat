@echo off
setlocal EnableDelayedExpansion
title VulneraX Portable Launcher

echo ===================================================
echo   VulneraX Smart Portable Launcher
echo ===================================================
echo.

set "NODE_DIR=%~dp0portable_node"
set "PYTHON_DIR=%~dp0portable_python"

:: 1. Setup Node.js Portable
if not exist "%NODE_DIR%\node.exe" (
    echo [*] Node.js not found locally. Downloading portable Node.js...
    mkdir "%NODE_DIR%" 2>nul
    powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v20.11.1/node-v20.11.1-win-x64.zip' -OutFile 'node.zip'"
    echo [*] Extracting Node.js...
    powershell -Command "Expand-Archive -Path 'node.zip' -DestinationPath 'node_temp' -Force"
    move "node_temp\node-v20.11.1-win-x64\*" "%NODE_DIR%\" >nul
    rmdir /S /Q "node_temp"
    del "node.zip"
)
set "PATH=%NODE_DIR%;%PATH%"

:: 2. Setup Python Portable
if not exist "%PYTHON_DIR%\python.exe" (
    echo [*] Python not found locally. Downloading standalone Python...
    mkdir "%PYTHON_DIR%" 2>nul
    :: We download WinPython standalone which includes pip, as official embeddable python does not have pip.
    powershell -Command "Invoke-WebRequest -Uri 'https://github.com/winpython/winpython/releases/download/6.1.1.2dot/Winpython64-3.11.8.0dot.exe' -OutFile 'winpython.exe'"
    echo [*] Extracting Python (this might take a minute)...
    :: WinPython installer is a 7z self-extracting archive
    "%NODE_DIR%\npx.exe" -y 7zip-bin-win x winpython.exe -o"%PYTHON_DIR%" >nul 2>nul
    if not exist "%PYTHON_DIR%\python-3.11.8.amd64\python.exe" (
        echo [!] Failed to extract standalone Python. Falling back to system Python if available...
    ) else (
        move "%PYTHON_DIR%\python-3.11.8.amd64\*" "%PYTHON_DIR%\" >nul
        del winpython.exe
    )
)
if exist "%PYTHON_DIR%\python.exe" (
    set "PATH=%PYTHON_DIR%;%PYTHON_DIR%\Scripts;%PATH%"
) else (
    where python >nul 2>nul
    if !errorlevel! neq 0 (
        echo [ERROR] Could not setup portable Python and no system Python found!
        pause
        exit /b
    )
)

echo [*] Environment is ready!
echo [*] Checking dependencies...

:: 3. Setup Backend (Python)
if not exist "venv" (
    echo [*] Creating Python Virtual Environment...
    python -m venv venv
    
    echo [*] Installing Backend Dependencies...
    call venv\Scripts\activate.bat
    python -m pip install --upgrade pip
    pip install -r backend\requirements.txt
    call venv\Scripts\deactivate.bat
)

:: 4. Setup Frontend (Node.js)
if not exist "node_modules" (
    echo [*] Installing Frontend Dependencies...
    call npm install
)

echo.
echo ===================================================
echo   Starting VulneraX Services...
echo ===================================================
echo.

:: 5. Launch Backend in background
echo [*] Starting FastAPI Backend on port 8000...
start "VulneraX Backend" cmd /c "call venv\Scripts\activate.bat && python backend\main.py"

:: 6. Launch Frontend
echo [*] Starting React Frontend...
start "VulneraX Frontend" cmd /c "npm run dev"

echo [*] Waiting for services to start...
timeout /t 8 >nul

:: 7. Open Browser
echo [*] Opening Dashboard in your default browser...
start http://localhost:5173

echo.
echo VulneraX is now running! 
echo Keep the two black terminal windows open while you use the app.
echo You can close this launcher window safely.
pause
