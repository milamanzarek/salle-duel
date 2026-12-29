# AGENTS.md: SALLE DUEL Engineering & Agent Guide

Guide for any human contributor or AI coding agent working on **SALLE DUEL** (`milamanzarek/salle-duel`).

## Project Overview

**SALLE DUEL** is a zero-backend, zero-runtime-dependency 16-bit retro indoor fencing duel game built with **Vite + TypeScript + HTML5 Canvas + Vitest**. It recreates the 3-height tactical duel feel of *Sid Meier's Pirates!* (1987) inside a sunlit Olympic slate-blue fencing salle with equal-skill **Standing Fencing** and locked-frame **Wheelchair Fencing** modes.

- **Main Live URL (Vercel):** https://salle-duel.vercel.app
- **Mirror (GitHub Pages):** https://milamanzarek.github.io/salle-duel/
- **Repository:** https://github.com/milamanzarek/salle-duel
- **Documentation Map:**
  - Human players & contributors: [`README.md`](README.md)
  - Game design & rules: [`docs/GDD.md`](docs/GDD.md)
  - Technical architecture & tuning formulas: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
  - Playtest outreach & feedback triage: [`docs/PLAYTEST_FEEDBACK_GUIDE.md`](docs/PLAYTEST_FEEDBACK_GUIDE.md)
  - Version history: [`CHANGELOG.md`](CHANGELOG.md)

## Non-Negotiable Product Invariants

1. **Equal-Skill Standing & Wheelchair Parity:** Both disciplines must stay equally fast, responsive, and rewarding.
   - **Standing Fencing** uses free strip footwork (`advance`, `retreat`, `lunge`, 2m warnings, back-line rules).
   - **Wheelchair Fencing** uses bolted metal competition **frames** anchored to the floor at calibrated equal arm-reach distance (`WC_FRAME_LEFT_X` / `WC_FRAME_RIGHT_X`), with cambered sports wheelchairs, spoke guards, protective conductive aprons (Foil/Sabre), overhead reels & body cords, and crisp forward/back **trunk lean** (`lean` in `[-1, 1]`).
2. **Authentic Terminology:** Always call the wheelchair competition apparatus **frames** (never `strip` in wheelchair strings or copy). `tests/combat.test.ts` enforces this.
3. **Visual Palette (No Brown):** Use the cool Olympic **slate-navy, pale limestone, brushed-steel, and ice-blue (`#90c6f4` / `#7cc4fa`)** salle palette with ruby (`#e03b40`) and emerald (`#1fa65e`) scoring lamps. Do not reintroduce brown/oak/walnut/yellow/amber tones.
4. **Architectural UI Geometry (No Pills):** Do not use `border-radius: 9999px` or pill-shaped buttons/badges/cards/inputs. Use crisp architectural radii (`5-12px`).
5. **Strict Locked `16:9` Canvas Aspect Ratio:** Never pair `width: 100%` with `aspect-ratio: 16 / 9` and `max-height` on `.canvas-shell` (causes horizontal stretching on short screens). Keep `width: min(100%, calc((100svh - offset) * 16 / 9)); aspect-ratio: 16 / 9;`.
6. **Handheld Mobile Landscape Layout:** Keep `@media (max-height: 540px) and (orientation: landscape)` as a 3-column handheld layout (left thumb controls, centered `16:9` arena, right thumb controls) with zero scrolling in both Setup and live bouts.
7. **Single Source of Truth for Reach & Visuals:** `getTorsoX`, `getLeanOffsetPx`, `getTargetFrontX`, `getActionExtensionPx`, `getBladeTipX`, and `getLineY` in `src/game/combat.ts` drive BOTH hit detection and `src/game/sprites.ts` rendering (including rotated wheelchair torso-to-shoulder arm anchoring). Never duplicate geometry math.
8. **Original IP & Zero Secrets:** Never add MicroProse / *Sid Meier's* trademarks in UI titles or assets. Keep the repo 100% static client-side with zero secrets, API keys, tracking scripts, personal emails, or local filesystem paths.
9. **Clean External Typography:** No em-dashes in UI copy or docs. Keep `[hidden] { display: none !important; }` so flex/grid utilities cannot override hidden controls.

