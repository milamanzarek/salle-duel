import { emptyInput, getBladeTipX, getTargetFrontX } from './combat';
import { HEIGHT_ORDER, RIVAL_LADDER, WEAPON_STATS } from './constants';
import type { FighterInput, Height, MatchState } from './types';

export class SalleAI {
  private decisionTimer = 0;
  private holdMove: -1 | 0 | 1 = 0;
  private targetHeight: Height = 'mid';
  private pendingParry = false;
  private pendingAttack = false;
  private pendingLunge = false;
  private pendingFeint = false;
  private lastPlayerActionId = -1;
  private parryReactionTimer = 0;

  reset(): void {
    this.decisionTimer = 0.15;
    this.holdMove = 0;
    this.targetHeight = 'mid';
    this.pendingParry = false;
    this.pendingAttack = false;
    this.pendingLunge = false;
    this.pendingFeint = false;
    this.lastPlayerActionId = -1;
    this.parryReactionTimer = 0;
  }

  private pickAdaptiveHeight(state: MatchState, fallback: Height, adaptRate: number): Height {
    if (state.p1HeightHistory.length >= 3 && Math.random() < adaptRate) {
      const counts: Record<Height, number> = { high: 0, mid: 0, low: 0 };
      for (const h of state.p1HeightHistory) counts[h] += 1;
      const fav = HEIGHT_ORDER.reduce((a, b) => (counts[a] >= counts[b] ? a : b));
      return fav;
    }
    return Math.random() < 0.45 ? fallback : HEIGHT_ORDER[Math.floor(Math.random() * 3)];
  }

  computeInput(state: MatchState, dt: number): FighterInput {
    const input = emptyInput();
    if (state.phase !== 'fence') return input;

    const rival = RIVAL_LADDER[Math.min(state.config.rivalIndex, RIVAL_LADDER.length - 1)];
    const me = state.right;
    const player = state.left;
    const d = state.config.discipline;
    const stats = WEAPON_STATS[state.config.weapon];

    // Estimate reach from AI's current position/lean to player's front target
    const myTip = getBladeTipX(me, d, state.config.weapon);
    const playerTarget = getTargetFrontX(player, d);
    const reachGap = myTip - playerTarget; // <= 0 means tip would hit neutral target right now!
    const approxStrikeGap = d === 'wheelchair' ? Math.abs(player.lean - me.lean) : Math.abs(player.x - me.x);

    // 1. Reactive defense when player launches a new attack/lunge/feint
    if (player.actionId !== this.lastPlayerActionId) {
      this.lastPlayerActionId = player.actionId;
      if (player.action === 'attack' || player.action === 'lunge' || player.action === 'riposte' || player.action === 'feint') {
        const reacts = Math.random() < (player.action === 'feint' ? rival.parrySkill * 0.9 : rival.parrySkill);
        if (reacts) {
          this.parryReactionTimer = Math.max(0.06, rival.reactionDelay * (0.7 + Math.random() * 0.5));
          this.targetHeight = player.attackHeight;
        }
      }
    }

    if (this.parryReactionTimer > 0) {
      this.parryReactionTimer -= dt;
      if (this.parryReactionTimer <= 0) {
        this.pendingParry = true;
        // Lean back in wheelchair mode or step back in standing when defending
        if (Math.random() < rival.retreatBias) {
          this.holdMove = 1; // world right = retreat for right fencer
        }
      }
    }

    // 2. Immediate riposte punish when AI holds riposte window!
    if (me.hasRiposteReady && me.action === 'idle') {
      input.setHeight = this.pickAdaptiveHeight(state, rival.preferredHeight, rival.heightAdaptRate);
      input.attack = true;
      input.move = -1; // press forward/lean in
      return input;
    }

    // 3. Periodic tactical decision loop
    this.decisionTimer -= dt;
    if (this.decisionTimer <= 0) {
      this.decisionTimer = Math.max(0.16, rival.reactionDelay * (0.85 + Math.random() * 0.75));
      this.targetHeight = this.pickAdaptiveHeight(state, rival.preferredHeight, rival.heightAdaptRate);

      const playerRecovering = player.action === 'stunned' || (player.action === 'lunge' && player.actionTimer < 0.22);

      if (d === 'wheelchair') {
        // Authentic wheelchair tempo & trunk-lean dance!
        if (playerRecovering) {
          this.holdMove = -1; // lean forward sharply!
          if (Math.random() < 0.85) this.pendingLunge = true;
          else this.pendingAttack = true;
        } else if (me.lean < -0.45 && Math.random() < rival.retreatBias * 0.6) {
          // Baiting distance pull!
          this.holdMove = 0;
        } else if (approxStrikeGap < 0.9 && Math.random() < rival.aggression * 0.65) {
          this.holdMove = -1; // lean in
          const roll = Math.random();
          if (roll < rival.feintRate) this.pendingFeint = true;
          else if (roll < rival.feintRate + 0.35) this.pendingLunge = true;
          else this.pendingAttack = true;
        } else if (Math.random() < rival.retreatBias * 0.85) {
          this.holdMove = 1; // lean back to pull target out of reach
        } else if (Math.random() < rival.aggression) {
          this.holdMove = -1;
          if (me.lean > 0.25 && Math.random() < 0.5) this.pendingAttack = true;
        } else {
          this.holdMove = 0;
        }
      } else {
        // Standing strip spacing & footwork
        const idealDist = stats.armReach + stats.bladeLength + 20;
        const actualDist = player.x < me.x ? me.x - player.x : idealDist;

        if (playerRecovering && actualDist < idealDist + 24) {
          this.holdMove = -1;
          this.pendingLunge = true;
        } else if (actualDist > idealDist + 14) {
          this.holdMove = -1; // advance
        } else if (actualDist < idealDist - 24 || reachGap < -18) {
          if (Math.random() < rival.retreatBias) {
            this.holdMove = 1; // pull distance
          } else {
            const roll = Math.random();
            if (roll < rival.feintRate) this.pendingFeint = true;
            else if (roll < rival.feintRate + 0.3) this.pendingLunge = true;
            else this.pendingAttack = true;
          }
        } else {
          // Sweet spot!
          const roll = Math.random();
          if (roll < rival.aggression * 0.45) {
            this.holdMove = -1;
            this.pendingAttack = true;
          } else if (roll < rival.aggression * 0.45 + rival.feintRate * 0.55) {
            this.pendingFeint = true;
          } else if (roll < 0.72) {
            this.holdMove = 1;
          } else {
            this.holdMove = 0;
          }
        }
      }
    }

    input.move = this.holdMove;
    input.setHeight = this.targetHeight;

    if (this.pendingParry) {
      input.parry = true;
      this.pendingParry = false;
    } else if (this.pendingFeint) {
      input.feint = true;
      this.pendingFeint = false;
    } else if (this.pendingLunge) {
      input.lunge = true;
      this.pendingLunge = false;
    } else if (this.pendingAttack) {
      input.attack = true;
      this.pendingAttack = false;
    }

    return input;
  }
}
