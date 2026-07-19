#!/bin/sh
set -e

echo "Running database migrations..."
npx prisma@5.22.0 migrate deploy --schema=./prisma/schema.prisma || echo "Migration warning (continuing...)"

echo "Starting CityConnect API..."
exec node dist/main
