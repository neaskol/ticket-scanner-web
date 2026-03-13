# Ticket Scanner Web (Next.js) Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Clone the Flutter receipt scanner app as a Next.js web application, connected to the same Supabase v1 backend.

**Repository:** Separate Git repo at `/Users/neaskol/Projects/ticket-scanner-web/` (independent from Flutter repo).

**Architecture:** Next.js 15 App Router with route groups `(auth)` and `(app)`, Zustand for state, Tailwind CSS 4 with custom amber/bronze design tokens, `@supabase/ssr` for server-side auth cookies, middleware-based route guards.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS 4, Zustand, Recharts, next-intl, @supabase/ssr, ExcelJS, React Hook Form + Zod, Lucide React

---

## Phase 1: Project Setup & Foundation

### Task 1: Initialize Next.js Project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `.gitignore`
- Create: `.env.local`

**Step 1: Create project directory and Next.js app**

```bash
mkdir -p /Users/neaskol/Projects
cd /Users/neaskol/Projects
npx create-next-app@latest ticket-scanner-web \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-turbopack
```

**Step 2: Install core dependencies**

```bash
cd /Users/neaskol/Projects/ticket-scanner-web
npm install @supabase/supabase-js @supabase/ssr zustand recharts next-intl exceljs react-hook-form @hookform/resolvers zod lucide-react
npm install -D @types/node
```

**Step 3: Configure environment variables**

Create `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://dzimkeoigqvqqlrbpxlb.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6aW1rZW9pZ3F2cXFscmJweGxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc2NjI1NDksImV4cCI6MjA1MzIzODU0OX0.t0QL4_CWSX3cACa6RDHMa7xkXcNk_Kp9kqUAFjjsc1o
```

**Step 4: Commit**

```bash
git init
git add -A
git commit -m "chore: initialize Next.js project with dependencies"
```

---

### Task 1.5: Create CLAUDE.md Project Instructions

**Files:**
- Create: `CLAUDE.md`

**Step 1: Write CLAUDE.md at project root**

Write `CLAUDE.md`:
```markdown
# Ticket Scanner Web — Next.js

Clone web de l'app Flutter Ticket Scanner, connecte au meme backend Supabase v1.

## Stack technique

- **Framework** : Next.js 15 (App Router, SSR)
- **UI** : React 19 + TypeScript
- **Styling** : Tailwind CSS 4 (design system amber/bronze custom)
- **State** : Zustand
- **Charts** : Recharts
- **i18n** : Custom (FR/EN/ES), stocke dans localStorage
- **Auth & DB** : Supabase JS v2 (@supabase/ssr) — meme projet que l'app Flutter
- **Export** : ExcelJS (.xlsx)
- **Forms** : React Hook Form + Zod
- **Icons** : Lucide React
- **Deploy** : Vercel

## Supabase (backend partage avec Flutter)

- URL : `https://dzimkeoigqvqqlrbpxlb.supabase.co` (v1 production)
- Credentials dans `.env.local` (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY)
- NE JAMAIS modifier le schema DB, les Edge Functions, ou les RLS policies sans coordonner avec le repo Flutter
- Tables : `user_profiles`, `receipts`, `organizations`, `audit_logs`, `usage_logs`
- Storage bucket : `receipts` (path format: `{userId}/{timestamp}_{filename}`)
- Edge Functions : `analyze-receipt` (Mistral OCR + OpenAI), `admin-users` (gestion roles)

## Structure du projet

```
src/
├── app/
│   ├── (auth)/          # Routes publiques (login, signup, forgot-password, reset-password)
│   ├── (app)/           # Routes authentifiees avec nav (scanner, dashboard, manager, profile, admin)
│   ├── onboarding/      # Carrousel premiere connexion
│   └── layout.tsx       # Root layout (fonts, providers, theme)
├── components/
│   ├── ui/              # Primitifs (GlassCard, PageHeader, ThemeToggle, etc.)
│   ├── nav/             # Sidebar (desktop) + Bottom nav (mobile)
│   ├── scanner/         # Composants scanner
│   ├── dashboard/       # Composants dashboard
│   ├── manager/         # Composants manager
│   └── admin/           # Composants admin
├── lib/
│   ├── supabase/        # Client browser + server + middleware helper
│   ├── services/        # auth, scanner, dashboard, manager, admin, export
│   ├── stores/          # Zustand (auth, scanner, dashboard, manager, theme)
│   ├── i18n/            # Traductions FR/EN/ES
│   ├── types.ts         # Types TypeScript partages
│   └── utils/           # format, date, validators, image URL helper
└── middleware.ts         # Auth guards + role guards
```

## Design System — Amber/Bronze

- **Primary** : `#C27B42` / `#A0582D`
- **Background** : `#F8F4EF` (light) / `#0D0F14` (dark)
- **Typography** : Space Grotesk (headings, 700), DM Sans (body, 400-600)
- **Glass cards** : `backdrop-blur-xl`, `bg-white/70` (light) / `bg-[#1C1F27]/80` (dark)
- **Buttons** : 50px height, borderRadius 14px, gradient primary
- **Inputs** : borderRadius 14px, focus ring primary/40
- **Labels** : 10px, font-bold, tracking-[1.5px], uppercase

