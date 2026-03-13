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
