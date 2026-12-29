import { RIVAL_LADDER } from '../game/constants';
import { SalleEngine } from '../game/engine';
import type { BladeSkin, Discipline, Height, MatchConfig, MatchState, PlayMode, Ruleset, WeaponId } from '../game/types';
import { EN } from '../i18n/en';

export function mountSalleShell(root: HTMLElement): void {
  const config: MatchConfig = {
    discipline: 'standing',
    playMode: 'ladder',
    ruleset: 'olympic',
    weapon: 'foil',
    bladeSkin: 'olympic',
    targetTouches: 5,
    rivalIndex: 0,
  };

  root.innerHTML = `
    <div class="salle-app">
      <header class="salle-topbar">
        <div class="brand-lockup">
          <span class="brand-mark" aria-hidden="true"></span>
          <h1 class="brand-title">${EN.title}</h1>
          <span class="brand-badge" id="modeBadge">${EN.disciplineStanding}</span>
        </div>
        <div class="topbar-actions">
          <button type="button" class="ui-btn ui-btn-ghost" id="btnSfx">${EN.soundOn}</button>
          <button type="button" class="ui-btn ui-btn-ghost" id="btnAmbience">${EN.ambienceOn}</button>
          <button type="button" class="ui-btn ui-btn-ghost" id="btnPause" hidden>${EN.pauseButton}</button>
          <button type="button" class="ui-btn ui-btn-ghost" id="btnSetup" hidden>${EN.backToSalle}</button>
        </div>
      </header>

      <main class="stage-frame is-setup" id="stageFrame">
        <div class="canvas-shell" id="canvasShell">
          <canvas id="gameCanvas" aria-label="SALLE DUEL fencing arena"></canvas>

          <section class="overlay-card setup-overlay" id="setupOverlay" aria-label="Match setup">
            <div class="setup-head">
              <p class="setup-subtitle">${EN.subtitle}</p>
            </div>

            <div class="setup-grid">
              <div class="field-group field-span-2">
                <span class="field-label">${EN.disciplineLabel}</span>
                <div class="seg-grid seg-2" role="group" aria-label="${EN.disciplineLabel}">
                  <button type="button" class="seg-btn is-active" data-disc="standing">
                    <strong>${EN.disciplineStanding}</strong>
                    <small>${EN.disciplineStandingDesc}</small>
                  </button>
                  <button type="button" class="seg-btn" data-disc="wheelchair">
                    <strong>${EN.disciplineWheelchair}</strong>
                    <small>${EN.disciplineWheelchairDesc}</small>
                  </button>
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">${EN.playModeLabel}</span>
                <div class="seg-grid seg-2" role="group" aria-label="${EN.playModeLabel}">
                  <button type="button" class="seg-btn is-active" data-play="ladder"><strong>${EN.playModeLadder}</strong></button>
                  <button type="button" class="seg-btn" data-play="hotseat"><strong>${EN.playModeHotseat}</strong></button>
                </div>
              </div>

              <div class="field-group">
                <span class="field-label">${EN.rulesetLabel}</span>
                <div class="seg-grid seg-2" role="group" aria-label="${EN.rulesetLabel}">
                  <button type="button" class="seg-btn is-active" data-rule="olympic"><strong>${EN.rulesetOlympic}</strong></button>
                  <button type="button" class="seg-btn" data-rule="arcade"><strong>${EN.rulesetArcade}</strong></button>
                </div>
              </div>

              <div class="field-group field-span-2">
                <div class="field-label-row">
                  <span class="field-label">${EN.weaponLabel}</span>
                  <div class="skin-toggle" role="group" aria-label="${EN.bladeSkinLabel}">
                    <button type="button" class="mini-btn is-active" data-skin="olympic">${EN.bladeSkinOlympic}</button>
                    <button type="button" class="mini-btn" data-skin="classic">${EN.bladeSkinClassic}</button>
                  </div>
                </div>
                <div class="seg-grid seg-3" role="group" aria-label="${EN.weaponLabel}">
                  <button type="button" class="seg-btn is-active" data-weapon="foil">
                    <strong data-wname="foil">${EN.weapons.foil.olympicName}</strong>
                    <small>${EN.weapons.foil.tag}</small>
                  </button>
                  <button type="button" class="seg-btn" data-weapon="epee">
                    <strong data-wname="epee">${EN.weapons.epee.olympicName}</strong>
                    <small>${EN.weapons.epee.tag}</small>
                  </button>
                  <button type="button" class="seg-btn" data-weapon="sabre">
                    <strong data-wname="sabre">${EN.weapons.sabre.olympicName}</strong>
                    <small>${EN.weapons.sabre.tag}</small>
                  </button>
                </div>
              </div>

              <div class="field-group" id="touchesGroup">
                <span class="field-label">${EN.targetTouchesLabel}</span>
                <div class="seg-grid seg-2" role="group" aria-label="${EN.targetTouchesLabel}">
                  <button type="button" class="seg-btn is-active" data-touches="5"><strong>5</strong></button>
                  <button type="button" class="seg-btn" data-touches="15"><strong>15</strong></button>
                </div>
              </div>

              <div class="field-group" id="rivalGroup">
                <span class="field-label">${EN.boutLabel}</span>
                <div class="rival-summary" id="rivalSummary"></div>
              </div>
            </div>

            <div class="setup-keys-strip" aria-label="Quick controls">
              <span class="sk-item"><kbd>A</kbd><kbd>D</kbd> <em id="skMove">Move</em></span>
              <span class="sk-item"><kbd>W</kbd><kbd>S</kbd> <em>Line</em></span>
              <span class="sk-item"><kbd>Space</kbd> <em>Hit</em></span>
              <span class="sk-item"><kbd>G</kbd> <em id="skLunge">Lunge</em></span>
              <span class="sk-item"><kbd>H</kbd> <em>Feint</em></span>
              <span class="sk-item"><kbd>R</kbd> <em>Parry</em></span>
            </div>

            <div class="setup-footer">
              <p class="rule-note" id="ruleNote">${EN.rulesetOlympicDesc}</p>
              <button type="button" class="ui-btn ui-btn-primary" id="btnStart">${EN.startLadder}</button>
            </div>
          </section>

          <section class="overlay-card result-overlay" id="resultOverlay" hidden>
            <p class="result-kicker" id="resultKicker"></p>
            <h2 class="result-title" id="resultTitle"></h2>
            <p class="result-sub" id="resultSub"></p>
            <div class="result-actions">
              <button type="button" class="ui-btn ui-btn-primary" id="btnNextBout" hidden>${EN.nextBout}</button>
              <button type="button" class="ui-btn ui-btn-primary" id="btnRematch">${EN.rematch}</button>
              <button type="button" class="ui-btn ui-btn-secondary" id="btnResultSetup">${EN.backToSalle}</button>
            </div>
          </section>

          <section class="overlay-card pause-overlay" id="pauseOverlay" hidden>
            <h2 class="result-title">${EN.pauseTitle}</h2>
            <div class="result-actions">
              <button type="button" class="ui-btn ui-btn-primary" id="btnResume">${EN.resume}</button>
              <button type="button" class="ui-btn ui-btn-secondary" id="btnPauseSetup">${EN.backToSalle}</button>
            </div>
          </section>
        </div>

        <footer class="controls-dock" id="controlsBar" aria-label="Keyboard controls">
          <div class="dock-row">
            <span class="dock-player dock-p1">P1</span>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyA">A</kbd><kbd data-key="KeyD">D</kbd></div>
              <span class="dock-label" id="dockMoveLabel">Move</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyW">W</kbd><kbd data-key="KeyS">S</kbd></div>
              <span class="dock-label">Line (1/2/3)</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="Space">Space</kbd><kbd data-key="KeyF">F</kbd></div>
              <span class="dock-label">Hit</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyG">G</kbd></div>
              <span class="dock-label" id="dockLungeLabel">Lunge</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyH">H</kbd></div>
              <span class="dock-label">Feint</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyR">R</kbd><kbd data-key="ShiftLeft">Shift</kbd></div>
              <span class="dock-label">Parry</span>
            </div>
          </div>

          <div class="dock-row dock-row-p2" id="dockP2Row" hidden>
            <span class="dock-player dock-p2">P2</span>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="ArrowLeft">←</kbd><kbd data-key="ArrowRight">→</kbd></div>
              <span class="dock-label" id="dockP2MoveLabel">Move</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="ArrowUp">↑</kbd><kbd data-key="ArrowDown">↓</kbd></div>
              <span class="dock-label">Line</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyJ">J</kbd></div>
              <span class="dock-label">Hit</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyK">K</kbd></div>
              <span class="dock-label" id="dockP2LungeLabel">Lunge</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyL">L</kbd></div>
              <span class="dock-label">Feint</span>
            </div>
            <div class="dock-group">
              <div class="dock-keys"><kbd data-key="KeyU">U</kbd><kbd data-key="ShiftRight">Shift</kbd></div>
              <span class="dock-label">Parry</span>
            </div>
          </div>
        </footer>

        <section class="touch-pad" id="touchPad" aria-label="Touch controls" hidden>
          <div class="touch-col touch-col-left">
            <span class="touch-group-label">Line</span>
            <div class="touch-row">
              <button type="button" class="touch-btn" data-tact="high" data-height="high">${EN.touchControls.high}</button>
              <button type="button" class="touch-btn is-active" data-tact="mid" data-height="mid">${EN.touchControls.mid}</button>
              <button type="button" class="touch-btn" data-tact="low" data-height="low">${EN.touchControls.low}</button>
            </div>
            <span class="touch-group-label" id="touchMoveLabel">Footwork</span>
            <div class="touch-row touch-row-2">
              <button type="button" class="touch-btn touch-move" id="tMoveBack">${EN.touchControls.back}</button>
              <button type="button" class="touch-btn touch-move" id="tMoveFwd">${EN.touchControls.forward}</button>
            </div>
          </div>
          <div class="touch-col touch-col-right">
            <span class="touch-group-label">Strike</span>
            <div class="touch-row touch-row-2">
              <button type="button" class="touch-btn touch-primary" data-tact="attack">${EN.touchControls.attack}</button>
              <button type="button" class="touch-btn touch-primary" id="tLunge" data-tact="lunge">${EN.touchControls.lunge}</button>
            </div>
            <span class="touch-group-label">Timing</span>
            <div class="touch-row touch-row-2">
              <button type="button" class="touch-btn" data-tact="feint">${EN.touchControls.feint}</button>
              <button type="button" class="touch-btn" data-tact="parry">${EN.touchControls.parry}</button>
            </div>
          </div>
        </section>
      </main>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>('#gameCanvas')!;
  const setupOverlay = root.querySelector<HTMLElement>('#setupOverlay')!;
  const resultOverlay = root.querySelector<HTMLElement>('#resultOverlay')!;
  const pauseOverlay = root.querySelector<HTMLElement>('#pauseOverlay')!;
  const modeBadge = root.querySelector<HTMLElement>('#modeBadge')!;
  const ruleNote = root.querySelector<HTMLElement>('#ruleNote')!;
  const touchesGroup = root.querySelector<HTMLElement>('#touchesGroup')!;
  const rivalGroup = root.querySelector<HTMLElement>('#rivalGroup')!;
  const rivalSummary = root.querySelector<HTMLElement>('#rivalSummary')!;
  const btnStart = root.querySelector<HTMLButtonElement>('#btnStart')!;
  const btnSfx = root.querySelector<HTMLButtonElement>('#btnSfx')!;
  const btnAmbience = root.querySelector<HTMLButtonElement>('#btnAmbience')!;
  const btnPause = root.querySelector<HTMLButtonElement>('#btnPause')!;
  const btnSetup = root.querySelector<HTMLButtonElement>('#btnSetup')!;
  const btnNextBout = root.querySelector<HTMLButtonElement>('#btnNextBout')!;
  const btnRematch = root.querySelector<HTMLButtonElement>('#btnRematch')!;
  const btnResultSetup = root.querySelector<HTMLButtonElement>('#btnResultSetup')!;
  const btnResume = root.querySelector<HTMLButtonElement>('#btnResume')!;
  const btnPauseSetup = root.querySelector<HTMLButtonElement>('#btnPauseSetup')!;
  const resultKicker = root.querySelector<HTMLElement>('#resultKicker')!;
  const resultTitle = root.querySelector<HTMLElement>('#resultTitle')!;
  const resultSub = root.querySelector<HTMLElement>('#resultSub')!;
  const dockP2Row = root.querySelector<HTMLElement>('#dockP2Row')!;
  const dockMoveLabel = root.querySelector<HTMLElement>('#dockMoveLabel')!;
  const dockLungeLabel = root.querySelector<HTMLElement>('#dockLungeLabel')!;
  const dockP2MoveLabel = root.querySelector<HTMLElement>('#dockP2MoveLabel')!;
  const dockP2LungeLabel = root.querySelector<HTMLElement>('#dockP2LungeLabel')!;
  const skMove = root.querySelector<HTMLElement>('#skMove')!;
  const skLunge = root.querySelector<HTMLElement>('#skLunge')!;
  const touchMoveLabel = root.querySelector<HTMLElement>('#touchMoveLabel')!;
  const tMoveBack = root.querySelector<HTMLButtonElement>('#tMoveBack')!;
  const tMoveFwd = root.querySelector<HTMLButtonElement>('#tMoveFwd')!;
  const tLunge = root.querySelector<HTMLButtonElement>('#tLunge')!;
  const touchPad = root.querySelector<HTMLElement>('#touchPad')!;
  const stageFrame = root.querySelector<HTMLElement>('#stageFrame')!;

  const keycapEls = Array.from(root.querySelectorAll<HTMLElement>('kbd[data-key]'));
  const touchHeightBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-height]'));

  const syncSetupCopy = () => {
    const isWC = config.discipline === 'wheelchair';
    modeBadge.textContent = isWC ? EN.disciplineWheelchair : EN.disciplineStanding;
    ruleNote.textContent = config.ruleset === 'olympic' ? EN.rulesetOlympicDesc : EN.rulesetArcadeDesc;
    touchesGroup.hidden = config.ruleset !== 'olympic';
    rivalGroup.hidden = config.playMode !== 'ladder';

    const rival = RIVAL_LADDER[Math.min(config.rivalIndex, RIVAL_LADDER.length - 1)];
    const rInfo = EN.rivals[rival.id];
    rivalSummary.innerHTML = `<strong>${config.rivalIndex + 1}/5 · ${rInfo.name}</strong><small>${EN.rivalStylePrefix} ${rInfo.style}</small>`;
    btnStart.textContent = config.playMode === 'ladder' ? EN.startLadder : EN.startDuel;

    root.querySelectorAll<HTMLElement>('[data-wname]').forEach((el) => {
      const w = el.dataset.wname as WeaponId;
      el.textContent = config.bladeSkin === 'classic' ? EN.weapons[w].classicName : EN.weapons[w].olympicName;
    });

    const moveWord = isWC ? 'Lean' : 'Move';
    const lungeWord = isWC ? 'Extend' : 'Lunge';
    dockMoveLabel.textContent = moveWord;
    dockLungeLabel.textContent = lungeWord;
    dockP2MoveLabel.textContent = moveWord;
    dockP2LungeLabel.textContent = lungeWord;
    skMove.textContent = moveWord;
    skLunge.textContent = lungeWord;
    dockP2Row.hidden = config.playMode !== 'hotseat';

    touchMoveLabel.textContent = isWC ? 'Trunk Lean' : 'Footwork';
    tMoveBack.textContent = isWC ? EN.touchControls.leanBack : EN.touchControls.back;
    tMoveFwd.textContent = isWC ? EN.touchControls.leanIn : EN.touchControls.forward;
    tLunge.textContent = isWC ? EN.touchControls.extend : EN.touchControls.lunge;
  };

  const handleKeysChanged = (pressed: ReadonlySet<string>, p1Height: Height) => {
    for (const el of keycapEls) {
      const code = el.dataset.key ?? '';
      el.classList.toggle('is-pressed', pressed.has(code));
    }
    for (const btn of touchHeightBtns) {
      btn.classList.toggle('is-active', btn.dataset.height === p1Height);
    }
  };

  const handleSnapshot = (state: MatchState, paused: boolean) => {
    const inSetup = state.phase === 'setup';
    const inResult = state.phase === 'gameover' || state.phase === 'ladder_complete';

    setupOverlay.hidden = !inSetup;
    resultOverlay.hidden = !inResult;
    pauseOverlay.hidden = !paused || inSetup || inResult;
    btnPause.hidden = inSetup || inResult;
    btnPause.textContent = paused ? EN.resume : EN.pauseButton;
    btnSetup.hidden = inSetup;
    const hideTouch = inSetup || inResult || paused;
    touchPad.hidden = hideTouch;
    stageFrame.classList.toggle('is-setup', inSetup);
    stageFrame.classList.toggle('has-touch', !hideTouch);

    if (inResult) {
      const rival = RIVAL_LADDER[Math.min(state.config.rivalIndex, RIVAL_LADDER.length - 1)];
      const rInfo = EN.rivals[rival.id];
      const won = state.winner === 'left';
      if (state.phase === 'ladder_complete') {
        resultKicker.textContent = `${EN.boutLabel} 5/5 · ${rInfo.name}`;
        resultTitle.textContent = EN.ladderCompleteTitle;
        resultSub.textContent = EN.ladderCompleteSub;
        btnNextBout.hidden = true;
      } else {
        resultKicker.textContent =
          state.config.playMode === 'hotseat'
            ? `${state.config.discipline === 'wheelchair' ? EN.disciplineWheelchair : EN.disciplineStanding}`
            : `${EN.boutLabel} ${state.config.rivalIndex + 1}/5 · ${rInfo.name}`;
        resultTitle.textContent =
          state.config.playMode === 'hotseat'
            ? won
              ? EN.p1Wins
              : EN.p2Wins
            : won
              ? EN.victoryTitle
              : EN.defeatTitle;
        resultSub.textContent =
          state.config.ruleset === 'olympic'
            ? `${EN.touchesLabel}: ${state.left.touches} - ${state.right.touches}`
            : `${EN.moraleLabel}: ${Math.round(state.left.morale)} vs ${Math.round(state.right.morale)}`;
        const hasNext = state.config.playMode === 'ladder' && won && state.config.rivalIndex < RIVAL_LADDER.length - 1;
        btnNextBout.hidden = !hasNext;
      }
    }
  };

  const engine = new SalleEngine(canvas, config, {
    onStateSnapshot: handleSnapshot,
    onKeysChanged: handleKeysChanged,
  });

  const setActive = (selector: string, matchAttr: string, value: string) => {
    root.querySelectorAll<HTMLButtonElement>(selector).forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset[matchAttr] === value);
    });
  };

  root.querySelectorAll<HTMLButtonElement>('[data-disc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.discipline = btn.dataset.disc as Discipline;
      setActive('[data-disc]', 'disc', config.discipline);
      syncSetupCopy();
      engine.previewConfig(config);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-play]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.playMode = btn.dataset.play as PlayMode;
      config.rivalIndex = 0;
      setActive('[data-play]', 'play', config.playMode);
      syncSetupCopy();
      engine.previewConfig(config);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-rule]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.ruleset = btn.dataset.rule as Ruleset;
      setActive('[data-rule]', 'rule', config.ruleset);
      syncSetupCopy();
      engine.previewConfig(config);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-weapon]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.weapon = btn.dataset.weapon as WeaponId;
      setActive('[data-weapon]', 'weapon', config.weapon);
      syncSetupCopy();
      engine.previewConfig(config);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-skin]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.bladeSkin = btn.dataset.skin as BladeSkin;
      setActive('[data-skin]', 'skin', config.bladeSkin);
      syncSetupCopy();
      engine.previewConfig(config);
    });
  });

  root.querySelectorAll<HTMLButtonElement>('[data-touches]').forEach((btn) => {
    btn.addEventListener('click', () => {
      config.targetTouches = Number(btn.dataset.touches) as 5 | 15;
      setActive('[data-touches]', 'touches', String(config.targetTouches));
      engine.previewConfig(config);
    });
  });

  btnStart.addEventListener('click', () => engine.startMatch(config));
  btnSfx.addEventListener('click', () => {
    const next = !engine.audio.sfxEnabled;
    engine.audio.setSfxEnabled(next);
    btnSfx.textContent = next ? EN.soundOn : EN.soundOff;
  });
  btnAmbience.addEventListener('click', () => {
    const next = !engine.audio.ambienceEnabled;
    engine.audio.setAmbienceEnabled(next);
    btnAmbience.textContent = next ? EN.ambienceOn : EN.ambienceOff;
  });
  btnPause.addEventListener('click', () => engine.togglePause());
  btnResume.addEventListener('click', () => engine.togglePause());
  const goSetup = () => {
    syncSetupCopy();
    engine.returnToSetup();
  };
  btnSetup.addEventListener('click', goSetup);
  btnResultSetup.addEventListener('click', goSetup);
  btnPauseSetup.addEventListener('click', goSetup);

  btnRematch.addEventListener('click', () => engine.startMatch(config));
  btnNextBout.addEventListener('click', () => {
    config.rivalIndex = Math.min(RIVAL_LADDER.length - 1, config.rivalIndex + 1);
    syncSetupCopy();
    engine.startMatch(config);
  });

  const bindMoveHold = (el: HTMLButtonElement, dir: -1 | 1) => {
    const down = (e: Event) => {
      e.preventDefault();
      engine.setTouchMove(dir);
    };
    const up = () => engine.setTouchMove(0);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  };
  bindMoveHold(tMoveBack, -1);
  bindMoveHold(tMoveFwd, 1);

  root.querySelectorAll<HTMLButtonElement>('[data-tact]').forEach((btn) => {
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const act = btn.dataset.tact as 'high' | 'mid' | 'low' | 'attack' | 'lunge' | 'feint' | 'parry';
      engine.triggerTouchAction(act);
    });
  });

  syncSetupCopy();
  engine.previewConfig(config);
  engine.startLoop();
}
