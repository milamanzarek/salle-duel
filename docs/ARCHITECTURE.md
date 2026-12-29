# SALLE DUEL: Technical Architecture

Engineering reference for contributors and AI agents. For gameplay intent see [GDD.md](GDD.md); for invariants and workflow see [../AGENTS.md](../AGENTS.md).

## High-Level Data Flow

```mermaid
flowchart LR
  Input["Keyboard / Touch (engine.ts)"] --> Loop["Fixed 60 Hz Loop (engine.ts)"]
  AI["SalleAI (ai.ts)"] --> Loop
  Loop --> Combat["stepMatch() (combat.ts)"]
  Combat --> State["MatchState (types.ts)"]
  Combat --> Events["GameEvent Queue"]
  Events --> Audio["SalleAudio Web Audio (audio.ts)"]
  Events --> Particles["Spark / Dust Particles (engine.ts)"]
  State --> Sprites["renderSalleScene() 480x270 (sprites.ts)"]
  State --> Hud["renderHudOverlay() (hud.ts)"]
  State --> Shell["DOM Setup / Keycap Dock / Touch UI (shell.ts)"]
```

## Storage, State & Privacy Boundary

- **100% Client-Side Ephemeral State:** All bout scores, ladder progress (`rivalIndex`), weapon selection, and audio toggles live in memory only.
- **Zero backend, zero database, zero cookies, zero `localStorage`, zero analytics, zero external fonts or CDNs.**
- **Asset Bundling:** Every sound is synthesized on the fly with Web Audio API; every sprite is drawn procedurally to an offscreen `480x270` 2D canvas. Static assets in `public/` are strictly `favicon.png`, `apple-touch-icon.png`, and `og-card.jpg`.

## Combat Engine (`src/game/combat.ts`)

### Fixed Timestep & Determinism
- `FIXED_DT = 1 / 60` (`16.67 ms`) with frame delta clamped at `0.05 s` in `engine.ts`.
- Edge-triggered player actions (`up`, `down`, `attack`, `lunge`, `feint`, `parry`, `setHeight`) are queued on `keydown` / `pointerdown` and consumed inside the next fixed tick so quick taps never drop.
- Update order alternates `left`/`right` every other tick (`Math.floor(state.time * 60) % 2`) to eliminate first-mover bias.

### Single Source of Truth Geometry
All reach calculations and sprite rendering share the same functions in `src/game/combat.ts`:
- `getLeanOffsetPx(fighter, discipline)`
  - Standing: `lean * 7` subtle athletic posture shift.
  - Wheelchair: `lean >= 0 ? lean * WC_LEAN_PX_FWD (23) : lean * WC_LEAN_PX_BACK (17)` with hip `x` permanently locked inside bolted frames (`WC_FRAME_LEFT_X = 183`, `WC_FRAME_RIGHT_X = 297`, `114 px` center separation).
- `getTorsoX(fighter, discipline)` = `x + dir * getLeanOffsetPx(...)`
- `getTargetFrontX(fighter, discipline)` = `torsoX + dir * (wheelchair ? 11 : 10)`
- `getActionExtensionPx(fighter, weapon)` drives both thrust/lunge hitbox reach and drawn arm/glove position.
- `getBladeTipX(fighter, discipline, weapon)` = `torsoX + dir * (baseGuardHand + ext + bladeLength)`
- `getLineY(height, discipline)` maps `'high' | 'mid' | 'low'` identically for guards, hits, sparks, and the 3-dot visual guard indicator.

### Weapon Parameters (`src/game/constants.ts`)

| Weapon | Blade | Arm | Windup / Active / Rec (Attack) | Lunge Bonus | Lockout | Morale (Hit / Lunge) | Priority | Off-Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `foil` | `56` | `24` | `0.09 / 0.14 / 0.16 s` | `+22 px` | `0.25 s` | `16 / 22` | Yes | Yes (`□`) |
| `epee` | `64` | `26` | `0.12 / 0.16 / 0.20 s` | `+26 px` | `0.12 s` | `18 / 24` | No (Doubles OK) | No |
| `sabre` | `54` | `23` | `0.07 / 0.13 / 0.15 s` | `+20 px` | `0.17 s` | `23 / 30` | Yes (Slash) | No |

### Priority (Right-of-Way) Rules
- `awardPriority(state, side, force = false)` **never** lets a counter-attack overwrite an active opposing attacking threat (`state.priority !== null && state.priority !== side && state.priorityTimer > 0`).
- Priority flips forcibly (`force = true`) only on a **parry / passive guard block** or a triggered **riposte**.
- In Olympic Mode, simultaneous touches inside `lockoutWindow`:
  - **Epee:** Both fencers receive `+1` touch (`DOUBLE TOUCH`).
  - **Foil / Sabre:** Awarded solely to `state.priority`; if `null`, `SIMULTANEOUS` (no touch).

