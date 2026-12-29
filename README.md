# Vapz

**High Vibes. Zero Data.**

Vapz is an offline-first, cross-platform party game night app built with React Native, Expo, TypeScript, and Expo Router. It is designed to run on Android and iOS mobile devices as well as Web/PC development builds, with standalone `.apk` distribution for zero-server group play and optional online pack syncing to expand decks on top of the bundled library.

---

## Features

- **5 Core Party Games**
  - **Charades:** Mandatory Kenya vs. Global deck picker, category selection with card counts and shuffle, timer and scoring, touch/button controls with accelerometer fallback on supported devices, and anti-repeat history.
  - **Truth or Dare:** Reactive seat-ring, spinning bottle, 3D card flips, and App vs. Friend Group prompts.
  - **Drink or Dare:** Spinning bottle, 2-lives heart system, and bail-out lockout mechanics.
  - **Impostor:** Auto-scaled roles, moderator view, fellow-impostor visibility, live voting/reveal, and anti-repeat pair queuing.
  - **Most Likely To:** Secret ballot voting and synchronized bar-chart reveal.
- **Custom Decks & Player Roster**
  - Create, manage, and toggle custom cards (`decks.tsx`) and saved players (`roster.tsx`).
  - Anti-repeat session shuffle queues and configurable cross-session history cooldowns across games, with a history reset action in `settings.tsx`.
- **Offline-First Storage & Transport**
  - Native persistence via SQLite with a `localStorage` fallback on Web (`src/db/storage.ts`).
  - Web-safe guards for native modules (`haptics.ts`, sensors, alerts, and transport wiring in `src/services/network/transport.ts`), using `BroadcastChannel` on Web and TCP LAN for local mobile rooms.
- **Opt-In Online Deck Packs**
  - Optional manifest-driven pack syncing (`src/services/packSync.ts` + `decks.tsx`) that merges new cards locally only when requested by the user (note: Impostor pair packs are not yet supported by the manifest format).

---

## Content Library Highlights

- **Charades:** Expanded offline pools across **Kenya** (including *Sheng & Mtaa*, *Matatu & Commute Culture*, *Food & Kibanda*, *Campus & Hostel Life*, *TV, Music & Pop*, and *Sports & Icons*) and **Global** categories, with deduplicated IDs and prompts.
- **Truth or Dare, Drink or Dare, Impostor & Most Likely To:** Expanded local card and word-pair sets wired directly into each game screen.

---

## Tech Stack

- **Framework:** React Native + Expo (TypeScript)
- **Routing:** Expo Router (`app/index.tsx`, `app/create.tsx`, `app/join.tsx`, `app/hub.tsx`, `app/player.tsx`, `app/decks.tsx`, `app/roster.tsx`, `app/settings.tsx`)
- **State & Data:** `useGameStore.ts`, `types.ts`, `src/db/storage.ts`, `src/services/packSync.ts`
- **Game Modules:** `src/games/charades.tsx`, `truth-or-dare.tsx`, `drink-or-dare.tsx`, `impostor.tsx`, `most-likely-to.tsx`, `SpinningBottle.tsx`, `SeatRing.tsx`
- **Deck Data:** `charadesExpansion.ts`, `kenya50.ts`, `truthOrDareExpansion.ts`, `drinkOrDareExpansion.ts`, `impostorWords.ts`, `mostLikelyTo.ts`

---

## Getting Started (Local Development)

1. Install dependencies:
   ```powershell
   npm install
