# Personal Portfolio Website & Admin Panel

A fast, minimal, responsive **Public Portfolio Website** (`Home`, `Projects`, `About Me`, `Contact Me`) paired with a secure **Admin Panel** (`/admin`) built in a single Next.js codebase as a **Single Source of Truth**.

> **Start Date:** December 20, 2026  
> **Roadmap:** See [`implementation.md`](./implementation.md) for the full phase-by-phase development plan.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 with custom design tokens (`#F8F7F4`, `#FFFFFF`, `#1C232B`, `#52606D`, `#1D4ED8`, `#D9DEE5`)
- **Typography:** `IBM Plex Sans` & `IBM Plex Mono` (`next/font/google`)
- **Validation:** Zod (`https://` URL enforcement, form & project schemas)
- **Icons:** Lucide React
- **Backend (Phase 4):** Supabase (PostgreSQL, Auth, Row Level Security, Storage)
- **Contact Form:** Web3Forms (`https://api.web3forms.com/submit`)
- **CI/CD & Hosting:** GitHub (Version Control & GitHub Actions) + Vercel

---

## Design & Architecture Documents

- [`implementation.md`](./implementation.md) — Master development roadmap (Phases 0–7)
- `Architect/` — Website & Admin Panel specifications and `design.md` files
- `UI/stitch_design_specification_implementation/` — Stitch UI references

---

## Folder Structure

```text
portfolio/
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql    # Tables, RLS, indexes, storage buckets
│   └── seed.sql                      # Singleton settings + initial categories
├── Architect/                        # Specs & design.md documents
├── UI/                               # Stitch UI references
├── src/
│   ├── app/
│   │   ├── (public)/                 # Public portfolio routes (live Supabase reads)
│   │   │   ├── layout.tsx            # Navbar + Footer shell
│   │   │   ├── page.tsx              # Home (/)
│   │   │   ├── projects/page.tsx     # Projects (/projects)
│   │   │   ├── about/page.tsx        # About Me (/about)
│   │   │   └── contact/page.tsx      # Contact Me (/contact)
│   │   ├── admin/                    # Protected admin routes
│   │   │   ├── actions.ts            # Server Actions: auth, CRUD, uploads, revalidation
│   │   │   ├── layout.tsx            # AdminDataProvider + AdminShell
│   │   │   ├── login/page.tsx        # supabase.auth.signInWithPassword
│   │   │   ├── page.tsx              # Overview dashboard (/admin)
│   │   │   ├── home/page.tsx         # Home controls (/admin/home)
│   │   │   ├── projects/page.tsx     # Projects CRUD (/admin/projects)
│   │   │   ├── categories/page.tsx   # Categories manager (/admin/categories)
│   │   │   └── socials/page.tsx      # Social links (/admin/socials)
│   │   ├── globals.css               # Tailwind v4 + portfolio design tokens
│   │   └── layout.tsx                # Root layout & IBM Plex fonts
│   ├── components/
│   │   ├── admin/                    # AdminDataProvider, AdminShell, ProjectFormDrawer
│   │   ├── layout/                   # Logo, Navbar, Footer, SocialIcons
│   │   ├── public/
│   │   │   ├── home/                 # Hero, FeaturedProjects
│   │   │   ├── projects/             # ProjectsExplorer
│   │   │   ├── about/                # EngineeringApproach
│   │   │   ├── contact/              # DirectContact, ContactForm
│   │   │   ├── ProjectGallery.tsx    # Rotating media gallery
│   │   │   └── project-utils.ts      # Shared project helper utilities
│   │   └── ui/                       # Badge, Button, EmptyState, FileDropzone,
│   │                                 # FormControls, Modal, Panel, SlideOverDrawer, Toast
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── browser.ts            # createBrowserClient
│   │   │   ├── server.ts             # createServerClient + cookies()
│   │   │   ├── middleware.ts         # Session refresh helper
│   │   │   ├── config.ts             # Env + placeholder detection
│   │   │   └── storage.ts            # Storage upload/remove helpers
│   │   ├── site-config.ts            # Central brand & contact config
│   │   ├── queries.ts                # Typed server-side Supabase reads
│   │   ├── validators.ts             # Zod schemas (https:// URL & forms)
│   │   ├── empty-data.ts             # Safe fallbacks for unconfigured Supabase
│   │   └── mock-data.ts              # Legacy UI reference data
│   ├── middleware.ts                 # /admin/* session refresh + auth guard
│   └── types/
│       └── portfolio.ts              # Shared TypeScript interfaces
├── .env.example
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
└── implementation.md
```