## Conventions

- **Langue UI** : Multi-langue FR/EN/ES (localStorage key: `language`, default: `fr`)
- **Theme** : Light/Dark (localStorage key: `theme`, class `dark` sur `<html>`)
- **Auth** : Cookies via @supabase/ssr, middleware verifie chaque requete
- **State** : Zustand stores (pas de Context API sauf providers racine)
- **Routes** : App Router avec route groups `(auth)` et `(app)`
- **Composants** : `"use client"` seulement quand necessaire (interactivite, hooks)

## Regles CRITIQUES

- NE JAMAIS casser les fonctionnalites existantes (TVA multiples, auth, uploads, dashboard)
- NE JAMAIS modifier le backend Supabase (DB, Edge Functions, RLS) — partage avec Flutter
- Tester apres chaque modification significative (`npm run build`)
- Les categories sont : alimentation, transport, loisirs, sante, logement, shopping, restaurant, services, autre
- Les images en DB sont des PATHS (`userId/123.jpg`), pas des URLs completes — convertir avec `getPublicImageUrl()`
- La pagination est 1-indexed, default 20 par page
- Les VAT details sont un tableau JSONB `[{rate, amount}]` — ne jamais stocker un seul taux

## Repo Flutter (source de verite)

Le code Flutter original est dans `/Users/neaskol/Downloads/Ticket V4/flutter_app/`.
Consulter ce code pour la logique metier exacte (queries Supabase, transformations, validations).
```

**Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md project instructions"
```

---

### Task 2: Tailwind Design System — Amber/Bronze Tokens

**Files:**
- Modify: `tailwind.config.ts`
- Create: `src/app/globals.css`

**Step 1: Configure Tailwind with design tokens**

Write `tailwind.config.ts`:
```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#C27B42", dark: "#A0582D" },
        bg: {
          light: "#F8F4EF",
          "light-mid": "#EDE5DA",
          "light-end": "#E4D9CC",
          dark: "#0D0F14",
          "dark-mid": "#151820",
          "dark-end": "#1A1D25",
        },
        text: {
          "primary-light": "#1A1714",
          "secondary-light": "#4A453F",
          "light-light": "#645C54",
          "primary-dark": "#E8E4DF",
          "secondary-dark": "#A9A29A",
          "light-dark": "#8A827A",
        },
        card: {
          light: "rgba(255, 255, 255, 0.72)",
          dark: "rgba(28, 31, 39, 0.82)",
        },
        success: { DEFAULT: "#3D8B5F", dark: "#4CAF6A" },
        error: { DEFAULT: "#C44536", dark: "#E05A4B" },
        warning: "#D4A15E",
        info: { DEFAULT: "#3A7CA5", dark: "#5A9CC5" },
        "export-green": "#228B22",
        stone: { muted: "#78716c", border: "#e7e5e4" },
        category: {
          alimentation: "#4CAF50",
          transport: "#2196F3",
          loisirs: "#9C27B0",
          sante: "#E91E63",
          logement: "#FF9800",
          shopping: "#00BCD4",
          restaurant: "#FF5722",
          services: "#607D8B",
          autre: "#9E9E9E",
        },
      },
      fontFamily: {
        heading: ["Space Grotesk", "sans-serif"],
        body: ["DM Sans", "sans-serif"],
      },
      backdropBlur: {
        xl: "20px",
      },
    },
  },
  plugins: [],
};

export default config;
```

**Step 2: Write global CSS with glass utilities**

Write `src/app/globals.css`:
```css
@import "tailwindcss";

@layer base {
  body {
    font-family: "DM Sans", sans-serif;
  }

  .bg-gradient-light {
    background: linear-gradient(135deg, #F8F4EF 0%, #EDE5DA 50%, #E4D9CC 100%);
  }

  .bg-gradient-dark {
    background: linear-gradient(135deg, #0D0F14 0%, #151820 50%, #1A1D25 100%);
  }
}

@layer components {
  .glass-card {
    @apply bg-white/70 dark:bg-[#1C1F27]/80
           backdrop-blur-xl
           border border-black/[0.08] dark:border-white/[0.07]
           rounded-2xl
           shadow-[0_8px_32px_rgba(26,23,20,0.06)]
           dark:shadow-[0_8px_32px_rgba(0,0,0,0.25)];
  }

  .btn-primary {
    @apply bg-gradient-to-br from-primary to-primary-dark
           text-white font-bold text-[15px]
           h-[50px] rounded-[14px]
           shadow-[0_6px_16px_rgba(194,123,66,0.25)]
           hover:shadow-[0_8px_20px_rgba(194,123,66,0.35)]
           transition-shadow duration-200
           disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply bg-white/90 dark:bg-white/[0.06]
           border border-stone-border dark:border-white/10
           text-text-primary-light dark:text-text-primary-dark
           font-semibold text-[15px]
           h-[50px] rounded-[14px]
           hover:bg-white dark:hover:bg-white/10
           transition-colors duration-200;
  }

  .input-field {
    @apply w-full bg-white/90 dark:bg-white/[0.06]
           border border-stone-border/80 dark:border-white/10
           rounded-[14px] px-4 py-3.5
           text-sm text-text-primary-light dark:text-text-primary-dark
           placeholder:text-text-primary-light/50 dark:placeholder:text-text-primary-dark/50
           focus:outline-none focus:ring-1.5 focus:ring-primary/40
           transition-colors duration-200;
  }

  .label-uppercase {
    @apply text-[10px] font-bold tracking-[1.5px] uppercase
           text-text-primary-light/50 dark:text-text-primary-dark/50;
  }

  .title-page {
    @apply font-heading text-sm font-extrabold tracking-[3px] uppercase
           text-text-primary-light dark:text-text-primary-dark;
  }
}
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add Tailwind amber/bronze design tokens and glass utilities"
```

