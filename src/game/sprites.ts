import { getActionExtensionPx, getDirection, getLeanOffsetPx, getLineY, getTorsoX } from './combat';
import {
  FLOOR_Y,
  PALETTE,
  RIVAL_LADDER,
  STRIP_CENTER_X,
  STRIP_LEFT_X,
  STRIP_RIGHT_X,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WC_FRAME_LEFT_X,
  WC_FRAME_RIGHT_X,
  WEAPON_STATS,
} from './constants';
import type { BgBoutState, BladeSkin, Discipline, FighterState, MatchState, WeaponId } from './types';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const SPECTATORS = [
  { x: 30, shirt: '#345275', hair: '#27303d', skin: '#e8c1a0', phase: 0.2 },
  { x: 64, shirt: '#7d3444', hair: '#1d222b', skin: '#c98e64', phase: 1.1 },
  { x: 96, shirt: '#2b6154', hair: '#455061', skin: '#f0cdb2', phase: 2.3 },
  { x: 146, shirt: '#4d4673', hair: '#242b36', skin: '#855336', phase: 0.8 },
  { x: 194, shirt: '#395570', hair: '#2c3645', skin: '#dfb48e', phase: 1.9 },
  { x: 286, shirt: '#465870', hair: '#1f2630', skin: '#e6c1a2', phase: 2.7 },
  { x: 334, shirt: '#265c52', hair: '#3b4657', skin: '#d1986e', phase: 0.5 },
  { x: 382, shirt: '#6a3c58', hair: '#1c2129', skin: '#6e4229', phase: 1.6 },
  { x: 416, shirt: '#355175', hair: '#525f73', skin: '#efccb0', phase: 3.1 },
  { x: 450, shirt: '#3f5f66', hair: '#27303d', skin: '#dfa77d', phase: 2.0 },
];

const DUST_MOTES = Array.from({ length: 24 }, (_, i) => ({
  baseX: ((i * 53) % VIEW_WIDTH) + 10,
  baseY: 40 + ((i * 37) % 165),
  speed: 4 + (i % 5) * 1.4,
  phase: i * 0.7,
}));

function r(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 1
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
  ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
  ctx.stroke();
}

function drawArchedWindow(ctx: CanvasRenderingContext2D, cx: number, topY: number, w: number, h: number): void {
  const half = w / 2;
  // Dark wood frame arch
  ctx.fillStyle = PALETTE.oakDark;
  ctx.fillRect(cx - half - 4, topY + half, w + 8, h - half + 4);
  ctx.beginPath();
  ctx.arc(cx, topY + half, half + 4, Math.PI, 0);
  ctx.fill();

  // Sky gradient inside glass
  const grad = ctx.createLinearGradient(cx, topY, cx, topY + h);
  grad.addColorStop(0, PALETTE.windowSkyTop);
  grad.addColorStop(1, PALETTE.windowSkyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(cx - half, topY + half, w, h - half);
  ctx.beginPath();
  ctx.arc(cx, topY + half, half, Math.PI, 0);
  ctx.fill();

  // Subtle sunlit clouds / pane reflection
  r(ctx, cx - half + 3, topY + half + 4, 8, h - half - 8, 'rgba(240,248,255,0.26)');

  // Mullions
  r(ctx, cx - 1, topY + 2, 2, h - 2, PALETTE.oakMid);
  r(ctx, cx - half, topY + half, w, 2, PALETTE.oakMid);
  r(ctx, cx - half, topY + half + Math.floor((h - half) * 0.45), w, 2, PALETTE.oakMid);
  r(ctx, cx - half - 5, topY + h, w + 10, 4, PALETTE.oakLight);
}

function drawPennant(ctx: CanvasRenderingContext2D, cx: number, y: number, color: string): void {
  r(ctx, cx - 11, y, 22, 2, PALETTE.brassMid);
  r(ctx, cx - 9, y + 2, 18, 28, color);
  // Crisp triangle tail
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - 9, y + 30);
  ctx.lineTo(cx, y + 40);
  ctx.lineTo(cx + 9, y + 30);
  ctx.closePath();
  ctx.fill();
  // Emblem bars
  r(ctx, cx - 6, y + 10, 12, 2, PALETTE.brassLight);
  r(ctx, cx - 1, y + 15, 2, 12, PALETTE.textLight);
  r(ctx, cx - 5, y + 20, 10, 2, PALETTE.textLight);
}

function drawWeaponRack(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  r(ctx, x, y, 42, 4, PALETTE.oakDark);
  r(ctx, x, y + 34, 42, 4, PALETTE.oakDark);
  r(ctx, x + 2, y + 4, 38, 30, 'rgba(25,36,52,0.16)');
  for (let i = 0; i < 6; i += 1) {
    const bx = x + 5 + i * 6;
    r(ctx, bx, y + 3, 1, 29, PALETTE.steelLight);
    r(ctx, bx - 2, y + 26, 5, 3, i % 2 === 0 ? PALETTE.brassMid : PALETTE.steelMid);
    r(ctx, bx, y + 29, 1, 5, PALETTE.oakDark);
  }
}

function drawVintageFrame(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  r(ctx, x, y, 32, 24, PALETTE.oakDark);
  r(ctx, x + 2, y + 2, 28, 20, PALETTE.wallPlasterLight);
  // Mini crossed blades silhouette
  line(ctx, x + 8, y + 18, x + 24, y + 6, PALETTE.oakDark, 1);
  line(ctx, x + 24, y + 18, x + 8, y + 6, PALETTE.oakDark, 1);
}

