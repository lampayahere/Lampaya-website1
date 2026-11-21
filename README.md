# LAMPAYA — Where Brands Find Their Light

Official interactive web application for **LAMPAYA**, a Pan-India creative and brand-building partner specializing in 3D web development, digital brand experiences, custom merchandise, and live event production.

> **Light + Path + Maya (Creative Imagination)** — *A creative force that illuminates the path for brands.*

---

## ✨ Key Features

- **Interactive 3D Logo Showcase (`HeroScene3D`)**
  - Custom Three.js extruded 3D sculpture matching the official LAMPAYA emblem silhouette (left serif **L** pillar, winding S-curve path with bottom divider notch, and 4-point beacon star).
  - Continuous 360° rotation with cursor tilt, mouse/touch drag with inertia, wireframe toggle, speed selector (`Slow`, `1x`, `Fast`), pause/resume, and view reset controls.
  - Graduated amber-to-champagne-gold surface lighting (`#f0912b` → `#fbc04e` → `#ffedaa`) on a `#101010` obsidian stage with warm starlight bloom and twinkling particles.
- **Transparent Brand Identity (`BrandLogo`)**
  - Client-side luminance alpha matting removes dark rectangular backgrounds from the emblem cleanly across the navbar, hero header, footer, fallback view, and dynamic browser favicon.
- **Service Catalogues & Capabilities**
  - **Services Showcase**: Core capabilities in branding, digital & 3D web experiences, bespoke merchandising, and event activations.
  - **Additional Services**: 10 interactive specialized capability cards with neutral initial state (no pre-selected defaults) and booking handoff.
- **Portfolio & Case Studies**
  - Horizontal carousel with centered left/right slide navigation and an interactive Case Study Modal.
- **Pan-India Interactive Map (`PhysicalPresenceMap`)**
  - Accurate multi-state SVG map of India across **28 States & 8 Union Territories**, highlighting LAMPAYA's physical operational hubs (**Varanasi**, **Lucknow**, and **Prayagraj**) alongside nationwide client nodes.
- **IST Consultation Booking Engine & Modal (`ConsultationBooking`, `ConsultationModal`)**
  - Strict `Asia/Kolkata` (IST) future-only date picker and full 24-hour (`00:00`–`23:45`, 15-minute intervals) scheduling slots with service/city prefill, booking confirmation status, and direct mailto/WhatsApp workflows.
- **Theme & Surface Craft**
  - Adaptive Light (`#FBFBFC`) and Dark (`#0A0C10`) themes featuring a `280px × 280px` seamless architectural background print (`.bg-brand-print` showcasing laptop, custom branded bottle, web browser code, and winding brand-journey + beacon star motifs), tactile `.bg-subtle-grain` overlay, custom fluid desktop cursor, and persistent floating WhatsApp launcher.

---

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| 3D Graphics | Three.js (`three` + `@types/three`, `RoomEnvironment`, `PMREMGenerator`) |
| Icons & Effects | `lucide-react`, `motion`, `canvas-confetti` |

---

## 📁 Project Structure

```text
├── public/
│   └── assets/aistudio/         # Official brand emblems and uploaded static assets
├── src/
│   ├── components/
│   │   ├── 3d/
│   │   │   └── HeroScene3D.tsx  # Interactive 360° Three.js LAMPAYA logo
│   │   ├── common/
│   │   │   ├── BrandLogo.tsx    # Alpha-matted logo renderer & favicon updater
│   │   │   ├── CustomCursor.tsx # Fluid desktop pointer effect
│   │   │   └── FloatingWhatsApp.tsx
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   ├── sections/
│   │   │   ├── Hero.tsx
│   │   │   ├── ServicesShowcase.tsx
│   │   │   ├── AdditionalServices.tsx
│   │   │   ├── Portfolio.tsx
│   │   │   ├── CaseStudyModal.tsx
│   │   │   ├── About.tsx
│   │   │   ├── PhysicalPresenceMap.tsx
│   │   │   ├── ConsultationBooking.tsx
│   │   │   ├── SocialMediaWall.tsx
│   │   │   └── ContactSection.tsx
│   │   └── ConsultationModal.tsx
│   ├── config/
│   │   └── siteConfig.ts        # Brand metadata, contact channels, social URLs, hubs
│   ├── data/
│   │   ├── indiaMapData.ts      # India states/UT SVG geometry data
│   │   └── lampayaData.ts       # Services, portfolio, Pan-India nodes, brand copy
│   ├── types/                   # Shared TypeScript interfaces
│   ├── App.tsx
│   ├── index.css                # Tailwind v4 styles & brand print background
│   └── main.tsx
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm** (or compatible package manager)

### Installation

```bash
npm install
```

### Environment Setup

Copy `.env.example` if environment variables are needed for your deployment environment:

```bash
cp .env.example .env
```

See `.env.example` for available variables (`GEMINI_API_KEY`, `APP_URL`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server on port `3000` (`http://localhost:3000`) |
| `npm run build` | Compiles production assets into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist` and build artifacts |

---

## ⚙️ Customization

- **Contact & Social Links**: Update `SITE_CONFIG` in `src/config/siteConfig.ts` to change official email (`hello@lampaya.com`), WhatsApp number, Instagram, LinkedIn, or YouTube links across all sections.
- **Services, Portfolio & Locations**: Edit `src/data/lampayaData.ts` to manage service offerings, showcase projects, Pan-India client nodes, and hub descriptions.
- **Brand Logo Asset**: The primary emblem is served from `public/assets/aistudio/lampaya_logo_without_name_c23e8ede.png` and processed cleanly via `BrandLogo.tsx`.
