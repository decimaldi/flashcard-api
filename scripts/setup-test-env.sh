#!/bin/bash
set -e

echo "=========================================="
echo "Setting up Test Environment"
echo "=========================================="

# Set Docker host if needed
if [ -n "$DOCKER_HOST" ]; then
    export DOCKER_HOST=$DOCKER_HOST
elif [ -S /var/run/docker.sock ]; then
    export DOCKER_HOST=unix:///var/run/docker.sock
fi

echo "Starting test containers..."

# Start test containers
docker compose -f docker-compose.test.yml up -d

echo "Waiting for databases to be ready..."

# Wait for postgres
for i in {1..30}; do
    if docker compose -f docker-compose.test.yml exec -T db-test pg_isready -U test_user -d flashcards_test > /dev/null 2>&1; then
        echo "PostgreSQL is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "PostgreSQL failed to start"
        exit 1
    fi
    sleep 1
done

# Wait for redis
for i in {1..30}; do
    if docker compose -f docker-compose.test.yml exec -T redis-test redis-cli ping > /dev/null 2>&1; then
        echo "Redis is ready!"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "Redis failed to start"
        exit 1
    fi
    sleep 1
done

echo "Running Prisma migrations..."
export DATABASE_URL="postgresql://test_user:test_password@localhost:5433/flashcards_test"
npx prisma migrate deploy

echo "=========================================="
echo "Test Environment Ready!"
echo "=========================================="
echo "Database: postgresql://test_user:test_password@localhost:5433/flashcards_test"
echo "Redis: redis://localhost:6380"
echo "=========================================="