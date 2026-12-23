# Booking Ops Dashboard

![Booking Ops Dashboard preview](docs/images/dashboard-preview.png)

A modern, powerful **React + TypeScript** operations dashboard for salons, restaurants and clinics — combining glassmorphism, animated gradient light, **interactive Three.js 3D** and **GSAP motion** with a real booking workflow.

**Live demo (German UI / deutsche Benutzeroberfläche):** https://mohamedeleiwa.github.io/booking-ops-dashboard/

> Die Live-Demo ist vollständig auf Deutsch lokalisiert, inklusive Datums- und Zahlenformatierung (de-DE).

> Concept portfolio project with realistic sample data. No real bookings, payments or customer data are processed. Booking changes persist only in your browser via `localStorage`.

## Highlights

- **Interactive 3D hero** — Three.js torus-knot “booking orb”, wireframe shell, orbit ring and a 420-particle network with mouse parallax
- **GSAP motion system** — staggered view entrances, animated KPI counters, SVG chart draw-in, hover tilt/glow cards, micro-interactions
- **Animated gradient mesh + glassmorphism** design system, dark/light mode
- **Bookings workflow** — search, filter by status/service/date, detail drawer, status transitions (`pending → confirmed → completed`, cancel/reopen)
- **Services** — capacity, duration, price, weekly demand meter, active/paused toggle
- **Customers** — segment, visits, lifetime value, last visit
- **Automation feed** — confirmations, reminders, CRM upserts, payments and webhook events
- **Settings** — theme switch, demo reset, motion/3D safeguards
- Responsive sidebar + mobile bottom navigation, loading skeletons, empty states, toasts

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19 + TypeScript (strict) |
| Build | Vite |
| 3D | Three.js (lazy-loaded chunk) |
| Animation | GSAP + CSS |
| Charts | Custom SVG (no chart library) |
| Tests | Vitest unit tests for filtering, stats, workflow |
| Quality | ESLint, Prettier, GitHub Actions (typecheck · test · lint · build) |

## Architecture

```mermaid
flowchart LR
  Seed[Seed data] --> State[React state + localStorage]
  State --> Stats[Stats engine]
  State --> Filters[Filter engine]
  Stats --> KPIs[Animated KPIs]
  Filters --> Table[Bookings table]
  Table --> Drawer[Detail drawer]
  Drawer --> Workflow[Status workflow]
  Workflow --> Events[Automation events]
  Hero[Three.js orb] --> Overview
  GSAP --> Overview
```

- `src/types.ts` — strict domain types (`Booking`, `Service`, `Customer`, `AutomationEvent`)
- `src/lib/utils.ts` — pure, unit-tested logic: filtering, stats, revenue, transitions, formatting
- `src/components/Hero3D.tsx` — Three.js scene with cleanup and safeguards
- `src/components/Chart.tsx` — animated custom SVG revenue chart
- `src/App.tsx` — views, drawer, filters, persistence, theme

## Performance & accessibility safeguards

- Three.js is **code-split and lazy-loaded**; the dashboard shell renders first
- Pixel ratio capped at 1.75; rendering pauses off-screen and when the tab is hidden
- `prefers-reduced-motion`: static 3D frame, no counters/entrance animation, CSS motion disabled
- WebGL unavailable → graceful gradient-orb fallback
- Semantic landmarks, labelled controls, `aria-current` navigation, focus-visible rings, modal drawer with Escape to close, status text never conveyed by colour alone

## Run locally

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm test
npm run lint
npm run build
```

## Deployment

GitHub Pages serves the production build. `vite.config.ts` uses a relative `base` so the same build works from the repository sub-path.

## Limitations

- Sample data only; no backend, authentication or real payments
- Automation feed is simulated — production would post signed webhooks to n8n/Make/CRM
- Persistence is browser-local (`localStorage`), not multi-user

## Roadmap

- Connect to the Booking Automation Lab API / WordPress REST endpoints
- Calendar week view with drag-to-reschedule
- Role-based access and audit log
- Export bookings to CSV and iCal

## Author

**Mohamed Eleiwa** — Frontend Developer & Web Designer, Remote / Stuttgart  
Portfolio: https://mohamedeleiwa.github.io/portfolio/ · GitHub: https://github.com/mohamedeleiwa

## Licence

MIT — see [LICENSE](LICENSE).
