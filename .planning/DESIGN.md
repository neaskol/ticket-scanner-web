# Ticket Scanner Web — Next.js Clone

**Date:** 2026-03-13
**Status:** Approved
**Objective:** Clone complet de l'app Flutter en version web, connecté au même backend Supabase v1.

## Stack technique

| Couche | Choix | Justification |
|--------|-------|---------------|
| Framework | Next.js 15 (App Router) | SSR, middleware auth, routes API si besoin |
| UI | React 19 + TypeScript | Ecosysteme web natif |
| Styling | Tailwind CSS 4 | Rapide, utility-first, glassmorphism custom |
| State | Zustand | Leger (~1KB), API simple, remplace Riverpod |
| Charts | Recharts | React-natif, memes types de charts que fl_chart |
| i18n | next-intl | Integration Next.js native, SSR-compatible |
| Auth | Supabase JS v2 (@supabase/ssr) | Meme backend, auth cookies cote serveur |
| Export | ExcelJS | Remplace le package `excel` Dart |
| Forms | React Hook Form + Zod | Validation typee |
| Icons | Lucide React | Remplace Font Awesome (plus leger, tree-shakable) |
| Deploy | Vercel | Gratuit, deploiement auto via Git |

## Architecture

```
ticket-scanner-web/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── (auth)/             # Routes auth (login, signup, forgot-password, reset-password)
│   │   ├── (app)/              # Routes authentifiees avec sidebar/nav
│   │   │   ├── scanner/
│   │   │   ├── dashboard/
│   │   │   ├── manager/
│   │   │   ├── admin/
│   │   │   └── profile/
│   │   ├── onboarding/
│   │   └── layout.tsx          # Root layout (providers, theme, i18n)
│   ├── components/
│   │   ├── ui/                 # Primitifs (GlassCard, Button, Input, etc.)
│   │   └── [feature]/          # Composants par feature
│   ├── lib/
│   │   ├── supabase/           # Client Supabase (browser + server)
│   │   ├── services/           # Auth, scanner, dashboard, manager, admin, export
│   │   ├── stores/             # Zustand stores
│   │   ├── i18n/               # Traductions FR/EN/ES
│   │   └── utils/              # Validators, formatters
│   └── styles/                 # Tailwind config + globals
├── public/
├── middleware.ts               # Auth guards
└── next.config.ts
```

## Design System — Amber/Bronze

### Colors
```
Primary: #C27B42 / #A0582D
Background Light: #F8F4EF | Dark: #0D0F14
Text Primary Light: #1A1714 | Dark: #E8E4DF
Text Secondary Light: #4A453F | Dark: #A9A29A
Success: #3D8B5F | Error: #C44536 | Warning: #D4A15E | Info: #3A7CA5
Card Light: white/72% | Dark: #1C1F27/82%
Border Light: #1A1714/8% | Dark: white/7%
```

### Typography
- Headings: Space Grotesk (700)
- Body: DM Sans (400-600)

### Glassmorphism
```css
.glass-card {
  @apply bg-white/70 dark:bg-[#1C1F27]/80 backdrop-blur-xl
         border border-black/[0.08] dark:border-white/[0.07]
         rounded-2xl shadow-lg;
}
```

### Category Colors
```
alimentation: #4CAF50, transport: #2196F3, loisirs: #9C27B0,
sante: #E91E63, logement: #FF9800, shopping: #00BCD4,
restaurant: #FF5722, services: #607D8B, autre: #9E9E9E
```

## Pages — Mapping 1:1 avec Flutter

| Route | Flutter Screen | Fonctionnalites |
|-------|---------------|-----------------|
| /login | LoginScreen | Email/password, rate limiting 5/30s |
| /signup | SignupScreen | Choix org (invite/create/personal) |
| /forgot-password | ForgotPasswordScreen | Email reset |
| /reset-password | ResetPasswordScreen | Token deep link |
| /onboarding | OnboardingScreen | Carrousel 5 slides |
| /scanner | ScannerScreen | Upload fichier + camera web, analyse IA |
| /dashboard | DashboardScreen | Stats, charts, filtres, pagination, export Excel |
| /manager | ManagerDashboardScreen | Stats equipe, employes, gestion roles |
| /profile | ProfileScreen | Edition profil, MDP, langue, theme |
| /admin | AdminScreen | Gestion users, roles, suppression |
| /admin/audit | AuditLogScreen | Logs d'audit filtrables |

## Supabase — Meme backend, zero migration

- URL: dzimkeoigqvqqlrbpxlb.supabase.co
- Tables: user_profiles, receipts, organizations, audit_logs
- Storage: bucket `receipts`
- Edge Function: `analyze-receipt` (Mistral OCR + OpenAI extraction)
- RLS: Policies existantes s'appliquent
- Auth: @supabase/ssr pour cookies cote serveur

## Auth Middleware

```ts
// middleware.ts
const publicRoutes = ['/login', '/signup', '/forgot-password', '/reset-password'];

// Non authentifie → /login
// Authentifie sur route auth → /scanner (ou /onboarding si premiere fois)
// /admin → requires super_admin
// /manager → requires manager or super_admin
```

## Differences Mobile vs Web

| Aspect | Mobile (Flutter) | Web (Next.js) |
|--------|-----------------|---------------|
| Camera | Plugin natif | input[type=file][capture] |
| Ads | AdMob SDK | AdSense (ou rien en v1) |
| Storage local | SharedPreferences | Cookies + localStorage |
| Navigation | Bottom tab bar | Sidebar desktop / bottom nav mobile |
| Export Excel | Package `excel` | ExcelJS |
