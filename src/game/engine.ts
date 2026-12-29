import { SalleAI } from './ai';
import { SalleAudio } from './audio';
import { createMatch, drainEvents, emptyInput, stepMatch } from './combat';
import { FIXED_DT, FLOOR_Y, PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from './constants';
import { renderHudOverlay } from './hud';
import { renderSalleScene, type Particle } from './sprites';
import type { FighterInput, GameEvent, Height, MatchConfig, MatchState } from './types';

export interface EngineCallbacks {
  onStateSnapshot: (state: MatchState, paused: boolean) => void;
  onKeysChanged?: (pressedCodes: ReadonlySet<string>, p1Height: Height) => void;
}

export class SalleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private state: MatchState;
  private ai = new SalleAI();
  public audio = new SalleAudio();
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private lastTime = 0;
  private accumulator = 0;
  private paused = false;
  private callbacks: EngineCallbacks;
  private lastPhase = 'setup';
  private lastTouchesSum = 0;

  // Held keys map
  private keys = new Set<string>();
  // Edge-triggered queues (consumed per fixed physics tick so quick taps never drop!)
  private p1Queue = { up: false, down: false, attack: false, lunge: false, feint: false, parry: false, setHeight: null as Height | null };
  private p2Queue = { up: false, down: false, attack: false, lunge: false, feint: false, parry: false, setHeight: null as Height | null };

  // Touch inputs for P1
  private touchMove: -1 | 0 | 1 = 0;

  constructor(canvas: HTMLCanvasElement, initialConfig: MatchConfig, callbacks: EngineCallbacks) {
    this.canvas = canvas;
    this.canvas.width = VIEW_WIDTH;
    this.canvas.height = VIEW_HEIGHT;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not initialize 2D canvas context');
    this.ctx = context;
    this.ctx.imageSmoothingEnabled = false;
    this.callbacks = callbacks;

    this.state = createMatch(initialConfig);
    this.state.phase = 'setup';
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private handleBlur = (): void => {
    this.keys.clear();
    this.touchMove = 0;
    this.emitKeyState();
  };

  private emitKeyState(): void {
    this.callbacks.onKeysChanged?.(this.keys, this.state.left.height);
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code) &&
      this.state.phase !== 'setup'
    ) {
      e.preventDefault();
    }

    this.audio.unlock();

    if (e.repeat) return;

    if ((code === 'Escape' || code === 'KeyP') && this.state.phase !== 'setup' && this.state.phase !== 'gameover' && this.state.phase !== 'ladder_complete') {
      this.togglePause();
      return;
    }

    this.keys.add(code);

    // P1 edge actions (includes forgiving intuitive aliases: Space/F Hit, R/E/ShiftLeft Parry, 1/2/3 Line)
    if (code === 'KeyW') this.p1Queue.up = true;
    if (code === 'KeyS') this.p1Queue.down = true;
    if (code === 'Digit1') this.p1Queue.setHeight = 'high';
    if (code === 'Digit2') this.p1Queue.setHeight = 'mid';
    if (code === 'Digit3') this.p1Queue.setHeight = 'low';
    if (code === 'KeyF' || code === 'Space') this.p1Queue.attack = true;
    if (code === 'KeyG') this.p1Queue.lunge = true;
    if (code === 'KeyH') this.p1Queue.feint = true;
    if (code === 'KeyR' || code === 'KeyE' || code === 'ShiftLeft') this.p1Queue.parry = true;

    // P2 edge actions (Hotseat only)
    if (code === 'ArrowUp') this.p2Queue.up = true;
    if (code === 'ArrowDown') this.p2Queue.down = true;
    if (code === 'KeyJ') this.p2Queue.attack = true;
    if (code === 'KeyK') this.p2Queue.lunge = true;
    if (code === 'KeyL') this.p2Queue.feint = true;
    if (code === 'KeyU' || code === 'KeyI' || code === 'ShiftRight') this.p2Queue.parry = true;

    this.emitKeyState();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    this.emitKeyState();
  };

  setTouchMove(dir: -1 | 0 | 1): void {
    this.audio.unlock();
    this.touchMove = dir;
  }

  triggerTouchAction(action: 'high' | 'mid' | 'low' | 'attack' | 'lunge' | 'feint' | 'parry'): void {
    this.audio.unlock();
    if (action === 'high' || action === 'mid' || action === 'low') {
      this.p1Queue.setHeight = action;
    } else {
      this.p1Queue[action] = true;
    }
  }

  getState(): MatchState {
    return this.state;
  }

  isPaused(): boolean {
    return this.paused;
  }

  previewConfig(config: MatchConfig): void {
    this.state = createMatch(config);
    this.state.phase = 'setup';
    this.particles = [];
    this.paused = false;
    this.callbacks.onStateSnapshot(this.state, this.paused);
  }

  startMatch(config: MatchConfig): void {
    this.audio.unlock();
    this.ai.reset();
    this.keys.clear();
    this.touchMove = 0;
    this.particles = [];
    this.paused = false;
    this.state = createMatch(config);
    this.lastPhase = this.state.phase;
    this.lastTouchesSum = 0;
    this.handleEvents(drainEvents(this.state));
    this.callbacks.onStateSnapshot(this.state, this.paused);
  }

  returnToSetup(): void {
    this.paused = false;
    this.keys.clear();
    this.touchMove = 0;
    this.state.phase = 'setup';
    this.callbacks.onStateSnapshot(this.state, this.paused);
  }

  togglePause(): void {
    this.paused = !this.paused;
    this.callbacks.onStateSnapshot(this.state, this.paused);
  }

  startLoop(): void {
    if (this.rafId !== null) return;
    this.lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTime) / 1000));
      this.lastTime = now;

      if (!this.paused) {
        this.accumulator += dt;
        while (this.accumulator >= FIXED_DT) {
          this.fixedUpdate(FIXED_DT);
          this.accumulator -= FIXED_DT;
        }
      }

      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private buildP1Input(): FighterInput {
    const inp = emptyInput();
    let move = 0;
    if (this.keys.has('KeyA')) move -= 1;
    if (this.keys.has('KeyD')) move += 1;
    if (this.state.config.playMode === 'ladder') {
      if (this.keys.has('ArrowLeft')) move -= 1;
      if (this.keys.has('ArrowRight')) move += 1;
      if (this.p2Queue.up) {
        inp.heightUp = true;
        this.p2Queue.up = false;
      }
      if (this.p2Queue.down) {
        inp.heightDown = true;
        this.p2Queue.down = false;
      }
    }
    if (this.touchMove !== 0) move = this.touchMove;
    inp.move = Math.max(-1, Math.min(1, move)) as -1 | 0 | 1;
    inp.heightUp = inp.heightUp || this.p1Queue.up;
    inp.heightDown = inp.heightDown || this.p1Queue.down;
    inp.setHeight = this.p1Queue.setHeight;
    inp.attack = this.p1Queue.attack;
    inp.lunge = this.p1Queue.lunge;
    inp.feint = this.p1Queue.feint;
    inp.parry = this.p1Queue.parry;

    this.p1Queue.up = false;
    this.p1Queue.down = false;
    this.p1Queue.setHeight = null;
    this.p1Queue.attack = false;
    this.p1Queue.lunge = false;
    this.p1Queue.feint = false;
    this.p1Queue.parry = false;
    return inp;
  }

  private buildP2Input(dt: number): FighterInput {
    if (this.state.config.playMode === 'ladder') {
      return this.ai.computeInput(this.state, dt);
    }
    const inp = emptyInput();
    let move = 0;
    if (this.keys.has('ArrowLeft')) move -= 1;
    if (this.keys.has('ArrowRight')) move += 1;
    inp.move = move as -1 | 0 | 1;
    inp.heightUp = this.p2Queue.up;
    inp.heightDown = this.p2Queue.down;
    inp.attack = this.p2Queue.attack;
    inp.lunge = this.p2Queue.lunge;
    inp.feint = this.p2Queue.feint;
    inp.parry = this.p2Queue.parry;

    this.p2Queue.up = false;
    this.p2Queue.down = false;
    this.p2Queue.attack = false;
    this.p2Queue.lunge = false;
    this.p2Queue.feint = false;
    this.p2Queue.parry = false;
    return inp;
  }

  private spawnSparks(x: number, y: number, count: number, color: string): void {
    for (let i = 0; i < count; i += 1) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 115;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.22 + Math.random() * 0.2,
        maxLife: 0.42,
        color: i % 2 === 0 ? PALETTE.sparkCore : color,
        size: i % 3 === 0 ? 3 : 2,
      });
    }
  }

  private spawnDust(x: number, y: number): void {
    for (let i = 0; i < 4; i += 1) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 8,
        y: y - 2,
        vx: (Math.random() - 0.5) * 28,
        vy: -10 - Math.random() * 16,
        life: 0.28,
        maxLife: 0.28,
        color: '#b8c8da',
        size: 2,
      });
    }
  }

  private handleEvents(events: GameEvent[]): void {
    for (const ev of events) {
      switch (ev.type) {
        case 'step':
          this.audio.playStep();
          if (ev.side) this.spawnDust(this.state[ev.side].x, FLOOR_Y);
          break;
        case 'frame_lock':
          this.audio.playFrameLock();
          break;
        case 'swing':
        case 'feint':
        case 'riposte_trigger':
          this.audio.playSwing();
          break;
        case 'parry_perfect':
          this.audio.playParry(true);
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 16, PALETTE.sparkEdge);
          break;
        case 'parry_guard':
          this.audio.playParry(false);
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 8, PALETTE.steelLight);
          break;
        case 'touch_valid':
          this.audio.playScoringBuzzer('valid');
          this.audio.playCrowdCheer(0.65);
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 14, ev.side === 'left' ? PALETTE.leftTeamLight : PALETTE.rightTeamLight);
          break;
        case 'touch_double':
          this.audio.playScoringBuzzer('double');
          this.audio.playCrowdCheer(0.75);
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 20, PALETTE.brassLight);
          break;
        case 'touch_off':
          this.audio.playScoringBuzzer('off');
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 6, PALETTE.lampWhite);
          break;
        case 'simul':
          this.audio.playParry(false);
          this.spawnSparks(ev.x ?? 240, ev.y ?? 172, 12, PALETTE.steelLight);
          break;
        case 'line_out':
          this.audio.playScoringBuzzer('valid');
          break;
        case 'call_engarde':
          this.audio.playCallTone('engarde');
          break;
        case 'call_ready':
          this.audio.playCallTone('ready');
          break;
        case 'call_fence':
          this.audio.playCallTone('fence');
          break;
        case 'call_halt':
          this.audio.playCallTone('halt');
          break;
        case 'victory':
          this.audio.playFanfare(true);
          break;
        case 'defeat':
          this.audio.playFanfare(false);
          break;
        case 'morale_sway':
          break;
        case 'crowd_cheer':
          this.audio.playCrowdCheer(0.5);
          break;
      }
    }
  }

  private fixedUpdate(dt: number): void {
    // Animate particles
    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.state.phase === 'setup') {
      // Gentle living salle background animation while choosing options!
      this.state.time += dt;
      for (const bout of this.state.bgBouts) {
        bout.phase += dt * bout.speed;
        bout.leftLean = Math.sin(bout.phase * 1.4) * 0.65;
        bout.rightLean = Math.sin(bout.phase * 1.4 + 2.5) * 0.65;
        if (bout.sparkTimer > 0) bout.sparkTimer = Math.max(0, bout.sparkTimer - dt);
        else if (Math.sin(bout.phase * 2.7) > 0.96) bout.sparkTimer = 0.25;
      }
      return;
    }

    const leftInput = this.buildP1Input();
    const rightInput = this.buildP2Input(dt);
    const prevHeight = this.state.left.height;
    stepMatch(this.state, leftInput, rightInput, dt);
    this.handleEvents(drainEvents(this.state));

    if (this.state.left.height !== prevHeight) {
      this.emitKeyState();
    }

    const touchesSum = this.state.left.touches + this.state.right.touches;
    if (this.state.phase !== this.lastPhase || touchesSum !== this.lastTouchesSum) {
      this.lastPhase = this.state.phase;
      this.lastTouchesSum = touchesSum;
      this.callbacks.onStateSnapshot(this.state, this.paused);
    }
  }

  private render(): void {
    renderSalleScene(this.ctx, this.state, this.particles);
    if (this.state.phase !== 'setup') {
      renderHudOverlay(this.ctx, this.state);
    }
  }
}
