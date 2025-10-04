#!/bin/sh

echo "🚀 Starting Vertical Logistics Application..."

echo "📦 Generating Prisma client..."
npx prisma generate

echo "🗄️  Running database migrations..."
npx prisma migrate deploy

echo "✅ Migrations completed successfully!"

echo "🎯 Starting the application..."
exec node dist/main
