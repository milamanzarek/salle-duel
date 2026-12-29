# Changelog

All notable changes to **SALLE DUEL** are documented here.

## v0.1.2 (2026-12-28): Full Human & Agent Documentation Pack
- Added [`AGENTS.md`](AGENTS.md) with invariants, repo map, commands, QA viewports, and deploy workflow.
- Added [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) detailing combat physics, rendering pipeline, procedural audio map, responsive layout matrix, and i18n extension steps.
- Added [`docs/PLAYTEST_FEEDBACK_GUIDE.md`](docs/PLAYTEST_FEEDBACK_GUIDE.md) with playtest outreach copy, 4-question Google Form template, itch.io zip packaging, and player-feedback-to-code tuning map.
- Expanded [`README.md`](README.md) with live links, social preview banner, scoring rules, controls for desktop/portrait/landscape, and itch.io/contributing guidance.
- Synced [`docs/GDD.md`](docs/GDD.md) with live URLs, final Olympic slate-blue palette, and cross-links.
- Cleaned duplicate `.vercel` entry in `.gitignore`.

## v0.1.1 (2026-12-28): Mobile Landscape Handheld Patch
- Fixed `canvas-shell` horizontal stretching on short screens by mathematically locking `16:9` aspect ratio (`width: min(100%, calc((100svh - offset) * 16 / 9))`).
- Added Nintendo-Switch-style 3-column handheld landscape layout (`@media (max-height: 540px) and (orientation: landscape)`) placing `LINE` + `FOOTWORK`/`TRUNK LEAN` on the left thumb side, strict `16:9` arena in the center, and `STRIKE` + `TIMING` on the right thumb side with safe-area padding and zero scrolling.
- Fixed `.setup-overlay` vertical clipping in short landscape viewports so `Enter the Salle` and all match options fit cleanly inside `740x310`.
- Verified across `740x310`, `390x844`, and `1280x720` with zero console errors; pushed to GitHub (`de81728`), GitHub Pages, and Vercel.

## v0.1.0 (2026-12-28): Initial Public Playtest Release
- Created standalone Vite + TypeScript + HTML5 Canvas game inspired by the 3-height fencing duels of *Sid Meier's Pirates!* (1987), set inside a proper indoor fencing salle.
- Implemented equal-skill **Standing Fencing** (conductive strip, free footwork, 2m warnings, back-line rules) and **Wheelchair Fencing** (bolted metal competition frames, equal calibrated reach, cambered sports chairs, conductive aprons, overhead reels/body cords, trunk lean combat).
- Added **Foil / Epee / Sabre** rules + **Classic 1987** blade label/silhouette toggle (**Rapier / Longsword / Cutlass**), **Arcade Morale** vs. **Olympic Bout** (`5`/`15` touches, `3:00` clock, Priority/Right-of-Way, Epee doubles, Foil off-target `□` lamps), **1P 5-Rival Salle Ladder**, and **Local 2P Hotseat**.
- Replaced initial brown/oak palette with crisp Olympic **slate-navy, pale limestone, brushed-steel & ice-blue** venue styling.
- Added live `<kbd>` keycap dock (`Space`/`F` Hit, `R`/`E`/`Shift` Parry, `1`/`2`/`3` Line), Setup keycap strip, `EN GARDE` control hint, 3-height guard indicator dots on both fencers, and procedural Web Audio API sound effects.
- Added 10 Vitest unit tests (caught and fixed Right-of-Way overwrite bug and parry stun-duration order bug).
- Generated PNG favicons (`32x32`, `192x192`) and `1200x630` social preview card (`public/og-card.jpg`).
- Published public repository (`milamanzarek/salle-duel`), enabled GitHub Pages Actions workflow, and deployed production to Vercel (`https://salle-duel.vercel.app`).
