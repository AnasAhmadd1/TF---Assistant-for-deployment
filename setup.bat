@echo off
cd /d "%~dp0"
echo === TF AI Assistant: one-time server setup ===
echo Installs everything: Python libraries, Chromium, and the AI models ~4 GB.
echo Takes 10-30 minutes depending on internet speed. Run ONCE per machine.
echo.
where python >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Install Python 3.10 first - check "Add to PATH" during install.
    pause
    exit /b 1
)
echo --- [1/4] creating virtual environment ---
python -m venv venv
if errorlevel 1 goto fail
venv\Scripts\python.exe -c "import sys; sys.exit(0 if sys.version_info[:2]==(3,10) else 1)"
if errorlevel 1 (
    echo ERROR: Python 3.10 is required - the compiled backend works with nothing else.
    pause
    exit /b 1
)
echo --- [2/4] installing Python libraries ---
venv\Scripts\python.exe -m pip install --no-warn-script-location -r requirements.txt
if errorlevel 1 goto fail
echo --- [3/4] installing Chromium for the auto-sync ---
venv\Scripts\python.exe -m playwright install chromium
if errorlevel 1 goto fail
echo --- [4/4] downloading AI models ~4 GB - one time only ---
venv\Scripts\python.exe -c "from huggingface_hub import snapshot_download; snapshot_download('BAAI/bge-m3'); snapshot_download('BAAI/bge-reranker-v2-m3')"
if errorlevel 1 goto fail
echo.
echo SETUP COMPLETE. Next steps:
echo   1. Copy .env.example to .env and fill in the Groq keys
echo   2. Double-click run.bat  - starts the chat server
echo   3. Double-click sync.bat - starts the auto-sync scheduler
pause
exit /b 0
:fail
echo.
echo SETUP FAILED - copy the error above and report it.
pause

