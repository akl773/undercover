# Undercover

[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)

Undercover is a pass-and-play party game that helps a room of 3–12 players
find the impostors using secret words on one shared phone.

[Live Demo](https://undercover-suj.pages.dev) · [Report an Issue](https://github.com/akl773/undercover/issues)

## Overview

Undercover is a client-only PWA inspired by the classic social-deduction word
game. One device is passed around: each player privately sees a word (or
learns they are Mr. White), then the group gives short clues, discusses in
person, and eliminates someone until a side wins.

No accounts, no server, no network required after the first load. State lives
in the browser; production builds ship as a static export to Cloudflare Pages.

## Why It Exists

Social word games work best when setup is fast and the phone does not
interrupt the room. This app keeps the table focused on bluffing and
discussion: secrets stay private, speak order is guided, and a large leveled
word bank keeps rounds fresh.

## Core Capabilities

- **Three roles**: Civilians (shared word A), Undercover (related word B),
  optional Mr. White (no word; category hint; solo-win guess if eliminated)
- **3–12 players** with classic-style default role mixes and manual overrides
- **2,000+ everyday English word pairs** in close / related / distant tiers (or mixed)
- **Tap-your-name reveal**: pass the phone in any order, each player taps
  their own card to see their secret
- **Discuss + eliminate loop** with win checks after each elimination
- **Fair speak order**: random each round, with the official rule that
  Mr. White never opens
- **Saved setup** (roster, Mr. White toggle, word closeness) in `localStorage`
- **Installable PWA** with offline shell for phone play

## Tech Stack

- **App**: Next.js 16 (App Router, static `output: "export"`), React 19,
  TypeScript
- **UI**: Tailwind CSS 4
- **State**: Zustand (in-memory game state + setup actions)
- **PWA**: `@ducanh2912/next-pwa` (production builds only)
- **Deploy**: Cloudflare Pages via Wrangler (`out/` after `next build`)

## Architecture

```text
Browser (PWA)
  └── GameApp (phase router)
        ├── Screens (home, setup, pass/reveal, discuss, eliminate, …)
        ├── Zustand store  ──► pure engine (deal, speak order, win checks)
        └── word bank      ──► pickRandomWordPair(difficulty)
```

- **Phases** drive the UI (`home` → `setup` → `pass`/`reveal` → `discuss` →
  `eliminate` → optional `mr_white_guess` → `game_over`).
- **Engine helpers** in `src/lib/game/engine.ts` are pure functions (no React).
- **Word data** is generated into `src/lib/game/word-bank.ts`; selection and
  category mapping live in `src/lib/game/words.ts`.
- **No backend**: secrets never leave the device; deploy is static HTML/JS/CSS.

## Project Structure

```text
src/
  app/                 # Next.js layout, page shell, global CSS
  components/
    game/              # Phase screens + GameApp
    pwa/               # Install prompt + service worker register
    ui/                # Shared Button / Screen primitives
  lib/
    game/              # Engine, roles, types, word bank, saved setup
    store.ts           # Zustand game store
    sfx.ts             # Light game sound effects
    pwa.ts
scripts/
  build-word-bank.mjs  # Merge seed + batch JSON → word-bank.ts
  generate-brand-assets.mjs
public/                # Icons, manifest, PWA assets
out/                   # Static export (build output)
wrangler.toml          # Cloudflare Pages project config
```

## Getting Started

### Prerequisites

- Node.js 20+ (tested with Node 26)
- npm

### Install and run

```bash
git clone https://github.com/akl773/undercover.git
cd undercover
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No environment variables are required for local development or production
static hosting.

## Running the Project

```bash
# Local development (hot reload)
npm run dev

# Production static export → out/
npm run build

# Preview the export on port 3000
npm start

# Build + deploy to Cloudflare Pages (project: undercover)
npm run deploy
```

`npm run deploy` runs `next build --webpack` then
`wrangler pages deploy out --project-name undercover`.

## Usage

Typical table flow:

1. **Setup** — enter 3–12 names, set role counts (or accept defaults), choose
   word closeness, optionally disable Mr. White.
2. **Deal** — pass the phone around the table in any order. Each player taps
   their own name card, reads their secret, hides it and hands the phone on.
   Civilians and Undercovers only see a word (same UI). Mr. White is told
   their role and a category hint, not a word.
3. **Discuss** — follow the on-screen speak order; each living player gives a
   short clue without saying the actual word.
4. **Eliminate** — group votes in person, then marks one player out on the phone.
5. **Mr. White guess** — if Mr. White is eliminated, they get one guess at the
   civilian word for a solo win.
6. **Repeat** until a win condition hits.

### Roles and goals

| Role | Word | Goal |
|------|------|------|
| **Civilian** | Shared word A | Eliminate all Undercovers and Mr. White |
| **Undercover** | Related word B | Survive until only 1 civilian remains |
| **Mr. White** | None (category hint) | Bluff; if eliminated, guess word A to solo-win |

### Win conditions

Rules match the official Undercover (Yanstar) style used in the engine:

- **Civilians**: no Undercover or Mr. White left
- **Impostors** (Undercover + Mr. White): only 1 civilian left (or none)
- **Mr. White alone**: correct civilian-word guess when eliminated

### Word closeness

| Setting | Effect |
|---------|--------|
| **Close** | Near-twin pairs. Undercover blends in, hard for civilians |
| **Related** | Clearly related pairs. A fair fight |
| **Distant** | Loosely related pairs. Undercover is spotted fast, easy for civilians |
| **Mixed** | Draw from all tiers |

Internally these map to the `easy` / `medium` / `hard` levels in the word bank.

Default role mix (with Mr. White enabled): Mr. White from 5 players; second
Undercover from 7. See `src/lib/game/roles.ts`.

## Development Workflow

```bash
npm run lint     # ESLint (Next config)
npm run build    # Typecheck + static export
npm run dev      # Day-to-day UI work
```

### Word bank

- Generated file: `src/lib/game/word-bank.ts` (do not hand-edit)
- Rebuild from seed + batch JSON:

```bash
node scripts/build-word-bank.mjs
# optional: node scripts/build-word-bank.mjs path/to/words-json-dir
```

### Game logic map

| Concern | Location |
|---------|----------|
| Deal / speak order / win checks | `src/lib/game/engine.ts` |
| Default & valid role configs | `src/lib/game/roles.ts` |
| Word pick + bank size | `src/lib/game/words.ts` |
| Phase state & actions | `src/lib/store.ts` |
| Setup persistence | `src/lib/game/saved-players.ts` |

## Deployment

Production is a **fully static** Next export:

1. `output: "export"` in `next.config.ts` writes to `out/`
2. PWA service worker is enabled only for production webpack builds
3. Cloudflare Pages serves `out/` (`wrangler.toml` → project `undercover`)

Live site: [https://undercover-suj.pages.dev](https://undercover-suj.pages.dev)

Any static host that can serve the `out/` directory also works (no Node
runtime on the server).

## Contributing

1. Fork or branch from `main`
2. Keep game rules changes in pure engine functions and cover edge cases
   (role totals, elimination order, Mr. White guess)
3. Prefer small, focused commits; do not commit `out/` or `node_modules/`
4. Run `npm run lint` and `npm run build` before opening a PR
5. Open an issue for rule/UX questions before large behavior changes

## License

No license file is published in this repository yet. Treat the code as
private unless the owner adds an explicit license.
