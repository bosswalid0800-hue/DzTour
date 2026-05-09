# DzTour — Algeria Tourism Super-App

Algeria's complete tourism platform: hotels, restaurants, attractions, guides, taxis, car rentals, emergency centers, GPS maps, bookings, reviews, and partner/admin dashboards.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — API server (port 8080)
- `pnpm --filter @workspace/dztour run dev` — Frontend (port assigned by workflow)
- `pnpm --filter @workspace/scripts run seed` — Seed DB with 22 listings + admin user
- `pnpm run typecheck` — Full typecheck across all packages
- `pnpm run build` — Typecheck + build all packages
- `pnpm --filter @workspace/db run push` — Push DB schema changes (dev only)

## Stack

- **Frontend**: React + Vite + Tailwind CSS + Framer Motion + i18next (AR/FR/EN) + Leaflet maps
- **Backend**: Express 5 + JWT auth + bcryptjs
- **DB**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (v4), drizzle-zod
- **Monorepo**: pnpm workspaces, Node.js 24, TypeScript 5.9

## Where things live

- `artifacts/dztour/` — React frontend (Vite)
- `artifacts/api-server/` — Express API server
- `lib/db/` — Drizzle ORM schema + client
- `lib/api-spec/` — OpenAPI spec + Orval codegen
- `lib/api-zod/` — Generated Zod schemas
- `scripts/src/seed.ts` — DB seeder (22 listings + admin)

## Auth & Roles

- **Admin**: admin@dztour.dz / admin123
- **Partner**: register with role=partner (auto-downgraded from admin to partner)
- **User**: standard registration
- JWT stored in `localStorage` as `dztour_token`

## Architecture decisions

- All listings use numeric IDs (from DB), not static string slugs
- `favorites` is `Set<number>` in AppContext — use `.size`, `.has()`, not `.length`/`.includes()`
- API base path is `/api` proxied through the shared reverse proxy at port 80
- `PlaceCard` takes `ApiListing` type, not the old static `Place` type
- `MapPage` loads listings from API and filters by `type` (not category)

## Product

- **Home**: Hero with real photo, 6-category grid, featured listings from DB, Sahara CTA
- **Category pages**: Attractions, Hotels, Restaurants, Guides, Transport — all from DB
- **PlaceDetail**: Booking modal with price calc, real reviews, favorites, GPS directions
- **Search**: Full-text + type + city filters, 100 listings loaded from API
- **Favorites**: Synced with DB via favorites API
- **Bookings**: Create, view, cancel bookings
- **Map**: Leaflet map with all listed places as pins
- **AdminDashboard**: Stats, listings management (approve/suspend), bookings, users
- **PartnerDashboard**: Partner stats, their listings, bookings
- **Multi-language**: AR/FR/EN with RTL support

## User preferences

- Use real API data everywhere — no static/mock data
- Numeric listing IDs from DB (not string slugs)
- Professional UI with Framer Motion animations
- Dark mode via Tailwind dark: classes

## Gotchas

- Never use `console.log` in server code — use `req.log` or `logger`
- `PlaceCard` was updated to use `ApiListing`, breaking old `Place` type imports
- `pnpm --filter @workspace/scripts run seed` is safe to re-run (onConflictDoNothing)
- MapPage only shows listings that have lat/lng coordinates
- The favorites route requires authentication — unauthenticated users get empty favorites

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- API spec: `lib/api-spec/openapi.yaml`
- DB schema: `lib/db/src/schema/`
