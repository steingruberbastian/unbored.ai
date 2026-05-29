#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ ! -f "$SCRIPT_DIR/.env" ]; then
  echo "Error: .env file not found. Copy .env.example to .env and fill in your keys."
  exit 1
fi

# Load .env into environment
set -a
source "$SCRIPT_DIR/.env"
set +a

echo "Starting backend on http://localhost:8080 ..."
cd "$SCRIPT_DIR/backend"
./mvnw spring-boot:run &
BACKEND_PID=$!

echo "Starting frontend on http://localhost:5173 ..."
cd "$SCRIPT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "Both services running. Press Ctrl+C to stop."
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM
wait
