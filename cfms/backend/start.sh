#!/usr/bin/env bash
# Git Bash — start backend
cd "$(dirname "$0")"
[ -f .env ] || cp .env.example .env
if [ ! -d venv ]; then python -m venv venv; fi
source venv/Scripts/activate
pip install -r requirements.txt -q
echo "Backend: http://127.0.0.1:8000/health"
uvicorn main:app --reload --host 127.0.0.1 --port 8000