## Repository Layout

| Path | Responsibility |
| :--- | :--- |
| `index.html` | Static metadata, Open Graph & Twitter tags (`og-card.jpg`), PNG favicons (`base: './'`) |
| `public/` | `favicon.png` (32x32), `apple-touch-icon.png` (192x192), `og-card.jpg` (1200x630) |
| `src/main.ts` | Entry point mounting the shell into `#app` |
| `src/style.css` | Olympic slate-navy theme, `<kbd>` dock, portrait & handheld landscape media queries |
| `src/i18n/en.ts` | Complete typed `I18nStrings` dictionary (add `ru.ts` / `tt.ts` here later) |
| `src/game/types.ts` | Core domain types, fighter/lamp/match states, `GameEvent` union |
| `src/game/constants.ts` | Arena coords, weapon stats, 5-rival `RIVAL_LADDER`, `PALETTE` tokens |
| `src/game/combat.ts` | Deterministic fixed-timestep (`60 Hz`) physics, Priority/lockout, Arcade morale sway |
| `src/game/ai.ts` | `SalleAI` tactical decision maker (distance pull, height adaptation, feint/parry cadence) |
| `src/game/audio.ts` | Procedural Web Audio API synthesizer (zero external audio files) |
| `src/game/sprites.ts` | `480x270` pixel-art indoor salle, scoring machine, reels, wheelchairs, blades, sparks |
| `src/game/hud.ts` | In-canvas nameplates, bottom line badges, dynamic referee call banner |
| `src/game/engine.ts` | `requestAnimationFrame` loop, input buffering, keyboard + touch bindings, VFX particles |
| `src/ui/shell.ts` | Setup overlay, live `<kbd>` keycap dock, pause/result overlays, mobile touch pad |
| `tests/combat.test.ts` | Vitest unit suite covering mechanics, Priority, doubles, morale, ladder, terminology |
| `.github/workflows/deploy.yml` | CI test + build + GitHub Pages deployment on pushes to `main` |
| `vercel.json` | Vite build settings and static cache/security headers |

## Commands

```bash
npm install        # Install devDependencies (typescript, vite, vitest)
npm run dev        # Local Vite dev server
npm run test       # Run Vitest unit tests (10 tests)
npm run typecheck  # Strict TypeScript check (tsc --noEmit)
npm run build      # Typecheck + production bundle into dist/
npm run preview    # Serve dist/ locally
```

## Editing, QA & Deployment Workflow

1. Run `npm run test && npm run typecheck && npm run build` after any code change.
2. When changing visuals, CSS, or layout, verify visually in a browser at **all three canonical viewports**:
   - Desktop: `1280x720` (zero scroll, live `<kbd>` dock highlights, P2 hotseat row fits cleanly)
   - Phone Portrait: `390x844` (canvas stacks above touch pad, Setup hides touch pad)
   - Phone Landscape: `740x310` (3-column handheld bout layout, strict `16:9` ratio, `Enter the Salle` fully visible in Setup)
3. Check for zero console errors, clean wheelchair arm-to-shoulder anchoring during deep lean, and authentic scoring lamp icons (`● L`, `◆ R`, `□` off-target, `◄ P` / `P ►`).
4. Before committing to this **public** repo, confirm zero secrets, emails, or local paths are staged.
5. `git push origin main` automatically triggers **both**:
   - **GitHub Pages** via `.github/workflows/deploy.yml`
   - **Vercel** production auto-deploy (`milamanzareks-projects/salle-duel` -> `https://salle-duel.vercel.app`)
   You can also manually deploy via `vercel --prod --yes` if Vercel CLI is linked.
