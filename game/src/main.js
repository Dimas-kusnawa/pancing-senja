// Pancing Senja — boot, game loop, state machine (title / play / catch / shop / summary).
import { W, H, WATER_Y, PIER_END_X, ANGLER_X, DAY_LENGTH, SPECIES, SPOTS, RODS, BAITS } from './config.js';
import { mulberry32, pickWeighted, range, fmtRp } from './rng.js';
import { drawSky, drawWater, drawPier, drawAngler, rodTip } from './water.js';
import { makeSwimmers, updateSwimmers, drawSwimmers, drawFishShape, makeFightFish, updateFight } from './fish.js';
import { castDistance, drawPowerMeter, drawLine, drawBobber, drawTensionMeter } from './rod.js';
import { phaseOf, drawHUD, drawCatchLog, drawCatchCard, drawSummary, drawTitle, drawHint } from './hud.js';
import { drawShop, shopRows, buyOrEquip } from './shop.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = parseInt(params.get('seed') || '7', 10) || 7;
const rng = mulberry32(seed);

const s = {
  screen: 'title',
  day: 1,
  dayTime: 0,
  coins: 0,
  catches: [],
  dayValue: 0,
  spot: 0,
  rod: 0,
  bait: 0,
  ownedRods: [0],
  ownedBaits: [0],
  swimmers: makeSwimmers(rng, 9),
  cast: { phase: 'idle', power: 0, bobberX: 0, bobberY: 0, fish: null, tension: 0, slack: 0, biteTimer: 0, strikeTimer: 0, splash: 0, flyT: 0, fromX: 0, fromY: 0, toX: 0, toY: 0 },
  lastCatch: null,
  hint: '',
  hintTimer: 0,
  t: 0,
  reeling: false,
  powerDir: 1,
  shotMode: !!shotName,
  shotT: 3.0,
};

function setHint(text, secs) {
  s.hint = text;
  s.hintTimer = secs || 3;
}

function pickSpecies() {
  const spot = SPOTS[s.spot];
  const phase = phaseOf(s.dayTime);
  const dist = s.cast.bobberX - PIER_END_X;
  const depth = dist < 260 ? 'shallow' : dist < 460 ? 'mid' : 'far';
  const bait = BAITS[s.bait];
  const entries = [];
  for (const sp of SPECIES) {
    if (!sp.times.includes(phase)) continue;
    if (sp.spot && spot.bonus !== sp.spot && spot.id !== sp.spot) {
      if (sp.spot === 'karang' && spot.id !== 'karang') continue;
    }
    if (sp.depth === 'far' && depth !== 'far') continue;
    if (sp.depth === 'shallow' && depth === 'far') continue;
    let w = sp.rarity === 'Umum' ? 1.0 : sp.rarity === 'Langka' ? 0.45 : sp.rarity === 'Sangat Langka' ? 0.18 : 0.12;
    if (sp.rarity !== 'Umum') w *= bait.rare;
    if (spot.bonus === 'senja' && phase === 'Senja') w *= 1.6;
    if (sp.depth === depth) w *= 1.5;
    entries.push({ item: sp, weight: w });
  }
  return pickWeighted(rng, entries.length ? entries : [{ item: SPECIES[0], weight: 1 }]);
}

function startCast() {
  if (s.screen !== 'play' || s.cast.phase !== 'idle') return;
  s.cast.phase = 'power';
  s.cast.power = 0;
  s.powerDir = 1;
  sfx.click();
}

function releaseCast() {
  if (s.cast.phase !== 'power') return;
  const spot = SPOTS[s.spot];
  const rod = RODS[s.rod];
  const dist = castDistance(s.cast.power, rod.cast, spot.castMax);
  s.cast.toX = PIER_END_X + dist;
  s.cast.toY = WATER_Y + 90 + rng() * 160;
  s.cast.fromX = rodTip().x;
  s.cast.fromY = rodTip().y;
  s.cast.flyT = 0;
  s.cast.phase = 'flying';
  sfx.cast();
}

function landBobber() {
  s.cast.phase = 'wait';
  s.cast.bobberX = s.cast.toX;
  s.cast.bobberY = s.cast.toY;
  const bait = BAITS[s.bait];
  s.cast.biteTimer = range(rng, 2.5, 6.5) * bait.bite;
  sfx.splash();
  setHint('Tunggu gigitan...', 2);
}

function bite() {
  s.cast.phase = 'bite';
  s.cast.strikeTimer = 1.0;
  s.cast.splash = 0.6;
  sfx.bite();
  setHint('STRIKE! Klik / Spasi cepat!', 1.2);
}

function hook() {
  const sp = pickSpecies();
  s.cast.fish = makeFightFish(sp, rng, s.cast.bobberX, s.cast.bobberY, s.day);
  s.cast.phase = 'fight';
  s.cast.tension = 0.25;
  s.cast.slack = 0;
  sfx.splash();
  setHint(`${sp.name} menyambar! Tahan Spasi / klik untuk menggulung.`, 3);
}

