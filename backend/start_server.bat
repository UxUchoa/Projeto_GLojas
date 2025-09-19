@echo off
echo Iniciando servidor FastAPI no IP 192.168.0.2:8000...
python -m uvicorn app.main:app --host 192.168.0.2 --port 8000 --reload
pause 