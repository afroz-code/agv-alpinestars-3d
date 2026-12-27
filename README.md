# 🏍️ AGV Pista GP RR × Alpinestars Supertech R10 — 3D Interactive Showcase

An interactive, scroll-driven 3D helmet showcase comparing two MotoGP-homologated icons: the **AGV Pista GP RR** and the **Alpinestars Supertech R10**.

**[Live Demo](https://afroz-code.github.io/agv-alpinestars-3d/)** · **[Source Code](https://github.com/afroz-code/agv-alpinestars-3d)**

---

## ✨ Features

- **60 FPS Scroll-Driven Canvas:** Smoothly scrubs through 96 sequential JPG frames to explode and assemble the helmets as you scroll.
- **Exploded-View Hotspots:** Interactive glassmorphic pins highlighting the Optical Class-1 Visor, Aero Rear Spoiler, Multi-Density EPS Liner, and Carbon Outer Shell.
- **Live Wind-Tunnel Simulator:** Dynamic speed slider (100 → 340 KM/H) with real-time illustrative telemetry comparing stability, downforce, and wind noise.
- **Procedural Sound FX:** Built-in Web Audio API mechanical ticks and interaction clicks with zero external audio files.
- **3D Mouse Parallax & Compare Mode:** Subtle desktop depth effects paired with side-by-side spec comparisons and "Best For" verdicts.
- **Dark Glassmorphic UI:** Obsidian dark theme with Emerald (`#10B981`) accents for AGV and Racing Red (`#EF4444`) accents for Alpinestars.

---

## 🛠️ Tech Stack

- **Frontend:** React 18, Vite 6
- **Styling:** Custom CSS with glassmorphism & responsive layout
- **Icons:** Lucide React
- **Audio:** Web Audio API
- **Deployment:** GitHub Pages (`gh-pages`)

---

## 🚀 Run Locally

```bash
# Clone the repository
git clone [https://github.com/afroz-code/agv-alpinestars-3d.git](https://github.com/afroz-code/agv-alpinestars-3d.git)

# Go into the project folder
cd agv-alpinestars-3d

# Install dependencies
npm install

# Start the development server
npm run dev
