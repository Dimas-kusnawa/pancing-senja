// Fish shapes per species, swimming AI and fight behaviour.
import { range } from './rng.js';
import { W, WATER_Y } from './config.js';

export function makeSwimmers(rng, n) {
  const list = [];
  for (let i = 0; i < n; i++) {
    list.push({
      x: range(rng, 380, W - 60),
      y: range(rng, WATER_Y + 60, 720),
      dir: rng() < 0.5 ? -1 : 1,
      speed: range(rng, 14, 42),
      size: range(rng, 0.6, 1.1),
      hue: ['#7fb069', '#5aa9e6', '#b56576', '#e0a458'][i % 4],
      wob: rng() * Math.PI * 2,
    });
  }
  return list;
}

export function updateSwimmers(list, dt) {
  for (const f of list) {
    f.x += f.dir * f.speed * dt;
    f.wob += dt * 3;
    if (f.x > W - 40) f.dir = -1;
    if (f.x < 380) f.dir = 1;
  }
}

export function drawFishShape(ctx, species, x, y, dir, scale, opts) {
  const o = opts || {};
  const s = 26 * species.size * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const puff = o.puffed ? 1.5 : 1;
  // Tail.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-s * 0.85, 0);
  ctx.lineTo(-s * 1.35, -s * 0.45 * puff);
  ctx.lineTo(-s * 1.35, s * 0.45 * puff);
  ctx.closePath(); ctx.fill();
  // Body.
  const grad = ctx.createLinearGradient(0, -s * 0.6, 0, s * 0.6);
  grad.addColorStop(0, species.color);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.52 * puff, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dorsal fin.
  ctx.fillStyle = species.color;
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.45 * puff);
  ctx.quadraticCurveTo(s * 0.2, -s * 0.95 * puff, s * 0.5, -s * 0.4 * puff);
  ctx.closePath(); ctx.fill();
  // Stripes for tenggiri / kerapu spots.
  if (species.id === 'tenggiri') {
    ctx.strokeStyle = 'rgba(60,40,10,0.5)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-s * 0.1 + i * s * 0.25, -s * 0.35); ctx.lineTo(-s * 0.2 + i * s * 0.25, s * 0.35); ctx.stroke();
    }
  }
  if (species.id === 'kerapu') {
    ctx.fillStyle = 'rgba(40,10,20,0.35)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(-s * 0.6 + i * s * 0.3, (i % 2 ? -1 : 1) * s * 0.15, s * 0.08, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (species.id === 'buntal' && o.puffed) {
    ctx.fillStyle = 'rgba(60,40,0,0.6)';
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05;
      ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.3, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Eye.
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(s * 0.55, -s * 0.14, s * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(s * 0.58, -s * 0.14, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawSwimmers(ctx, list, t) {
  for (const f of list) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    const yy = f.y + Math.sin(f.wob) * 8;
    ctx.translate(f.x, yy);
    ctx.scale(f.dir, 1);
    ctx.fillStyle = f.hue;
    ctx.beginPath(); ctx.ellipse(0, 0, 22 * f.size, 10 * f.size, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-20 * f.size, 0);
    ctx.lineTo(-30 * f.size, -8 * f.size);
    ctx.lineTo(-30 * f.size, 8 * f.size);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// Fight behaviour: the fish runs left/right, stamina drains while reeled.
export function makeFightFish(species, rng, startX, startY, day) {
  return {
    species,
    x: startX,
    y: startY,
    dir: rng() < 0.5 ? -1 : 1,
    stamina: 100,
    runTimer: range(rng, 0.8, 2.0),
    speed: species.speed * (1 + day * 0.06),
    puffed: species.id === 'buntal',
  };
}

export function updateFight(f, dt, reeling, rng) {
  f.runTimer -= dt;
  if (f.runTimer <= 0) {
    f.dir = rng() < 0.55 ? -f.dir : f.dir;
    f.runTimer = range(rng, 0.6, 1.8);
  }
  const away = f.dir === 1; // running away from the pier (to the right)
  const pull = reeling ? -f.speed * 0.9 : 0;
  f.x += (f.dir * f.speed * (away ? 1 : 0.45) + pull) * dt;
  f.x = Math.max(360, Math.min(W - 40, f.x));
  f.y += Math.sin(f.x * 0.05) * 6 * dt;
  if (reeling) {
    f.stamina -= dt * (away ? 26 : 14);
  } else {
    f.stamina -= dt * 2;
  }
  return f;
}
