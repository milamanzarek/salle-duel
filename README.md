# SALLE DUEL

![SALLE DUEL: Standing and Wheelchair Fencing](public/og-card.jpg)

A 16-bit retro indoor fencing duel game inspired by the tactile 3-height fencing mechanics of *Sid Meier's Pirates!* (1987), rebuilt inside an Olympic slate-blue fencing salle with equal-skill **Standing Fencing** and locked-frame **Wheelchair Fencing** modes.

## Play Now (Free, Browser, No Install)

- **Main Link (Vercel):** https://salle-duel.vercel.app
- **Mirror (GitHub Pages):** https://milamanzarek.github.io/salle-duel/
- Works on **desktop keyboards**, **phones in portrait**, and **phones rotated sideways** (3-column handheld layout with thumb controls flanking the arena).

## Features

- **Standing & Wheelchair Fencing Parity:**
  - **Standing Fencing:** Free strip footwork, advance/retreat cadence, lunge spacing, 2m warning zones, and back-line rules.
  - **Wheelchair Fencing:** Authentic bolted metal competition **frames** anchored to the salle floor at calibrated equal arm-reach distance, cambered sports wheelchairs with spoke guards, protective conductive apron (Foil/Sabre), overhead reels & body cords, and crisp trunk lean/extension combat.
- **Foil, Epee & Sabre (+ Classic 1987 Blade Toggle):**
  - **Foil** (*Rapier*): Fast, precise thrust, torso valid (`□` white off-target lamp on tip grazes), **Priority / Right-of-Way ON**.
  - **Epee** (*Longsword*): Longest reach, full-body target, **no Priority (double touches count)**.
  - **Sabre** (*Cutlass*): Explosive slashing attack, heavy morale damage, **Priority / Right-of-Way ON**.
- **Two Rulesets:**
  - **Arcade Morale (1987-style):** Continuous morale tug-of-war (`100` down to `0`) where clubmates sparring on background strips or wheelchair frames subtly nudge momentum.
  - **Olympic Bout:** `5`-touch or `15`-touch bout, `3:00` clock, referee calls (`EN GARDE`, `READY`, `FENCE!`, `HALT!`), Right-of-Way arrows (`◄ P` / `P ►`), pure 1v1 skill.
- **Play Modes:** `1P Salle Ladder` against 5 escalating rivals (`M. Moreau`, `N. Reyes`, `S. Lindholm`, `D. Okafor`, `Maitre V. Volkov`) or `Local 2P Hotseat` on one keyboard.
- **16-Bit Art & Procedural Audio:** `480x270` pixel-art sunlit European salle (slate-navy, pale limestone, arched clerestory windows, brushed steel, ice-blue light shafts) + Web Audio API blade clangs, frame-clamp lock clicks, authentic electronic scoring-machine buzzer, and soft salle applause. Zero external audio or image dependencies.
- **Colorblind-Safe Lamps & Live Keycaps:** Scoring lights combine color and shape (`●` Left Red, `◆` Right Green, `□` Off-Target, `◄ P` / `P ►` Priority), and the bottom `<kbd>` dock lights up live as you press keys.

## Controls

### Desktop Keyboard

| Action | Player 1 | Player 2 (Hotseat) |
| :--- | :--- | :--- |
| Move (Standing) / Trunk Lean (Wheelchair) | `A` / `D` | `←` / `→` |
| Guard Line (High / Mid / Low) | `W` / `S` or `1` / `2` / `3` | `↑` / `↓` |
| Hit (Attack / Riposte) | `Space` or `F` | `J` |
| Lunge (Standing) / Extend (Wheelchair) | `G` | `K` |
| Feint / Disengage | `H` | `L` |
| Active Parry / Beat | `R`, `E`, or Left `Shift` | `U`, `I`, or Right `Shift` |
| Pause | `Esc` or `P` | `Esc` or `P` |

*In `1P Salle Ladder`, `←` / `→` and `↑` / `↓` also control Player 1.*

### Touch Devices (Phone / Tablet)

- **Portrait (`<= 680px` wide):** Arena sits cleanly above a symmetrical 2-column touch pad labeled `Line`, `Footwork` / `Trunk Lean`, `Strike`, and `Timing`.
- **Landscape (`<= 540px` tall):** Automatically switches to a 3-column handheld layout placing thumb controls on the left and right edges around a locked `16:9` arena.

## Quick Gameplay Tips

1. **Parry then Hit = Riposte:** Match your opponent's line (`High` / `Mid` / `Low` shown by the 3 vertical dots beside your weapon hand) and press `Parry` right as they commit. Immediately press `Hit` for a faster, boosted Riposte!
2. **Use Feint (`H`) Against Reactive Rivals:** Feint baits a parry and automatically shifts your line height so your follow-up attack slips through.
3. **In Wheelchair Mode, Lean (`A` / `D`) Is Your Footwork:** Leaning back pulls your torso out of range of neutral thrusts; leaning forward gains explosive reach and tempo.
4. **In Olympic Foil & Sabre, Priority Matters:** Whoever launches the clean attack first (or earns a parry) holds the `◄ P` / `P ►` light if both blades land together.

## Feedback & Playtesting

Trying **SALLE DUEL** as a gamer, *Sid Meier's Pirates!* veteran, fencer, or wheelchair fencer? Open an issue on [GitHub Issues](https://github.com/milamanzarek/salle-duel/issues) or see [docs/PLAYTEST_FEEDBACK_GUIDE.md](docs/PLAYTEST_FEEDBACK_GUIDE.md) for the specific timing, reach, and nostalgia questions we are testing.

## Local Development

```bash
npm install
npm run dev        # Start local dev server
npm run test       # Run Vitest unit suite (10 tests)
npm run typecheck  # Strict TypeScript check
npm run build      # Build production bundle into dist/
npm run preview    # Preview dist/ locally
```

### Packaging for itch.io (HTML5 Browser Embed)

```powershell
npm run build
Compress-Archive -Path dist\* -DestinationPath salle-duel-itch.zip -Force
```

## Documentation

- [docs/GDD.md](docs/GDD.md): Game Design Document (loop, modes, weapons, ladder)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Engineering architecture, combat math, renderer & audio map
- [docs/PLAYTEST_FEEDBACK_GUIDE.md](docs/PLAYTEST_FEEDBACK_GUIDE.md): Outreach copy, Google Form prompts, and feedback-to-code tuning map
- [AGENTS.md](AGENTS.md): Contributor & AI agent engineering guide
- [CHANGELOG.md](CHANGELOG.md): Release notes