function drawSalleArchitecture(ctx: CanvasRenderingContext2D, time: number): void {
  // Upper warm plaster wall
  r(ctx, 0, 0, VIEW_WIDTH, 134, PALETTE.wallPlaster);
  r(ctx, 0, 0, VIEW_WIDTH, 16, PALETTE.wallDark);
  r(ctx, 0, 16, VIEW_WIDTH, 3, PALETTE.oakLight);

  // Subtle horizontal plaster depth band
  r(ctx, 0, 108, VIEW_WIDTH, 26, PALETTE.wallPlasterShade);

  // 3 Tall Arched Clerestory Windows
  drawArchedWindow(ctx, 78, 24, 48, 86);
  drawArchedWindow(ctx, 240, 24, 54, 86);
  drawArchedWindow(ctx, 402, 24, 48, 86);

  // Wall decor between windows
  drawPennant(ctx, 28, 28, PALETTE.pennantNavy);
  drawPennant(ctx, 138, 28, PALETTE.pennantCrimson);
  drawPennant(ctx, 342, 28, PALETTE.pennantForest);
  drawPennant(ctx, 452, 28, PALETTE.pennantNavy);
  drawWeaponRack(ctx, 160, 74);
  drawVintageFrame(ctx, 288, 78);

  // Lower paneled oak wainscoting
  r(ctx, 0, 126, VIEW_WIDTH, 4, PALETTE.oakLight);
  r(ctx, 0, 130, VIEW_WIDTH, 46, PALETTE.oakMid);
  for (let px = 4; px < VIEW_WIDTH; px += 28) {
    r(ctx, px, 135, 22, 34, PALETTE.oakDark);
    r(ctx, px + 2, 137, 18, 30, PALETTE.oakMid);
    r(ctx, px + 2, 137, 18, 2, PALETTE.oakLight);
  }
  r(ctx, 0, 174, VIEW_WIDTH, 4, PALETTE.oakDark);

  // Hardwood floor with plank perspective stripes
  const floorTop = 178;
  for (let y = floorTop; y < VIEW_HEIGHT; y += 6) {
    const row = Math.floor((y - floorTop) / 6);
    r(ctx, 0, y, VIEW_WIDTH, 6, row % 2 === 0 ? PALETTE.floorBase : PALETTE.floorAlt);
    r(ctx, 0, y + 5, VIEW_WIDTH, 1, PALETTE.floorLine);
    const offset = (row % 3) * 26;
    for (let sx = offset; sx < VIEW_WIDTH; sx += 58) {
      r(ctx, sx, y, 1, 5, PALETTE.floorLine);
    }
  }

  // Diagonal sunlit floor window reflections
  ctx.fillStyle = PALETTE.sunShaftStrong;
  [78, 240, 402].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx - 24, 178);
    ctx.lineTo(cx + 28, 178);
    ctx.lineTo(cx + 58, 270);
    ctx.lineTo(cx - 6, 270);
    ctx.closePath();
    ctx.fill();
  });

  // Volumetric golden daylight shafts descending from arched windows
  ctx.fillStyle = PALETTE.sunShaft;
  [78, 240, 402].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx - 24, 42);
    ctx.lineTo(cx + 24, 42);
    ctx.lineTo(cx + 68, 200);
    ctx.lineTo(cx - 10, 200);
    ctx.closePath();
    ctx.fill();
  });

  // Subtle floating dust motes in daylight shafts
  ctx.fillStyle = 'rgba(225, 240, 255, 0.32)';
  for (const mote of DUST_MOTES) {
    const x = (mote.baseX + time * mote.speed) % VIEW_WIDTH;
    const y = mote.baseY + Math.sin(time * 0.9 + mote.phase) * 4;
    ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

function drawSpectators(ctx: CanvasRenderingContext2D, time: number, excitement: number): void {
  // Elevated gallery bench rail behind foreground lane
  r(ctx, 0, 159, VIEW_WIDTH, 3, PALETTE.oakLight);
  r(ctx, 0, 162, VIEW_WIDTH, 2, PALETTE.oakDark);

  for (const s of SPECTATORS) {
    const bob =
      excitement > 0.25
        ? Math.abs(Math.sin(time * (6 + excitement * 6) + s.phase)) * (2 + excitement * 3.5)
        : Math.sin(time * 1.6 + s.phase) * 0.8;
    const baseY = 171 - bob;
    // Shoulders/jacket
    r(ctx, s.x - 5, baseY - 12, 10, 12, s.shirt);
    // Head & hair
    r(ctx, s.x - 3, baseY - 19, 6, 6, s.skin);
    r(ctx, s.x - 4, baseY - 21, 8, 3, s.hair);
    // Clapping arms when crowd cheers!
    if (excitement > 0.32 && Math.sin(time * 16 + s.phase) > 0) {
      r(ctx, s.x - 7, baseY - 16, 2, 7, s.shirt);
      r(ctx, s.x + 5, baseY - 16, 2, 7, s.shirt);
      r(ctx, s.x - 2, baseY - 17, 4, 2, s.skin);
    }
  }
}

function drawBgBout(ctx: CanvasRenderingContext2D, bout: BgBoutState, discipline: Discipline, highlight: boolean): void {
  const y = 186;
  const leftX = bout.x - 26;
  const rightX = bout.x + 26;

  // Mini floor strip or bolted wheelchair frames!
  if (discipline === 'wheelchair') {
    r(ctx, leftX - 10, y - 3, 20, 3, PALETTE.steelDark);
    r(ctx, rightX - 10, y - 3, 20, 3, PALETTE.steelDark);
    r(ctx, leftX + 10, y - 2, rightX - leftX - 20, 2, PALETTE.steelMid);
  } else {
    r(ctx, bout.x - 46, y - 2, 92, 3, 'rgba(130, 140, 152, 0.55)');
  }

  // Soft glow when Arcade momentum swings from this side piste
  if (highlight) {
    ctx.fillStyle = 'rgba(124, 196, 250, 0.28)';
    ctx.fillRect(bout.x - 44, y - 38, 88, 40);
  }

  const drawMiniFencer = (x: number, dir: 1 | -1, lean: number, tint: string) => {
    const tx = x + dir * lean * 4;
    if (discipline === 'wheelchair') {
      // Mini cambered chair wheel & backrest
      r(ctx, x - 5, y - 13, 10, 10, PALETTE.steelDark);
      r(ctx, x - 3, y - 11, 6, 6, PALETTE.steelLight);
      r(ctx, tx - 3, y - 25, 6, 12, tint);
      r(ctx, tx - 2, y - 31, 5, 5, PALETTE.maskMesh);
      line(ctx, tx + dir * 3, y - 21, tx + dir * 18, y - 22, PALETTE.steelLight, 1);
    } else {
      // Mini standing fencer
      r(ctx, x - 3, y - 12, 3, 12, PALETTE.jacketShade);
      r(ctx, x + 1, y - 12, 3, 12, tint);
      r(ctx, tx - 3, y - 26, 6, 14, tint);
      r(ctx, tx - 2, y - 32, 5, 5, PALETTE.maskMesh);
      line(ctx, tx + dir * 3, y - 22, tx + dir * 20, y - 23, PALETTE.steelLight, 1);
    }
  };

  drawMiniFencer(leftX, 1, bout.leftLean, '#d9d1c5');
  drawMiniFencer(rightX, -1, bout.rightLean, '#b9c4cf');

  if (bout.sparkTimer > 0) {
    const sx = bout.x;
    const sy = y - 22;
    r(ctx, sx - 2, sy - 2, 4, 4, PALETTE.sparkCore);
    r(ctx, sx - 5, sy, 10, 1, PALETTE.sparkEdge);
    r(ctx, sx, sy - 5, 1, 10, PALETTE.sparkEdge);
  }
}

function drawScoringMachine(ctx: CanvasRenderingContext2D, state: MatchState): void {
  const bx = 138;
  const by = 14;
  const bw = 204;
  const bh = 42;

  // Ceiling steel mounting rods
  r(ctx, bx + 20, 0, 2, by, PALETTE.steelDark);
  r(ctx, bx + bw - 22, 0, 2, by, PALETTE.steelDark);

  // Housing bezel
  r(ctx, bx - 2, by - 2, bw + 4, bh + 4, PALETTE.oakDark);
  r(ctx, bx, by, bw, bh, PALETTE.lampBox);
  ctx.strokeStyle = PALETTE.lampBorder;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

  // Subtle brass rivets
  r(ctx, bx + 3, by + 3, 2, 2, PALETTE.brassMid);
  r(ctx, bx + bw - 5, by + 3, 2, 2, PALETTE.brassMid);
  r(ctx, bx + 3, by + bh - 5, 2, 2, PALETTE.brassMid);
  r(ctx, bx + bw - 5, by + bh - 5, 2, 2, PALETTE.brassMid);

  // Left Lamp Panel (● Red + □ Off-Target)
  const leftValid = state.lamps.leftColor;
  const leftOff = state.lamps.leftOffTarget;
  if (leftValid) {
    r(ctx, bx + 8, by + 6, 48, 22, PALETTE.lampRedGlow);
  }
  r(ctx, bx + 12, by + 9, 40, 16, leftValid ? PALETTE.lampRed : PALETTE.lampOff);
  // Colorblind-safe ● disc icon
  ctx.fillStyle = leftValid ? '#fff4f4' : '#505b6b';
  ctx.beginPath();
  ctx.arc(bx + 24, by + 17, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = leftValid ? '#fff4f4' : '#738092';
  ctx.fillText('L', bx + 34, by + 20);

  // Left White Off-target lamp (□)
  r(ctx, bx + 56, by + 11, 14, 12, leftOff ? PALETTE.lampWhite : PALETTE.lampOff);
  ctx.strokeStyle = leftOff ? '#4a5562' : '#525d6d';
  ctx.strokeRect(bx + 59.5, by + 14.5, 7, 5);

  // Right Lamp Panel (◆ Green + □ Off-Target)
  const rightValid = state.lamps.rightColor;
  const rightOff = state.lamps.rightOffTarget;
  if (rightValid) {
    r(ctx, bx + bw - 56, by + 6, 48, 22, PALETTE.lampGreenGlow);
  }
  r(ctx, bx + bw - 52, by + 9, 40, 16, rightValid ? PALETTE.lampGreen : PALETTE.lampOff);
  // Colorblind-safe ◆ diamond icon
  ctx.fillStyle = rightValid ? '#effff5' : '#505b6b';
  ctx.beginPath();
  ctx.moveTo(bx + bw - 24, by + 12);
  ctx.lineTo(bx + bw - 19, by + 17);
  ctx.lineTo(bx + bw - 24, by + 22);
  ctx.lineTo(bx + bw - 29, by + 17);
  ctx.closePath();
  ctx.fill();
  ctx.textAlign = 'right';
  ctx.fillStyle = rightValid ? '#effff5' : '#738092';
  ctx.fillText('R', bx + bw - 34, by + 20);

  // Right White Off-target lamp (□)
  r(ctx, bx + bw - 70, by + 11, 14, 12, rightOff ? PALETTE.lampWhite : PALETTE.lampOff);
  ctx.strokeStyle = rightOff ? '#4a5562' : '#525d6d';
  ctx.strokeRect(bx + bw - 66.5, by + 14.5, 7, 5);

  // Center Score & Clock Readout
  ctx.textAlign = 'center';
  ctx.font = 'bold 11px monospace';
  if (state.config.ruleset === 'olympic') {
    const mins = Math.floor(state.clockSeconds / 60);
    const secs = Math.floor(state.clockSeconds % 60);
    ctx.fillStyle = '#e7edf3';
    ctx.fillText(`${mins}:${secs.toString().padStart(2, '0')}`, STRIP_CENTER_X, by + 18);

    ctx.font = 'bold 13px monospace';
    ctx.fillStyle = PALETTE.leftTeamLight;
    ctx.fillText(String(state.left.touches).padStart(2, '0'), bx + 32, by + 38);
    ctx.fillStyle = PALETTE.rightTeamLight;
    ctx.fillText(String(state.right.touches).padStart(2, '0'), bx + bw - 32, by + 38);
  } else {
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillText('MORALE', STRIP_CENTER_X, by + 16);

    // Classic Pirates!-style morale tug-of-war bars directly inside the scoreboard bottom!
    const lm = Math.max(0, Math.min(100, state.left.morale));
    const rm = Math.max(0, Math.min(100, state.right.morale));
    r(ctx, bx + 12, by + 32, 72, 6, '#11151b');
    r(ctx, bx + 12, by + 32, (72 * lm) / 100, 6, PALETTE.leftTeam);
    r(ctx, bx + bw - 84, by + 32, 72, 6, '#11151b');
    const rw = (72 * rm) / 100;
    r(ctx, bx + bw - 12 - rw, by + 32, rw, 6, PALETTE.rightTeam);
  }

  // Priority Arrows (◄ / ►) cleanly spaced above morale bars
  if (WEAPON_STATS[state.config.weapon].hasPriority) {
    const leftP = state.lamps.priority === 'left';
    const rightP = state.lamps.priority === 'right';
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = leftP ? PALETTE.priorityGold : '#3f4a5a';
    ctx.fillText('◄ P', STRIP_CENTER_X - 18, by + 27);
    ctx.fillStyle = rightP ? PALETTE.priorityGold : '#3f4a5a';
    ctx.fillText('P ►', STRIP_CENTER_X + 18, by + 27);
  } else {
    ctx.font = 'bold 7px monospace';
    ctx.fillStyle = '#9aa8ba';
    ctx.fillText('DBL OK', STRIP_CENTER_X, by + 27);
  }
}

function drawStandingStrip(ctx: CanvasRenderingContext2D): void {
  const sy = FLOOR_Y - 8;
  const sh = 14;
  // Shadow underneath conductive strip edge
  r(ctx, STRIP_LEFT_X - 4, sy + sh, STRIP_RIGHT_X - STRIP_LEFT_X + 8, 3, 'rgba(30,20,12,0.4)');
  r(ctx, STRIP_LEFT_X - 4, sy, STRIP_RIGHT_X - STRIP_LEFT_X + 8, sh, PALETTE.stripShade);
  r(ctx, STRIP_LEFT_X, sy + 1, STRIP_RIGHT_X - STRIP_LEFT_X, sh - 3, PALETTE.stripBase);
  r(ctx, STRIP_LEFT_X, sy + 1, STRIP_RIGHT_X - STRIP_LEFT_X, 2, PALETTE.stripHighlight);

  // 2m warning hatching at ends
  ctx.fillStyle = 'rgba(214, 54, 56, 0.28)';
  ctx.fillRect(STRIP_LEFT_X, sy + 1, 34, sh - 3);
  ctx.fillRect(STRIP_RIGHT_X - 34, sy + 1, 34, sh - 3);

  // End lines, en-garde lines, center line
  r(ctx, STRIP_LEFT_X, sy, 3, sh, PALETTE.stripTape);
  r(ctx, STRIP_RIGHT_X - 3, sy, 3, sh, PALETTE.stripTape);
  r(ctx, STRIP_CENTER_X - 64, sy, 2, sh, PALETTE.stripTape);
  r(ctx, STRIP_CENTER_X + 62, sy, 2, sh, PALETTE.stripTape);
  r(ctx, STRIP_CENTER_X - 1, sy, 2, sh, PALETTE.stripTape);
}

function drawWheelchairCompetitionFrames(ctx: CanvasRenderingContext2D): void {
  const fy = FLOOR_Y - 2;
  // Center calibration spacer rail connecting left & right bolted metal frames!
  r(ctx, WC_FRAME_LEFT_X + 18, fy - 4, WC_FRAME_RIGHT_X - WC_FRAME_LEFT_X - 36, 4, PALETTE.steelDark);
  r(ctx, WC_FRAME_LEFT_X + 18, fy - 3, WC_FRAME_RIGHT_X - WC_FRAME_LEFT_X - 36, 2, PALETTE.steelLight);
  // Center locking pin collar showing equal distance calibration
  r(ctx, STRIP_CENTER_X - 6, fy - 7, 12, 9, PALETTE.steelDark);
  r(ctx, STRIP_CENTER_X - 4, fy - 6, 8, 7, PALETTE.brassMid);
  r(ctx, STRIP_CENTER_X - 1, fy - 8, 2, 10, PALETTE.brassLight);

  // Draw Left & Right bolted floor frame assemblies
  [WC_FRAME_LEFT_X, WC_FRAME_RIGHT_X].forEach((cx, idx) => {
    const dir = idx === 0 ? 1 : -1;
    // Shadow
    r(ctx, cx - 28, fy + 2, 56, 4, 'rgba(20,14,10,0.42)');
    // Heavy bolted steel floor base rails
    r(ctx, cx - 26, fy - 3, 52, 6, PALETTE.steelDark);
    r(ctx, cx - 26, fy - 2, 52, 2, PALETTE.steelMid);
    // Corner anchor plates + bolt heads
    r(ctx, cx - 30, fy - 1, 8, 5, PALETTE.steelDark);
    r(ctx, cx + 22, fy - 1, 8, 5, PALETTE.steelDark);
    r(ctx, cx - 28, fy, 2, 2, PALETTE.steelLight);
    r(ctx, cx + 26, fy, 2, 2, PALETTE.steelLight);
    // Front wheel lock cup & clamp
    r(ctx, cx + dir * 13 - 4, fy - 12, 8, 12, PALETTE.steelDark);
    r(ctx, cx + dir * 13 - 2, fy - 11, 4, 3, PALETTE.brassMid);
    // Rear wheel stop bar & angled brace
    r(ctx, cx - dir * 19, fy - 11, 5, 11, PALETTE.steelDark);
    line(ctx, cx - dir * 17, fy - 9, cx + dir * 13, fy - 3, PALETTE.steelLight, 2);
  });
}

function drawCableReels(ctx: CanvasRenderingContext2D, state: MatchState): void {
  const reelY = 66;
  const drawOneReel = (rx: number, f: FighterState) => {
    const dir = getDirection(f.side);
    const bodySocketX = getTorsoX(f, state.config.discipline) - dir * 6;
    const bodySocketY = state.config.discipline === 'wheelchair' ? FLOOR_Y - 40 : FLOOR_Y - 44;

    // Ceiling bracket + reel drum
    r(ctx, rx - 1, 0, 2, reelY, PALETTE.steelDark);
    r(ctx, rx - 8, reelY - 5, 16, 10, PALETTE.steelDark);
    r(ctx, rx - 6, reelY - 3, 12, 6, PALETTE.steelMid);
    r(ctx, rx - 2, reelY - 1, 4, 2, PALETTE.brassMid);

    // Sagging cord from overhead reel down behind fencer's jacket socket
    ctx.strokeStyle = 'rgba(26, 28, 32, 0.72)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, reelY + 5);
    const midX = (rx + bodySocketX) / 2 - dir * 18;
    const midY = (reelY + bodySocketY) / 2 + 24;
    ctx.quadraticCurveTo(midX, midY, bodySocketX, bodySocketY);
    ctx.stroke();
  };

  drawOneReel(46, state.left);
  drawOneReel(VIEW_WIDTH - 46, state.right);
}

function drawWeaponBlade(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  dir: 1 | -1,
  weapon: WeaponId,
  skin: BladeSkin,
  bend: number,
  isAttacking: boolean,
  isSlashing: boolean
): void {
  const stats = WEAPON_STATS[weapon];
  const tipX = handX + dir * stats.bladeLength;
  const tipY = handY + (isSlashing ? -3 : 0);

  // Sabre / Cutlass sweeping motion arc!
  if (isAttacking && stats.isSlash) {
    ctx.strokeStyle = skin === 'classic' ? 'rgba(124, 196, 250, 0.55)' : 'rgba(235, 245, 255, 0.62)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (dir === 1) ctx.arc(handX + 10, handY + 2, stats.bladeLength * 0.8, -0.75, 0.35);
    else ctx.arc(handX - 10, handY + 2, stats.bladeLength * 0.8, Math.PI - 0.35, Math.PI + 0.75);
    ctx.stroke();
  }

  // Curved flexible steel blade
  ctx.strokeStyle = '#dde5ee';
  ctx.lineWidth = weapon === 'epee' || (skin === 'classic' && weapon === 'sabre') ? 2 : 1.5;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(
    handX + dir * (stats.bladeLength * 0.52),
    handY - bend * 12,
    tipX,
    tipY - bend * 5
  );
  ctx.stroke();

  // Bell guard / classic hilt differentiation
  const guardColor = skin === 'classic' ? PALETTE.brassLight : PALETTE.steelLight;
  const guardRim = skin === 'classic' ? PALETTE.brassDark : PALETTE.steelDark;
  if (weapon === 'sabre' || (skin === 'classic' && weapon === 'foil')) {
    // Swept knuckle bow guard
    r(ctx, handX - 2, handY - 5, 5, 10, guardRim);
    r(ctx, handX - 1, handY - 4, 3, 8, guardColor);
  } else if (skin === 'classic' && weapon === 'epee') {
    // Classic longsword crossguard
    r(ctx, handX - 1, handY - 7, 3, 14, guardColor);
    r(ctx, handX - 4, handY - 1, 8, 2, guardRim);
  } else {
    // Round bell guard
    const rad = weapon === 'epee' ? 6 : 5;
    r(ctx, handX - 2, handY - rad, 5, rad * 2, guardRim);
    r(ctx, handX - 1, handY - rad + 1, 3, rad * 2 - 2, guardColor);
  }
}

function drawFencer(
  ctx: CanvasRenderingContext2D,
  f: FighterState,
  state: MatchState,
  trimColor: string,
  secondaryColor: string,
  chairAccent: string,
  skinTone: string
): void {
  const d = state.config.discipline;
  const w = state.config.weapon;
  const dir = getDirection(f.side);
  const torsoX = getTorsoX(f, d);
  const ext = getActionExtensionPx(f, w);
  const lineY = getLineY(f.height, d);
  const hitFlash = f.flashTimer > 0 && Math.floor(state.time * 40) % 2 === 0;
  const jacket = hitFlash ? '#fff2ee' : PALETTE.jacketWhite;
  const shade = hitFlash ? '#ffcdc8' : PALETTE.jacketShade;
  const isLameTorso = w === 'foil' || w === 'sabre';
  const isLameSleeve = w === 'sabre';

  if (d === 'wheelchair') {
    const hipX = f.x;
    const seatY = FLOOR_Y - 27;

    // Grounded drop shadow under cambered chair
    r(ctx, hipX - 24, FLOOR_Y - 2, 48, 5, 'rgba(20,14,10,0.34)');

    // Cambered rear wheel + spoke guard (authentic tilted oval look!)
    const wheelX = hipX - dir * 5;
    const wheelY = FLOOR_Y - 19;
    // Footrest forward
    line(ctx, hipX + dir * 8, seatY + 2, hipX + dir * 20, FLOOR_Y - 8, PALETTE.steelDark, 2);
    r(ctx, hipX + dir * 18, FLOOR_Y - 10, 6, 3, PALETTE.steelMid);
    // Front small caster wheel
    r(ctx, hipX + dir * 13 - 3, FLOOR_Y - 8, 6, 6, '#23262b');
    r(ctx, hipX + dir * 13 - 1, FLOOR_Y - 6, 2, 2, PALETTE.steelLight);

    // Backrest & seat frame
    r(ctx, hipX - dir * 11 - 2, seatY - 14, 4, 15, PALETTE.steelDark);
    r(ctx, hipX - 10, seatY - 2, 22, 4, chairAccent);

    // Knees / Legs (protective conductive skirt/apron in Foil & Sabre!)
    const legColor = isLameTorso ? PALETTE.lameSilver : PALETTE.jacketShade;
    const legHighlight = isLameTorso ? PALETTE.lameLight : PALETTE.jacketWhite;
    ctx.fillStyle = PALETTE.jacketOutline;
    ctx.fillRect(Math.round(hipX + (dir === 1 ? -4 : -19)), Math.round(seatY - 6), 23, 12);
    ctx.fillStyle = legColor;
    ctx.fillRect(Math.round(hipX + (dir === 1 ? -3 : -18)), Math.round(seatY - 5), 21, 10);
    ctx.fillStyle = legHighlight;
    ctx.fillRect(Math.round(hipX + (dir === 1 ? -3 : -18)), Math.round(seatY - 5), 21, 2);
    // Shoes resting on footrest
    r(ctx, hipX + dir * 17 - 3, FLOOR_Y - 14, 7, 5, '#2b2d33');
    r(ctx, hipX + dir * 17 - 2, FLOOR_Y - 13, 5, 2, trimColor);

    // Cambered sport wheel drawn cleanly over side of seat
    ctx.save();
    ctx.translate(Math.round(wheelX), Math.round(wheelY));
    ctx.strokeStyle = '#1b1d21';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 15, dir * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    // Spoke guard plate
    ctx.fillStyle = chairAccent;
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 12, dir * 0.14, 0, Math.PI * 2);
    ctx.fill();
    // Subtle metallic spoke emblem + push rim
    ctx.strokeStyle = PALETTE.steelLight;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.5, 13.5, dir * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    r(ctx, -2, -2, 4, 4, PALETTE.steelLight);
    ctx.restore();

    // Articulated leaning torso from locked hip pivot up to exact torsoX!
    const pivotY = seatY - 2;
    const leanPx = getLeanOffsetPx(f, d);
    const angle = Math.atan2(leanPx, 28);
    const shoulderWorldX = hipX + dir * Math.sin(angle) * 24;
    const shoulderWorldY = pivotY - Math.cos(angle) * 24;
    const drawLeanBody = () => {
      ctx.save();
      ctx.translate(Math.round(hipX), Math.round(pivotY));
      ctx.rotate(dir * angle);

      // Outline + jacket torso
      r(ctx, -10, -28, 20, 28, PALETTE.jacketOutline);
      r(ctx, -9, -27, 18, 26, jacket);
      r(ctx, dir === 1 ? -9 : 3, -27, 6, 26, shade);

      // Conductive silver lame vest (Foil & Sabre)
      if (isLameTorso) {
        r(ctx, -8, -25, 16, 22, PALETTE.lameSilver);
        r(ctx, dir === 1 ? 2 : -8, -25, 6, 22, PALETTE.lameLight);
        r(ctx, dir === 1 ? -8 : 5, -25, 3, 22, PALETTE.lameDark);
      }
      // Trim sash / collar accent
      r(ctx, -9, -27, 18, 3, trimColor);
      r(ctx, -9, -4, 18, 3, secondaryColor);

      // Off-hand balance arm
      const backArmX = -dir * 13;
      r(ctx, backArmX - 2, -26, 6, 12, isLameSleeve ? PALETTE.lameDark : shade);
      r(ctx, backArmX - 3, -28, 5, 5, skinTone);

      // Fencing mask & bib
      const headY = -36;
      r(ctx, -7, headY - 7, 14, 14, PALETTE.jacketOutline);
      r(ctx, -6, headY - 6, 12, 11, PALETTE.maskRim);
      r(ctx, dir === 1 ? -2 : -5, headY - 5, 8, 9, PALETTE.maskMesh);
      // Mesh highlight lines
      r(ctx, dir === 1 ? 0 : -3, headY - 3, 5, 1, '#586270');
      r(ctx, dir === 1 ? 0 : -3, headY, 5, 1, '#586270');
      // Colored mask bib trim
      r(ctx, -5, headY + 4, 10, 4, trimColor);
      ctx.restore();
    };
    drawLeanBody();

    // Extended weapon arm & glove anchored cleanly to rotated shoulder
    const handX = torsoX + dir * (12 + ext);
    const handY = lineY;
    line(ctx, shoulderWorldX, shoulderWorldY, handX, handY, PALETTE.jacketOutline, 6);
    line(ctx, shoulderWorldX, shoulderWorldY, handX, handY, isLameSleeve ? PALETTE.lameSilver : jacket, 4);
    r(ctx, handX - 3, handY - 3, 6, 6, trimColor);

    const isAtk = f.action === 'attack' || f.action === 'lunge' || f.action === 'riposte';
    drawWeaponBlade(ctx, handX, handY, dir, w, state.config.bladeSkin, f.bladeBend, isAtk, isAtk && WEAPON_STATS[w].isSlash);
  } else {
    // STANDING FENCING: Classic articulated fencer on conductive strip!
    const bob = Math.abs(Math.sin(f.stepPhase * Math.PI)) * (f.action === 'idle' ? 1.5 : 0);
    const lungeSpread = f.action === 'lunge' ? 16 : 0;
    const baseY = FLOOR_Y + 1 - bob;
    const frontFootX = f.x + dir * (10 + lungeSpread);
    const backFootX = f.x - dir * (11 + lungeSpread * 0.6);

    // Drop shadow
    r(ctx, backFootX - 6, FLOOR_Y - 1, Math.abs(frontFootX - backFootX) + 14, 4, 'rgba(20,14,10,0.34)');

    // Legs & high socks
    line(ctx, f.x - dir * 2, baseY - 26, backFootX, baseY - 3, PALETTE.jacketOutline, 8);
    line(ctx, f.x - dir * 2, baseY - 26, backFootX, baseY - 3, shade, 6);
    line(ctx, f.x + dir * 3, baseY - 26, frontFootX, baseY - 3, PALETTE.jacketOutline, 8);
    line(ctx, f.x + dir * 3, baseY - 26, frontFootX, baseY - 3, jacket, 6);
    // Fencing shoes
    r(ctx, frontFootX - 3, baseY - 5, 9, 5, '#2b2d33');
    r(ctx, frontFootX - 2, baseY - 4, 7, 2, trimColor);
    r(ctx, backFootX - 4, baseY - 5, 8, 5, '#2b2d33');

    // Torso jacket (leans slightly forward during attack/lunge)
    const leanPx = getLeanOffsetPx(f, d);
    const tx = f.x + dir * leanPx * 0.45;
    const ty = baseY - 26 + (f.action === 'lunge' ? 4 : 0);
    r(ctx, tx - 9, ty - 28, 18, 29, PALETTE.jacketOutline);
    r(ctx, tx - 8, ty - 27, 16, 27, jacket);
    r(ctx, dir === 1 ? tx - 8 : tx + 2, ty - 27, 6, 27, shade);
    if (isLameTorso) {
      r(ctx, tx - 7, ty - 25, 14, 23, PALETTE.lameSilver);
      r(ctx, dir === 1 ? tx + 1 : tx - 7, ty - 25, 6, 23, PALETTE.lameLight);
    }
    r(ctx, tx - 8, ty - 27, 16, 3, trimColor);
    r(ctx, tx - 8, ty - 3, 16, 3, secondaryColor);

    // Off-hand raised counter-balance arm
    const offX = tx - dir * (f.action === 'lunge' ? 18 : 14);
    line(ctx, tx - dir * 6, ty - 23, offX, ty - 14, PALETTE.jacketOutline, 5);
    line(ctx, tx - dir * 6, ty - 23, offX, ty - 14, isLameSleeve ? PALETTE.lameDark : shade, 3);
    r(ctx, offX - 2, ty - 16, 4, 4, skinTone);

    // Mask & bib
    const hx = tx + dir * 2;
    const hy = ty - 36;
    r(ctx, hx - 7, hy - 6, 14, 14, PALETTE.jacketOutline);
    r(ctx, hx - 6, hy - 5, 12, 11, PALETTE.maskRim);
    r(ctx, dir === 1 ? hx - 2 : hx - 5, hy - 4, 8, 9, PALETTE.maskMesh);
    r(ctx, dir === 1 ? hx : hx - 3, hy - 2, 5, 1, '#586270');
    r(ctx, dir === 1 ? hx : hx - 3, hy + 1, 5, 1, '#586270');
    r(ctx, hx - 5, hy + 5, 10, 4, trimColor);

    // Weapon arm & blade
    const shoulderX = tx + dir * 4;
    const shoulderY = ty - 22;
    const handX = torsoX + dir * (11 + ext);
    const handY = lineY;
    line(ctx, shoulderX, shoulderY, handX, handY, PALETTE.jacketOutline, 6);
    line(ctx, shoulderX, shoulderY, handX, handY, isLameSleeve ? PALETTE.lameSilver : jacket, 4);
    r(ctx, handX - 3, handY - 3, 6, 6, trimColor);

    const isAtk = f.action === 'attack' || f.action === 'lunge' || f.action === 'riposte';
    drawWeaponBlade(ctx, handX, handY, dir, w, state.config.bladeSkin, f.bladeBend, isAtk, isAtk && WEAPON_STATS[w].isSlash);
  }

  // Crisp 3-height guard rail indicator (shows all 3 lines + highlights current guard!)
  const indicatorX = torsoX + dir * (d === 'wheelchair' ? 21 : 20);
  if (state.phase === 'fence' || state.phase === 'engarde' || state.phase === 'ready') {
    (['high', 'mid', 'low'] as const).forEach((h) => {
      const hy = getLineY(h, d);
      const isActive = h === f.height;
      r(
        ctx,
        indicatorX - (isActive ? 2 : 1),
        hy - (isActive ? 2 : 1),
        isActive ? 4 : 2,
        isActive ? 4 : 2,
        isActive ? (f.side === 'left' ? PALETTE.leftTeamLight : PALETTE.rightTeamLight) : 'rgba(200, 218, 238, 0.35)'
      );
    });
  }
  if (f.action === 'parry') {
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(indicatorX, lineY - 10);
    ctx.lineTo(indicatorX, lineY + 10);
    ctx.stroke();
  } else if (f.hasRiposteReady) {
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillRect(Math.round(indicatorX - 3), Math.round(lineY - 3), 6, 6);
  }
}

export function renderSalleScene(
  ctx: CanvasRenderingContext2D,
  state: MatchState,
  particles: Particle[]
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Screen shake on big touches/parries
  if (state.shakeTimer > 0 && state.shakeMagnitude > 0) {
    const dx = (Math.random() - 0.5) * 2 * state.shakeMagnitude;
    const dy = (Math.random() - 0.5) * 2 * state.shakeMagnitude;
    ctx.translate(Math.round(dx), Math.round(dy));
  }

  drawSalleArchitecture(ctx, state.time);
  drawSpectators(ctx, state.time, state.crowdExcitement);

  // Side-piste background bouts (standing strips OR locked wheelchair frames!)
  state.bgBouts.forEach((bout, idx) => {
    const highlight =
      state.config.ruleset === 'arcade' &&
      state.momentumFloatTimer > 0 &&
      ((idx === 0 && state.momentumFloatSide === 'left') || (idx === 1 && state.momentumFloatSide === 'right'));
    drawBgBout(ctx, bout, state.config.discipline, highlight);
  });

  drawScoringMachine(ctx, state);

  // Foreground strip or bolted competition wheelchair frames
  if (state.config.discipline === 'wheelchair') {
    drawWheelchairCompetitionFrames(ctx);
  } else {
    drawStandingStrip(ctx);
  }

  drawCableReels(ctx, state);

  // Left Fencer (Player 1) — clean classic navy/red club trim
  drawFencer(ctx, state.left, state, PALETTE.leftTeam, '#274363', '#2d4766', '#e6bfa0');

  // Right Fencer (Ladder Rival or Player 2)
  const rival = RIVAL_LADDER[Math.min(state.config.rivalIndex, RIVAL_LADDER.length - 1)];
  const rightTrim = state.config.playMode === 'hotseat' ? PALETTE.rightTeam : rival.trimColor;
  const rightSecondary = state.config.playMode === 'hotseat' ? '#49c47e' : rival.secondaryColor;
  const rightChair = state.config.playMode === 'hotseat' ? PALETTE.rightTeam : rival.chairAccent;
  drawFencer(ctx, state.right, state, rightTrim, rightSecondary, rightChair, rival.skinTone);

  // Sparks & dust particles
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    r(ctx, p.x - p.size / 2, p.y - p.size / 2, p.size, p.size, p.color);
  }
  ctx.globalAlpha = 1;

  // Arcade momentum floating cue above side piste
  if (state.config.ruleset === 'arcade' && state.momentumFloatTimer > 0 && state.momentumFloatSide) {
    const fx = state.momentumFloatSide === 'left' ? 112 : 368;
    const fy = 148 - (1.4 - state.momentumFloatTimer) * 14;
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.oakDark;
    ctx.fillText(state.momentumFloatText, fx + 1, fy + 1);
    ctx.fillStyle = PALETTE.brassLight;
    ctx.fillText(state.momentumFloatText, fx, fy);
  }

  ctx.restore();
}
