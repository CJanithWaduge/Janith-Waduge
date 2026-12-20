# Portfolio Website & Admin Panel — Master Development Roadmap (`implementation.md`)

> **Status:** Planning Complete — Ready for Initialization  
> **Project Name:** Personal Portfolio Website & Admin Panel  
> **Start Date:** December 20, 2026  
> **Location:** `E:\Projects\SE_Prjct\Production ready projects\portfolio`  
> **Tech Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage, RLS) · Web3Forms · GitHub (Version Control & CI/CD) · Vercel

---

## Project Overview

This project delivers a fast, minimal, responsive **Public Portfolio Website** (`Home`, `Projects`, `About Me`, `Contact Me`) paired with a secure, authenticated **Admin Panel** (`/admin`) built inside a single Next.js codebase as a **Single Source of Truth**.

- **Public Site Goal:** Present client-ready Web Development and ERP / POS Systems work in two strictly separated divisions with clean horizontal showcase bands, a staggered 5-step engineering approach, and a low-friction Web3Forms inquiry flow.
- **Admin Panel Goal:** Update profile images, the 2 featured Home projects, global social links (synced site-wide), the completed-project meter, dynamic categories per division, and full project CRUD—with zero manual code edits.
- **Design & Spec Sources:**
  - `website_specification.md` & `website_design.md`
  - `admin_panel_specification.md` & `admin_panel_design.md`
  - `UI/stitch_design_specification_implementation/` (Stitch UI references)

---

## Table of Contents

