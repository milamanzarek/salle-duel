# SALLE DUEL

A 16-bit retro indoor fencing salle duel game inspired by the tactile 3-height fencing mechanics of *Sid Meier's Pirates!* (1987), featuring authentic **Standing Fencing** and locked-frame **Wheelchair Fencing** modes.

## Features

- **Standing & Wheelchair Fencing Parity:**
  - **Standing Fencing:** Free strip footwork, advance/retreat, lunge, 2m warning lines, and edge pushback.
  - **Wheelchair Fencing:** Authentic bolted metal competition **frames** anchored to the salle floor, calibrated equal arm-reach distance, cambered sports wheelchairs with spoke guards, protective conductive apron (Foil/Sabre), overhead reels & body cords, and crisp trunk lean/extension combat.
- **Foil, Epee & Sabre (+ Classic Blade Toggle):** Toggle between Olympic labels (`Foil / Epee / Sabre`) and classic blade skins (`Rapier / Longsword / Cutlass`).
- **Two Rulesets:**
  - **Arcade Mode:** Morale tug-of-war (`100` to `0`) where clubmates sparring on background strips/frames subtly nudge momentum.
  - **Olympic Mode:** `5`-touch or `15`-touch bouts, `3:00` clock, referee calls (`En garde`, `Ready`, `Fence`, `Halt`), Right-of-Way (Priority) arrows in Foil & Sabre, doubles in Epee, and pure 1v1 scoring.
- **Play Modes:** `1P vs. AI` 5-rival Salle Ladder or `Local 2P Hotseat` on one keyboard.
- **Procedural 16-Bit Visuals & Audio:** `480 × 270` pixel-art sunlit indoor salle plus Web Audio API metallic blade clangs, frame-lock clicks, authentic scoring-machine buzzer, and salle applause (zero external media files).
- **Colorblind-Safe Lamps:** Overhead scoring box pairs colors with distinct shapes (`●` Left, `◆` Right, `□` Off-Target, `◄/►` Priority).

## Controls

| Action | Player 1 | Player 2 (Hotseat) |
| :--- | :--- | :--- |
| Move / Lean Back & Forward | `A` / `D` | `←` / `→` |
| Guard Height (High / Mid / Low) | `W` / `S` or `1` / `2` / `3` | `↑` / `↓` |
| Hit (Attack / Riposte) | `Space` or `F` | `J` |
| Lunge / Deep Extend | `G` | `K` |
| Feint / Disengage | `H` | `L` |
| Active Parry / Beat | `R`, `E`, or Left `Shift` | `U`, `I`, or Right `Shift` |
| Pause | `Esc` or `P` | `Esc` or `P` |

Touch/pointer buttons automatically appear on narrow/touch viewports.

## Development

```bash
npm install
npm run dev
npm run test
npm run typecheck
npm run build
```

## Documentation

See [docs/GDD.md](docs/GDD.md) for the complete Game Design Document.
