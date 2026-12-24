# Forge N Build — 3D Cloud Operations Adventure (2-Room Frontend Preview)

Interactive, browser-based **first-person 3D educational game** built with **React 18 + Vite + TypeScript + Three.js + Tailwind CSS**.

This preview includes two complete, connected, sunlit stylized 3D rooms:

1. **Room 1: Network Operations Centre (NOC)** — Monitoring, alerts, DNS, routing, logs, uptime/SLA, and packet fundamentals.
2. **Room 2: Power and Cooling Room** — UPS backups, generators & ATS, CRAC/CRAH airflow, PUE efficiency, and redundancy (`N+1` / `2N`).

> **Note:** This repository is a **frontend-only preview** backed by `localStorage` via the `BackendAdapter` interface. Demo codes, quiz answers, scoring, and organiser controls are client-side mocks for demonstration only and should be moved server-side (Node.js + Express + PostgreSQL) before a live event.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type check and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Controls

| Input | Action |
|---|---|
| `WASD` / `Arrow Keys` | Move around the room |
| `Click` viewport + `Mouse` | First-person look (Pointer Lock) |
| `E` / `Left-Click` | Interact with aimed station, guide, Mystery Box, or airlock |
| `Esc` | Release mouse cursor / close active modal |
| `Tab` | Toggle 8-Key Inventory |

## Demo Notes

- **Starting score:** `1,000` points · **Global timer:** `03:00:00`
- **Quiz timer:** `40s` per question (persists and resumes where left off if closed/reopened)
- **Room Lock:** Entering Room 2 permanently seals Room 1 (persisted across reloads)
- **Mystery Box demo codes:** `PASS20` (`+20 pts`) / `FAIL07` (`-7 pts`)
- **Organiser (`Dev`) drawer:** Adjust timer with audit reason, change minimum devices per room, jump directly to Room 2, export JSON audit log, or reset local save.

## Project Structure

```text
src/
  config/         # Centralized game rules & 8-room metadata
  data/           # Room 1 & Room 2 Gyaan Ka Sagar guides, 60 quiz Qs, riddles, mystery tasks
  services/       # BackendAdapter interface + LocalStorageMockAdapter
  game/
    shared/       # Procedural geometry, textures, props, and FPS controller
    rooms/        # Room 1 (NOC) & Room 2 (Power & Cooling) 3D scene builders
    RoomCanvas.tsx# Three.js lifecycle, raycasting & clean room disposal
  components/     # Login gate, HUD, modals, 3D spinning key overlay & Dev drawer
  App.tsx         # Top-level game state coordinator
```
