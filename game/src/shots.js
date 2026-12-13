// Deterministic ?shot= scenes: stage a fixed state so screenshots are real renders.
import { SPECIES, SPOTS } from './config.js';
import { makeFightFish } from './fish.js';
import { mulberry32 } from './rng.js';

function demoCatches() {
  const kembung = SPECIES.find((s) => s.id === 'kembung');
  const baronang = SPECIES.find((s) => s.id === 'baronang');
  const buntal = SPECIES.find((s) => s.id === 'buntal');
  return [
    { species: kembung, kg: 0.5, value: 6000, spotName: 'Muara', phase: 'Siang' },
    { species: baronang, kg: 0.6, value: 4800, spotName: 'Dermaga', phase: 'Pagi' },
    { species: buntal, kg: 0.85, value: 1700, spotName: 'Dermaga', phase: 'Siang' },
  ];
}

// Stage `s` for the named shot. Returns the frozen clock time for the render.
export function stageShot(name, s) {
  const rng = mulberry32(1);
  s.day = 1;
  s.catches = demoCatches();
  s.dayValue = 12500;
  if (name === 'play') {
    s.screen = 'play';
    s.dayTime = 118; // Senja
    s.spot = 1; // Karang
    s.coins = 1250;
    const kakap = SPECIES.find((sp) => sp.id === 'kakap');
    s.cast = {
      phase: 'fight',
      power: 0.85,
      bobberX: 760,
      bobberY: 430,
      fish: makeFightFish(kakap, rng, 760, 430, 1),
      tension: 0.7,
      slack: 0,
      biteTimer: 0,
      strikeTimer: 0,
      splash: 0,
    };
    s.cast.fish.stamina = 62;
    s.hint = 'STRIKE! Tahan Spasi untuk menggulung!';
    return 3.0;
  }
  if (name === 'shop') {
    s.screen = 'shop';
    s.dayTime = 118;
    s.spot = 1;
    s.coins = 1250;
    s.cast = { phase: 'idle', power: 0, bobberX: 0, bobberY: 0, fish: null, tension: 0, slack: 0, biteTimer: 0, strikeTimer: 0, splash: 0 };
    s.hint = '';
    return 3.0;
  }
  if (name === 'end') {
    s.screen = 'summary';
    s.dayTime = 150;
    s.spot = 1;
    s.coins = 1250;
    s.cast = { phase: 'idle', power: 0, bobberX: 0, bobberY: 0, fish: null, tension: 0, slack: 0, biteTimer: 0, strikeTimer: 0, splash: 0 };
    s.hint = '';
    return 3.0;
  }
  // start (default)
  s.screen = 'title';
  s.dayTime = 118; // Senja light behind the title
  s.spot = 0;
  s.coins = 0;
  s.catches = [];
  s.dayValue = 0;
  s.cast = { phase: 'idle', power: 0, bobberX: 0, bobberY: 0, fish: null, tension: 0, slack: 0, biteTimer: 0, strikeTimer: 0, splash: 0 };
  s.hint = '';
  return 3.0;
}

export { SPOTS };
