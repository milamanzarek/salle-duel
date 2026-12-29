import { describe, expect, it } from 'vitest';
import { createMatch, drainEvents, emptyInput, getBladeTipX, getTargetFrontX, stepMatch } from '../src/game/combat';
import { FIXED_DT, RIVAL_LADDER, WC_FRAME_LEFT_X, WC_FRAME_RIGHT_X, WEAPON_STATS } from '../src/game/constants';
import type { MatchConfig, MatchState } from '../src/game/types';
import { EN } from '../src/i18n/en';

function makeConfig(overrides: Partial<MatchConfig> = {}): MatchConfig {
  return {
    discipline: 'standing',
    playMode: 'ladder',
    ruleset: 'olympic',
    weapon: 'foil',
    bladeSkin: 'olympic',
    targetTouches: 5,
    rivalIndex: 0,
    ...overrides,
  };
}

function advanceToFence(state: MatchState): void {
  const idle = emptyInput();
  for (let i = 0; i < 240 && state.phase !== 'fence'; i += 1) {
    stepMatch(state, idle, idle, FIXED_DT);
  }
  drainEvents(state);
  expect(state.phase).toBe('fence');
}

describe('SALLE DUEL combat engine', () => {
  it('keeps wheelchair fencers bolted inside fixed competition frames while leaning trunk', () => {
    const state = createMatch(makeConfig({ discipline: 'wheelchair' }));
    advanceToFence(state);

    const leanIn = { ...emptyInput(), move: 1 as const };
    const leanBack = { ...emptyInput(), move: 1 as const }; // world right = lean back for right fencer
    for (let i = 0; i < 30; i += 1) {
      stepMatch(state, leanIn, leanBack, FIXED_DT);
    }

    expect(state.left.x).toBe(WC_FRAME_LEFT_X);
    expect(state.right.x).toBe(WC_FRAME_RIGHT_X);
    expect(state.left.lean).toBeGreaterThan(0.8);
    expect(state.right.lean).toBeLessThan(-0.8);
  });

  it('moves standing fencers freely along the strip with minimum separation', () => {
    const state = createMatch(makeConfig({ discipline: 'standing' }));
    advanceToFence(state);
    const startLeft = state.left.x;
    const startRight = state.right.x;

    const p1 = { ...emptyInput(), move: 1 as const };
    const p2 = { ...emptyInput(), move: -1 as const };
    for (let i = 0; i < 60; i += 1) {
      stepMatch(state, p1, p2, FIXED_DT);
    }

    expect(state.left.x).toBeGreaterThan(startLeft);
    expect(state.right.x).toBeLessThan(startRight);
    expect(state.right.x - state.left.x).toBeGreaterThanOrEqual(54);
  });

  it('calibrates reach so leaning forward + lunge connects in wheelchair mode', () => {
    const state = createMatch(makeConfig({ discipline: 'wheelchair', weapon: 'foil' }));
    advanceToFence(state);

    // Lean left fencer in then lunge
    const leanIn = { ...emptyInput(), move: 1 as const };
    for (let i = 0; i < 20; i += 1) stepMatch(state, leanIn, emptyInput(), FIXED_DT);

    stepMatch(state, { ...emptyInput(), lunge: true }, emptyInput(), FIXED_DT);
    let maxTip = 0;
    for (let i = 0; i < 25; i += 1) {
      stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);
      maxTip = Math.max(maxTip, getBladeTipX(state.left, 'wheelchair', 'foil'));
    }

    expect(maxTip).toBeGreaterThanOrEqual(getTargetFrontX(state.right, 'wheelchair'));
  });

  it('triggers a perfect parry, awards priority, and enables a riposte', () => {
    const state = createMatch(makeConfig({ discipline: 'wheelchair', ruleset: 'olympic', weapon: 'foil' }));
    advanceToFence(state);
    state.left.lean = 0.85;
    state.left.height = 'mid';
    state.right.height = 'mid';

    // Left lunges on mid line; right hits active parry slightly before contact
    stepMatch(state, { ...emptyInput(), lunge: true }, emptyInput(), FIXED_DT);
    for (let i = 0; i < 5; i += 1) stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);
    stepMatch(state, emptyInput(), { ...emptyInput(), parry: true }, FIXED_DT);

    let sawParry = false;
    for (let i = 0; i < 16; i += 1) {
      stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);
      const evs = drainEvents(state);
      if (evs.some((e) => e.type === 'parry_perfect')) sawParry = true;
    }

    expect(sawParry).toBe(true);
    expect(state.right.hasRiposteReady).toBe(true);
    expect(state.priority).toBe('right');
    expect(state.left.action).toBe('stunned');
  });

  it('awards Epee double touches when both hit inside the lockout window', () => {
    const state = createMatch(makeConfig({ discipline: 'standing', ruleset: 'olympic', weapon: 'epee' }));
    advanceToFence(state);
    state.left.x = 205;
    state.right.x = 275;
    state.left.height = 'high';
    state.right.height = 'low';

    stepMatch(state, { ...emptyInput(), attack: true }, { ...emptyInput(), attack: true }, FIXED_DT);
    for (let i = 0; i < 40; i += 1) {
      stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);
    }

    expect(state.left.touches).toBe(1);
    expect(state.right.touches).toBe(1);
    expect(state.lamps.leftColor).toBe(true);
    expect(state.lamps.rightColor).toBe(true);
  });

  it('resolves Foil simultaneous hits by Priority (Right-of-Way)', () => {
    const state = createMatch(makeConfig({ discipline: 'standing', ruleset: 'olympic', weapon: 'foil' }));
    advanceToFence(state);
    state.left.x = 208;
    state.right.x = 272;
    state.left.height = 'high';
    state.right.height = 'low';

    // Left launches attack first -> earns priority!
    stepMatch(state, { ...emptyInput(), attack: true }, emptyInput(), FIXED_DT);
    expect(state.priority).toBe('left');
    // Right counter-attacks right after
    stepMatch(state, emptyInput(), { ...emptyInput(), attack: true }, FIXED_DT);

    for (let i = 0; i < 35; i += 1) {
      stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);
    }

    expect(state.left.touches).toBe(1);
    expect(state.right.touches).toBe(0);
  });

  it('keeps Olympic mode free of random side-piste morale swings while Arcade mode sways morale', () => {
    const olympic = createMatch(makeConfig({ ruleset: 'olympic' }));
    advanceToFence(olympic);
    for (let i = 0; i < 400; i += 1) stepMatch(olympic, emptyInput(), emptyInput(), FIXED_DT);
    expect(olympic.left.morale).toBe(100);
    expect(olympic.right.morale).toBe(100);

    const arcade = createMatch(makeConfig({ ruleset: 'arcade' }));
    advanceToFence(arcade);
    let sawSway = false;
    for (let i = 0; i < 420; i += 1) {
      stepMatch(arcade, emptyInput(), emptyInput(), FIXED_DT);
      if (drainEvents(arcade).some((e) => e.type === 'morale_sway')) sawSway = true;
    }
    expect(sawSway).toBe(true);
  });

  it('ends Arcade bout cleanly when a fencer morale breaks to 0', () => {
    const state = createMatch(makeConfig({ discipline: 'standing', ruleset: 'arcade', weapon: 'sabre' }));
    advanceToFence(state);
    state.left.x = 205;
    state.right.x = 275;
    state.left.height = 'high';
    state.right.height = 'low';
    state.right.morale = WEAPON_STATS.sabre.lungeMoraleDamage - 1;

    stepMatch(state, { ...emptyInput(), lunge: true }, emptyInput(), FIXED_DT);
    for (let i = 0; i < 20; i += 1) stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);

    expect(state.right.morale).toBe(0);
    expect(state.phase).toBe('gameover');
    expect(state.winner).toBe('left');
  });

  it('triggers ladder_complete after defeating the 5th rival (Volkov)', () => {
    const state = createMatch(makeConfig({ playMode: 'ladder', rivalIndex: RIVAL_LADDER.length - 1, ruleset: 'olympic', targetTouches: 5 }));
    advanceToFence(state);
    state.left.x = 205;
    state.right.x = 275;
    state.left.touches = 4;
    state.left.height = 'high';
    state.right.height = 'low';

    stepMatch(state, { ...emptyInput(), attack: true }, emptyInput(), FIXED_DT);
    for (let i = 0; i < 30; i += 1) stepMatch(state, emptyInput(), emptyInput(), FIXED_DT);

    expect(state.phase).toBe('ladder_complete');
    expect(state.winner).toBe('left');
  });

  it('uses authentic wheelchair fencing terminology ("frames", zero "strip" in wheelchair strings)', () => {
    expect(EN.disciplineWheelchairDesc.toLowerCase()).toContain('frame');
    expect(EN.disciplineWheelchairDesc.toLowerCase()).not.toContain('strip');
    expect(EN.controlsTipWheelchair.toLowerCase()).toContain('frame');
    expect(EN.controlsTipWheelchair.toLowerCase()).not.toContain('strip');
    expect(EN.frameLockedNote.toLowerCase()).toContain('frame');
  });
});