---

## Getting Started (Local Development)

1. **Install dependencies** (already completed during Phase 0):
   ```bash
   npm install
   ```
2. **Environment variables:** Create a `.env.local` file in the project root with:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_WEB3FORMS_KEY=your-web3forms-access-key
   ```
3. **Run the dev server:**
   ```bash
   npm run dev
   ```
4. **Verify types & build:**
   ```bash
   npm run type-check
   npm run lint
   npm run build
   ```

---

## Supabase One-Time Setup (Phase 4)

1. Create a Supabase project (or start a local instance with the Supabase CLI).
2. In the **SQL Editor**, run `supabase/migrations/001_initial_schema.sql`, then `supabase/seed.sql`. This creates the three tables, the featured-slot guard, RLS policies, and the public `profile` / `projects` storage buckets.
3. In **Authentication → Providers → Email**, **disable public signups** (confirmations can stay enabled) so only the owner can log in.
4. In **Authentication → Users**, add **one** admin user with an email and password — this is the single owner account for `/admin`.
5. Fill `.env.local` with the real project URL and anon key from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
   NEXT_PUBLIC_WEB3FORMS_KEY=<web3forms-access-key>
   ```
   Never use a `service_role` key in client code or commit `.env.local`.
6. Restart `npm run dev`, sign in at `/admin/login`, and smoke-test profile upload, social sync, category CRUD, project CRUD/draft hiding, and featured slot swapping.

> The app detects placeholder credentials and serves safe empty states instead of failing the build, so local checks pass before Supabase is configured.

---

## Phase Progress Log

### Phase 0 — Project Initialization & Code Architecture ✅ (`2026-12-20`)
- Initialized Git repository on `main` branch with `.gitignore` protecting dependencies, build outputs, and `.env*` secrets.
- Configured Next.js (App Router), strict TypeScript (`@/*` path alias), Tailwind CSS v4, PostCSS, and ESLint.
- Installed dependencies: `next`, `react`, `react-dom`, `lucide-react`, `zod`, `@supabase/supabase-js`, `@supabase/ssr`, and dev tooling.
- Loaded `IBM Plex Sans` and `IBM Plex Mono` via `next/font/google` and added exact design tokens plus fluid `.site-container` / `.section-spacing` utilities to `src/app/globals.css`.
- Created shared TypeScript types (`src/types/portfolio.ts`), Zod validation schemas (`src/lib/validators.ts`), and starter mock data (`src/lib/mock-data.ts`).
- Added a minimal Phase 0 placeholder `src/app/page.tsx` ready for Phase 1 reusable components.
- *Pending from user:* Connect GitHub remote URL when ready, and create `.env.local` / `.env.example` with Supabase & Web3Forms keys before Phase 4 (and final contact form testing).

### Phase 1 — Reusable Core Components & Global Shell ✅ (`2026-12-20`)
- Added `src/lib/site-config.ts` as the single source of truth for brand name, wordmark, tagline, contact details, and navigation links.
- Built brand/visual primitives in `src/components/`: `Logo` (accent period + optional `ADMIN` badge), `Button` (4 variants, 3 sizes, arrow / loading / disabled / external states), `Badge` (7 variants with status dots), and flat hairline `Panel`.
- Built interactive primitives in `src/components/ui/`: `FormControls` (`FormField`, `Input`, `Textarea`, `Select`, accessible `ToggleSwitch`), `FileDropzone`, `Modal` + `ConfirmDialog`, `SlideOverDrawer`, `Toast`, and `EmptyState` — all exported from the `ui` barrel file.
- Assembled the public shell: sticky 76px `Navbar` with active blue underline and a mobile drawer, `SocialIcons` bound to global social links, a minimal `Footer`, and a new `src/app/(public)/` route group with a temporary Phase 1 component preview page. The old Phase 0 placeholder page was removed.
- Updated the root layout for a flex column shell and added ESLint ignores for Next.js generated files.
- Verified with `npm run type-check`, `npm run lint`, and `npm run build` — all passing with zero errors.