function landCatch() {
  const f = s.cast.fish;
  const kg = range(rng, f.species.minKg, f.species.maxKg);
  const value = Math.round(kg * f.species.rpPerKg / 100) * 100;
  const c = { species: f.species, kg, value, spotName: SPOTS[s.spot].name, phase: phaseOf(s.dayTime) };
  s.catches.push(c);
  s.dayValue += value;
  s.lastCatch = c;
  s.cast.phase = 'idle';
  s.cast.fish = null;
  s.screen = 'catch';
  sfx.catch();
}

function loseFish(reason) {
  s.cast.phase = 'idle';
  s.cast.fish = null;
  if (reason === 'snap') { sfx.snap(); setHint('Tali putus! Ikan kabur...', 3); }
  else { sfx.escape(); setHint('Ikan lepas... terlalu lama dibiarkan.', 3); }
}

function nextDay() {
  s.coins += s.dayValue;
  s.day += 1;
  s.dayTime = 0;
  s.catches = [];
  s.dayValue = 0;
  s.cast.phase = 'idle';
  s.cast.fish = null;
  s.screen = 'play';
  sfx.coin();
  setHint(`Hari ${s.day} — ikan makin cepat, hadiah makin besar.`, 4);
}

function update(dt) {
  s.t += dt;
  if (s.screen === 'play') {
    s.dayTime += dt;
    if (s.dayTime >= DAY_LENGTH) {
      s.dayTime = DAY_LENGTH;
      s.screen = 'summary';
      s.cast.phase = 'idle';
      s.cast.fish = null;
      return;
    }
  }
  if (s.hintTimer > 0) { s.hintTimer -= dt; if (s.hintTimer <= 0) s.hint = ''; }
  updateSwimmers(s.swimmers, dt);
  const c = s.cast;
  if (c.phase === 'power') {
    c.power += s.powerDir * dt * 1.6;
    if (c.power >= 1) { c.power = 1; s.powerDir = -1; }
    if (c.power <= 0) { c.power = 0; s.powerDir = 1; }
  } else if (c.phase === 'flying') {
    c.flyT += dt * 2.2;
    if (c.flyT >= 1) landBobber();
  } else if (c.phase === 'wait') {
    c.biteTimer -= dt;
    if (c.biteTimer <= 0) bite();
  } else if (c.phase === 'bite') {
    c.strikeTimer -= dt;
    c.splash = Math.max(0, c.splash - dt);
    if (c.strikeTimer <= 0) {
      c.phase = 'idle';
      setHint('Telat! Ikan kabur...', 2.5);
    }
  } else if (c.phase === 'fight' && c.fish) {
    const f = c.fish;
    const runningAway = f.dir === 1;
    if (s.reeling) {
      c.tension += dt * (runningAway ? 0.55 : 0.32) * RODS[s.rod].snap;
      c.slack = 0;
      if (Math.random() < dt * 8) sfx.reel();
    } else {
      c.tension -= dt * 0.55;
      c.slack += dt;
    }
    c.tension = Math.max(0, Math.min(1, c.tension));
    if (c.tension > 0.92 && rng() < dt * 0.9 * RODS[s.rod].snap) { loseFish('snap'); return; }
    if (c.slack > 5) { loseFish('escape'); return; }
    updateFight(f, dt, s.reeling, rng);
    c.bobberX = f.x;
    c.bobberY = f.y - 20;
    if (f.stamina <= 0 && f.x < 430) landCatch();
    else if (f.stamina <= 0 && f.x >= 430 && !s.reeling) { /* exhausted fish drifts; reel it in */ }
  }
  if (c.splash > 0) c.splash -= dt;
}

