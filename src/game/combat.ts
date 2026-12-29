import {
  BOUT_CLOCK_SECONDS,
  FLOOR_Y,
  HEIGHT_ORDER,
  STANDING_MIN_GAP,
  STANDING_MOVE_SPEED,
  STANDING_RETREAT_SPEED,
  STANDING_START_LEFT_X,
  STANDING_START_RIGHT_X,
  STRIP_LEFT_X,
  STRIP_RIGHT_X,
  WC_FRAME_LEFT_X,
  WC_FRAME_RIGHT_X,
  WC_LEAN_PX_BACK,
  WC_LEAN_PX_FWD,
  WC_LEAN_RETURN_SPEED,
  WC_LEAN_SPEED,
  WC_MAX_LEAN_BACK,
  WC_MAX_LEAN_FORWARD,
  WEAPON_STATS,
} from './constants';
import type {
  BgBoutState,
  Discipline,
  FighterInput,
  FighterState,
  GameEvent,
  Height,
  MatchConfig,
  MatchState,
  Side,
  WeaponId,
} from './types';
import { EN } from '../i18n/en';

export function emptyInput(): FighterInput {
  return {
    move: 0,
    heightUp: false,
    heightDown: false,
    setHeight: null,
    attack: false,
    lunge: false,
    feint: false,
    parry: false,
  };
}

export function createFighter(side: Side, discipline: Discipline): FighterState {
  const startX =
    discipline === 'wheelchair'
      ? side === 'left'
        ? WC_FRAME_LEFT_X
        : WC_FRAME_RIGHT_X
      : side === 'left'
        ? STANDING_START_LEFT_X
        : STANDING_START_RIGHT_X;

  return {
    side,
    x: startX,
    lean: 0,
    height: 'mid',
    action: 'idle',
    actionTimer: 0,
    actionDuration: 0,
    actionHitApplied: false,
    attackHeight: 'mid',
    hasRiposteReady: false,
    riposteWindow: 0,
    parryCooldown: 0,
    stunTimer: 0,
    bladeBend: 0,
    bladeFlexVel: 0,
    stepPhase: 0,
    morale: 100,
    touches: 0,
    warningGiven: false,
    flashTimer: 0,
    isMovingForward: false,
    lastHitHeight: 'mid',
    actionId: 0,
  };
}

function createBgBouts(): BgBoutState[] {
  return [
    { x: 112, phase: 0.4, speed: 1.35, sparkTimer: 0, leftLean: 0, rightLean: 0, height: 'mid', clashSide: null },
    { x: 368, phase: 2.1, speed: 1.15, sparkTimer: 0, leftLean: 0, rightLean: 0, height: 'high', clashSide: null },
  ];
}

export function createMatch(config: MatchConfig): MatchState {
  const state: MatchState = {
    config: { ...config },
    phase: 'intro',
    phaseTimer: 1.0,
    clockSeconds: BOUT_CLOCK_SECONDS,
    hitstopTimer: 0,
    shakeTimer: 0,
    shakeMagnitude: 0,
    bannerText: config.discipline === 'wheelchair' ? EN.frameLockedNote : EN.stripNote,
    subBannerText: '',
    bannerTimer: 1.0,
    left: createFighter('left', config.discipline),
    right: createFighter('right', config.discipline),
    lamps: {
      leftColor: false,
      rightColor: false,
      leftOffTarget: false,
      rightOffTarget: false,
      priority: null,
      holdTimer: 0,
    },
    priority: null,
    priorityTimer: 0,
    pendingTouches: [],
    momentumTimer: 3.4,
    momentumFloatTimer: 0,
    momentumFloatSide: null,
    momentumFloatText: '',
    winner: null,
    bgBouts: createBgBouts(),
    crowdExcitement: 0.15,
    time: 0,
    events: [],
    p1HeightHistory: [],
    roundNumber: 1,
  };

  if (config.discipline === 'wheelchair') {
    state.events.push({ type: 'frame_lock' });
  }
  return state;
}

export function getDirection(side: Side): 1 | -1 {
  return side === 'left' ? 1 : -1;
}

export function getLeanOffsetPx(fighter: FighterState, discipline: Discipline): number {
  if (discipline === 'wheelchair') {
    return fighter.lean >= 0 ? fighter.lean * WC_LEAN_PX_FWD : fighter.lean * WC_LEAN_PX_BACK;
  }
  // Subtle athletic posture lean in standing mode
  return fighter.lean * 7;
}

export function getTorsoX(fighter: FighterState, discipline: Discipline): number {
  const dir = getDirection(fighter.side);
  return fighter.x + dir * getLeanOffsetPx(fighter, discipline);
}

export function getTargetFrontX(fighter: FighterState, discipline: Discipline): number {
  const dir = getDirection(fighter.side);
  const torso = getTorsoX(fighter, discipline);
  const torsoHalf = discipline === 'wheelchair' ? 11 : 10;
  return torso + dir * torsoHalf;
}