### Phase 2 — Public Website Development ✅ (`2026-12-20`)
- **Home (`/`):** Hero with completed-projects meter, pill-highlighted name, tagline, CTA row, global social icons, and an oval profile frame; two featured project slots with rotating screenshot galleries and context-aware action links.
- **Projects (`/projects`):** Strict Web Development / ERP-POS division tabs, per-division category filters, full-width horizontal showcase bands with media previews and ERP client metadata, client-side pagination (3 per page) with page-1 reset, and a clean empty state.
- **About (`/about`):** Editorial professional background, 5 staggered pill capsules for the engineering approach with a curved dashed SVG connector, a 2×2 "How I help" grid, and an education timeline.
- **Contact (`/contact`):** Direct contact column (mailto + copy-to-clipboard, WhatsApp, location/availability, socials) and a Zod-validated inquiry form posting to Web3Forms with loading, inline success, and error states that preserve entered text.
- Expanded `src/lib/mock-data.ts` with realistic published/draft projects across both divisions so filtering and pagination can be verified before Supabase.
- Verified with `npm run type-check`, `npm run lint`, and `npm run build` — all passing with zero errors; `/`, `/projects`, `/about`, and `/contact` all prerender successfully.

### Phase 3 — Admin Panel Frontend ✅ (`2026-12-20`)
- Added a UI-only admin shell at `/admin` with an `ADMIN`-badged sidebar, five protected sections, a mobile drawer, a workspace header, and a mock sign-in at `/admin/login` (client-side guard; real Supabase Auth arrives in Phase 4).
- Overview dashboard shows completed-projects meter, published/draft counts by division, featured-slot status, and quick-action pills.
- Home Controls covers the oval profile preview + uploader, featured slot swapping with description/action-link editing and a slot-guard banner, plus auto-sync/manual meter control.
- Projects CRUD provides strict division tabs, search/category/status filters, an orderable list with ERP client metadata, and a validated create/edit slide-over drawer with Save as Draft / Save & Publish.
- Categories manager supports add, inline rename, reorder, visibility toggles, linked-count badges, and a safe-delete modal with reassignment.
- Social Links centralises X/GitHub/LinkedIn plus extensible extra links with `https://` validation and a floating unsaved-changes bar.
- All screens share an in-memory `AdminDataProvider` seeded from `mock-data.ts`, so edits are consistent across admin pages before Supabase wiring.
- Verified with `npm run type-check`, `npm run lint`, and `npm run build` — all passing with zero errors; all 11 routes prerender successfully.

### Phase 4 — Backend Integration (Supabase) ✅ (`2026-12-21`)
- Added `supabase/migrations/001_initial_schema.sql` with the three tables, singleton/settings constraints, the partial unique Featured Slot Guard, `updated_at` triggers, RLS policies, and public `profile` / `projects` buckets; added idempotent `supabase/seed.sql`.
- Added Supabase clients (`src/lib/supabase/browser.ts`, `server.ts`, `middleware.ts`, `config.ts`, `storage.ts`) and `src/middleware.ts` to refresh sessions and protect `/admin/*` while leaving `/admin/login` public.
- Replaced mock auth with real `supabase.auth.signInWithPassword` / `signOut`, and added `src/lib/queries.ts` plus `src/app/admin/actions.ts` — authenticated, Zod-validated Server Actions for every settings, social, category, project, featured-slot, and storage mutation, each revalidating `/`, `/projects`, `/contact`, and `/admin`.
- Public routes now read published/visible Supabase data and degrade to clean empty states with placeholder env values; admin pages hydrate from server data and persist through Server Actions.
- Verified with `npm run type-check`, `npm run lint`, and `npm run build` — all passing with zero errors; middleware compiled and all 11 routes prerendered.

---

*This `README.md` is updated at the end of every completed phase.*
