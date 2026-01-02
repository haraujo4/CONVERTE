#!/bin/sh

echo "Waiting for database to be ready..."

echo "Generating Prisma Client..."
npx prisma generate

echo "Running migrations..."
# Retry logic for database connection
MAX_RETRIES=30
COUNT=0
success=false

while [ $COUNT -lt $MAX_RETRIES ]; do
    # Try db push to ensure schema is synchronized even without migration files
    if npx prisma db push --accept-data-loss; then
        success=true
        break
    fi
    echo "DB Push failed, retrying in 2 seconds... ($((COUNT+1))/$MAX_RETRIES)"
    sleep 2
    COUNT=$((COUNT+1))
done

if [ "$success" = false ]; then
    echo "Failed to apply migrations after multiple attempts."
    exit 1
fi

echo "Running seeds..."
npx prisma db seed

echo "Starting application..."
npm run dev
