// HUD bar, catch log panel, catch card and day summary.
import { W, H, SPOTS, RODS, BAITS, DAY_LENGTH } from './config.js';
import { fmtRp } from './rng.js';

export function phaseOf(dayTime) {
  if (dayTime < 50) return 'Pagi';
  if (dayTime < 100) return 'Siang';
  return 'Senja';
}

export function drawHUD(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,30,0.72)';
  ctx.fillRect(0, 0, W, 52);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('PANCING SENJA', 18, 33);
  ctx.fillStyle = '#fff';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Hari ${s.day}  •  ${phaseOf(s.dayTime)}`, 210, 32);
  ctx.fillText(`Koin: ${fmtRp(s.coins)}`, 400, 32);
  ctx.fillText(`Tangkapan: ${s.catches.length}`, 580, 32);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Nilai hari ini: ${fmtRp(s.dayValue)}`, 760, 32);
  // Day timer bar.
  ctx.fillStyle = '#222';
  ctx.fillRect(1000, 18, 200, 14);
  ctx.fillStyle = phaseOf(s.dayTime) === 'Senja' ? '#ff8c42' : '#2ec4b6';
  ctx.fillRect(1000, 18, 200 * (1 - s.dayTime / DAY_LENGTH), 14);
  // 'waktu hari' label: fully below the HUD bar (bottom 52) and the day
  // timer bar, on a dark pill so it stays readable against the sky.
  // Centered under the day timer bar (1000-1200): clear of the gear line,
  // whose text spills past its bar's right edge near x=1000.
  ctx.fillStyle = 'rgba(10,10,30,0.55)';
  ctx.fillRect(1063, 58, 74, 20);
  ctx.fillStyle = '#fff';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('waktu hari', 1067, 72);
  // Spot buttons.
  let x = 18;
  for (let i = 0; i < SPOTS.length; i++) {
    const sp = SPOTS[i];
    const w = 150;
    ctx.fillStyle = s.spot === i ? '#ffd166' : 'rgba(255,255,255,0.18)';
    ctx.fillRect(x, 60, w, 30);
    ctx.fillStyle = s.spot === i ? '#222' : '#fff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${sp.key}. ${sp.name}`, x + 10, 80);
    x += w + 8;
  }
  // Gear line.
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(560, 60, 420, 30);
  ctx.fillStyle = '#fff';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`Joran: ${RODS[s.rod].name}  (R)    Umpan: ${BAITS[s.bait].name}  (B)    Toko (S)    Suara (M)`, 572, 80);
  ctx.restore();
}

export function drawCatchLog(ctx, s) {
  ctx.save();
  const x = 1000, y = 100, w = 262;
  ctx.fillStyle = 'rgba(10,10,30,0.7)';
  ctx.fillRect(x, y, w, 260);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('LOG TANGKAPAN', x + 12, y + 24);
  ctx.fillStyle = '#fff';
  ctx.font = '14px system-ui, sans-serif';
  if (s.catches.length === 0) {
    ctx.fillStyle = '#bbb';
    ctx.fillText('Belum ada tangkapan.', x + 12, y + 52);
    ctx.fillText('Lempar kail ke air!', x + 12, y + 74);
  }
  const list = s.catches.slice(-8);
  list.forEach((c, i) => {
    const yy = y + 52 + i * 24;
    ctx.fillStyle = c.species.color;
    ctx.fillRect(x + 12, yy - 10, 10, 10);
    ctx.fillStyle = '#fff';
    ctx.fillText(`${c.species.name} ${c.kg.toFixed(1)}kg`, x + 28, yy);
    ctx.fillStyle = '#ffd166';
    ctx.fillText(fmtRp(c.value), x + 170, yy);
  });
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`Total hari ini: ${fmtRp(s.dayValue)}`, x + 12, y + 244);
  ctx.restore();
}