export function getActionExtensionPx(fighter: FighterState, weapon: WeaponId): number {
  const stats = WEAPON_STATS[weapon];
  if (fighter.action !== 'attack' && fighter.action !== 'lunge' && fighter.action !== 'riposte' && fighter.action !== 'feint') {
    return 0;
  }
  const t = fighter.actionDuration > 0 ? 1 - fighter.actionTimer / fighter.actionDuration : 1;

  if (fighter.action === 'feint') {
    // Quick bait extension (~45%)
    return Math.sin(Math.min(1, t) * Math.PI) * (stats.armReach * 0.6);
  }

  const isLunge = fighter.action === 'lunge';
  const windup = isLunge ? stats.lungeWindup : stats.attackWindup;
  const active = isLunge ? stats.lungeActive : stats.attackActive;
  const total = fighter.actionDuration;
  const elapsed = total - fighter.actionTimer;
  const maxExt = isLunge ? stats.armReach + stats.lungeBonusReach : stats.armReach;

  if (elapsed < windup) {
    return (elapsed / Math.max(0.01, windup)) * maxExt * 0.45 - 4 * (1 - elapsed / Math.max(0.01, windup));
  }
  if (elapsed < windup + active) {
    return maxExt;
  }
  const recT = (elapsed - windup - active) / Math.max(0.01, total - windup - active);
  return maxExt * (1 - recT * 0.85);
}

export function getBladeTipX(fighter: FighterState, discipline: Discipline, weapon: WeaponId): number {
  const stats = WEAPON_STATS[weapon];
  const dir = getDirection(fighter.side);
  const torso = getTorsoX(fighter, discipline);
  const ext = getActionExtensionPx(fighter, weapon);
  const baseGuardHand = discipline === 'wheelchair' ? 12 : 11;
  return torso + dir * (baseGuardHand + ext + stats.bladeLength);
}

export function getLineY(height: Height, discipline: Discipline): number {
  if (discipline === 'wheelchair') {
    switch (height) {
      case 'high':
        return FLOOR_Y - 58;
      case 'mid':
        return FLOOR_Y - 46;
      case 'low':
        return FLOOR_Y - 35;
    }
  }
  switch (height) {
    case 'high':
      return FLOOR_Y - 64;
    case 'mid':
      return FLOOR_Y - 48;
    case 'low':
      return FLOOR_Y - 33;
  }
}

export function shiftHeight(current: Height, delta: -1 | 1): Height {
  const idx = HEIGHT_ORDER.indexOf(current);
  const next = Math.max(0, Math.min(HEIGHT_ORDER.length - 1, idx + delta));
  return HEIGHT_ORDER[next];
}

export function drainEvents(state: MatchState): GameEvent[] {
  if (state.events.length === 0) return [];
  const out = state.events.slice();
  state.events.length = 0;
  return out;
}

function resetPositionsForEnGarde(state: MatchState): void {
  const d = state.config.discipline;
  const resetOne = (f: FighterState) => {
    f.x =
      d === 'wheelchair'
        ? f.side === 'left'
          ? WC_FRAME_LEFT_X
          : WC_FRAME_RIGHT_X
        : f.side === 'left'
          ? STANDING_START_LEFT_X
          : STANDING_START_RIGHT_X;
    f.lean = 0;
    f.action = 'idle';
    f.actionTimer = 0;
    f.actionDuration = 0;
    f.actionHitApplied = false;
    f.hasRiposteReady = false;
    f.riposteWindow = 0;
    f.stunTimer = 0;
    f.parryCooldown = 0;
    f.flashTimer = 0;
    f.isMovingForward = false;
  };
  resetOne(state.left);
  resetOne(state.right);
  state.priority = null;
  state.priorityTimer = 0;
  state.pendingTouches = [];
  state.lamps.leftColor = false;
  state.lamps.rightColor = false;
  state.lamps.leftOffTarget = false;
  state.lamps.rightOffTarget = false;
  state.lamps.priority = null;
  state.lamps.holdTimer = 0;
}

function setBanner(state: MatchState, main: string, sub = '', duration = 1.1): void {
  state.bannerText = main;
  state.subBannerText = sub;
  state.bannerTimer = duration;
}

function triggerShake(state: MatchState, magnitude: number, duration: number): void {
  state.shakeMagnitude = Math.max(state.shakeMagnitude, magnitude);
  state.shakeTimer = Math.max(state.shakeTimer, duration);
}

function updateBackgroundBouts(state: MatchState, dt: number): void {
  for (const bout of state.bgBouts) {
    bout.phase += dt * bout.speed;
    bout.leftLean = Math.sin(bout.phase * 1.4) * 0.65;
    bout.rightLean = Math.sin(bout.phase * 1.4 + 2.5) * 0.65;
    if (bout.sparkTimer > 0) {
      bout.sparkTimer = Math.max(0, bout.sparkTimer - dt);
    } else if (Math.sin(bout.phase * 2.7) > 0.96) {
      bout.sparkTimer = 0.25;
      bout.clashSide = Math.random() > 0.5 ? 'left' : 'right';
      bout.height = HEIGHT_ORDER[Math.floor(Math.random() * 3)];
    }
  }
}

