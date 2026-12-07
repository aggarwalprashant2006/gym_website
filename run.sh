#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export SERVER_PORT="${SERVER_PORT:-8080}"
export SPRING_PROFILES_ACTIVE="${SPRING_PROFILES_ACTIVE:-default}"

echo "Building React + Tailwind frontend..."
(cd frontend && npm run build)

echo "Starting Spring Boot + SQL backend on http://localhost:${SERVER_PORT} (profile=${SPRING_PROFILES_ACTIVE})..."
cd backend
exec mvn spring-boot:run
