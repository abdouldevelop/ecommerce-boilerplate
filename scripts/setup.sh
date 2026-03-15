#!/bin/bash
set -e

echo "========================================="
echo "  E-Commerce Boilerplate - Setup"
echo "========================================="

# Check prerequisites
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required but not installed."; exit 1; }

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 20 ]; then
  echo "Node.js 20+ is required. Current: $(node -v)"
  exit 1
fi

echo ""
echo "1/6 - Installing dependencies..."
npm install

echo ""
echo "2/6 - Setting up environment..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "  Created .env from .env.example"
  echo "  Please update .env with your database credentials!"
else
  echo "  .env already exists, skipping..."
fi

echo ""
echo "3/6 - Generating Prisma client..."
cd apps/api
npx prisma generate
cd ../..

echo ""
echo "4/6 - Running database migrations..."
cd apps/api
npx prisma db push --accept-data-loss 2>/dev/null || echo "  Note: Database push skipped (configure DATABASE_URL in .env)"
cd ../..

echo ""
echo "5/6 - Seeding database..."
cd apps/api
npx prisma db seed 2>/dev/null || echo "  Note: Seeding skipped (configure DATABASE_URL in .env)"
cd ../..

echo ""
echo "6/6 - Building all apps..."
npm run build

echo ""
echo "========================================="
echo "  Setup complete!"
echo ""
echo "  Start development:"
echo "    npm run dev"
echo ""
echo "  API:  http://localhost:3001"
echo "  Web:  http://localhost:3000"
echo "  Docs: http://localhost:3001/api/docs"
echo "========================================="
