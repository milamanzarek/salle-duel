import type { Height, RivalProfile, WeaponId, WeaponStats } from './types';

export const VIEW_WIDTH = 480;
export const VIEW_HEIGHT = 270;

export const FLOOR_Y = 224;
export const STRIP_LEFT_X = 52;
export const STRIP_RIGHT_X = 428;
export const STRIP_CENTER_X = VIEW_WIDTH / 2;

export const STANDING_START_LEFT_X = 176;
export const STANDING_START_RIGHT_X = 304;
export const STANDING_MIN_GAP = 54;
export const STANDING_MOVE_SPEED = 86; // px/sec advance
export const STANDING_RETREAT_SPEED = 74; // px/sec retreat

// Bolted competition wheelchair fencing frames (fixed equal-reach anchor points)
export const WC_FRAME_LEFT_X = 183;
export const WC_FRAME_RIGHT_X = 297;
export const WC_MAX_LEAN_BACK = -1.0;
export const WC_MAX_LEAN_FORWARD = 1.0;
export const WC_LEAN_SPEED = 5.6; // units/sec (crisp explosive lean!)
export const WC_LEAN_RETURN_SPEED = 2.6;
export const WC_LEAN_PX_BACK = 17;
export const WC_LEAN_PX_FWD = 23;

export const HEIGHT_ORDER: Height[] = ['high', 'mid', 'low'];

export const BOUT_CLOCK_SECONDS = 180;
export const FIXED_DT = 1 / 60;

export const WEAPON_STATS: Record<WeaponId, WeaponStats> = {
  foil: {
    id: 'foil',
    bladeLength: 56,
    armReach: 24,
    attackWindup: 0.09,
    attackActive: 0.14,
    attackRecovery: 0.16,
    lungeWindup: 0.12,
    lungeActive: 0.17,
    lungeRecovery: 0.28,
    lungeBonusReach: 22,
    parryDuration: 0.22,
    parryCooldown: 0.34,
    feintDuration: 0.19,
    moraleDamage: 16,
    lungeMoraleDamage: 22,
    riposteBonus: 1.25,
    lockoutWindow: 0.25,
    hasPriority: true,
    isSlash: false,
    hasOffTarget: true,
  },
  epee: {
    id: 'epee',
    bladeLength: 64,
    armReach: 26,
    attackWindup: 0.12,
    attackActive: 0.16,
    attackRecovery: 0.2,
    lungeWindup: 0.15,
    lungeActive: 0.18,
    lungeRecovery: 0.32,
    lungeBonusReach: 26,
    parryDuration: 0.2,
    parryCooldown: 0.38,
    feintDuration: 0.22,
    moraleDamage: 18,
    lungeMoraleDamage: 24,
    riposteBonus: 1.2,
    lockoutWindow: 0.12,
    hasPriority: false,
    isSlash: false,
    hasOffTarget: false,
  },
  sabre: {
    id: 'sabre',
    bladeLength: 54,
    armReach: 23,
    attackWindup: 0.07,
    attackActive: 0.13,
    attackRecovery: 0.15,
    lungeWindup: 0.1,
    lungeActive: 0.15,
    lungeRecovery: 0.24,
    lungeBonusReach: 20,
    parryDuration: 0.24,
    parryCooldown: 0.31,
    feintDuration: 0.17,
    moraleDamage: 23,
    lungeMoraleDamage: 30,
    riposteBonus: 1.2,
    lockoutWindow: 0.17,
    hasPriority: true,
    isSlash: true,
    hasOffTarget: false,
  },
};

