# Home Bites — Homemade Food Delivery Platform

> **Bringing Fresh, Authentic Homemade Meals from Verified Neighborhood Chefs to Your Doorstep.**

- **Live Demo:** https://home-bites-nu.vercel.app
- **Repository:** https://github.com/raghul692/home-made-food-delivery-

![Home Bites UI/UX Design Preview](docs/design-assets/3.png)

## Overview

**Home Bites** connects verified neighborhood home chefs with customers looking for nourishing, preservative-free, authentic home-cooked meals—ranging from daily South Indian thalis and crispy tiffins to clay-pot biryanis, macro-balanced millet bowls, and customizable weekly tiffin subscriptions.

This repository evolved from the original [Home Bites UI/UX Case Study & Figma Prototype](docs/design-assets/high%20fidelity%20screens) into a **100% Frontend-Only, interactive 3D E-Commerce Web Application** built with React 19, TypeScript, Tailwind CSS v4, Three.js, GSAP, Lenis, and Zustand.

---

## Problem & Solution

- **The Problem:** Time-poor professionals, students, senior citizens, and fitness-focused individuals often default to greasy restaurant takeout, while talented home cooks lack a trustworthy digital storefront to reach local diners.
- **The Home Bites Solution:**
  - **FSSAI-Verified Home Chefs:** Dedicated chef profiles, kitchen galleries, hygiene scores (`98–100%`), and transparent ingredient & allergen lists.
  - **Daily Fresh Menus & Tiffin Plans:** Single orders plus customizable 5-Day, 7-Day, and 30-Day meal plans with skip-day controls.
  - **Zero-Backend Client Architecture:** Runs completely in the browser with `localStorage` persistence (`home-bites-state-v1`), simulated async skeleton loading, promo code calculation, and a live order tracking simulator.

---

## Key Features Implemented

- **Interactive 3D Hero Showcase (`@react-three/fiber` + `@react-three/drei`):** Floating brass-rimmed platter with ambient spice particles, mouse/touch parallax tilt, dish switcher, and automatic GPU-tilted 2D fallback when WebGL is disabled or Reduced Motion is enabled.
- **Complete 15-Route Customer Journey:**
  - **Landing (`/`)**: Glassmorphic sticky navbar, 3D Hero platter, trust strip, GSAP `ScrollTrigger` kitchen-to-table story, featured dishes, verified chefs, and tiffin preview.
  - **Onboarding & Auth (`/auth`)**: Sign In / Sign Up validation, password reveal toggle, **1-Click Demo Login**, Google Sign-In simulation, Guest mode, and password-reset modal.
  - **Menu Discovery (`/menu`)**: Debounced search (`/` shortcut), recent search chips, multi-facet filters (`Pure Veg`, `Non-Veg`, `Healthy & Millet`, `Under ₹199`, `Top Rated`, `Express`), and sorting.
  - **Home Chefs (`/chefs`, `/chefs/:id`)**: Verified kitchen profiles, FSSAI badges, kitchen photo gallery, and signature dishes.
  - **Meal Plans (`/meal-plans`)**: 5-Day, 7-Day, and 30-Day customizable subscriptions with live `₹` savings calculator.
  - **Dish Detail (`/dish/:id`)**: Multi-image gallery, calories/protein macros, spice selector, homemade add-ons, cooking note, and reviews.
  - **Cart & Promo Engine (`/cart` + Slide-Over Drawer)**: Live quantity steppers, cooking notes, coupons (`HOME20`, `FREEDEL`, `FIRSTBITE`), and exact `₹` billing (`Subtotal + Packaging ₹15 + Delivery + 5% GST - Discount`).
  - **Delivery & Payment (`/checkout/delivery`, `/checkout/payment`)**: Saved Indian address book CRUD, slot selection, UPI ID / QR, **Interactive 3D Flip Payment Card**, Cash on Delivery, and simulated checkout processing.
  - **Live Order Tracking & History (`/orders/:id/track`, `/orders`)**: Animated delivery route SVG, live ETA timer, demo **"Advance Status"** progression, printable receipt modal, 1-click reorder, and meal rating modal.
  - **Settings & Accessibility Center (`/settings`)**: Signature Dark / Warm Daylight themes, WCAG font scaling (`100%` / `112%` / `125%`), High Contrast mode, Reduced Motion, Enhanced Focus, Pure Veg-Only filter, and JSON export/reset.

---

## Design System Highlights

- **Perceptual OKLCH Palette (`src/styles/tokens.css`):** Signature Dark (Roasted Espresso + Warm Saffron Amber + Curry-Leaf Emerald + Terracotta Crimson) and Warm Daylight (Parchment Cream + Deep Charcoal) meeting WCAG 2.2 AA/AAA contrast ratios.
- **Typography & Geometry:** `Fraunces` editorial display headings + `Plus Jakarta Sans` UI body, `tabular-nums` on all `₹` currency and timers, and concentric border radii ($R_{\text{inner}} = R_{\text{outer}} - \text{padding}$).
- **UI/UX Cleanup:** Corrected all original Figma prototype copy (`Confirm Order`, `Delicious Foods`, `Phone Number`, `Expiry Date`, natural culinary descriptions) and eliminated button-in-anchor nesting.

---

## Tech Stack

- **Framework:** Vite + React 19 + TypeScript (`strict: true`)
- **Styling:** Tailwind CSS v4 + custom OKLCH CSS tokens
- **Routing & State:** React Router v7 (lazy-loaded chunks) + Zustand (`persist` middleware)
- **3D & Motion:** Three.js (`@react-three/fiber`, `@react-three/drei`), GSAP (`ScrollTrigger`), Lenis, Framer Motion
- **Icons:** `lucide-react`

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Run typecheck, lint, and production build
npx tsc --noEmit && npm run lint && npm run build
```

---

## Deployment (Vercel / Static SPA)

This repository includes `vercel.json` with SPA fallback rewrites (`/(.*) -> /index.html`) so deep routes (`/menu`, `/meal-plans`, `/settings`) resolve with HTTP 200.

1. Push to GitHub or import the repository in Vercel.
2. Build Command: `npm run build` · Output Directory: `dist`.

---

## Project Assets

Original UI/UX presentation and Figma design files are archived cleanly under [`docs/design-assets/`](docs/design-assets/):
- `docs/design-assets/Home Bites.pptx` — 20-slide UI/UX case study deck
- `docs/design-assets/high fidelity screens` — Public Figma design file link
- `docs/design-assets/3.png` & `Screenshot (9).png` — Original 10-screen design exports
