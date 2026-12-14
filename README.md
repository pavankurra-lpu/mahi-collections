# MAHI Sarees and Dresses — Luxury Boutique E-Commerce

Production-ready, mobile-first e-commerce web application for **MAHI Sarees and Dresses**, Brodipet 5th line, Guntur, Andhra Pradesh.

## Tech Stack
- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **Framer Motion** (60fps animations, `prefers-reduced-motion` compliant)
- **Supabase** (optional persistence/auth/storage) with automatic **local-first fallback** so everything works immediately out of the box
- **Razorpay** checkout integration + UPI / Cards / NetBanking / COD toggles
- **PWA** (`manifest.webmanifest`, `sw.js`, Apple Touch Icon, Favicon, 1200x630 OG image)

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

## Build for Production

```bash
npm run build
```

Deploy the `dist/` folder to **Vercel** or **Netlify** (configure SPA fallback `/* -> /index.html` for client-side routing).

## Admin Panel (`/admin`)
- URL: `/admin`
- Default password: `mahi@guntur2026` (override via `VITE_ADMIN_PASSWORD` in `.env`)
- Features:
  - Products CRUD + multi-image upload + **Bulk CSV Upload**
  - Categories & Subcategories (rename, reorder, add, update images)
  - Homepage Manager (hero slides, marquee, section order & visibility, festival countdown, store address/map)
  - Orders (status updates, printable invoice, CSV export)
  - Coupons & Customer directory
  - Site Settings (colors, shipping charges, payment toggles, policy text editor)

## Order & Contact Email Flow
Every new order and contact form submission dispatches to `archanak.textiles@gmail.com` via EmailJS (if configured in `.env`) or FormSubmit AJAX endpoint.
