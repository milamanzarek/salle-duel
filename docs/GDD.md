# SALLE DUEL: Game Design Document (v0.1.2)

created_by: Kamilla Gafurzianova + Antigravity
last_updated_on: 2026-12-28

**Live Links:** [Vercel (Main)](https://salle-duel.vercel.app) · [GitHub Pages (Mirror)](https://milamanzarek.github.io/salle-duel/) · [Repo](https://github.com/milamanzarek/salle-duel) · [Architecture](ARCHITECTURE.md) · [Playtest Guide](PLAYTEST_FEEDBACK_GUIDE.md) · [Agent Guide](../AGENTS.md)

## Pitch

**SALLE DUEL** is a crisp 16-bit retro indoor fencing duel game inspired by the tactile 3-height fencing mechanics of *Sid Meier's Pirates!* (1987), rebuilt from the ground up inside a sunlit European fencing salle with equal-skill **Standing Fencing** and **Wheelchair Fencing** modes.

## Core 30-Second Loop

1. **READ:** Watch your rival's spacing (standing strip footwork or seated wheelchair trunk lean), guard height (High / Mid / Low), and weapon tempo.
2. **ACT:** Advance/lean in, feint to draw a parry, beat-parry a lunge, or commit to an attack or deep lunge/extend.
3. **FEEDBACK:** Hitstop freeze, metallic spark burst, blade flex, authentic electronic scoring-machine lamps (`●` Left Red, `◆` Right Green, `□` White Off-Target, `◄`/`►` Priority arrow), buzzer tone, and crowd reaction.
4. **REWARD:** Shift the Morale tug-of-war (Arcade) or land the clean touch (Olympic) and climb the 5-rival Salle Ladder or rematch in Local 2P Hotseat.

## Modes & Disciplines

| Dimension | Option A | Option B |
| :--- | :--- | :--- |
| **Discipline** | **Standing Fencing:** free strip footwork, advance/retreat, lunge, 2m warnings, edge pushback | **Wheelchair Fencing:** bolted metal competition **frames**, calibrated fixed arm-reach distance, cambered sports wheelchairs, protective conductive apron (Foil/Sabre), overhead reels & body cords, crisp forward/back trunk lean |
| **Ruleset** | **Arcade Mode (Classic 1987):** Morale meter (`100` to `0`) tug-of-war; clubmates sparring on background strips/frames subtly nudge Momentum/Morale | **Olympic Mode:** `5`-touch (or `15`-touch) bout, `3:00` clock, referee calls (`En garde`, `Ready`, `Fence`, `Halt`), Right-of-Way / Priority in Foil & Sabre, doubles in Epee, pure 1v1 skill |
| **Play Mode** | **1P vs. AI Salle Ladder:** 5 escalating rivals with distinct styles | **Local 2P Hotseat:** same keyboard (`WASD + F/G/H/R` vs. `Arrows + J/K/L/U`) |

## Weapons & Classic Blade Skins

| Olympic Weapon | Classic Skin Toggle | Speed | Reach | Morale Impact | Target / Priority Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Foil** | Rapier | Fast | Medium-Long | Standard (16) | Torso valid (`□` off-target lamp on limb/mask miss); **Priority ON** |
| **Epee** | Longsword | Balanced | Longest | Balanced (18) | Full-body valid target; **No Priority (Double Touches count)** |
| **Sabre** | Cutlass | Explosive | Short-Medium | Heavy (24) | Slash attack, upper body valid; **Priority ON** |

## 3-Height Combat & Controls

- **Standing:** `A / D` (P2: `← / →`) advance & retreat along the strip.
- **Wheelchair:** `A / D` (P2: `← / →`) lean trunk back (defensive range) / extend trunk forward (attacking reach & tempo) inside locked frames.
- **Guard Heights:** `W / S` or `1 / 2 / 3` (P2: `↑ / ↓`) shift guard High / Mid / Low. Passive guard matching blocks standard attacks.
- **Attack / Riposte (Hit):** `Space` or `F` (P2: `J`) quick thrust or slash at current height (faster & boosted right after a parry!).
- **Lunge / Deep Extend:** `G` (P2: `K`) high-commitment reach burst with heavier reward and longer recovery if parried/missed.
- **Feint / Disengage:** `H` (P2: `L`) brief bait thrust that shifts line height and draws reactive parries.
- **Active Parry / Beat:** `R`, `E`, or Left `Shift` (P2: `U`, `I`, or Right `Shift`) crisp timed parry window. Stopping a blade grants spark burst, stun on attacker, Priority claim, and Riposte boost.
- **Accessibility:** Distinct shape tokens accompany every scoring lamp (`●` Left, `◆` Right, `□` Off-Target, `◄/►` Priority), and live `<kbd>` keycaps light up under the arena as you play.

## Classic Indoor Salle Ladder

1. **M. Moreau** (Club Apprentice): Steady mid-line tempo, teaches spacing and height switching.
2. **N. Reyes** (Tempo Tactician): Crisp feints and line changes, tests active parry timing.
3. **S. Lindholm** (Distance Hawk): Patient counter-attacker who punishes blind lunges.
4. **D. Okafor** (The Pressure Coach): Relentless forward pressure forcing sharp ripostes.
5. **Maitre V. Volkov** (Salle Grandmaster): Reads height habits and executes crisp parry-ripostes.

## Art & Audio Direction

- **Internal Resolution:** `480 × 270` (`16:9`) crisp nearest-neighbor pixel art inside a bright Olympic slate-blue and cool limestone indoor fencing salle (zero brown): pale limestone walls, steel-navy wainscoting, slate-blue sprung court floor, 3 tall arched clerestory windows casting cool daylight shafts, floating dust motes, club pennants, wall weapon rack, overhead scoring machine, overhead twin cable reels with sagging body cords, cheering spectators, and 2 animated background sparring pairs matching the active discipline (standing strips or bolted wheelchair frames).
- **Audio:** 100% procedural Web Audio API sound pack: metallic blade clangs, bell-guard ring, hardwood step thuds, frame-clamp lock clicks, authentic electronic scoring-machine buzzer, soft salle crowd murmurs & applause, mute toggle, and ambient salle toggle.

## Architecture & Portability

- **Stack:** Vite + TypeScript + HTML5 Canvas (zero runtime dependencies, zero backend, zero cookies/tracking).
- **Responsive UX:** Live `<kbd>` keycap dock on desktop (`1280x720`), symmetrical stacked touch pad in phone portrait (`390x844`), and 3-column Nintendo-Switch-style handheld layout in phone landscape (`740x310`) with mathematically locked `16:9` aspect ratio.
- **i18n:** English-first dictionary (`src/i18n/en.ts`) ready for RU and TT packs.
- **Deployment:** `base: './'` auto-deployed to both **Vercel** and **GitHub Pages** on pushes to `main` (and itch.io-ready static `dist/` zip). See [ARCHITECTURE.md](ARCHITECTURE.md) for module details and formulas.