function updateBladeSpring(fighter: FighterState, dt: number): void {
  const k = 180;
  const damp = 14;
  const force = -k * fighter.bladeBend - damp * fighter.bladeFlexVel;
  fighter.bladeFlexVel += force * dt;
  fighter.bladeBend += fighter.bladeFlexVel * dt;
  if (Math.abs(fighter.bladeBend) < 0.005 && Math.abs(fighter.bladeFlexVel) < 0.01) {
    fighter.bladeBend = 0;
    fighter.bladeFlexVel = 0;
  }
}

function awardPriority(state: MatchState, side: Side, force = false): void {
  if (!WEAPON_STATS[state.config.weapon].hasPriority) return;
  if (!force && state.priority !== null && state.priority !== side && state.priorityTimer > 0) {
    return;
  }
  state.priority = side;
  state.priorityTimer = 0.95;
  state.lamps.priority = side;
}

function finishBout(state: MatchState, winner: Side): void {
  state.winner = winner;
  state.crowdExcitement = 1.0;
  state.left.action = winner === 'left' ? 'victory' : 'defeat';
  state.right.action = winner === 'right' ? 'victory' : 'defeat';
  state.events.push({ type: winner === 'left' ? 'victory' : 'defeat', side: winner });
  if (state.config.playMode === 'ladder' && winner === 'left' && state.config.rivalIndex >= 4) {
    state.phase = 'ladder_complete';
    setBanner(state, EN.ladderCompleteTitle, EN.ladderCompleteSub, 999);
  } else {
    state.phase = 'gameover';
    const headline =
      state.config.playMode === 'hotseat'
        ? winner === 'left'
          ? EN.p1Wins
          : EN.p2Wins
        : winner === 'left'
          ? EN.victoryTitle
          : EN.defeatTitle;
    const sub =
      state.config.ruleset === 'olympic'
        ? `${state.left.touches} - ${state.right.touches}`
        : `${EN.moraleLabel}: ${Math.round(state.left.morale)} vs ${Math.round(state.right.morale)}`;
    setBanner(state, headline, sub, 999);
  }
}

function checkWinCondition(state: MatchState): boolean {
  if (state.config.ruleset === 'arcade') {
    if (state.left.morale <= 0 || state.right.morale <= 0) {
      const winner: Side = state.left.morale > state.right.morale ? 'left' : 'right';
      finishBout(state, winner);
      return true;
    }
    return false;
  }

  const target = state.config.targetTouches;
  if (state.left.touches >= target || state.right.touches >= target) {
    if (state.left.touches !== state.right.touches) {
      finishBout(state, state.left.touches > state.right.touches ? 'left' : 'right');
      return true;
    }
  }
  return false;
}