function render() {
  const t = s.shotMode ? s.shotT : s.t;
  const phase = phaseOf(s.dayTime);
  drawSky(ctx, phase, t);
  drawWater(ctx, phase, t);
  drawSwimmers(ctx, s.swimmers, t);
  drawPier(ctx, t);
  const c = s.cast;
  const tip = rodTip();
  // Line + bobber / fish.
  if (c.phase === 'flying') {
    const k = c.flyT;
    const bx = c.fromX + (c.toX - c.fromX) * k;
    const by = c.fromY + (c.toY - c.fromY) * k - Math.sin(k * Math.PI) * 120;
    drawLine(ctx, tip.x, tip.y, bx, by, 0.4, 0);
    drawBobber(ctx, bx, by, t, false);
  } else if (c.phase === 'wait' || c.phase === 'bite') {
    drawLine(ctx, tip.x, tip.y, c.bobberX, c.bobberY, c.phase === 'bite' ? 0.05 : 0.5, 0);
    drawBobber(ctx, c.bobberX, c.bobberY, t, c.phase === 'bite');
    if (c.splash > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * (0.15 + i * 0.13);
        const r = 14 + (0.6 - c.splash) * 50;
        ctx.beginPath();
        ctx.moveTo(c.bobberX + Math.cos(a) * 8, c.bobberY - 4);
        ctx.lineTo(c.bobberX + Math.cos(a) * r, c.bobberY - 4 + Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (c.phase === 'fight' && c.fish) {
    const f = c.fish;
    drawLine(ctx, tip.x, tip.y, f.x, f.y - 10, 0.05, c.tension);
    drawFishShape(ctx, f.species, f.x, f.y, f.dir, 1.2, { puffed: f.puffed && f.stamina < 40 });
    // Surface ripple over the fish.
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(f.x, WATER_Y + 30 + Math.sin(t * 3) * 3, 46, 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  drawAngler(ctx, t, c.phase === 'power');
  if (s.screen === 'title') {
    drawTitle(ctx, t);
    return;
  }
  drawHUD(ctx, s);
  drawCatchLog(ctx, s);
  if (c.phase === 'power') drawPowerMeter(ctx, c.power, t);
  if (c.phase === 'fight' && c.fish) drawTensionMeter(ctx, c.tension, c.fish.stamina);
  if (s.screen === 'catch' && s.lastCatch) drawCatchCard(ctx, s.lastCatch);
  else if (s.screen === 'shop') drawShop(ctx, s);
  else if (s.screen === 'summary') drawSummary(ctx, s);
  if (s.hint && s.screen === 'play') drawHint(ctx, s.hint);
}

// ---- input ----
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}

function onPress(x, y) {
  if (s.screen === 'title') {
    if (x > W / 2 - 170 && x < W / 2 + 170 && y > 390 && y < 450) {
      s.screen = 'play';
      sfx.coin();
      setHint('Klik air atau tekan Spasi untuk melempar.', 4);
    }
    return;
  }
  if (s.screen === 'catch') { s.screen = 'play'; sfx.click(); return; }
  if (s.screen === 'summary') {
    if (x > W / 2 - 150 && x < W / 2 + 150 && y > 590 && y < 634) nextDay();
    return;
  }
  if (s.screen === 'shop') {
    for (const row of shopRows()) {
      if (x >= row.x && x <= row.x + row.w && y >= row.y && y <= row.y + row.h) {
        setHint(buyOrEquip(s, row.kind, row.index), 2.5);
        return;
      }
    }
    return;
  }
  // play screen
  if (y >= 60 && y <= 90) {
    for (let i = 0; i < SPOTS.length; i++) {
      const bx = 18 + i * 158;
      if (x >= bx && x <= bx + 150) { s.spot = i; sfx.click(); setHint(`Spot: ${SPOTS[i].name} — ${SPOTS[i].desc}`, 2.5); return; }
    }
  }
  if (s.cast.phase === 'idle' && y > WATER_Y && x > PIER_END_X) { startCast(); return; }
  if (s.cast.phase === 'power') { releaseCast(); return; }
  if (s.cast.phase === 'bite') { hook(); return; }
  if (s.cast.phase === 'fight') { s.reeling = true; }
}

canvas.addEventListener('mousedown', (e) => {
  const p = canvasPos(e);
  onPress(p.x, p.y);
});
canvas.addEventListener('mouseup', () => { s.reeling = false; });
canvas.addEventListener('mouseleave', () => { s.reeling = false; });

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (e.repeat) return;
    if (s.screen === 'title') { s.screen = 'play'; sfx.coin(); return; }
    if (s.screen === 'catch') { s.screen = 'play'; return; }
    if (s.screen === 'summary') { nextDay(); return; }
    if (s.screen !== 'play') return;
    if (s.cast.phase === 'idle') startCast();
    else if (s.cast.phase === 'power') releaseCast();
    else if (s.cast.phase === 'bite') hook();
    else if (s.cast.phase === 'fight') s.reeling = true;
  } else if (e.code === 'Digit1') { s.spot = 0; sfx.click(); }
  else if (e.code === 'Digit2') { s.spot = 1; sfx.click(); }
  else if (e.code === 'Digit3') { s.spot = 2; sfx.click(); }
  else if (e.code === 'KeyB') { s.bait = (s.bait + 1) % BAITS.length; setHint(`Umpan: ${BAITS[s.bait].name}`, 2); }
  else if (e.code === 'KeyR') { s.rod = (s.rod + 1) % RODS.length; setHint(`Joran: ${RODS[s.rod].name}`, 2); }
  else if (e.code === 'KeyS') {
    if (s.screen === 'play') { s.screen = 'shop'; sfx.click(); }
    else if (s.screen === 'shop') { s.screen = 'play'; sfx.click(); }
  } else if (e.code === 'KeyM') { setMuted(!isMuted()); setHint(isMuted() ? 'Suara mati.' : 'Suara hidup.', 1.5); }
  else if (e.code === 'Escape' && s.screen === 'shop') { s.screen = 'play'; }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') s.reeling = false;
});

// ---- boot ----
if (shotName) {
  s.shotT = stageShot(shotName, s);
  // Keep the scene alive for the headless screenshot: frozen clock, no updates.
  render();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
