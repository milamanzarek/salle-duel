export interface I18nStrings {
  title: string;
  subtitle: string;
  disciplineLabel: string;
  disciplineStanding: string;
  disciplineWheelchair: string;
  disciplineStandingDesc: string;
  disciplineWheelchairDesc: string;
  playModeLabel: string;
  playModeLadder: string;
  playModeHotseat: string;
  rulesetLabel: string;
  rulesetArcade: string;
  rulesetOlympic: string;
  rulesetArcadeDesc: string;
  rulesetOlympicDesc: string;
  targetTouchesLabel: string;
  weaponLabel: string;
  bladeSkinLabel: string;
  bladeSkinOlympic: string;
  bladeSkinClassic: string;
  weapons: {
    foil: {
      olympicName: string;
      classicName: string;
      tag: string;
    };
    epee: {
      olympicName: string;
      classicName: string;
      tag: string;
    };
    sabre: {
      olympicName: string;
      classicName: string;
      tag: string;
    };
  };
  startLadder: string;
  startDuel: string;
  nextBout: string;
  rematch: string;
  backToSalle: string;
  resume: string;
  pauseButton: string;
  pauseTitle: string;
  soundOn: string;
  soundOff: string;
  ambienceOn: string;
  ambienceOff: string;
  controlsHeading: string;
  controlsP1: string;
  controlsP2: string;
  controlsTipStanding: string;
  controlsTipWheelchair: string;
  callEnGarde: string;
  callReady: string;
  callFence: string;
  callHalt: string;
  callTouchLeft: string;
  callTouchRight: string;
  callDoubleTouch: string;
  callOffTarget: string;
  callSimul: string;
  callParry: string;
  callRiposte: string;
  callLineOut: string;
  callTime: string;
  victoryTitle: string;
  defeatTitle: string;
  ladderCompleteTitle: string;
  ladderCompleteSub: string;
  p1Wins: string;
  p2Wins: string;
  boutLabel: string;
  moraleLabel: string;
  touchesLabel: string;
  priorityLeft: string;
  priorityRight: string;
  momentumBoost: string;
  momentumDrop: string;
  rivalStylePrefix: string;
  frameLockedNote: string;
  stripNote: string;
  sideLeft: string;
  sideRight: string;
  touchControls: {
    back: string;
    forward: string;
    leanBack: string;
    leanIn: string;
    high: string;
    mid: string;
    low: string;
    attack: string;
    lunge: string;
    extend: string;
    feint: string;
    parry: string;
  };
  rivals: {
    moreau: { name: string; rank: string; style: string; intro: string };
    reyes: { name: string; rank: string; style: string; intro: string };
    lindholm: { name: string; rank: string; style: string; intro: string };
    okafor: { name: string; rank: string; style: string; intro: string };
    volkov: { name: string; rank: string; style: string; intro: string };
  };
}