function resolvePendingTouches(state: MatchState): void {
  if (state.pendingTouches.length === 0) return;

  const stats = WEAPON_STATS[state.config.weapon];
  const leftHit = state.pendingTouches.find((p) => p.side === 'left');
  const rightHit = state.pendingTouches.find((p) => p.side === 'right');

  // If Olympic mode, resolve strictly using weapon lockout + priority rules
  if (state.config.ruleset === 'olympic') {
    state.pendingTouches = [];
    state.lamps.leftColor = Boolean(leftHit && !leftHit.offTarget);
    state.lamps.rightColor = Boolean(rightHit && !rightHit.offTarget);
    state.lamps.leftOffTarget = Boolean(leftHit && leftHit.offTarget);
    state.lamps.rightOffTarget = Boolean(rightHit && rightHit.offTarget);
    state.lamps.holdTimer = 1.6;
    state.events.push({ type: 'call_halt' });

    if (leftHit && rightHit) {
      if (!stats.hasPriority) {
        // Epee double touch! Both score valid touches unless already tied at target-1? In fencing both score; if both reach target simultaneously stay tied -> continue.
        if (!leftHit.offTarget) state.left.touches += 1;
        if (!rightHit.offTarget) state.right.touches += 1;
        state.left.action = 'hit';
        state.right.action = 'hit';
        state.events.push({ type: 'touch_double', x: (leftHit.worldX + rightHit.worldX) / 2, y: leftHit.worldY });
        setBanner(state, EN.callDoubleTouch, `${state.left.touches} - ${state.right.touches}`, 1.35);
      } else {
        // Foil / Sabre Priority resolution
        const prio = state.priority;
        if (prio === 'left') {
          if (leftHit.offTarget) {
            state.events.push({ type: 'touch_off', side: 'left', x: leftHit.worldX, y: leftHit.worldY });
            setBanner(state, EN.callOffTarget, EN.priorityLeft, 1.25);
          } else {
            state.left.touches += 1;
            state.right.action = 'hit';
            state.events.push({ type: 'touch_valid', side: 'left', x: leftHit.worldX, y: leftHit.worldY });
            setBanner(state, EN.callTouchLeft, leftHit.isRiposte ? EN.callRiposte : EN.priorityLeft, 1.35);
          }
        } else if (prio === 'right') {
          if (rightHit.offTarget) {
            state.events.push({ type: 'touch_off', side: 'right', x: rightHit.worldX, y: rightHit.worldY });
            setBanner(state, EN.callOffTarget, EN.priorityRight, 1.25);
          } else {
            state.right.touches += 1;
            state.left.action = 'hit';
            state.events.push({ type: 'touch_valid', side: 'right', x: rightHit.worldX, y: rightHit.worldY });
            setBanner(state, EN.callTouchRight, rightHit.isRiposte ? EN.callRiposte : EN.priorityRight, 1.35);
          }
        } else {
          state.events.push({ type: 'simul', x: (leftHit.worldX + rightHit.worldX) / 2, y: leftHit.worldY });
          setBanner(state, EN.callSimul, `${state.left.touches} - ${state.right.touches}`, 1.25);
        }
      }
    } else if (leftHit) {
      if (leftHit.offTarget) {
        state.events.push({ type: 'touch_off', side: 'left', x: leftHit.worldX, y: leftHit.worldY });
        setBanner(state, EN.callOffTarget, EN.sideLeft, 1.25);
      } else {
        state.left.touches += 1;
        state.right.action = 'hit';
        state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.45);
        state.events.push({ type: 'touch_valid', side: 'left', x: leftHit.worldX, y: leftHit.worldY });
        setBanner(state, EN.callTouchLeft, leftHit.isRiposte ? EN.callRiposte : `${state.left.touches} - ${state.right.touches}`, 1.35);
      }
    } else if (rightHit) {
      if (rightHit.offTarget) {
        state.events.push({ type: 'touch_off', side: 'right', x: rightHit.worldX, y: rightHit.worldY });
        setBanner(state, EN.callOffTarget, EN.sideRight, 1.25);
      } else {
        state.right.touches += 1;
        state.left.action = 'hit';
        state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.45);
        state.events.push({ type: 'touch_valid', side: 'right', x: rightHit.worldX, y: rightHit.worldY });
        setBanner(state, EN.callTouchRight, rightHit.isRiposte ? EN.callRiposte : `${state.left.touches} - ${state.right.touches}`, 1.35);
      }
    }

    state.hitstopTimer = 0.08;
    triggerShake(state, 3.2, 0.18);
    if (!checkWinCondition(state)) {
      state.phase = 'halt';
      state.phaseTimer = 1.35;
    }
    return;
  }

  // Arcade mode: fast, punchy Pirates!-style Morale drop (continuous flow!)
  for (const hit of state.pendingTouches) {
    const defender = hit.side === 'left' ? state.right : state.left;
    const attacker = hit.side === 'left' ? state.left : state.right;
    if (hit.offTarget) {
      state.lamps[hit.side === 'left' ? 'leftOffTarget' : 'rightOffTarget'] = true;
      state.lamps.holdTimer = 0.55;
      state.events.push({ type: 'touch_off', side: hit.side, x: hit.worldX, y: hit.worldY });
      setBanner(state, EN.callOffTarget, '', 0.65);
      continue;
    }

    let dmg = hit.isLunge ? stats.lungeMoraleDamage : stats.moraleDamage;
    if (hit.isRiposte) dmg = Math.round(dmg * stats.riposteBonus);
    defender.morale = Math.max(0, defender.morale - dmg);
    attacker.morale = Math.min(100, attacker.morale + 3);
    defender.flashTimer = 0.22;
    defender.stunTimer = Math.max(defender.stunTimer, 0.22);
    defender.action = 'hit';
    defender.actionTimer = 0.22;
    defender.actionDuration = 0.22;

    if (state.config.discipline === 'standing') {
      const pushDir = getDirection(hit.side);
      defender.x = Math.max(STRIP_LEFT_X + 10, Math.min(STRIP_RIGHT_X - 10, defender.x + pushDir * (hit.isLunge ? 18 : 11)));
    } else {
      // Knock trunk back inside the locked frame
      defender.lean = Math.max(WC_MAX_LEAN_BACK, defender.lean - 0.55);
    }

    state.lamps[hit.side === 'left' ? 'leftColor' : 'rightColor'] = true;
    state.lamps.holdTimer = 0.7;
    state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.35);
    state.hitstopTimer = 0.065;
    triggerShake(state, hit.isLunge ? 4.0 : 2.6, 0.14);
    state.events.push({ type: 'touch_valid', side: hit.side, x: hit.worldX, y: hit.worldY });
    setBanner(state, hit.isRiposte ? EN.callRiposte : hit.side === 'left' ? EN.callTouchLeft : EN.callTouchRight, `-${dmg} ${EN.moraleLabel.toUpperCase()}`, 0.75);
  }
  state.pendingTouches = [];
  checkWinCondition(state);
}

