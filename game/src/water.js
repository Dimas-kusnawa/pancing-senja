// Sky, sun, water, waves, pier and angler drawing.
import { W, H, WATER_Y, PIER_END_X, ANGLER_X, ANGLER_Y, SKY } from './config.js';

export function rodTip() {
  // Tip of the angler's rod, where the line starts.
  return { x: ANGLER_X + 118, y: ANGLER_Y - 96 };
}

export function drawSky(ctx, phase, t) {
  const s = SKY[phase];
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y + 40);
  g.addColorStop(0, s.top);
  g.addColorStop(0.55, s.mid);
  g.addColorStop(1, s.bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 40);
  // Sun with glow.
  const sx = s.sunX * W, sy = s.sunY * H;
  const glow = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
  glow.addColorStop(0, s.sun);
  glow.addColorStop(0.4, s.sun + '55');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.fillStyle = s.sun;
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  // Distant hills.
  ctx.fillStyle = 'rgba(40,20,60,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.bezierCurveTo(200, WATER_Y - 90, 420, WATER_Y - 40, 640, WATER_Y - 70);
  ctx.bezierCurveTo(860, WATER_Y - 100, 1080, WATER_Y - 30, W, WATER_Y - 55);
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  // Palm silhouettes on the right hill.
  drawPalm(ctx, 1080, WATER_Y - 42, 1.0, t);
  drawPalm(ctx, 1150, WATER_Y - 30, 0.8, t);
  drawPalm(ctx, 990, WATER_Y - 55, 0.65, t);
  // Birds.
  ctx.strokeStyle = 'rgba(30,10,40,0.6)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const bx = 500 + i * 70 + Math.sin(t * 0.3 + i) * 12;
    const by = 90 + i * 26 + Math.cos(t * 0.5 + i) * 6;
    ctx.beginPath();
    ctx.arc(bx - 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(bx + 8, by, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function drawPalm(ctx, x, y, s, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.strokeStyle = 'rgba(30,15,50,0.75)';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -40, 16, -62); ctx.stroke();
  ctx.lineWidth = 4;
  const sway = Math.sin(t * 0.8) * 3;
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI * (0.15 + i * 0.14);
    ctx.beginPath();
    ctx.moveTo(16, -62);
    ctx.quadraticCurveTo(16 + Math.cos(a) * 26, -62 + Math.sin(a) * 22 + sway, 16 + Math.cos(a) * 44, -62 + Math.sin(a) * 34 + 14);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawWater(ctx, phase, t) {
  const top = phase === 'Senja' ? '#7a2e5e' : phase === 'Siang' ? '#2a7fa8' : '#4a6fa5';
  const bot = phase === 'Senja' ? '#1d1440' : phase === 'Siang' ? '#0f4c75' : '#1e3a5f';
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(1, bot);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // Sun reflection path on the water.
  const s = SKY[phase];
  const rx = s.sunX * W;
  ctx.save();
  ctx.globalAlpha = 0.35;
  for (let i = 0; i < 14; i++) {
    const y = WATER_Y + 18 + i * 30;
    const w = 26 + i * 16 + Math.sin(t * 2 + i) * 10;
    ctx.fillStyle = s.sun;
    ctx.fillRect(rx - w / 2 + Math.sin(t + i * 1.7) * 8, y, w, 5);
  }
  ctx.restore();
  // Wave lines.
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 40 + row * 48;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = y + Math.sin(x * 0.02 + t * 1.4 + row * 1.3) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

export function drawPier(ctx, t) {
  // Posts.
  ctx.fillStyle = '#5a3a22';
  for (const px of [40, 160, 280]) {
    ctx.fillRect(px - 8, WATER_Y - 6, 16, 130);
  }
  // Planks.
  for (let i = 0; i < 7; i++) {
    const y = 352 + i * 12;
    ctx.fillStyle = i % 2 ? '#8b5a2b' : '#7a4a20';
    ctx.fillRect(0, y, PIER_END_X, 11);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y + 9, PIER_END_X, 2);
  }
  // Pier edge light.
  ctx.fillStyle = 'rgba(255,210,140,0.5)';
  ctx.fillRect(0, 352, PIER_END_X, 3);
  // A bucket and a tackle box on the pier.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(286, 330, 26, 22);
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(60, 336, 34, 16);
}

export function drawAngler(ctx, t, casting) {
  const x = ANGLER_X, y = ANGLER_Y;
  ctx.save();
  // Legs.
  ctx.strokeStyle = '#241a2e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x - 8, y + 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x + 10, y + 52); ctx.stroke();
  // Body (shirt).
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 46); ctx.quadraticCurveTo(x, y - 58, x + 14, y - 46);
  ctx.lineTo(x + 12, y + 8); ctx.lineTo(x - 12, y + 8); ctx.closePath(); ctx.fill();
  // Hat.
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.arc(x, y - 62, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 20, y - 66, 40, 5);
  // Head.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(x, y - 56, 10, 0, Math.PI * 2); ctx.fill();
  // Arms to the rod.
  const bob = casting ? Math.sin(t * 6) * 4 : Math.sin(t * 1.2) * 1.5;
  ctx.strokeStyle = '#e8b98a'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + 8, y - 40); ctx.lineTo(x + 52, y - 74 + bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y - 30); ctx.lineTo(x + 44, y - 58 + bob); ctx.stroke();
  // Rod.
  const tip = rodTip();
  ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 44, y - 58 + bob); ctx.lineTo(tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 60, y - 66 + bob); ctx.lineTo(tip.x, tip.y); ctx.stroke();
  ctx.restore();
}
