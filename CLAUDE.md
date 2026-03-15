# E-Commerce Boilerplate - Claude Code Instructions

## Project Description
Production-ready e-commerce monorepo with NestJS API backend and Next.js frontend.
Designed for African markets with PaiementPro payment integration (Orange Money, MTN, Wave, Flooz, Card).

## Tech Stack
- **Monorepo**: npm workspaces + Turborepo
- **Backend**: NestJS 11.1, Prisma 7.5, PostgreSQL, JWT auth
- **Frontend**: Next.js 16.1 (App Router), Tailwind CSS 4.2, Zustand 5.0, TypeScript 5.9
- **Testing**: Jest (backend), Jest + React Testing Library (frontend)

## Architecture
- Clean Architecture / DDD-inspired layers
- Backend: Controller -> Service -> Repository (Prisma)
- Frontend: App Router pages -> Components -> Stores -> API client

## Commands

### Development
```bash
npm run dev          # Start all apps in dev mode
npm run build        # Build all apps
npm run test         # Run all tests
npm run lint         # Lint all apps
```

### Database
```bash
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run migrations
npm run db:push      # Push schema to DB
npm run db:seed      # Seed database
```

### Setup
```bash
npm run setup        # One-command setup (install, generate, migrate, seed, build)
```

## Conventions

### Code Style
- TypeScript strict mode everywhere
- Explicit return types on all functions
- No `any` type - use `unknown` and type guards
- Barrel exports (index.ts) for each module

### Naming
- Files: kebab-case (e.g., `product-card.tsx`)
- Components: PascalCase (e.g., `ProductCard`)
- Functions/variables: camelCase
- Constants: UPPER_SNAKE_CASE
- Database fields: snake_case (Prisma maps to camelCase)

### Backend
- Every endpoint must have DTO validation (class-validator)
- Use Prisma transactions for multi-table operations
- All sensitive routes require JWT guard
- Admin routes require AdminGuard
- Rate limiting on auth endpoints (5 req/min)

### Frontend
- Server Components by default, "use client" only when needed
- Zustand for client state (auth, cart, search)
- API calls through centralized api.ts client with token refresh
- Mobile-first responsive design
- All prices in XOF (West African CFA franc), no decimals

### Security
- Helmet for HTTP headers
- CORS configured for specific origin
- Rate limiting (100 req/min global, 5/min auth)
- Input validation with whitelist (strips unknown properties)
- Bcrypt password hashing (12 rounds)
- JWT with short-lived access + long-lived refresh tokens
- Payment callback anti-replay protection
- File upload: images only, 5MB max, MIME validation

### Testing
- Unit tests mock external dependencies (Prisma, etc.)
- Test file naming: `*.spec.ts` (backend), `*.test.tsx` (frontend)
- Minimum coverage target: 80% for services
