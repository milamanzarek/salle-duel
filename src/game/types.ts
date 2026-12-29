export type Discipline = 'standing' | 'wheelchair';
export type PlayMode = 'ladder' | 'hotseat';
export type Ruleset = 'arcade' | 'olympic';
export type WeaponId = 'foil' | 'epee' | 'sabre';
export type BladeSkin = 'olympic' | 'classic';
export type Side = 'left' | 'right';
export type Height = 'high' | 'mid' | 'low';

export type ActionState =
  | 'idle'
  | 'attack'
  | 'lunge'
  | 'feint'
  | 'parry'
  | 'riposte'
  | 'stunned'
  | 'hit'
  | 'victory'
  | 'defeat';

export type BoutPhase =
  | 'setup'
  | 'intro'
  | 'engarde'
  | 'ready'
  | 'fence'
  | 'halt'
  | 'gameover'
  | 'ladder_complete';

export type RivalId = 'moreau' | 'reyes' | 'lindholm' | 'okafor' | 'volkov';

export interface WeaponStats {
  id: WeaponId;
  bladeLength: number;
  armReach: number;
  attackWindup: number;
  attackActive: number;
  attackRecovery: number;
  lungeWindup: number;
  lungeActive: number;
  lungeRecovery: number;
  lungeBonusReach: number;
  parryDuration: number;
  parryCooldown: number;
  feintDuration: number;
  moraleDamage: number;
  lungeMoraleDamage: number;
  riposteBonus: number;
  lockoutWindow: number;
  hasPriority: boolean;
  isSlash: boolean;
  hasOffTarget: boolean;
}

export interface RivalProfile {
  id: RivalId;
  trimColor: string;
  secondaryColor: string;
  chairAccent: string;
  skinTone: string;
  aggression: number;
  feintRate: number;
  parrySkill: number;
  retreatBias: number;
  reactionDelay: number;
  heightAdaptRate: number;
  preferredHeight: Height;
  preferredWeapon: WeaponId;
}

export interface MatchConfig {
  discipline: Discipline;
  playMode: PlayMode;
  ruleset: Ruleset;
  weapon: WeaponId;
  bladeSkin: BladeSkin;
  targetTouches: 5 | 15;
  rivalIndex: number;
}

export interface FighterInput {
  move: -1 | 0 | 1; // -1 = world left, +1 = world right
  heightUp: boolean;
  heightDown: boolean;
  setHeight: Height | null;
  attack: boolean;
  lunge: boolean;
  feint: boolean;
  parry: boolean;
}

export interface FighterState {
  side: Side;
  x: number;
  lean: number; // -1 back to +1 forward (used heavily in wheelchair mode & subtle posture in standing)
  height: Height;
  action: ActionState;
  actionTimer: number;
  actionDuration: number;
  actionHitApplied: boolean;
  attackHeight: Height;
  hasRiposteReady: boolean;
  riposteWindow: number;
  parryCooldown: number;
  stunTimer: number;
  bladeBend: number; // -1..1 visual spring flex on hit/parry
  bladeFlexVel: number;
  stepPhase: number;
  morale: number; // 0..100 (Arcade)
  touches: number; // Olympic
  warningGiven: boolean;
  flashTimer: number;
  isMovingForward: boolean;
  lastHitHeight: Height;
  actionId: number;
}

export interface LampState {
  leftColor: boolean; // ● Red
  rightColor: boolean; // ◆ Green
  leftOffTarget: boolean; // □ White
  rightOffTarget: boolean; // □ White
  priority: Side | null;
  holdTimer: number;
}

export interface BgBoutState {
  x: number;
  phase: number;
  speed: number;
  sparkTimer: number;
  leftLean: number;
  rightLean: number;
  height: Height;
  clashSide: Side | null;
}

export interface PendingTouch {
  side: Side;
  offTarget: boolean;
  timer: number;
  isLunge: boolean;
  isRiposte: boolean;
  height: Height;
  worldX: number;
  worldY: number;
}

export type GameEventType =
  | 'call_engarde'
  | 'call_ready'
  | 'call_fence'
  | 'call_halt'
  | 'step'
  | 'frame_lock'
  | 'swing'
  | 'parry_perfect'
  | 'parry_guard'
  | 'touch_valid'
  | 'touch_off'
  | 'touch_double'
  | 'simul'
  | 'line_out'
  | 'morale_sway'
  | 'crowd_cheer'
  | 'victory'
  | 'defeat'
  | 'feint'
  | 'riposte_trigger';

export interface GameEvent {
  type: GameEventType;
  side?: Side;
  x?: number;
  y?: number;
  delta?: number;
  label?: string;
}

export interface MatchState {
  config: MatchConfig;
  phase: BoutPhase;
  phaseTimer: number;
  clockSeconds: number;
  hitstopTimer: number;
  shakeTimer: number;
  shakeMagnitude: number;
  bannerText: string;
  subBannerText: string;
  bannerTimer: number;
  left: FighterState;
  right: FighterState;
  lamps: LampState;
  priority: Side | null;
  priorityTimer: number;
  pendingTouches: PendingTouch[];
  momentumTimer: number;
  momentumFloatTimer: number;
  momentumFloatSide: Side | null;
  momentumFloatText: string;
  winner: Side | null;
  bgBouts: BgBoutState[];
  crowdExcitement: number; // 0..1
  time: number;
  events: GameEvent[];
  p1HeightHistory: Height[];
  roundNumber: number;
}
