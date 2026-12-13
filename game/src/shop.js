// Shop panel: buy rods and baits with earned coins.
import { W, H, RODS, BAITS } from './config.js';
import { fmtRp } from './rng.js';
import { sfx } from './audio.js';

export function drawShop(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,5,20,0.75)';
  ctx.fillRect(0, 0, W, H);
  const w = 720, x = (W - w) / 2, y = 110;
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(x, y, w, 480);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, 480);
  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('TOKO PANCING', W / 2, y + 48);
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`Koinmu: ${fmtRp(s.coins)}`, W / 2, y + 78);
  ctx.textAlign = 'left';
  let yy = y + 110;
  ctx.fillStyle = '#222';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Joran', x + 30, yy);
  yy += 8;
  for (let i = 0; i < RODS.length; i++) {
    const r = RODS[i];
    yy += 34;
    const owned = s.ownedRods.includes(i);
    const cur = s.rod === i;
    ctx.fillStyle = cur ? '#e6f7f5' : '#f4ead8';
    ctx.fillRect(x + 30, yy - 22, w - 60, 30);
    ctx.fillStyle = '#222';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${r.name} — ${r.desc}`, x + 42, yy);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = owned ? '#2a9d8f' : '#b8860b';
    ctx.fillText(owned ? (cur ? 'DIPAKAI' : 'Dimiliki — klik pakai') : fmtRp(r.price), x + w - 210, yy);
  }
  yy += 46;
  ctx.fillStyle = '#222';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('Umpan', x + 30, yy);
  yy += 8;
  for (let i = 0; i < BAITS.length; i++) {
    const b = BAITS[i];
    yy += 34;
    const owned = s.ownedBaits.includes(i);
    const cur = s.bait === i;
    ctx.fillStyle = cur ? '#e6f7f5' : '#f4ead8';
    ctx.fillRect(x + 30, yy - 22, w - 60, 30);
    ctx.fillStyle = '#222';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`${b.name} — ${b.desc}`, x + 42, yy);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = owned ? '#2a9d8f' : '#b8860b';
    ctx.fillText(owned ? (cur ? 'DIPAKAI' : 'Dimiliki — klik pakai') : fmtRp(b.price), x + w - 210, yy);
  }
  ctx.fillStyle = '#666';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Klik barang untuk membeli / memakai  •  S atau Esc untuk tutup', W / 2, y + 440);
  ctx.textAlign = 'left';
  ctx.restore();
}

// Row hit-boxes used by main.js click handling (same layout as drawShop).
export function shopRows() {
  const rows = [];
  const w = 720, x = (W - w) / 2, y = 110;
  let yy = y + 110 + 8;
  for (let i = 0; i < RODS.length; i++) { yy += 34; rows.push({ kind: 'rod', index: i, x: x + 30, y: yy - 22, w: w - 60, h: 30 }); }
  yy += 46 + 8;
  for (let i = 0; i < BAITS.length; i++) { yy += 34; rows.push({ kind: 'bait', index: i, x: x + 30, y: yy - 22, w: w - 60, h: 30 }); }
  return rows;
}

export function buyOrEquip(s, kind, index) {
  if (kind === 'rod') {
    const r = RODS[index];
    if (s.ownedRods.includes(index)) { s.rod = index; sfx.click(); return `${r.name} dipakai.`; }
    if (s.coins >= r.price) {
      s.coins -= r.price; s.ownedRods.push(index); s.rod = index;
      sfx.coin(); return `${r.name} dibeli!`;
    }
    return `Koin kurang untuk ${r.name}.`;
  }
  const b = BAITS[index];
  if (s.ownedBaits.includes(index)) { s.bait = index; sfx.click(); return `${b.name} dipakai.`; }
  if (s.coins >= b.price) {
    s.coins -= b.price; s.ownedBaits.push(index); s.bait = index;
    sfx.coin(); return `${b.name} dibeli!`;
  }
  return `Koin kurang untuk ${b.name}.`;
}
