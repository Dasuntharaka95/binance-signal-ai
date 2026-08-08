#!/bin/bash
# Install backend python dependencies if needed and run FastAPI server
cd "$(dirname "$0")"
if [ -d "../venv" ]; then
    source ../venv/bin/activate
fi
pip install -q -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
