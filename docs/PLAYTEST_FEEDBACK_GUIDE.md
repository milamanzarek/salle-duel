# Playtest & Feedback Guide

A practical playbook for putting **SALLE DUEL** in front of real video game players, *Sid Meier's Pirates!* (1987) veterans, fencers, and wheelchair fencers, and turning their feedback into targeted code tweaks.

## Live Share Links

- **Primary (Vercel):** https://salle-duel.vercel.app
- **Mirror (GitHub Pages):** https://milamanzarek.github.io/salle-duel/
- **Source & Issues:** https://github.com/milamanzarek/salle-duel/issues

## 4-Question Feedback Template (Google Form / DM / Survey)

Non-developers rarely submit GitHub issues. A 60-second **4-question Google Form** (zero login required, logs straight into a Sheet) gets far more honest answers:

1. **1987 *Pirates!* Feel:** How close do the timing, reach, and morale swing feel to the original *Sid Meier's Pirates!* duel? (`1` to `5` + optional *"What feels different or missing?"*)
2. **What Did You Play?** Checkboxes: `Standing` / `Wheelchair`, `Olympic Bout` / `Arcade Morale`, `Foil` / `Epee` / `Sabre`, `1P Ladder` / `2P Hotseat`, `Desktop` / `Phone Portrait` / `Phone Landscape`
3. **First 15 Seconds:** Were the controls obvious right away? (`Yes` / `Sort of` / `Confused` + *"What tripped you up?"*)
4. **One Change Next:** *"What is the single biggest annoyance or the #1 feature you'd add next?"*

## Where to Share (Check Community Self-Promo Rules First)

- **`r/SidMeiersPirates`:** Best audience for authentic 1987 duel nostalgia (specifically highlight `Classic 1987` blade labels and `Arcade Morale` mode!).
- **`r/playmygame` & `r/DestroyMyGame`:** Honest, blunt critique from indie players on game feel, timing windows, readability, and first-30-second onboarding.
- **`r/fencing` & adaptive/wheelchair fencing groups:** Real-world authenticity check on standing spacing, wheelchair bolted frames, trunk lean, Priority/Right-of-Way, and Foil off-target calls.
- **itch.io (`$0` HTML5 embed):** Run `npm run build` + `Compress-Archive -Path dist\* -DestinationPath salle-duel-itch.zip -Force`, upload as a free browser game, and collect comments right under the player.

## Copy-Paste Outreach Blurb

> I built a small browser game recreating the 3-height fencing duel feel from *Sid Meier's Pirates!* (1987), moved into an indoor fencing salle with both **standing fencing** and **locked-frame wheelchair fencing** (plus a `Classic 1987` toggle for `Rapier / Longsword / Cutlass` and `Arcade Morale` mode with side-piste swings).
>
> Play free in browser (desktop or phone, no install): https://salle-duel.vercel.app
>
> I don't play video games myself, so I'd love honest critique from gamers and *Pirates!* fans:
> 1. How close do the timing, reach, and morale swing feel to the 1987 original?
> 2. Were the controls obvious in the first 15 seconds?
> 3. What is the single biggest thing that felt awkward or that you'd change first?

## Feedback-to-Code Tuning Map

When playtesters report an issue, jump straight to these exact knobs:

| Playtester Complaint | Where to Tune | Key Constants / Functions |
| :--- | :--- | :--- |
| "Hits feel too short / whiff in wheelchair mode" | `src/game/constants.ts` | `WC_FRAME_LEFT_X` / `WC_FRAME_RIGHT_X`, `WC_LEAN_PX_FWD`, `WEAPON_STATS.*.bladeLength` |
| "Lean feels sluggish or twitchy" | `src/game/constants.ts` | `WC_LEAN_SPEED`, `WC_LEAN_RETURN_SPEED` |
| "Standing movement feels slow or cramped" | `src/game/constants.ts` | `STANDING_MOVE_SPEED`, `STANDING_RETREAT_SPEED`, `STANDING_MIN_GAP` |
| "Parry window feels too strict or forgiving" | `src/game/constants.ts` | `WEAPON_STATS.*.parryDuration`, `parryCooldown`, `riposteBonus` |
| "Lunge / Extend feels slow or unpunishable" | `src/game/constants.ts` | `lungeWindup`, `lungeActive`, `lungeRecovery`, `lungeMoraleDamage` |
| "AI parries everything / is too passive" | `src/game/constants.ts` | `RIVAL_LADDER` (`aggression`, `parrySkill`, `reactionDelay`, `feintRate`, `heightAdaptRate`) |
| "Arcade side-piste morale swings too often/rarely" | `src/game/combat.ts` | `momentumTimer` (`3.2 + Math.random() * 2.2`) and `delta = 3` |
| "Priority / doubles feel wrong" | `src/game/constants.ts` & `src/game/combat.ts` | `WEAPON_STATS.*.lockoutWindow`, `awardPriority()`, `resolvePendingTouches()` |
| "Sound is too loud or sharp" | `src/game/audio.ts` | Individual `gain` peaks inside `playParry`, `playScoringBuzzer`, `syncAmbience` |
| "Phone button too tight or needs bigger tap target" | `src/style.css` | `.touch-btn`, `@media (max-height: 540px) and (orientation: landscape)` |

After any balance tweak, run `npm run test && npm run typecheck && npm run build` and push to `main` to update both Vercel and GitHub Pages automatically.
