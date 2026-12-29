import { PALETTE, RIVAL_LADDER, STRIP_CENTER_X, VIEW_HEIGHT, VIEW_WIDTH } from './constants';
import { EN } from '../i18n/en';
import type { MatchState } from './types';

function drawTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  accent: string,
  align: 'left' | 'right'
): void {
  ctx.font = 'bold 8px monospace';
  const tw = ctx.measureText(text).width;
  const pw = tw + 12;
  const rx = align === 'left' ? x : x - pw;
  ctx.fillStyle = 'rgba(14, 21, 32, 0.86)';
  ctx.fillRect(Math.round(rx), Math.round(y), Math.round(pw), 14);
  ctx.fillStyle = accent;
  ctx.fillRect(Math.round(align === 'left' ? rx : rx + pw - 3), Math.round(y), 3, 14);
  ctx.fillStyle = PALETTE.textLight;
  ctx.textAlign = 'left';
  ctx.fillText(text, Math.round(rx + (align === 'left' ? 7 : 5)), Math.round(y + 10));
}

export function renderHudOverlay(ctx: CanvasRenderingContext2D, state: MatchState): void {
  const rival = RIVAL_LADDER[Math.min(state.config.rivalIndex, RIVAL_LADDER.length - 1)];
  const rivalInfo = EN.rivals[rival.id];
  const weaponInfo = EN.weapons[state.config.weapon];
  const weaponLabel = state.config.bladeSkin === 'classic' ? weaponInfo.classicName : weaponInfo.olympicName;

  // Top-left & Top-right crisp architectural nameplates (zero pills!)
  drawTag(ctx, 10, 14, state.config.playMode === 'hotseat' ? 'P1 · LEFT' : 'YOU · LEFT', PALETTE.leftTeam, 'left');
  drawTag(
    ctx,
    VIEW_WIDTH - 10,
    14,
    state.config.playMode === 'hotseat' ? 'P2 · RIGHT' : `${rivalInfo.name.toUpperCase()} · ${state.config.rivalIndex + 1}/5`,
    state.config.playMode === 'hotseat' ? PALETTE.rightTeam : rival.trimColor,
    'right'
  );

  // Subtle weapon & mode plaque centered along bottom floor margin (dynamic measured width!)
  const discTag = state.config.discipline === 'wheelchair' ? 'FRAMES' : 'STRIP';
  const modeText = `${weaponLabel.toUpperCase()} · ${discTag}`;
  ctx.font = 'bold 7px monospace';
  const modeW = Math.ceil(ctx.measureText(modeText).width) + 14;
  ctx.fillStyle = 'rgba(14, 21, 32, 0.84)';
  ctx.fillRect(Math.round(STRIP_CENTER_X - modeW / 2), VIEW_HEIGHT - 18, modeW, 12);
  ctx.fillStyle = '#e5edf7';
  ctx.textAlign = 'center';
  ctx.fillText(modeText, STRIP_CENTER_X, VIEW_HEIGHT - 9);

  // Symmetric height indicator badges anchored in bottom floor corners (zero wall/pennant overlap!)
  const drawHeightBadge = (x: number, label: string, h: string, color: string, alignRight: boolean) => {
    const text = `${label}: ${h.toUpperCase()}`;
    ctx.font = 'bold 7px monospace';
    const bw = Math.ceil(ctx.measureText(text).width) + 12;
    const rx = alignRight ? x - bw : x;
    ctx.fillStyle = 'rgba(14, 21, 32, 0.84)';
    ctx.fillRect(Math.round(rx), VIEW_HEIGHT - 18, bw, 12);
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(alignRight ? rx + bw - 3 : rx), VIEW_HEIGHT - 18, 3, 12);
    ctx.fillStyle = '#f2f6fa';
    ctx.textAlign = 'left';
    ctx.fillText(text, Math.round(rx + (alignRight ? 5 : 6)), VIEW_HEIGHT - 9);
  };
  drawHeightBadge(10, 'L', state.left.height, PALETTE.leftTeamLight, false);
  drawHeightBadge(
    VIEW_WIDTH - 10,
    'R',
    state.right.height,
    state.config.playMode === 'hotseat' ? PALETTE.rightTeamLight : rival.secondaryColor,
    true
  );

  // Center referee call banner (En Garde / Ready / Fence / Parry / Touch!)
  if (state.bannerTimer > 0 && state.phase !== 'setup' && state.phase !== 'gameover' && state.phase !== 'ladder_complete') {
    const text = state.bannerText;
    const sub =
      state.subBannerText ||
      (state.roundNumber === 1 && (state.phase === 'engarde' || state.phase === 'ready')
        ? state.config.discipline === 'wheelchair'
          ? 'A/D LEAN · W/S LINE · SPACE HIT · G EXT · R PARRY'
          : 'A/D MOVE · W/S LINE · SPACE HIT · G LUNGE · R PARRY'
        : '');
    ctx.font = 'bold 7px monospace';
    const subW = sub ? ctx.measureText(sub).width + 20 : 0;
    ctx.font = 'bold 14px monospace';
    const textW = ctx.measureText(text).width + 26;
    const w = Math.max(textW, subW, 96);
    const h = sub ? 34 : 24;
    const bx = STRIP_CENTER_X - w / 2;
    const by = 82;

    ctx.fillStyle = 'rgba(14, 21, 32, 0.9)';
    ctx.fillRect(Math.round(bx), Math.round(by), Math.round(w), h);
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(bx) + 0.5, Math.round(by) + 0.5, Math.round(w) - 1, h - 1);

    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.textLight;
    ctx.fillText(text, STRIP_CENTER_X, by + 16);

    if (sub) {
      ctx.font = 'bold 7px monospace';
      ctx.fillStyle = PALETTE.brassLight;
      ctx.fillText(sub, STRIP_CENTER_X, by + 28);
    }
  }
}
