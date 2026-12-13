// Casting, power meter, line, bobber and tension.
import { W, WATER_Y, PIER_END_X } from './config.js';
import { rodTip } from './water.js';

export function castDistance(power, rodCast, spotCastMax) {
  return 60 + power * (spotCastMax - 60) * rodCast;
}

export function drawPowerMeter(ctx, power, t) {
  const x = 420, y = 430, w = 26, h = 220;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 40, y - 40, w + 130, h + 60);
  const g = ctx.createLinearGradient(0, y + h, 0, y);
  g.addColorStop(0, '#2ec4b6'); g.addColorStop(0.6, '#ffd166'); g.addColorStop(1, '#ef476f');
  ctx.fillStyle = '#222';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = g;
  ctx.fillRect(x, y + h - h * power, w, h * power);
  // Moving marker.
  const my = y + h - h * power;
  ctx.fillStyle = '#fff';
  ctx.fillRect(x - 6, my - 3, w + 12, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('KUAT LEMPARAN', x + 36, y + 18);
  ctx.fillText(Math.round(power * 100) + '%', x + 36, y + 42);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Lepas Spasi / klik untuk melempar', x + 36, y + 66);
  ctx.restore();
}

export function drawLine(ctx, fromX, fromY, toX, toY, slack, tension) {
  const midX = (fromX + toX) / 2;
  const midY = Math.max(fromY, toY) + 40 + slack * 60;
  ctx.save();
  ctx.strokeStyle = tension > 0.9 ? '#ff3b30' : 'rgba(255,255,255,0.85)';
  ctx.lineWidth = tension > 0.9 ? 3 : 2;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.quadraticCurveTo(midX, midY, toX, toY);
  ctx.stroke();
  ctx.restore();
}

export function drawBobber(ctx, x, y, t, plunging) {
  ctx.save();
  const bob = plunging ? 6 : Math.sin(t * 2.2) * 3;
  ctx.translate(x, y + bob);
  // Rings.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 14 + Math.sin(t * 2) * 2, 0, Math.PI * 2); ctx.stroke();
  // Bobber body.
  ctx.fillStyle = '#ef476f';
  ctx.beginPath(); ctx.arc(0, -4, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(0, -4, 8, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.fillRect(-1, -16, 2, 8);
  ctx.restore();
}

export function drawTensionMeter(ctx, tension, stamina) {
  const x = 390, y = 700, w = 500, h = 22;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(x - 16, y - 34, w + 32, 96);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('TALI  (tahan Spasi / klik untuk menggulung)', x, y - 12);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2ec4b6'); g.addColorStop(0.7, '#ffd166'); g.addColorStop(0.9, '#ef476f');
  ctx.fillStyle = '#111';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w * Math.min(1, tension), h);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  // Danger line at 90%.
  ctx.strokeStyle = '#ff3b30'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + w * 0.9, y - 4); ctx.lineTo(x + w * 0.9, y + h + 4); ctx.stroke();
  if (tension > 0.9) {
    ctx.fillStyle = '#ff3b30';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('AWAS! Tali mau putus — lepas sebentar!', x + 8, y + 44);
  }
  // Fish stamina.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('Stamina ikan', x, y + 66);
  ctx.fillStyle = '#111';
  ctx.fillRect(x + 110, y + 54, 200, 12);
  ctx.fillStyle = '#ff9f1c';
  ctx.fillRect(x + 110, y + 54, 200 * Math.max(0, stamina / 100), 12);
  ctx.restore();
}

export function rodTipPos() { return rodTip(); }
export { PIER_END_X, WATER_Y, W };