---

### Task 3: Supabase Client Setup (Browser + Server)

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`

**Step 1: Browser client**

Write `src/lib/supabase/client.ts`:
```typescript
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

**Step 2: Server client**

Write `src/lib/supabase/server.ts`:
```typescript
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createServerSupabaseClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from Server Component — ignore
          }
        },
      },
    }
  );
}
```

**Step 3: Middleware helper**

Write `src/lib/supabase/middleware.ts`:
```typescript
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const publicRoutes = ["/login", "/signup", "/forgot-password", "/reset-password"];
  const pathname = request.nextUrl.pathname;

  // Not authenticated — redirect to login (unless on public route)
  if (!user && !publicRoutes.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Authenticated — redirect away from auth routes
  if (user && publicRoutes.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/scanner";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
```

**Step 4: Create root middleware**

Write `src/middleware.ts`:
```typescript
import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

**Step 5: Commit**

```bash
git add -A && git commit -m "feat: add Supabase client setup (browser + server + middleware)"
```

---

### Task 4: TypeScript Types & Models

**Files:**
- Create: `src/lib/types.ts`

**Step 1: Write all shared types**

Write `src/lib/types.ts`:
```typescript
// ─── User & Auth ───

export type UserRole = "user" | "manager" | "super_admin";

export interface UserProfile {
  id: string;
  full_name: string;
  role: UserRole;
  organization_id: string | null;
  default_currency: string;
  default_language: string;
  is_premium: boolean;
  premium_until: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email: string;
  profile: UserProfile | null;
}

// ─── Receipts ───

export interface VatDetail {
  rate: string;
  amount: string;
}

export interface Receipt {
  id: string;
  user_id: string;
  organization_id: string | null;
  store_name: string | null;
  invoice_date: string | null;
  total_amount: number | null;
  vat_amount: number | null;
  vat_percentage: number | null;
  currency: string;
  category: string;
  vat_details: VatDetail[] | null;
  image_url: string | null;
  created_at: string;
  user_profiles?: { full_name: string } | null;
}

export interface ReceiptInsert {
  user_id: string;
  store_name: string;
  invoice_date: string | null;
  total_amount: number | null;
  vat_amount: number | null;
  vat_percentage: number | null;
  currency: string;
  category: string;
  vat_details: VatDetail[];
  image_url: string | null;
}

// ─── Edge Function Response ───

export interface AnalysisResponse {
  companyName: string;
  invoiceDate: string;
  totalCost: string;
  currency: string;
  category: string;
  vatDetails: VatDetail[];
}

// ─── Dashboard ───

export type SortColumn = "created" | "date" | "amount" | "store";

export interface DashboardFilters {
  search: string;
  category: string | null;
  store: string | null;
  dateStart: string | null;
  dateEnd: string | null;
  minAmount: number | null;
  maxAmount: number | null;
  sortColumn: SortColumn;
  sortAscending: boolean;
  page: number;
  perPage: number;
  currencyFilter: string | null;
}

export interface DashboardStats {
  totalReceipts: number;
  totalByurrency: Record<string, number>;
  monthByurrency: Record<string, number>;
}

// ─── Manager ───

export interface OrgStats {
  totalReceipts: number;
  totalSpending: Record<string, number>;
  employeeCount: number;
  monthReceipts: number;
  monthSpending: Record<string, number>;
}

export interface EmployeeWithStats {
  id: string;
  name: string;
  role: UserRole;
  receiptCount: number;
  totalSpent: number;
  currency: string;
}

// ─── Admin ───

export interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
  organizationId: string | null;
  organizationName: string | null;
}

export interface Organization {
  id: string;
  name: string;
  invite_code: string;
  created_at: string;
}

// ─── Constants ───