function registerHitAttempt(state: MatchState, attacker: FighterState, defender: FighterState): void {
  const stats = WEAPON_STATS[state.config.weapon];
  const d = state.config.discipline;
  const tipX = getBladeTipX(attacker, d, state.config.weapon);
  const targetX = getTargetFrontX(defender, d);
  const dir = getDirection(attacker.side);
  const penetration = (tipX - targetX) * dir;

  if (penetration < 0) return;

  attacker.actionHitApplied = true;
  const y = getLineY(attacker.attackHeight, d);

  // Check active beat-parry OR matching passive guard height!
  const heightsMatch = defender.height === attacker.attackHeight;
  const isParryActive = defender.action === 'parry';
  const canDefend =
    defender.action === 'idle' || defender.action === 'parry' || (defender.action === 'feint' && defender.actionTimer < 0.08);

  if (canDefend && (isParryActive && heightsMatch)) {
    // PERFECT PARRY!
    const wasLunge = attacker.action === 'lunge';
    defender.hasRiposteReady = true;
    defender.riposteWindow = 0.65;
    defender.bladeBend = -0.75 * getDirection(defender.side);
    defender.bladeFlexVel = 0;
    attacker.action = 'stunned';
    attacker.stunTimer = wasLunge ? 0.42 : 0.34;
    attacker.actionTimer = attacker.stunTimer;
    attacker.actionDuration = attacker.stunTimer;
    attacker.bladeBend = 0.9 * getDirection(attacker.side);
    awardPriority(state, defender.side, true);
    state.hitstopTimer = 0.075;
    triggerShake(state, 2.5, 0.12);
    state.events.push({ type: 'parry_perfect', side: defender.side, x: targetX, y });
    setBanner(state, EN.callParry, '', 0.6);
    if (state.config.ruleset === 'arcade') {
      attacker.morale = Math.max(0, attacker.morale - 4);
      defender.morale = Math.min(100, defender.morale + 4);
    }
    return;
  }

  if (canDefend && heightsMatch && !defender.hasRiposteReady) {
    // Standard passive guard block (blocks normal hits; lunge breaks passive guard slightly less cleanly unless parried!)
    const isLungeBreak = attacker.action === 'lunge' && stats.id === 'sabre';
    if (!isLungeBreak) {
      defender.hasRiposteReady = true;
      defender.riposteWindow = 0.48;
      defender.bladeBend = -0.42 * getDirection(defender.side);
      attacker.action = 'stunned';
      attacker.stunTimer = 0.24;
      attacker.actionTimer = 0.24;
      attacker.actionDuration = 0.24;
      attacker.bladeBend = 0.55 * getDirection(attacker.side);
      awardPriority(state, defender.side, true);
      state.hitstopTimer = 0.045;
      triggerShake(state, 1.5, 0.08);
      state.events.push({ type: 'parry_guard', side: defender.side, x: targetX, y });
      return;
    }
  }

  // Hit lands! Check authentic Foil off-target graze at extreme tip when defender is retreating/leaning away on high/low
  const defenderMovingAway =
    d === 'wheelchair' ? defender.lean < -0.55 : false;
  const isGrazeOffTarget =
    stats.hasOffTarget &&
    penetration < 8 &&
    attacker.attackHeight !== 'mid' &&
    (defenderMovingAway || defender.lean < -0.65);

  attacker.bladeBend = -0.8 * getDirection(attacker.side);
  defender.lastHitHeight = attacker.attackHeight;

  if (state.config.ruleset === 'olympic') {
    const alreadyPending = state.pendingTouches.some((p) => p.side === attacker.side);
    if (!alreadyPending) {
      // Wait for weapon lockout window so doubles / priority exchanges work authentically!
      state.pendingTouches.push({
        side: attacker.side,
        offTarget: isGrazeOffTarget,
        timer: state.pendingTouches.length > 0 ? Math.min(state.pendingTouches[0].timer, 0.01) : stats.lockoutWindow,
        isLunge: attacker.action === 'lunge',
        isRiposte: attacker.action === 'riposte',
        height: attacker.attackHeight,
        worldX: targetX,
        worldY: y,
      });
    }
  } else {
    state.pendingTouches.push({
      side: attacker.side,
      offTarget: isGrazeOffTarget,
      timer: 0,
      isLunge: attacker.action === 'lunge',
      isRiposte: attacker.action === 'riposte',
      height: attacker.attackHeight,
      worldX: targetX,
      worldY: y,
    });
    resolvePendingTouches(state);
  }
}