### Bout Phases & Transitions
`setup` -> `intro` (`1.0 s`) -> `engarde` (`0.72 s`) -> `ready` (`0.52 s`) -> `fence` <-> `halt` (`1.35 s`, Olympic only) -> `gameover` or `ladder_complete` (after defeating rival index `4`, `Maitre V. Volkov`).

## AI Architecture (`src/game/ai.ts`)

`SalleAI` controls the right fencer in `1P Salle Ladder` using per-rival tuning from `RIVAL_LADDER`:
- `aggression`: willingness to initiate attacks/lunges or press forward.
- `feintRate`: probability of choosing a height-shifting feint over a direct hit.
- `parrySkill` + `reactionDelay`: chance and speed of reacting to `player.actionId` changes.
- `retreatBias`: tendency to pull distance / lean back defensively.
- `heightAdaptRate`: probability of reading the player's last 12 attacking heights (`p1HeightHistory`).

## Rendering Pipeline (`src/game/sprites.ts` & `src/game/hud.ts`)

- Internal logical canvas: `480 x 270`, rendered with `imageSmoothingEnabled = false` and CSS `image-rendering: pixelated; image-rendering: crisp-edges;`.
- Layer stack (back to front):
  1. Limestone walls, slate-navy wainscoting, arched clerestory windows, diagonal daylight shafts, dust motes, pennants, wall weapon rack, vintage engraving frame.
  2. Elevated gallery bench with 10 animated spectators (clap rate scales with `crowdExcitement`).
  3. 2 background side-piste sparring pairs (matching active `discipline`: mini strips in Standing, mini bolted frames in Wheelchair; flash warm ice-blue on Arcade momentum sway).
  4. Overhead electronic scoring machine (`● L`, `◆ R`, `□` off-target, clock or morale bars, `◄ P` / `P ►` or `DBL OK`).
  5. Foreground conductive strip (Standing) or bolted steel competition frames with center calibration collar (Wheelchair).
  6. Overhead cable reels with quadratic-bezier sagging body cords anchored behind each torso.
  7. Articulated fencers with shared torso/arm rotation kinematics (`angle = Math.atan2(leanPx, 28)` in Wheelchair mode so the weapon arm stays bolted to the shoulder), metallic conductive lamé/apron (`foil`/`sabre`), spring-damped blade bend, sabre/cutlass slash arc, and 3-height guard indicator dots.
  8. Particles (sparks & court dust) + floating Arcade momentum cue.
  9. `renderHudOverlay()`: top nameplates, bottom `L:`/`R:` line badges, dynamic-width weapon/arena badge, and centered referee banner (with Round 1 quick-control hint during `engarde`/`ready`).

## Procedural Audio Map (`src/game/audio.ts`)

| Event / Call | Synthesis |
| :--- | :--- |
| `step` | Short downward triangle thud (`115 -> 48 Hz`) |
| `frame_lock` | Twin mechanical square clicks (`420 Hz`, `620 Hz`) |
| `swing` / `feint` / `riposte_trigger` | Bandpass-filtered noise whoosh (`1900 -> 800 Hz`) |
| `parry_perfect` / `parry_guard` | Multi-harmonic ringing steel overtones (`1320–3840 Hz`) |
| `touch_valid` / `touch_double` / `touch_off` | Authentic square/sawtooth electronic scoring-machine buzzers (`1280`, `1120`, `340 Hz`) |
| `crowd_cheer` | Layered bandpass applause bursts |
| `call_engarde` / `ready` / `fence` / `halt` | Ascending / descending triangle referee tones |
| `victory` / `defeat` | 4-note triangle fanfare (+ applause on win) |
| Ambience loop | Soft continuous bandpass room tone (`340 Hz`, toggled via `Salle On/Off`) |

## Responsive Layout Matrix (`src/style.css`)

| Viewport | Layout Behavior |
| :--- | :--- |
| Desktop (`>= 781px`, non-coarse) | Centered `16:9` arena (`width: min(100%, calc((100svh - 150px) * 16 / 9))`) + live `<kbd>` dock (`P1` row, plus `P2` row in Hotseat) |
| Phone Portrait (`<= 680px`, portrait) | Compact top bar -> `16:9` arena -> stacked Setup card (Setup hides touch pad) OR symmetrical 2-column labeled touch pad |
| Phone Landscape (`<= 540px` tall, landscape) | Slim top bar -> 3-column handheld grid (`LINE` + `FOOTWORK`/`TRUNK LEAN` left, strict `16:9` arena center, `STRIKE` + `TIMING` right), safe-area padding, compact no-scroll Setup overlay |

## Adding Languages (i18n)

1. Copy `src/i18n/en.ts` to `src/i18n/ru.ts` (or `src/i18n/tt.ts`), keeping the exact `I18nStrings` interface.
2. Preserve authentic wheelchair fencing terminology (`frames` / `рама`, never standing-fencing `strip` / `дорожка`).
3. Add a lightweight locale selector in `src/ui/shell.ts` that swaps the active dictionary reference and calls `syncSetupCopy()`.