export const RIVAL_LADDER: RivalProfile[] = [
  {
    id: 'moreau',
    trimColor: '#3a6b8c',
    secondaryColor: '#5c91b5',
    chairAccent: '#3a6b8c',
    skinTone: '#e8c1a0',
    aggression: 0.42,
    feintRate: 0.12,
    parrySkill: 0.3,
    retreatBias: 0.25,
    reactionDelay: 0.36,
    heightAdaptRate: 0.18,
    preferredHeight: 'mid',
    preferredWeapon: 'foil',
  },
  {
    id: 'reyes',
    trimColor: '#2f7a57',
    secondaryColor: '#54a67d',
    chairAccent: '#2f7a57',
    skinTone: '#d49d72',
    aggression: 0.54,
    feintRate: 0.45,
    parrySkill: 0.46,
    retreatBias: 0.34,
    reactionDelay: 0.27,
    heightAdaptRate: 0.34,
    preferredHeight: 'high',
    preferredWeapon: 'sabre',
  },
  {
    id: 'lindholm',
    trimColor: '#5d4a8a',
    secondaryColor: '#8671b8',
    chairAccent: '#5d4a8a',
    skinTone: '#f0cdb2',
    aggression: 0.38,
    feintRate: 0.24,
    parrySkill: 0.62,
    retreatBias: 0.68,
    reactionDelay: 0.21,
    heightAdaptRate: 0.48,
    preferredHeight: 'mid',
    preferredWeapon: 'epee',
  },
  {
    id: 'okafor',
    trimColor: '#a8472e',
    secondaryColor: '#d06a4f',
    chairAccent: '#a8472e',
    skinTone: '#7a4b32',
    aggression: 0.82,
    feintRate: 0.32,
    parrySkill: 0.54,
    retreatBias: 0.14,
    reactionDelay: 0.19,
    heightAdaptRate: 0.52,
    preferredHeight: 'high',
    preferredWeapon: 'sabre',
  },
  {
    id: 'volkov',
    trimColor: '#8f2432',
    secondaryColor: '#c24958',
    chairAccent: '#b88940',
    skinTone: '#e6bfa3',
    aggression: 0.68,
    feintRate: 0.48,
    parrySkill: 0.78,
    retreatBias: 0.42,
    reactionDelay: 0.14,
    heightAdaptRate: 0.74,
    preferredHeight: 'low',
    preferredWeapon: 'foil',
  },
];

// 16-bit Grand Palais / Olympic indoor salle palette (cool limestone, slate navy, brushed steel, zero brown!)
export const PALETTE = {
  wallDark: '#1b2838',
  wallPlaster: '#d8e1ec',
  wallPlasterShade: '#becbd9',
  wallPlasterLight: '#edf2f7',
  windowSkyTop: '#6da2cf',
  windowSkyBot: '#dce8f5',
  sunShaft: 'rgba(218, 236, 255, 0.14)',
  sunShaftStrong: 'rgba(220, 238, 255, 0.2)',
  oakDark: '#192434',
  oakMid: '#26354a',
  oakLight: '#3c506b',
  floorBase: '#2d3f57',
  floorAlt: '#27374d',
  floorLight: '#3b516e',
  floorLine: '#1f2d40',
  stripBase: '#9aa5b2',
  stripHighlight: '#c4cdd6',
  stripShade: '#697583',
  stripTape: '#f2f6fa',
  steelDark: '#1f2936',
  steelMid: '#4c5a6c',
  steelLight: '#a9b7c7',
  brassDark: '#3f5f82',
  brassMid: '#5c93c4',
  brassLight: '#8cc4f0',
  jacketWhite: '#f5f8fc',
  jacketShade: '#cfd8e3',
  jacketOutline: '#17202b',
  lameSilver: '#9aa6b4',
  lameLight: '#d3dde6',
  lameDark: '#64707e',
  maskMesh: '#212830',
  maskRim: '#dce4ed',
  lampBox: '#121923',
  lampBorder: '#475a70',
  lampOff: '#283342',
  lampRed: '#e03b40',
  lampRedGlow: 'rgba(224, 59, 64, 0.42)',
  lampGreen: '#1fa65e',
  lampGreenGlow: 'rgba(31, 166, 94, 0.42)',
  lampWhite: '#f2f6fa',
  lampWhiteGlow: 'rgba(242, 246, 250, 0.48)',
  priorityGold: '#7cc4fa',
  leftTeam: '#e03b40',
  leftTeamLight: '#f57377',
  rightTeam: '#1fa65e',
  rightTeamLight: '#4fd18c',
  textInk: '#101824',
  textLight: '#f2f6fa',
  sparkCore: '#f5faff',
  sparkEdge: '#7cc4fa',
  pennantNavy: '#1e3a5f',
  pennantCrimson: '#8c2638',
  pennantForest: '#1c5a46',
} as const;