function updateFighterInput(
  state: MatchState,
  fighter: FighterState,
  opponent: FighterState,
  input: FighterInput,
  dt: number
): void {
  const stats = WEAPON_STATS[state.config.weapon];
  const d = state.config.discipline;
  const dir = getDirection(fighter.side);

  if (fighter.flashTimer > 0) fighter.flashTimer = Math.max(0, fighter.flashTimer - dt);
  if (fighter.parryCooldown > 0) fighter.parryCooldown = Math.max(0, fighter.parryCooldown - dt);
  if (fighter.riposteWindow > 0) {
    fighter.riposteWindow = Math.max(0, fighter.riposteWindow - dt);
    if (fighter.riposteWindow === 0) fighter.hasRiposteReady = false;
  }

  // Height switching works instantaneously during idle, parry, or feint end
  if (fighter.action === 'idle' || fighter.action === 'parry') {
    if (input.setHeight) {
      fighter.height = input.setHeight;
    } else if (input.heightUp) {
      fighter.height = shiftHeight(fighter.height, -1);
    } else if (input.heightDown) {
      fighter.height = shiftHeight(fighter.height, 1);
    }
  }

  // Movement / Wheelchair Trunk Lean
  const relativeMove = input.move * dir; // +1 forward/extend, -1 back/lean back
  fighter.isMovingForward = relativeMove > 0;

  const canMove = fighter.action === 'idle' || fighter.action === 'parry';

  if (d === 'wheelchair') {
    // Authentic bolted frame lock: hip X never drifts, crisp trunk lean controls reach & defense!
    if (canMove) {
      if (input.move !== 0) {
        fighter.lean += relativeMove * WC_LEAN_SPEED * dt;
      } else {
        if (fighter.lean > 0) fighter.lean = Math.max(0, fighter.lean - WC_LEAN_RETURN_SPEED * dt);
        else if (fighter.lean < 0) fighter.lean = Math.min(0, fighter.lean + WC_LEAN_RETURN_SPEED * dt);
      }
      fighter.lean = Math.max(WC_MAX_LEAN_BACK, Math.min(WC_MAX_LEAN_FORWARD, fighter.lean));
    } else if (fighter.action === 'lunge') {
      fighter.lean = Math.min(WC_MAX_LEAN_FORWARD, fighter.lean + 7.5 * dt);
    } else if (fighter.action === 'attack' || fighter.action === 'riposte') {
      fighter.lean = Math.min(0.85, fighter.lean + 4.2 * dt);
    } else if (fighter.action === 'hit' || fighter.action === 'stunned') {
      fighter.lean = Math.max(WC_MAX_LEAN_BACK, fighter.lean - 2.4 * dt);
    }
  } else {
    // Standing fencing: free strip footwork with crisp step cadence & min separation
    if (canMove && input.move !== 0) {
      const speed = relativeMove > 0 ? STANDING_MOVE_SPEED : STANDING_RETREAT_SPEED;
      const nextX = fighter.x + input.move * speed * dt;
      const prevStep = Math.floor(fighter.stepPhase);
      fighter.stepPhase += dt * (relativeMove > 0 ? 7.2 : 6.0);
      if (Math.floor(fighter.stepPhase) !== prevStep) {
        state.events.push({ type: 'step', side: fighter.side });
      }
      if (fighter.side === 'left') {
        const clamped = Math.max(STRIP_LEFT_X + 6, Math.min(opponent.x - STANDING_MIN_GAP, nextX));
        fighter.x = clamped;
      } else {
        const clamped = Math.min(STRIP_RIGHT_X - 6, Math.max(opponent.x + STANDING_MIN_GAP, nextX));
        fighter.x = clamped;
      }
      fighter.lean = relativeMove * 0.35;
    } else if (fighter.action === 'lunge') {
      const lungeSpeed = 76;
      const elapsed = fighter.actionDuration - fighter.actionTimer;
      if (elapsed < stats.lungeWindup + stats.lungeActive) {
        const nextX = fighter.x + dir * lungeSpeed * dt;
        if (fighter.side === 'left') {
          fighter.x = Math.min(opponent.x - STANDING_MIN_GAP + 8, Math.max(STRIP_LEFT_X + 6, nextX));
        } else {
          fighter.x = Math.max(opponent.x + STANDING_MIN_GAP - 8, Math.min(STRIP_RIGHT_X - 6, nextX));
        }
      }
      fighter.lean = 0.85;
    } else {
      fighter.lean *= 0.82;
    }

    // Back-line check in Standing mode!
    const atBackLine =
      (fighter.side === 'left' && fighter.x <= STRIP_LEFT_X + 7 && input.move < 0) ||
      (fighter.side === 'right' && fighter.x >= STRIP_RIGHT_X - 7 && input.move > 0);
    if (atBackLine && fighter.action === 'idle') {
      if (state.config.ruleset === 'olympic') {
        const scorer: Side = fighter.side === 'left' ? 'right' : 'left';
        state[scorer].touches += 1;
        state.lamps[scorer === 'left' ? 'leftColor' : 'rightColor'] = true;
        state.lamps.holdTimer = 1.4;
        state.events.push({ type: 'line_out', side: fighter.side });
        state.events.push({ type: 'call_halt' });
        setBanner(state, EN.callLineOut, scorer === 'left' ? EN.callTouchLeft : EN.callTouchRight, 1.35);
        if (!checkWinCondition(state)) {
          state.phase = 'halt';
          state.phaseTimer = 1.35;
        }
        return;
      } else {
        fighter.morale = Math.max(0, fighter.morale - 10 * dt);
        checkWinCondition(state);
      }
    }
  }

  // Trigger Combat Actions when idle
  if (fighter.action === 'idle') {
    if (input.parry && fighter.parryCooldown <= 0) {
      fighter.action = 'parry';
      fighter.actionDuration = stats.parryDuration;
      fighter.actionTimer = stats.parryDuration;
      fighter.parryCooldown = stats.parryCooldown;
      fighter.actionHitApplied = false;
      fighter.actionId += 1;
      state.events.push({ type: 'swing', side: fighter.side });
    } else if (input.feint) {
      fighter.action = 'feint';
      fighter.actionDuration = stats.feintDuration;
      fighter.actionTimer = stats.feintDuration;
      fighter.actionHitApplied = false;
      fighter.attackHeight = fighter.height;
      // Feint subtly shifts guard height at release to sell a disengage
      fighter.height = fighter.height === 'high' ? 'low' : fighter.height === 'low' ? 'mid' : 'high';
      fighter.actionId += 1;
      state.events.push({ type: 'feint', side: fighter.side });
      if (fighter.side === 'left') state.p1HeightHistory.push(fighter.height);
    } else if (input.lunge) {
      fighter.action = 'lunge';
      fighter.actionDuration = stats.lungeWindup + stats.lungeActive + stats.lungeRecovery;
      fighter.actionTimer = fighter.actionDuration;
      fighter.actionHitApplied = false;
      fighter.attackHeight = fighter.height;
      fighter.hasRiposteReady = false;
      fighter.actionId += 1;
      awardPriority(state, fighter.side);
      state.events.push({ type: 'swing', side: fighter.side });
      if (fighter.side === 'left') state.p1HeightHistory.push(fighter.attackHeight);
    } else if (input.attack) {
      const isRiposte = fighter.hasRiposteReady;
      fighter.action = isRiposte ? 'riposte' : 'attack';
      const windup = isRiposte ? stats.attackWindup * 0.72 : stats.attackWindup;
      fighter.actionDuration = windup + stats.attackActive + stats.attackRecovery;
      fighter.actionTimer = fighter.actionDuration;
      fighter.actionHitApplied = false;
      fighter.attackHeight = fighter.height;
      fighter.hasRiposteReady = false;
      fighter.riposteWindow = 0;
      fighter.actionId += 1;
      awardPriority(state, fighter.side, isRiposte);
      state.events.push({ type: isRiposte ? 'riposte_trigger' : 'swing', side: fighter.side });
      if (fighter.side === 'left') state.p1HeightHistory.push(fighter.attackHeight);
    }
  } else if (fighter.action === 'parry' && input.attack && fighter.hasRiposteReady) {
    // Allow instant parry-cancel into Riposte!
    fighter.action = 'riposte';
    const windup = stats.attackWindup * 0.65;
    fighter.actionDuration = windup + stats.attackActive + stats.attackRecovery;
    fighter.actionTimer = fighter.actionDuration;
    fighter.actionHitApplied = false;
    fighter.attackHeight = fighter.height;
    fighter.hasRiposteReady = false;
    fighter.riposteWindow = 0;
    fighter.actionId += 1;
    awardPriority(state, fighter.side);
    state.events.push({ type: 'riposte_trigger', side: fighter.side });
  }

  // Keep p1 history compact for AI adaptation
  if (state.p1HeightHistory.length > 12) {
    state.p1HeightHistory.shift();
  }

  // Advance active action timer & hit window
  if (fighter.action !== 'idle') {
    fighter.actionTimer -= dt;
    if (
      !fighter.actionHitApplied &&
      (fighter.action === 'attack' || fighter.action === 'lunge' || fighter.action === 'riposte')
    ) {
      const elapsed = fighter.actionDuration - fighter.actionTimer;
      const windup =
        fighter.action === 'lunge'
          ? stats.lungeWindup
          : fighter.action === 'riposte'
            ? stats.attackWindup * 0.7
            : stats.attackWindup;
      const active = fighter.action === 'lunge' ? stats.lungeActive : stats.attackActive;
      if (elapsed >= windup && elapsed <= windup + active) {
        registerHitAttempt(state, fighter, opponent);
      }
    }

    if (fighter.actionTimer <= 0 && fighter.action !== 'victory' && fighter.action !== 'defeat') {
      fighter.action = 'idle';
      fighter.actionTimer = 0;
      fighter.actionDuration = 0;
      fighter.actionHitApplied = false;
    }
  }
}