export const EN: I18nStrings = {
  title: 'SALLE DUEL',
  subtitle: 'Classic 3-height fencing duels across standing strips and bolted wheelchair frames.',
  disciplineLabel: 'Discipline',
  disciplineStanding: 'Standing Fencing',
  disciplineWheelchair: 'Wheelchair Fencing',
  disciplineStandingDesc: 'Free strip footwork, advance, retreat, and lunge spacing.',
  disciplineWheelchairDesc: 'Bolted frames, calibrated distance, trunk lean, and crisp tempo.',
  playModeLabel: 'Match',
  playModeLadder: '1P Salle Ladder',
  playModeHotseat: 'Local 2P Hotseat',
  rulesetLabel: 'Rules',
  rulesetArcade: 'Arcade Morale',
  rulesetOlympic: 'Olympic Bout',
  rulesetArcadeDesc: '1987-style morale tug-of-war with side-piste momentum swings.',
  rulesetOlympicDesc: 'Touch counter, 3:00 clock, Priority lights, pure 1v1 skill.',
  targetTouchesLabel: 'Bout To',
  weaponLabel: 'Weapon',
  bladeSkinLabel: 'Blade Labels',
  bladeSkinOlympic: 'Olympic',
  bladeSkinClassic: 'Classic 1987',
  weapons: {
    foil: {
      olympicName: 'Foil',
      classicName: 'Rapier',
      tag: 'Fast · Priority · Torso',
    },
    epee: {
      olympicName: 'Epee',
      classicName: 'Longsword',
      tag: 'Longest · Doubles Count',
    },
    sabre: {
      olympicName: 'Sabre',
      classicName: 'Cutlass',
      tag: 'Heavy Slash · Priority',
    },
  },
  startLadder: 'Enter the Salle',
  startDuel: 'Start 2P Duel',
  nextBout: 'Next Bout',
  rematch: 'Rematch',
  backToSalle: 'Setup',
  resume: 'Resume',
  pauseButton: 'Pause',
  pauseTitle: 'Bout Paused',
  soundOn: 'SFX On',
  soundOff: 'SFX Muted',
  ambienceOn: 'Salle On',
  ambienceOff: 'Salle Off',
  controlsHeading: 'Controls',
  controlsP1: 'P1: A/D Move · W/S Line · F Attack · G Lunge · H Feint · R Parry',
  controlsP2: 'P2: ←/→ Move · ↑/↓ Line · J Attack · K Lunge · L Feint · U Parry',
  controlsTipStanding: 'Standing: control strip distance before committing a lunge.',
  controlsTipWheelchair: 'Wheelchair: A/D leans trunk inside locked frames to bait and riposte.',
  callEnGarde: 'EN GARDE',
  callReady: 'READY',
  callFence: 'FENCE!',
  callHalt: 'HALT!',
  callTouchLeft: 'TOUCH LEFT',
  callTouchRight: 'TOUCH RIGHT',
  callDoubleTouch: 'DOUBLE TOUCH',
  callOffTarget: 'OFF-TARGET',
  callSimul: 'SIMULTANEOUS',
  callParry: 'PARRY!',
  callRiposte: 'RIPOSTE!',
  callLineOut: 'BACK LINE',
  callTime: 'TIME!',
  victoryTitle: 'BOUT WON',
  defeatTitle: 'BOUT LOST',
  ladderCompleteTitle: 'CHAMPION OF THE SALLE',
  ladderCompleteSub: 'All five rivals saluted your blade.',
  p1Wins: 'LEFT FENCER WINS',
  p2Wins: 'RIGHT FENCER WINS',
  boutLabel: 'Bout',
  moraleLabel: 'Morale',
  touchesLabel: 'Touches',
  priorityLeft: '◄ PRIORITY',
  priorityRight: 'PRIORITY ►',
  momentumBoost: 'SIDE PISTE +',
  momentumDrop: 'SIDE PISTE -',
  rivalStylePrefix: 'Style:',
  frameLockedNote: 'LOCKED COMPETITION FRAMES',
  stripNote: '14M CONDUCTIVE STRIP',
  sideLeft: 'LEFT',
  sideRight: 'RIGHT',
  touchControls: {
    back: 'Back',
    forward: 'Fwd',
    leanBack: 'Lean -',
    leanIn: 'Lean +',
    high: 'Hi',
    mid: 'Mid',
    low: 'Lo',
    attack: 'Hit',
    lunge: 'Lunge',
    extend: 'Ext',
    feint: 'Feint',
    parry: 'Parry',
  },
  rivals: {
    moreau: {
      name: 'M. Moreau',
      rank: 'Club Apprentice',
      style: 'Steady Mid-Line',
      intro: 'Clean form, predictable rhythm. Test your spacing and line changes.',
    },
    reyes: {
      name: 'N. Reyes',
      rank: 'Tempo Tactician',
      style: 'Feint & Disengage',
      intro: 'Loves baiting high parries before slipping low. Stay patient.',
    },
    lindholm: {
      name: 'S. Lindholm',
      rank: 'Distance Hawk',
      style: 'Counter & Pull',
      intro: 'Draws you forward and punishes reckless lunges on the rebound.',
    },
    okafor: {
      name: 'D. Okafor',
      rank: 'Pressure Coach',
      style: 'Relentless March',
      intro: 'Owns the tempo and drives rivals back. Beat-parry to break the march.',
    },
    volkov: {
      name: 'Maitre V. Volkov',
      rank: 'Salle Grandmaster',
      style: 'Master Riposte',
      intro: 'Reads your favorite line and answers every error with steel precision.',
    },
  },
};
