@echo off
cd /d "%~dp0"

echo Starting Telecom Foundation RAG Chatbot (FastAPI)...
start "" /b cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:8000"
set HF_HUB_OFFLINE=1
venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
echo.
echo Server stopped. (If you see an error above, paste it in the chat.)
pause