export const CATEGORIES = [
  "alimentation", "transport", "loisirs", "sante",
  "logement", "shopping", "restaurant", "services", "autre",
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CURRENCIES: Record<string, string> = {
  EUR: "€",
  MGA: "Ar",
  USD: "$",
  GBP: "£",
  ILS: "₪",
  TRY: "₺",
  CHF: "CHF",
  CAD: "CA$",
  MAD: "MAD",
  XOF: "CFA",
};

export const CATEGORY_COLORS: Record<string, string> = {
  alimentation: "#4CAF50",
  transport: "#2196F3",
  loisirs: "#9C27B0",
  sante: "#E91E63",
  logement: "#FF9800",
  shopping: "#00BCD4",
  restaurant: "#FF5722",
  services: "#607D8B",
  autre: "#9E9E9E",
};
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add TypeScript types matching Flutter models"
```

---

### Task 5: Internationalization (i18n) Setup

**Files:**
- Create: `src/lib/i18n/translations.ts`
- Create: `src/lib/i18n/index.ts`

**Step 1: Create translations file**

Port all keys from `flutter_app/lib/core/i18n/translations.dart` into a TypeScript object.

Read the Flutter translations file completely, then write `src/lib/i18n/translations.ts` with the exact same keys and values structured as:

```typescript
export const translations: Record<string, Record<string, string>> = {
  fr: {
    loading: "Chargement...",
    logout: "Deconnexion",
    // ... ALL keys from Flutter translations
  },
  en: {
    loading: "Loading...",
    logout: "Logout",
    // ... ALL keys
  },
  es: {
    loading: "Cargando...",
    logout: "Cerrar sesion",
    // ... ALL keys
  },
};
```

**Step 2: Create i18n helper**

Write `src/lib/i18n/index.ts`:
```typescript
import { translations } from "./translations";

export type Locale = "fr" | "en" | "es";

export const SUPPORTED_LOCALES: Locale[] = ["fr", "en", "es"];

export function t(key: string, locale: Locale = "fr"): string {
  return translations[locale]?.[key] ?? translations.fr?.[key] ?? key;
}

export function getLocaleFromStorage(): Locale {
  if (typeof window === "undefined") return "fr";
  const saved = localStorage.getItem("language");
  if (saved && SUPPORTED_LOCALES.includes(saved as Locale)) return saved as Locale;
  return "fr";
}

export function setLocaleToStorage(locale: Locale): void {
  localStorage.setItem("language", locale);
}
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add i18n translations (FR/EN/ES) ported from Flutter"
```

---

### Task 6: Theme Provider (Light/Dark Mode)

**Files:**
- Create: `src/lib/stores/theme-store.ts`
- Create: `src/components/providers.tsx`

**Step 1: Create theme store**

Write `src/lib/stores/theme-store.ts`:
```typescript
import { create } from "zustand";

type ThemeMode = "light" | "dark";

interface ThemeStore {
  mode: ThemeMode;
  toggle: () => void;
  setMode: (mode: ThemeMode) => void;
  init: () => void;
}

export const useThemeStore = create<ThemeStore>((set) => ({
  mode: "light",
  toggle: () =>
    set((state) => {
      const next = state.mode === "light" ? "dark" : "light";
      localStorage.setItem("theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return { mode: next };
    }),
  setMode: (mode) => {
    localStorage.setItem("theme", mode);
    document.documentElement.classList.toggle("dark", mode === "dark");
    set({ mode });
  },
  init: () => {
    const saved = localStorage.getItem("theme") as ThemeMode | null;
    const mode = saved ?? "light";
    document.documentElement.classList.toggle("dark", mode === "dark");
    set({ mode });
  },
}));
```

**Step 2: Create providers wrapper**

Write `src/components/providers.tsx`:
```typescript
"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/lib/stores/theme-store";

export function Providers({ children }: { children: React.ReactNode }) {
  const init = useThemeStore((s) => s.init);

  useEffect(() => {
    init();
  }, [init]);

  return <>{children}</>;
}
```

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add theme store with light/dark mode toggle"
```

---

### Task 7: Shared UI Components

**Files:**
- Create: `src/components/ui/glass-card.tsx`
- Create: `src/components/ui/page-header.tsx`
- Create: `src/components/ui/theme-toggle.tsx`
- Create: `src/components/ui/password-strength-bar.tsx`
- Create: `src/components/ui/category-badge.tsx`
- Create: `src/components/ui/loading-skeleton.tsx`
- Create: `src/components/ui/toast.tsx`

**Step 1: Create each component**

These are the primitive UI components reused across all pages. Each one maps directly to a Flutter widget:

- `GlassCard`: Styled container with glass effect (`glass-card` class)
- `PageHeader`: Title bar with "TITLE" uppercase text + optional theme toggle (32x32 circle)
- `ThemeToggle`: Sun/Moon icon button (32x32 circle, switches `useThemeStore`)
- `PasswordStrengthBar`: 4-segment colored bar (like Flutter's `PasswordStrengthBar`)
- `CategoryBadge`: Colored circle (42x42) with category icon
- `LoadingSkeleton`: Animated shimmer placeholder
- `Toast`: Bottom notification (success/error) with auto-dismiss (3s)

Follow the exact measurements from the Flutter UI analysis:
- Button heights: 48-50px
- Border radius: 14px (inputs/buttons), 18-24px (cards)
- Font sizes: titles 14px, labels 10px, body 14px, values 15-20px
- Spacing: padding 16-20px, gaps 10-12px

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add shared UI components (GlassCard, PageHeader, ThemeToggle, etc.)"
```

---

### Task 8: Root Layout & Fonts

**Files:**
- Modify: `src/app/layout.tsx`

**Step 1: Configure root layout with fonts and providers**

Write `src/app/layout.tsx`:
```typescript
import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  weight: ["700"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Ticket Scanner",
  description: "Scan and manage your receipts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${spaceGrotesk.variable} ${dmSans.variable} font-body
          bg-gradient-light dark:bg-gradient-dark
          text-text-primary-light dark:text-text-primary-dark
          min-h-screen`}
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: configure root layout with Space Grotesk + DM Sans fonts"
```

---

## Phase 2: Authentication

### Task 9: Auth Store (Zustand)

**Files:**
- Create: `src/lib/stores/auth-store.ts`
- Create: `src/lib/services/auth-service.ts`

**Step 1: Auth service**

Write `src/lib/services/auth-service.ts` with functions:
- `signIn(email, password)` — `supabase.auth.signInWithPassword()`
- `signUp(email, password, fullName, orgChoice)` — `supabase.auth.signUp()` with metadata
- `signOut()` — `supabase.auth.signOut()`
- `resetPassword(email)` — `supabase.auth.resetPasswordForEmail()`
- `updatePassword(newPassword)` — `supabase.auth.updateUser()`
- `getProfile(userId)` — `supabase.from('user_profiles').select().eq('id', userId).maybeSingle()`
- `updateProfile(userId, data)` — `supabase.from('user_profiles').update(data).eq('id', userId)`
- `getUserStats(userId)` — fetch receipt counts/totals

All functions use `createClient()` from browser client.

**Step 2: Auth store**

Write `src/lib/stores/auth-store.ts` with Zustand:
- State: `user`, `profile`, `loading`, `error`
- Computed: `isAuthenticated`, `isAdmin`, `isManager`, `avatarUrl`
- Actions: `signIn`, `signUp`, `signOut`, `refreshProfile`, `initAuth`
- `initAuth()`: listen to `supabase.auth.onAuthStateChange()`, fetch profile on SIGNED_IN

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add auth service and Zustand auth store"
```

---

### Task 10: Login Page

**Files:**
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`

**Step 1: Auth layout**

Centered container (max-width 380px), gradient background, no nav bar.

**Step 2: Login page**

Clone the Flutter `LoginScreen` exactly:
- Glass card container (borderRadius 24)
- Header: theme toggle (top-right), "LOGIN" title, "SECURE SESSION" badge
- Form: email input, password input (visibility toggle), "Forgot password?" link
- Sign In button (gradient, 50px height)
- "No account? Sign up" link
- Footer: "BANK-LEVEL SECURITY" badge

Use React Hook Form + Zod for validation. Call `authStore.signIn()` on submit.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add login page with glass card UI"
```

---

### Task 11: Signup Page

**Files:**
- Create: `src/app/(auth)/signup/page.tsx`

**Step 1: Signup page**

Clone Flutter `SignupScreen`:
- Back button (top-left), "SIGNUP" title, "NEW ACCOUNT" badge
- Fields: Full Name, Email, Password + strength bar, Confirm Password
- Organization choice: 3-pill toggle (Join existing / Create new / Personal use)
  - Conditional fields: invite code input OR org name input
- Sign Up button (gradient)
- Footer: "DATA PROTECTION" text

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add signup page with org choice selector"
```

---

### Task 12: Password Reset Pages

**Files:**
- Create: `src/app/(auth)/forgot-password/page.tsx`
- Create: `src/app/(auth)/reset-password/page.tsx`

**Step 1: Forgot password page**

Email input + submit button. Calls `supabase.auth.resetPasswordForEmail()`.

**Step 2: Reset password page**

New password + confirm password fields. Reads token from URL hash/params. Calls `supabase.auth.updateUser()`.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add forgot-password and reset-password pages"
```

---

## Phase 3: App Shell & Navigation

### Task 13: App Layout with Sidebar/Bottom Nav

**Files:**
- Create: `src/app/(app)/layout.tsx`
- Create: `src/components/nav/sidebar.tsx`
- Create: `src/components/nav/bottom-nav.tsx`

**Step 1: App layout**

Server component that checks auth, then renders client layout with nav.

**Step 2: Sidebar (desktop)**

Vertical nav for screens >= 768px:
- Scanner, Dashboard, Manager (if manager), Profile
- Admin link (if super_admin)
- Icons from Lucide: `ScanLine`, `BarChart3`, `Users`, `User`, `Shield`

**Step 3: Bottom nav (mobile)**

Horizontal nav for screens < 768px:
- Same items as Flutter `BottomNavShell`
- Active indicator: primary color pill behind icon
- 3 tabs (user) or 4 tabs (manager)

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add app layout with responsive sidebar and bottom nav"
```

---

### Task 14: Role-Based Route Guards

**Files:**
- Modify: `src/lib/supabase/middleware.ts`

**Step 1: Add role guards**

Extend the middleware to fetch `user_profiles.role` and enforce:
- `/admin` and `/admin/audit` → requires `super_admin`
- `/manager` → requires `manager` or `super_admin`
- Other routes → any authenticated user

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add role-based route guards in middleware"
```

---

## Phase 4: Scanner Feature

### Task 15: Scanner Service

**Files:**
- Create: `src/lib/services/scanner-service.ts`

**Step 1: Write scanner service**

Functions:
- `analyzeReceipt(base64: string, type: string)` — call Edge Function `analyze-receipt`
- `uploadImage(userId: string, file: File)` — upload to Supabase Storage bucket `receipts`
- `saveReceipt(data: ReceiptInsert)` — insert into `receipts` table
- `processImage(file: File)` — resize to max 1024px, compress JPEG 70%, return base64

Image processing: use HTML Canvas API for resize/compress (no external library needed).

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add scanner service with Edge Function call and image processing"
```

---

### Task 16: Scanner Store (Zustand)

**Files:**
- Create: `src/lib/stores/scanner-store.ts`

**Step 1: Write scanner store**

States: `idle | preview | analyzing | results | saving`

Actions:
- `setFile(file)` — preview phase
- `analyze()` — calls service, transitions through phases
- `updateField(key, value)` — edit results
- `save()` — upload image + save receipt
- `reset()` — back to idle

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add scanner Zustand store with phase state machine"
```

---

### Task 17: Scanner Page

**Files:**
- Create: `src/app/(app)/scanner/page.tsx`
- Create: `src/components/scanner/capture-buttons.tsx`
- Create: `src/components/scanner/image-preview.tsx`
- Create: `src/components/scanner/analysis-stepper.tsx`
- Create: `src/components/scanner/receipt-results.tsx`
- Create: `src/components/scanner/vat-details-editor.tsx`
- Create: `src/components/scanner/category-selector.tsx`

**Step 1: Create each component matching Flutter UI**

- `CaptureButtons`: Camera button (uses `<input capture="environment">`) + Upload button
- `ImagePreview`: Image display with rotation buttons + "Analyze" button
- `AnalysisStepper`: Step indicators, elapsed time, progress animation
- `ReceiptResults`: Editable form (store, date, total, VAT, category) with edit/read modes
- `VatDetailsEditor`: Multi-rate VAT editing (add/remove rates)
- `CategorySelector`: Icon grid with all 9 categories

Step indicators: 4 dots (24px active width, 8px inactive, primary color).

**Step 2: Create scanner page**

Switches component based on scanner store phase. Centered card (maxWidth 500px).

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add scanner page with full analysis workflow"
```

---

## Phase 5: Dashboard Feature

### Task 18: Dashboard Service

**Files:**
- Create: `src/lib/services/dashboard-service.ts`

**Step 1: Write dashboard service**

Functions (matching Flutter `DashboardService`):
- `fetchAllReceipts(userId)` — lightweight query for stats/charts
- `fetchFilteredReceipts(userId, filters)` — paginated + filtered
- `fetchStoreNames(userId)` — distinct store names for filter dropdown
- `getSignedImageUrl(path)` — signed URL (1h)
- `deleteReceipt(id)` — delete from `receipts` table
- `updateReceipt(id, data)` — update receipt fields

Same exact Supabase queries as Flutter service.

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add dashboard service with Supabase queries"
```

---

### Task 19: Dashboard Store

**Files:**
- Create: `src/lib/stores/dashboard-store.ts`

**Step 1: Write dashboard store**

State:
- `receipts`, `filteredReceipts`, `stats`, `storeNames`
- `filters` (DashboardFilters)
- `loading`, `error`
- `totalCount`, `totalPages`

Actions:
- `fetchData()` — fetch all receipts + compute stats
- `fetchFiltered()` — fetch with current filters
- `setFilter(key, value)` — update filter + refetch
- `setPage(page)` — paginate
- `deleteReceipt(id)` — delete + refetch
- `computeStats(receipts)` — aggregate totals by currency, month totals
- `computeChartData(receipts, currencyFilter)` — monthly/category/store chart data

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add dashboard Zustand store with filters and pagination"
```

---

### Task 20: Dashboard Page

**Files:**
- Create: `src/app/(app)/dashboard/page.tsx`
- Create: `src/components/dashboard/stats-bar.tsx`
- Create: `src/components/dashboard/charts-section.tsx`
- Create: `src/components/dashboard/monthly-chart.tsx`
- Create: `src/components/dashboard/category-donut.tsx`
- Create: `src/components/dashboard/store-donut.tsx`
- Create: `src/components/dashboard/filter-bar.tsx`
- Create: `src/components/dashboard/receipt-card.tsx`
- Create: `src/components/dashboard/receipt-edit-sheet.tsx`
- Create: `src/components/dashboard/pagination-bar.tsx`
- Create: `src/components/dashboard/image-viewer-modal.tsx`

**Step 1: Build each component**

Match Flutter UI exactly:
- `StatsBar`: 3 horizontal cards (Total Count, Total Amount, Month Amount) with multi-currency display
- `MonthlyChart`: Recharts `BarChart` (last 6 months)
- `CategoryDonut`: Recharts `PieChart` with category colors
- `StoreDonut`: Recharts `PieChart` (top 5 + others)
- `FilterBar`: Search input + date range picker + store dropdown + category pills + sort dropdown
- `ReceiptCard`: Store name, date (with warnings), amount, VAT details, photo link, edit/delete buttons
- `ReceiptEditSheet`: Modal/drawer with editable form (same fields as scanner results)
- `PaginationBar`: Page numbers + prev/next buttons
- `ImageViewerModal`: Full-screen image display (uses signed URL)

**Step 2: Excel export button**

FAB-style button (bottom-right fixed): green (#217346), table_chart icon + "Excel" text.
Uses `ExcelJS` to generate .xlsx with columns matching Flutter export.

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add dashboard page with stats, charts, filters, and receipt list"
```

---

### Task 21: Excel Export Service

**Files:**
- Create: `src/lib/services/export-service.ts`

**Step 1: Write export service**

Using ExcelJS:
- Create workbook with styled header row
- Columns: Date, Store, Category (translated), Total, Currency, VAT Rate, VAT Amount, Photo (signed URL)
- If manager view: add "User" column
- Multi-VAT formatting: "20%:50.00; 5.5%:10.00"
- Download as `tickets_export_YYYY-MM-DD.xlsx`

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Excel export service with ExcelJS"
```

---

## Phase 6: Profile Feature

### Task 22: Profile Page

**Files:**
- Create: `src/app/(app)/profile/page.tsx`

**Step 1: Build profile page**

Clone Flutter `ProfileScreen` sections:
1. Avatar circle (80x80) with initials + name + email + role badge + "Member since"
2. Stats grid (2x2): Total receipts, Today's scans, Month amount, Total amount
3. [Manager only] Invite code card with copy button
4. Personal info card: Full Name (editable) + Email (disabled) + Save button
5. Preferences card: Language dropdown (FR/EN/ES with flags) + Currency dropdown + Save button
6. Security card: New password + confirm password + strength bar + "Change Password" button
7. Danger zone: Logout button (error border, transparent bg)

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add profile page with settings, stats, and password change"
```

---

## Phase 7: Manager Feature

### Task 23: Manager Service & Store

**Files:**
- Create: `src/lib/services/manager-service.ts`
- Create: `src/lib/stores/manager-store.ts`

**Step 1: Manager service**

Functions (matching Flutter `ManagerService`):
- `fetchOrgStats(orgId)` — aggregate receipts for org
- `fetchEmployees(orgId)` — profiles + receipt stats per user
- `fetchOrgReceipts(orgId, filters)` — paginated org receipts with employee names
- `updateEmployeeRole(userId, newRole)` — call `admin-users` Edge Function
- `removeFromOrg(userId)` — call `admin-users` Edge Function
- `regenerateInviteCode()` — call `admin-users` Edge Function

**Step 2: Manager store**

State: `orgStats`, `employees`, `orgReceipts`, `selectedEmployee`, `currencyFilter`, `loading`
Actions: `fetchAll()`, `selectEmployee(id)`, `clearSelection()`, `setCurrencyFilter(c)`

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add manager service and store"
```

---

### Task 24: Manager Dashboard Page

**Files:**
- Create: `src/app/(app)/manager/page.tsx`
- Create: `src/components/manager/org-stat-cards.tsx`
- Create: `src/components/manager/employee-list.tsx`
- Create: `src/components/manager/employee-spending-chart.tsx`
- Create: `src/components/manager/org-receipt-list.tsx`

**Step 1: Build each component**

- `OrgStatCards`: 2x2 grid (Team Size, Total Spending, Month Spending, Avg per Employee)
- `EmployeeList`: Cards with avatar, name, role badge, spending, actions (role toggle, remove)
- `EmployeeSpendingChart`: Recharts horizontal `BarChart` (top 10 employees)
- `OrgReceiptList`: Same as dashboard receipt list but with employee names

**Step 2: Manager page layout**

- Header: "MANAGER DASHBOARD"
- Invite code card (with regenerate button)
- Currency filter pills
- Stat cards
- Employee spending chart
- Employee list (with detail view on click)
- Org receipt list

**Step 3: Commit**

```bash
git add -A && git commit -m "feat: add manager dashboard with team stats and employee management"
```

---

## Phase 8: Admin Feature

### Task 25: Admin Service & Page

**Files:**
- Create: `src/lib/services/admin-service.ts`
- Create: `src/app/(app)/admin/page.tsx`
- Create: `src/app/(app)/admin/audit/page.tsx`
- Create: `src/components/admin/user-list-tile.tsx`
- Create: `src/components/admin/role-picker-sheet.tsx`

**Step 1: Admin service**

Functions:
- `listUsers()` — call `admin-users` Edge Function with action `list-users`
- `updateUser(userId, role, orgId)` — call with action `update-user`
- `deleteUser(userId)` — call with action `delete-user`
- `fetchAuditLogs(filters)` — query `audit_logs` table

**Step 2: Admin page**

- Header: "Admin Panel" + Audit history button
- Stats: Total Users, Total Admins
- User list: Avatar, name, email, role badge, org, created date, actions (role change, delete)
- Role picker: Modal with radio buttons (user/manager/super_admin) + org dropdown
- Delete: Double confirmation dialog

**Step 3: Audit log page**

- Filterable list of audit entries (action, user, target, timestamp)
- Filter by event type

**Step 4: Commit**

```bash
git add -A && git commit -m "feat: add admin panel with user management and audit logs"
```

---

## Phase 9: Onboarding

### Task 26: Onboarding Page

**Files:**
- Create: `src/app/onboarding/page.tsx`

**Step 1: Build onboarding carousel**

5 slides with CSS transitions or Framer Motion:
1. Welcome
2. Scan
3. Dashboard
4. Export
5. Team

- Dot indicators (bottom)
- Skip button (top-right)
- "Get Started" shimmer button on final slide
- Saves `hasSeenOnboarding` to localStorage
- Redirects to `/scanner` on completion

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add 5-slide onboarding carousel"
```

---

## Phase 10: Utilities & Polish

### Task 27: Utility Functions

**Files:**
- Create: `src/lib/utils/format.ts`
- Create: `src/lib/utils/date.ts`
- Create: `src/lib/utils/validators.ts`

**Step 1: Port utility functions from Flutter**

`format.ts`:
- `formatNumber(value, locale)` — 123.45 → "123,45" (FR) or "123.45" (EN)
- `getCurrencySymbol(code)` — EUR → €
- `formatAmount(amount, currency, locale)` — "123,45 €"

`date.ts`:
- `formatDate(dateStr, locale)` — YYYY-MM-DD → DD/MM/YYYY (FR) or MM/DD/YYYY (EN)
- `isDateSuspicious(dateStr)` — true if future or > 6 months old
- `startOfMonth()`, `startOfDay()` — for stats filtering

`validators.ts`:
- `validateEmail(email)` — regex
- `getPasswordStrength(password)` — returns 0-4 score
- `validateAmount(value)` — positive number

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add utility functions (format, date, validators)"
```

---

### Task 28: Supabase Image URL Helper

**Files:**
- Create: `src/lib/utils/image.ts`

**Step 1: Write image URL conversion**

```typescript
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;

export function getPublicImageUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/receipts/${path}`;
}
```

**Step 2: Commit**

```bash
git add -A && git commit -m "feat: add Supabase image URL helper"
```

---

### Task 29: Final Integration & Testing

**Files:**
- Modify: various files for integration

**Step 1: Verify all routes work**

```bash
cd /Users/neaskol/Projects/ticket-scanner-web
npm run build
```

Fix any TypeScript or build errors.

**Step 2: Test locally**

```bash
npm run dev
```

Verify:
- [ ] Login page loads with glass card UI
- [ ] Signup with org choice works
- [ ] Auth redirects work (middleware)
- [ ] Scanner uploads and analyzes
- [ ] Dashboard shows stats, charts, and receipt list
- [ ] Filters and pagination work
- [ ] Excel export downloads
- [ ] Profile edit and password change
- [ ] Manager dashboard (if manager role)
- [ ] Admin panel (if super_admin role)
- [ ] Dark mode toggle persists
- [ ] Language switch works
- [ ] Responsive layout (mobile sidebar → bottom nav)

**Step 3: Final commit**

```bash
git add -A && git commit -m "feat: complete Ticket Scanner web app — all features integrated"
```

---

## Summary

| Phase | Tasks | Description |
|-------|-------|-------------|
| 1 | Tasks 1-8 | Project setup, Tailwind, Supabase, types, i18n, theme, UI components, layout |
| 2 | Tasks 9-12 | Auth (store, login, signup, password reset) |
| 3 | Tasks 13-14 | App shell, nav, role guards |
| 4 | Tasks 15-17 | Scanner (service, store, page) |
| 5 | Tasks 18-21 | Dashboard (service, store, page, Excel export) |
| 6 | Task 22 | Profile page |
| 7 | Tasks 23-24 | Manager (service, store, page) |
| 8 | Task 25 | Admin (service, pages) |
| 9 | Task 26 | Onboarding carousel |
| 10 | Tasks 27-29 | Utilities, image URLs, integration testing |

**Total: 29 tasks across 10 phases**
