# OTG Image Canvas Editor

A modern, lightweight, **100% offline** batch canvas resizer for **PNG**, **WEBP**, and **JPG** images with full alpha transparency preservation, interactive live preview, progress tracking, ZIP export, and a **standalone single-file HTML exporter**.

*Aplikasi web offline ringan untuk menambah atau mengurangi ukuran canvas gambar PNG, WEBP, dan JPG secara batch dengan transparansi penuh, preview langsung, progress bar, download otomatis (ZIP/satuan), dan ekspor ke satu file HTML mandiri.*

---

## Features

- **100% Local & Private Processing**: All image decoding, Canvas 2D rendering, and ZIP packaging run directly inside your browser—no uploads, no server required.
- **Two Offline Modes**:
  - **Installable PWA**: Cached via Service Worker and Web App Manifest for instant offline use in Chromium, Android, and iOS Safari.
  - **Single-File HTML Export**: Click **Export HTML** to download a self-contained `.html` file (~85 KB, zero external URLs) that opens directly from disk (`file://`) without internet.
- **Three Canvas Resize Modes (1:1 Pixel Preservation — No Stretching)**:
  - **Fixed Size**: Set target width/height in pixels, swap dimensions, toggle **Lock ratio**, pick quick pixel presets, and anchor using a 9-point grid.
  - **Relative Margin**: Add (`+px`) or crop (`-px`) independently on Top, Right, Bottom, and Left sides, with optional **Link all sides**.
  - **Aspect Ratio Lock**: Expand (*Pad*) or reduce (*Crop*) each image to a locked aspect ratio with proportional `+/- px` adjustment and 9-point anchor positioning.
- **14 Common Aspect Ratio Presets**:
  - `1:1` (Square / Avatar), `4:5` (Social Portrait), `5:4` (Classic Print), `4:3` (Standard), `3:4` (Portrait Standard), `3:2` (Classic 35mm), `2:3` (Portrait Poster), `5:7` (Print Frame), `16:9` (Widescreen / YouTube), `9:16` (Stories / Reels / TikTok), `16:10` (Laptop), `1.91:1` (Open Graph / Social Link), `21:9` (Ultrawide), `3:1` (Header Banner).
- **Full Transparency & Output Control**:
  - Alpha channel preserved for both **PNG** and **WEBP** inputs and outputs; **JPG** exports automatically fill transparent backgrounds with white (`#FFFFFF`).
  - Canvas fill options: **Transparent** or **Solid color** (color picker, hex input, quick swatches).
  - Output format: **Keep original**, **PNG**, **WEBP**, or **JPG** (with quality slider `10%–100%` for WEBP/JPG) and custom filename suffix.
- **Batch Processing & Live Preview**:
  - Full-window **drag and drop** plus multi-file picker and built-in transparent sample generator (**Load Sample Assets**).
  - Live HTML5 Canvas preview with **Result / Original / Split** comparison, **Checker / Light / Dark** backdrops, **Fit / 100%** zoom, and alignment guides.
  - Searchable, filterable batch queue (`All`, `Ready`, `Done`, `Error`) with real-time **progress bar** and **Cancel** support.
- **Auto-Download Options**:
  - Zero-dependency built-in **PKZIP (`STORE` + CRC32)** archive builder for **Auto ZIP** downloads, **One by one**, or **Manual** review & download.
- **Themes & Languages**:
  - **Light & Dark** themes (follows system preference by default, with manual toggle).
  - **English (`EN`)** default with instant **Bahasa Indonesia (`ID`)** switch.

---

## Tech Stack

- React 19 + TypeScript + Vite 8
- Tailwind CSS v4 (`@custom-variant dark`)
- `vite-plugin-pwa` (Workbox offline caching & Web App Manifest)
- `lucide-react` icons
- Node.js built-in test runner (`node:test`) with `tsx`

---

## Getting Started

**Prerequisites**: Node.js `24+` recommended.

```bash
# Install dependencies
npm install

# Start development server (http://localhost:3000)
npm run dev

# Run unit tests
npx tsx --test src/lib/canvasMath.test.ts

# Type-check
npm run lint

# Build production bundle
npm run build

# Preview production build
npm run preview
```

---

## Deployment (GitHub Pages)

This repository includes a GitHub Actions workflow at `.github/workflows/deploy-pages.yml` configured for **Node.js 24**.

1. Push your changes to the `main` branch.
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow automatically runs unit tests, type-checks, builds `dist/` with the repository subpath (`VITE_BASE_PATH`), and deploys it to GitHub Pages.

You can also trigger a manual release from the **Actions** tab using **Run workflow** (`workflow_dispatch`).

---

## License

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)** — see the [LICENSE](LICENSE) file for the full text.