export function stepMatch(
  state: MatchState,
  leftInput: FighterInput,
  rightInput: FighterInput,
  dt: number
): void {
  state.time += dt;
  updateBackgroundBouts(state, dt);
  updateBladeSpring(state.left, dt);
  updateBladeSpring(state.right, dt);

  if (state.crowdExcitement > 0.12) {
    state.crowdExcitement = Math.max(0.12, state.crowdExcitement - dt * 0.25);
  }
  if (state.shakeTimer > 0) {
    state.shakeTimer = Math.max(0, state.shakeTimer - dt);
    if (state.shakeTimer === 0) state.shakeMagnitude = 0;
  }
  if (state.bannerTimer > 0 && state.phase !== 'gameover' && state.phase !== 'ladder_complete') {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
  }
  if (state.momentumFloatTimer > 0) {
    state.momentumFloatTimer = Math.max(0, state.momentumFloatTimer - dt);
  }
  if (state.lamps.holdTimer > 0) {
    state.lamps.holdTimer = Math.max(0, state.lamps.holdTimer - dt);
    if (state.lamps.holdTimer === 0) {
      state.lamps.leftColor = false;
      state.lamps.rightColor = false;
      state.lamps.leftOffTarget = false;
      state.lamps.rightOffTarget = false;
    }
  }
  if (state.priorityTimer > 0) {
    state.priorityTimer = Math.max(0, state.priorityTimer - dt);
    if (state.priorityTimer === 0 && state.pendingTouches.length === 0) {
      state.priority = null;
      state.lamps.priority = null;
    }
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  if (state.phase === 'intro') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      resetPositionsForEnGarde(state);
      state.phase = 'engarde';
      state.phaseTimer = 0.72;
      setBanner(state, EN.callEnGarde, '', 0.72);
      state.events.push({ type: 'call_engarde' });
    }
    return;
  }

  if (state.phase === 'engarde') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phase = 'ready';
      state.phaseTimer = 0.52;
      setBanner(state, EN.callReady, '', 0.52);
      state.events.push({ type: 'call_ready' });
    }
    return;
  }

  if (state.phase === 'ready') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phase = 'fence';
      setBanner(state, EN.callFence, '', 0.55);
      state.events.push({ type: 'call_fence' });
    }
    return;
  }

  if (state.phase === 'halt') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      if (state.clockSeconds <= 0) {
        const winner: Side = state.left.touches >= state.right.touches ? 'left' : 'right';
        finishBout(state, winner);
      } else {
        resetPositionsForEnGarde(state);
        state.phase = 'engarde';
        state.phaseTimer = 0.65;
        state.roundNumber += 1;
        setBanner(state, EN.callEnGarde, '', 0.65);
        state.events.push({ type: 'call_engarde' });
      }
    }
    return;
  }

  if (state.phase !== 'fence') {
    return;
  }

  // Olympic clock ticks during live fencing
  if (state.config.ruleset === 'olympic') {
    state.clockSeconds = Math.max(0, state.clockSeconds - dt);
    if (state.clockSeconds === 0) {
      state.events.push({ type: 'call_halt' });
      if (state.left.touches === state.right.touches) {
        // Sudden-death extra point!
        setBanner(state, EN.callTime, 'PRIORITY MINUTE', 1.2);
        state.clockSeconds = 60;
        awardPriority(state, Math.random() > 0.5 ? 'left' : 'right');
      } else {
        finishBout(state, state.left.touches > state.right.touches ? 'left' : 'right');
      }
      return;
    }
  }

  // Arcade Mode: side-piste clubmates subtly sway Morale (classic Pirates! background tension!)
  if (state.config.ruleset === 'arcade') {
    state.momentumTimer -= dt;
    if (state.momentumTimer <= 0) {
      state.momentumTimer = 3.2 + Math.random() * 2.2;
      const swaySide: Side = Math.random() > 0.5 ? 'left' : 'right';
      const delta = 3;
      if (swaySide === 'left') {
        state.left.morale = Math.min(100, state.left.morale + delta);
        state.right.morale = Math.max(4, state.right.morale - delta);
        state.momentumFloatSide = 'left';
        state.momentumFloatText = `${EN.momentumBoost}${delta}`;
      } else {
        state.right.morale = Math.min(100, state.right.morale + delta);
        state.left.morale = Math.max(4, state.left.morale - delta);
        state.momentumFloatSide = 'right';
        state.momentumFloatText = `${EN.momentumDrop}${delta}`;
      }
      state.momentumFloatTimer = 1.4;
      state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.25);
      state.events.push({ type: 'morale_sway', side: swaySide, delta });
      if (state.bgBouts[swaySide === 'left' ? 0 : 1]) {
        state.bgBouts[swaySide === 'left' ? 0 : 1].sparkTimer = 0.45;
      }
    }
  }

  // Process both fighters (symmetric order every other tick prevents bias)
  if (Math.floor(state.time * 60) % 2 === 0) {
    updateFighterInput(state, state.left, state.right, leftInput, dt);
    updateFighterInput(state, state.right, state.left, rightInput, dt);
  } else {
    updateFighterInput(state, state.right, state.left, rightInput, dt);
    updateFighterInput(state, state.left, state.right, leftInput, dt);
  }

  // Tick Olympic lockout window
  if (state.pendingTouches.length > 0) {
    for (const p of state.pendingTouches) {
      p.timer -= dt;
    }
    if (state.pendingTouches.some((p) => p.timer <= 0)) {
      resolvePendingTouches(state);
    }
  }
}