export function drawCatchCard(ctx, c) {
  ctx.save();
  const w = 460, h = 300, x = (W - w) / 2, y = (H - h) / 2 - 40;
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#222';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TERTANGKAP!', W / 2, y + 44);
  ctx.fillStyle = c.species.rarityColor === '#adb5bd' ? '#888' : c.species.rarityColor;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(c.species.rarity.toUpperCase(), W / 2, y + 68);
  ctx.fillStyle = '#222';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(c.species.name, W / 2, y + 108);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg`, W / 2, y + 142);
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText(fmtRp(c.value), W / 2, y + 180);
  if (c.species.joke) {
    ctx.fillStyle = '#666';
    ctx.font = 'italic 15px system-ui, sans-serif';
    ctx.fillText('Buntal mengembang... nilainya kecil,', W / 2, y + 212);
    ctx.fillText('tapi lumayan buat cerita.', W / 2, y + 234);
  } else {
    ctx.fillStyle = '#666';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Ditangkap di ${c.spotName} • ${c.phase}`, W / 2, y + 212);
  }
  ctx.fillStyle = '#222';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('Klik / Spasi untuk lanjut', W / 2, y + 268);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawSummary(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,30,0.88)';
  ctx.fillRect(0, 0, W, H);
  const w = 640, x = (W - w) / 2, y = 90;
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(x, y, w, 560);
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, 560);
  ctx.fillStyle = '#222';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText(`Hari ${s.day} selesai`, W / 2, y + 52);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('Matahari tenggelam. Saatnya menghitung hasil.', W / 2, y + 80);
  // Table header.
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Ikan', x + 30, y + 118);
  ctx.fillText('Berat', x + 250, y + 118);
  ctx.fillText('Nilai', x + 380, y + 118);
  ctx.fillRect(x + 30, y + 128, w - 60, 2);
  ctx.font = '15px system-ui, sans-serif';
  const list = s.catches.slice(0, 10);
  list.forEach((c, i) => {
    const yy = y + 156 + i * 26;
    ctx.fillStyle = c.species.color;
    ctx.fillRect(x + 30, yy - 11, 10, 10);
    ctx.fillStyle = '#222';
    ctx.fillText(c.species.name, x + 48, yy);
    ctx.fillText(c.kg.toFixed(2) + ' kg', x + 250, yy);
    ctx.fillText(fmtRp(c.value), x + 380, yy);
  });
  const ty = y + 156 + Math.max(list.length, 1) * 26 + 18;
  ctx.fillRect(x + 30, ty - 14, w - 60, 2);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#b8860b';
  ctx.fillText(`Nilai hari ini: ${fmtRp(s.dayValue)}`, x + 30, ty + 16);
  ctx.fillStyle = '#222';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`Koinmu sekarang: ${fmtRp(s.coins + s.dayValue)}`, x + 30, ty + 46);
  ctx.fillText(`${s.catches.length} ekor ditangkap hari ini.`, x + 30, ty + 72);
  // Next day button.
  ctx.fillStyle = '#2ec4b6';
  ctx.fillRect(W / 2 - 150, y + 500, 300, 44);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText('Hari Berikutnya  →', W / 2, y + 529);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawTitle(ctx, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,8,30,0.45)';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('PANCING SENJA', W / 2, 210);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Memancing di teluk saat matahari tenggelam', W / 2, 252);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c9';
  ctx.fillText('Lempar kail, tunggu gigitan, gulung sebelum tali putus.', W / 2, 292);
  ctx.fillText('Senja membawa Kakap Merah — ikan paling berharga.', W / 2, 318);
  // Start button.
  const pulse = 1 + Math.sin(t * 3) * 0.04;
  ctx.save();
  ctx.translate(W / 2, 420); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#2ec4b6';
  ctx.fillRect(-170, -30, 340, 60);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('MULAI MEMANCING', 0, 8);
  ctx.restore();
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#ddd';
  ctx.fillText('Spasi / klik: lempar & gulung  •  1/2/3: spot  •  B: umpan  •  R: joran  •  S: toko  •  M: suara', W / 2, 520);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawHint(ctx, text) {
  ctx.save();
  // Font first: measureText must use the real font, or the box comes out
  // narrower than the text and the words spill past its edges.
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const w = ctx.measureText(text).width + 30;
  // Top edge 124: 34px below the bottom of the top bars (90), so the
  // banner never covers the gear bar. Clear of the tension meter below.
  ctx.fillRect((W - w) / 2, 124, w, 34);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(text, W / 2, 147);
  ctx.restore();
}
