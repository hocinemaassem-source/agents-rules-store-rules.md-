---
trigger: always_on
description: Core architecture, visual identity, RTL Arabic rules, and QA invariants for MAASSEM STORE (متجر معصم)
---

# MAASSEM STORE (متجر معصم) — Strict Project Rules

## Brand & Language
- Brand Name: `MAASSEM STORE` (Arabic: `متجر معصم` — never write `معاسم`).
- Primary Language: Arabic (`dir="rtl"`, `lang="ar"`), font `Cairo` (Google Fonts).
- Currency: Algerian Dinar (`د.ج` / DZD).
- Target Market: Algeria — Cash on Delivery (COD) across 69 wilayas (Stop Desk & Home Delivery).

## Locked Visual Design System
- Page Background: `#F8F7F4` (warm off-white)
- Surface / Cards / Header / Footer: `#FFFFFF` with border `#E8E5DF`
- Product Image Backdrop: `#EAE6DF`
- Primary Text: `#1C1917` | Muted Text: `#57534E`
- Primary Action / Accent: `#B45309` (hover `#92400E`)
- Highlight / Promo Box: `#FFFBEB` with border `#FDE68A`
- WhatsApp Action: `#059669` (hover `#047857`)
- Top Announcement Bar: `#1C1917` with `#FFFFFF` text
- Hero Banner (LOCKED DARK): Gradient `#272017` -> `#1C1917` -> `#12100E`, gold accent `#F59E0B`, white headline, dark glass trust badges.
- Logo: Support `/logo.png` in `public/logo.png` with an automatic inline black-and-gold circular SVG fallback if the PNG is missing.

## Tech Stack & Engineering Invariants
- Stack: React 18, Vite, Tailwind CSS, React Router DOM, Lucide React.
- Mobile-First UX: Optimized for 360px–430px screens, touch targets >= 44px, zero horizontal overflow.
- All 5 UI States required on data views: loading, empty, error with retry, success toast, populated.
- Validation: Algerian phone regex `^(05|06|07)[0-9]{8}$` + 3-minute anti-duplicate order cooldown in `localStorage`.
- Security & Hygiene: NEVER commit `.env` or API keys. Zero `// TODO` placeholders, zero broken external image URLs, zero unverified npm packages.
- Modular Data Layer: Keep all data calls isolated in `src/services/` so Phase 2 (Firebase Firestore & Auth) plugs in cleanly without rewriting UI components.