1. [Phase 0 — Project Initialization & Code Architecture](#phase-0--project-initialization--code-architecture)
2. [Phase 1 — Reusable Core Components & Global Shell](#phase-1--reusable-core-components--global-shell)
3. [Phase 2 — Public Website Development (Page by Page)](#phase-2--public-website-development-page-by-page)
   - [2.1 Home Page (`/`)](#21-home-page-)
   - [2.2 Projects Page (`/projects`)](#22-projects-page-projects)
   - [2.3 About Me Page (`/about`)](#23-about-me-page-about)
   - [2.4 Contact Me Page (`/contact`)](#24-contact-me-page-contact)
4. [Phase 3 — Admin Panel Frontend (`/admin`)](#phase-3--admin-panel-frontend-admin)
   - [3.1 Admin Shell & Authentication UI](#31-admin-shell--authentication-ui)
   - [3.2 Overview Dashboard (`/admin`)](#32-overview-dashboard-admin)
   - [3.3 Home Page Controls (`/admin/home`)](#33-home-page-controls-adminhome)
   - [3.4 Projects CRUD Workspace (`/admin/projects`)](#34-projects-crud-workspace-adminprojects)
   - [3.5 Dynamic Categories Manager (`/admin/categories`)](#35-dynamic-categories-manager-admincategories)
   - [3.6 Global Social Media Links (`/admin/socials`)](#36-global-social-media-links-adminsocials)
5. [Phase 4 — Backend Integration & Local Verification (Supabase)](#phase-4--backend-integration--local-verification-supabase)
6. [Phase 5 — Automated Testing Scripts](#phase-5--automated-testing-scripts)
7. [Phase 6 — QA, Responsiveness, Accessibility & Security Audit](#phase-6--qa-responsiveness-accessibility--security-audit)
8. [Phase 7 — CI/CD Pipeline & Production Deployment (GitHub + Vercel)](#phase-7--cicd-pipeline--production-deployment-github--vercel)

---

## Recommended Folder Structure

```text
portfolio/
├── .github/workflows/ci.yml        # GitHub Actions (lint, type-check, test, build)
├── public/                         # Static assets, logo/favicon, local placeholders
├── supabase/
│   ├── migrations/                 # SQL schema & RLS policies
│   └── seed.sql                    # Sample categories & dev seed data
├── src/
│   ├── app/
│   │   ├── (public)/               # Public portfolio routes
│   │   │   ├── layout.tsx          # Public Top Navbar + Minimal Footer
│   │   │   ├── page.tsx            # Home Page
│   │   │   ├── projects/page.tsx   # Projects Page
│   │   │   ├── about/page.tsx      # About Me Page
│   │   │   └── contact/page.tsx    # Contact Me Page
│   │   ├── admin/                  # Protected Admin Panel routes
│   │   │   ├── login/page.tsx      # Admin Login
│   │   │   ├── layout.tsx          # Sidebar + Header Bar + Auth Guard
│   │   │   ├── page.tsx            # Overview Dashboard
│   │   │   ├── home/page.tsx       # Home Page Controls
│   │   │   ├── projects/page.tsx   # Projects CRUD (Web / ERP-POS)
│   │   │   ├── categories/page.tsx # Dynamic Category Manager
│   │   │   └── socials/page.tsx    # Global Social Media Links
│   │   ├── globals.css             # Tailwind + Design Tokens
│   │   └── layout.tsx              # Root layout & IBM Plex fonts
│   ├── components/
│   │   ├── ui/                     # Reusable primitives (Button, Badge, Card, Input...)
│   │   ├── layout/                 # Logo, Navbar, MobileDrawer, Footer, AdminSidebar
│   │   ├── public/                 # Page-specific public sections
│   │   └── admin/                  # Page-specific admin panels & drawers
│   ├── lib/
│   │   ├── supabase/               # browser.ts, server.ts, middleware.ts
│   │   ├── validators.ts           # Zod schemas (https:// URL validation, forms)
│   │   └── mock-data.ts            # Temporary mock data for UI-first build
│   └── types/
│       └── portfolio.ts            # Shared TypeScript interfaces
├── tests/
│   ├── unit/                       # Vitest unit & component tests
│   └── e2e/                        # Playwright end-to-end tests
├── .env.example
├── next.config.ts
└── package.json
```

---

## Phase 0 — Project Initialization & Code Architecture

- [x] **0.1 Repository & Tooling Setup**
  - [x] Initialize Next.js (App Router) + TypeScript + Tailwind CSS project inside `portfolio/`
  - [x] Initialize Git repository, create `.gitignore` (ignore `.env*`, `node_modules`, `.next`)
  - [ ] Create GitHub remote repository and define branch convention (`main` for production, `feat/*` for features) *(pending user's GitHub remote URL)*
  - [x] Install core dependencies (`lucide-react`, `zod`, `@supabase/supabase-js`, `@supabase/ssr`)
- [x] **0.2 Design Tokens & Typography Configuration**
  - [x] Load `IBM Plex Sans` and `IBM Plex Mono` via `next/font/google` in root `layout.tsx`
  - [x] Add design tokens to `globals.css` (`#F8F7F4` bg, `#FFFFFF` surface, `#1C232B` text, `#52606D` muted, `#1D4ED8` primary, `#D9DEE5` border, radii tokens)
  - [x] Configure responsive container utility (`max-w-[1200px]`, fluid `clamp()` horizontal padding)
- [x] **0.3 Types, Validation & Environment Template**
  - [x] Create `src/types/portfolio.ts` matching `admin_panel_specification.md` JSON model (`GlobalSettings`, `Categories`, `Project`, `Division`)
  - [x] Create `src/lib/validators.ts` with `https://` URL validator and Contact Inquiry form schema
  - [ ] Create `.env.example` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_WEB3FORMS_KEY`) *(user to add manually — `.env*` files are restricted from automated editing)*
  - [x] Create `src/lib/mock-data.ts` with realistic sample Web Development and ERP/POS entries for Phases 2–3 UI build

---

## Phase 1 — Reusable Core Components & Global Shell

> Build and verify all shared components **before** assembling individual pages.

- [x] **1.1 Brand Identity & Visual Primitives**
  - [x] `Logo` component (brand wordmark `<Name>.` with `#1D4ED8` accent period, linked to `/`)
  - [x] `Button` component (variants: `primary-pill`, `outline-pill`, `ghost`, `icon-circle`, optional trailing arrow `→`, loading/disabled state)
  - [x] `Badge` / `Pill` component (variants: `highlight-name`, `mono-meter`, `category-tag`, `published`, `draft`, `warning`, `slot`)
  - [x] `Panel` / `Card` component (flat `#FFFFFF` surface, `1px solid #D9DEE5`, `12px`/`16px` radius, zero heavy shadows)
- [x] **1.2 Interactive & Feedback Primitives**
  - [x] Form controls: `Input`, `Textarea`, `Select`, `ToggleSwitch`, `FormField` (label + inline error message)
  - [x] `FileDropzone` component (drag-and-drop preview area for profile image & project mockups)
  - [x] `Modal` / `ConfirmDialog` component (for safe deletes & slot warnings)
  - [x] `SlideOverDrawer` component (for Admin Create/Edit Project form)
  - [x] `Toast` notification banner (success, warning, error)
  - [x] `EmptyState` component (clean centered `#FFFFFF` panel with optional action button)
- [x] **1.3 Public Global Shell**
  - [x] **Top Navigation Bar (`Navbar`)**
    - [x] Desktop single-row header (`76px–84px`): Logo left, nav links center (`Home`, `Projects`, `About Me`, `Contact Me`) with active `#1D4ED8` bottom underline, `Let's Talk →` pill CTA right
    - [x] Mobile navigation drawer (`< 768px`) with clean toggle button, links, and pill CTA
  - [x] **Minimal Footer (`Footer`)**
    - [x] Top hairline divider (`#D9DEE5`), copyright & dynamic year, compact nav links, contact details, and global social icon row (X, GitHub, LinkedIn)

---

## Phase 2 — Public Website Development (Page by Page)

> Build each page strictly from Section → Subsection using `mock-data.ts` first, verifying mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).

### 2.1 Home Page (`/`)
- [x] **Section A: Hero Section**
  - [x] *Sub A.1 — Completed Projects Meter:* Live monospace badge pill (e.g., `12+ COMPLETED PROJECTS`)
  - [x] *Sub A.2 — Headline & Positioning:* `I'm` + signature `#1D4ED8` pill-highlighted name badge + sentence: *“I build websites, ERP systems, and point-of-sale (POS) software for businesses.”*
  - [x] *Sub A.3 — Action Row:* Primary pill CTA (`View Projects →`) and secondary link (`Contact Me →`)
  - [x] *Sub A.4 — Social Icon Row:* Circular soft-tinted icon buttons (`X`, `GitHub`, `LinkedIn`, plus extra enabled links)
  - [x] *Sub A.5 — Profile Image Frame (Right Column):* Large oval/portrait crop (`~4:5`) with subtle outer hairline accent arc, clean edge
  - [x] *Sub A.6 — Responsive Stack:* Vertical stack below `900px` with balanced spacing
- [x] **Section B: Two Featured Completed Projects**
  - [x] *Sub B.1 — Section Header:* `FEATURED WORK` eyebrow (`IBM Plex Mono`) + concise heading
  - [x] *Sub B.2 — Featured Slots (`Slot 1`, `Slot 2`):* Spacious 2-column horizontal showcase bands
  - [x] *Sub B.3 — Rotating Screenshot Gallery:* Multi-image preview with previous/next controls or dot indicators
  - [x] *Sub B.4 — Project Details & Action Button:* Project name, concise description, and pill CTA (`Live Demo →` / `View Gallery →` / `Watch Walkthrough →`)

### 2.2 Projects Page (`/projects`)
- [x] **Section A: Heading Section**
  - [x] Eyebrow (`Selected Client Work`), Heading (`Projects built for real businesses.`), and description with generous whitespace below
- [x] **Section B: Division Toggle (Primary Tabs)**
  - [x] Strictly separated primary tabs: `Web Development` | `ERP / POS Systems`
  - [x] Switching tabs updates the list, swaps category sub-tabs, and resets pagination to Page 1
- [x] **Section C: Category Sub-Tabs (Filter Bar)**
  - [x] Always show `All` first, followed by division-specific dynamic categories (Web: `Online Business`, `Tech-related`, `Travel Agencies`, `Transport Agencies`, `Hotel-related`; ERP/POS: separate list)
  - [x] Horizontal scroll or clean wrap on mobile screens
- [x] **Section D: Horizontal Showcase Bands**
  - [x] *Sub D.1 — Row Layout:* Full-width stacked bands (no boxy card grids), `1px solid #D9DEE5` bottom hairline dividers
  - [x] *Sub D.2 — Left Column (Media Preview `~50–55%`):* Desktop/mobile mockup images or embedded video clip with clean media switcher
  - [x] *Sub D.3 — Right Column (Details `~45–50%`):* Category tag (`IBM Plex Mono`), project name, optional ERP/POS `Company / Client Name` & `CEO / Stakeholder Name(s)`, concise description, conditional `Live Demo →` / fallback buttons
  - [x] *Sub D.4 — Mobile Stack:* Media preview on top, project details underneath
- [x] **Section E: Pagination & Empty State**
  - [x] Client-side pagination (`3–5` projects per page), active pill in `#1D4ED8`, auto-reset to Page 1 on filter/division change
  - [x] Clean empty state when a category has zero published projects

### 2.3 About Me Page (`/about`)
- [x] **Section A: Professional Background**
  - [x] Clean editorial column (`max-w-[72ch]`) covering Software Engineer Intern at Codesight Global, UK LMS redesign/bug fixes, ERP for an incense management agency, and electrical engineering company website
- [x] **Section B: Engineering Approach (5-Step Staggered Capsules)**
  - [x] *Sub B.1 — Desktop Staggered Capsules:* 5 tall `border-radius: 9999px` vertical containers in wave alignment (`Discovery Call` center, `Direction & Preview` up, `Review & Feedback` down, `Refinements` up, `Final Handover` center)
  - [x] *Sub B.2 — Curved Dashed Connectors:* Background SVG curves (`#D9DEE5`, `z-index: 0`) connecting steps 1 → 5
  - [x] *Sub B.3 — Mobile/Tablet Layout (`< 1024px`):* Clean single vertical column without stagger offset, connected by vertical dashed line or even spacing
- [x] **Section C: Technical Experience — How I Help Your Business**
  - [x] 2×2 open grid for: Fast Mobile-Friendly Websites, Easy-to-Manage Admin Panels, Custom ERP & POS Systems, Reliable & Low-Cost Hosting
- [x] **Section D: Education**
  - [x] Vertical timeline list with monospace date ranges: Wayamba University of Sri Lanka (`2021 – 2025`) & AIMS Certificate (`2025`)

### 2.4 Contact Me Page (`/contact`)
- [x] **Section A: Heading Section**
  - [x] Eyebrow (`Contact`), Heading (`Let’s build something useful for your business.`), concise note with 24-hour response time
- [x] **Section B: Left Column — Direct Contact Info**
  - [x] Email (`mailto:` + copy-to-clipboard button), WhatsApp/Phone button, Location & Availability status pill (`Available for new projects`), global social icons
- [x] **Section C: Right Column — Inquiry Form (Web3Forms)**
  - [x] Fields: `Name`, `Email or WhatsApp Number`, `Project Type` dropdown (`Web Development`, `ERP / POS System`, `Admin Panel`, `Other`), `Message` textarea
  - [x] Full-pill `Send Message →` submit button wired to `https://api.web3forms.com/submit` via `fetch()` POST
  - [x] Loading / Disabled state, inline success confirmation, and inline error state preserving entered text

---

## Phase 3 — Admin Panel Frontend (`/admin`)

> Build the complete Admin UI using `mock-data.ts` first to validate workflows, guards, and forms before wiring Supabase.

### 3.1 Admin Shell & Authentication UI
- [x] **Login Page (`/admin/login`):** Clean centered `#FFFFFF` card with email/password fields, validation errors, and pill submit button
- [x] **Admin Layout:** Fixed left sidebar (`240px–260px`) with `ADMIN` badge, 5 nav items (`Overview`, `Home Controls`, `Projects`, `Categories`, `Social Links`), `View Live Site →` link, mobile collapsible drawer, and top workspace header bar

### 3.2 Overview Dashboard (`/admin`)
- [x] 3 flat KPI panels: Completed Project Meter (auto-sync/manual pill), Published vs. Draft count (`Web` vs `ERP/POS`), Featured Slots status (`2 / 2` or amber warning)
- [x] Quick-action pill buttons row (`Edit Home Profile`, `Add Web Project`, `Add ERP/POS Project`, `Update Socials`)

### 3.3 Home Page Controls (`/admin/home`)
- [x] **Profile Image Panel:** Oval live preview mirroring public Home hero + `FileDropzone` + `Alt Text / Framing Notes` input
- [x] **Featured Projects Manager (`Slot 1` & `Slot 2`):** Project selector/swap, screenshot thumbnail strip, editable short description & action link
- [x] **Featured Slot Guard Banner:** Inline amber warning if `> 2` projects are assigned to featured slots
- [x] **Completed Project Meter:** Bold monospace counter + `Auto-sync` / `Manual override` toggle & input

### 3.4 Projects CRUD Workspace (`/admin/projects`)
- [x] Division toggle tabs (`Web Development` | `ERP / POS Systems`) with strict data separation
- [x] Filter toolbar (Category dropdown, Status filter: `All` / `Published` / `Draft`, Search input, `+ New Project` pill CTA)
- [x] Sortable project list/table (thumbnail, name, category, client column for ERP/POS, featured slot chip, status pill, order number, Edit/Preview/Delete icons)
- [x] Create / Edit `SlideOverDrawer` form:
  - [x] Basic Info (Name, Category from active division, conditional ERP/POS Company & CEO/Stakeholder chips, Description)
  - [x] Media & Proof of Work (Multi-image uploader, sortable thumbnails, Video Clip URL, Fallback Gallery URL, Live Demo URL)
  - [x] Publishing & Placement (`Draft`/`Published` toggle, `Featured Home Slot` selector with guard, `Sort Order`)

### 3.5 Dynamic Categories Manager (`/admin/categories`)
- [x] Division toggle (`Web Development` | `ERP / POS Systems`)
- [x] Inline `+ Add Category` form, rename input, reorder handles, linked project count badge, hide/visibility toggle
- [x] Safe-delete warning modal prompting reassignment when a category still has projects

### 3.6 Global Social Media Links (`/admin/socials`)
- [x] Central rows for `X`, `GitHub`, `LinkedIn` with circular icon preview, `https://` URL input, and enable/disable toggle
- [x] Extensible `+ Add Social Link` button for extra links (with reorder/delete)
- [x] Floating bottom `Unsaved Changes` pill bar (`Discard` / `Save Changes`)

---

## Phase 4 — Backend Integration & Local Verification (Supabase)

- [ ] **4.1 Database Schema & Seed**
  - [ ] Create Supabase project (or local Supabase CLI instance) and write `supabase/migrations/001_initial_schema.sql`:
    - [ ] `global_settings` table (`profile_image_url`, `profile_image_alt`, `completed_projects_meter`, `meter_auto_sync`, `social_links` JSONB)
    - [ ] `categories` table (`id`, `division`, `name`, `sort_order`, `is_visible`)
    - [ ] `projects` table (`id`, `division`, `category_id`, `name`, `company_name`, `ceo_names` text[], `description`, `images` text[], `video_url`, `gallery_url`, `live_demo_url`, `featured_home_slot`, `published`, `sort_order`, timestamps)
  - [ ] Write `supabase/seed.sql` with initial divisions & categories
- [ ] **4.2 Authentication, RLS & Storage**
  - [ ] Create single admin owner user in Supabase Auth
  - [ ] Enable Row Level Security (RLS) on all tables: public `SELECT` on published/visible data only; authenticated admin-only `INSERT`/`UPDATE`/`DELETE`
  - [ ] Create Supabase Storage buckets (`profile`, `projects`) with public read & authenticated write policies
  - [ ] Add Next.js `middleware.ts` to protect `/admin/*` (redirect unauthenticated requests to `/admin/login`)
- [ ] **4.3 Wire Frontend ↔ Backend (Replace Mock Data)**
  - [ ] Connect Public Site Server Components to live Supabase queries (`Home`, `Projects`, `About Me`, `Contact Me` socials)
  - [ ] Connect Admin Panel forms, uploads, swaps, and CRUD actions to Supabase Server Actions / route handlers
  - [ ] Trigger `revalidatePath('/')`, `revalidatePath('/projects')`, and `revalidatePath('/contact')` after every admin mutation
  - [ ] Enforce Zod `https://` URL validation and Featured Slot Guard (`<= 2`) on the server side
- [ ] **4.4 Local End-to-End Smoke Verification**
  - [ ] Run locally (`npm run dev`), verify profile update, social link sync, category creation, Web & ERP/POS project CRUD, draft hiding, and featured slot swapping immediately reflect on the public site

---

## Phase 5 — Automated Testing Scripts

- [ ] **5.1 Unit & Component Tests (`Vitest` + `React Testing Library`)**
  - [ ] `validators.test.ts` — reject non-`https://` URLs, validate Contact Inquiry form fields
  - [ ] `featured-slots.test.ts` — verify Featured Slot Guard prevents/warns on `> 2` slots
  - [ ] `projects-filter.test.tsx` — verify division separation & pagination reset to Page 1 on tab/category switch
  - [ ] `safe-delete.test.ts` — verify deleting a category with assigned projects requires confirmation/reassignment
- [ ] **5.2 End-to-End Tests (`Playwright`)**
  - [ ] Public flows: Home → Projects tab switch → Category filter → Pagination → Contact form validation
  - [ ] Auth guard: Visiting `/admin` logged out redirects cleanly to `/admin/login`
  - [ ] Admin flows: Login → Create draft project (verify hidden publicly) → Publish project (verify visible publicly) → Delete test project

---

## Phase 6 — QA, Responsiveness, Accessibility & Security Audit

- [ ] **6.1 Cross-Device Responsiveness**
  - [ ] Test every public & admin route at `375px` (mobile), `768px` (tablet), `1024px` (small laptop), and `1280px+` (desktop)
  - [ ] Verify no horizontal overflow, smooth sub-tab scroll on mobile, staggered 5-step capsules collapsing cleanly below `1024px`
- [ ] **6.2 Performance & SEO**
  - [ ] Optimize images with `next/image` and configure `remotePatterns` for Supabase Storage
  - [ ] Add page `<title>`, meta descriptions, OpenGraph preview image, `sitemap.xml`, and `robots.txt`
  - [ ] Run Lighthouse audit targeting high Performance, Accessibility, Best Practices, and SEO scores
- [ ] **6.3 Security Checklist**
  - [ ] Confirm no secrets or service-role keys are exposed in client bundles or Git history
  - [ ] Verify RLS prevents anonymous mutations directly via the Supabase REST API
  - [ ] Confirm external links use `rel="noopener noreferrer"` and only `https://` URLs render

---

## Phase 7 — CI/CD Pipeline & Production Deployment (GitHub + Vercel)

- [ ] **7.1 GitHub Actions CI (`.github/workflows/ci.yml`)**
  - [ ] Run automatically on every Pull Request and push to `main`:
    1. `npm ci`
    2. `npm run lint`
    3. `npx tsc --noEmit`
    4. `npm run test` (Vitest)
    5. `npm run build`
- [ ] **7.2 Vercel Deployment**
  - [ ] Connect GitHub repository to Vercel (enable Preview Deployments for PRs and Production for `main`)
  - [ ] Add Production & Preview Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_WEB3FORMS_KEY`)
  - [ ] Configure Supabase Auth Redirect URLs for the live domain
  - [ ] Optional: attach custom domain & verify automatic SSL/HTTPS
- [ ] **7.3 Post-Launch Smoke Test**
  - [ ] Verify live `Home`, `Projects`, `About Me`, `Contact Me`, and `/admin` routes
  - [ ] Submit a real test message via Web3Forms and confirm inbox delivery
  - [ ] Update one setting via live Admin Panel and verify public site reflects it immediately

---

## Progress Tracker

| Phase | Description | Status |
| --- | --- | --- |
| Phase 0 | Project Initialization & Code Architecture | `[x] Complete` |
| Phase 1 | Reusable Core Components & Global Shell | `[x] Complete` |
| Phase 2 | Public Website Development (4 Pages) | `[x] Complete` |
| Phase 3 | Admin Panel Frontend (5 Sections + Login) | `[x] Complete` |
| Phase 4 | Backend Integration (Supabase Local → Sync) | `[ ] Pending` |
| Phase 5 | Automated Testing Scripts (Vitest + Playwright) | `[ ] Pending` |
| Phase 6 | QA, Responsiveness, Accessibility & Security | `[ ] Pending` |
| Phase 7 | CI/CD Pipeline & Deployment (GitHub + Vercel) | `[ ] Pending` |
