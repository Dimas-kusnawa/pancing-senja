// Tuning, species, spots, rods and baits for Pancing Senja.
export const W = 1280;
export const H = 800;
export const WATER_Y = 340;
export const PIER_END_X = 340;
export const ANGLER_X = 150;
export const ANGLER_Y = 300;
export const DAY_LENGTH = 150; // seconds per day
export const PHASES = [
  { name: 'Pagi', until: 50 },
  { name: 'Siang', until: 100 },
  { name: 'Senja', until: DAY_LENGTH },
];

// weightKg: [min, max]; valueRp per kg; depth: shallow|mid|far; times it bites.
export const SPECIES = [
  { id: 'baronang', name: 'Baronang', color: '#8ac926', belly: '#d9ed92', minKg: 0.3, maxKg: 1.2, rpPerKg: 8000, depth: 'shallow', times: ['Pagi', 'Siang'], rarity: 'Umum', rarityColor: '#9be15d', size: 1.0, speed: 60 },
  { id: 'kembung', name: 'Kembung', color: '#4cc9f0', belly: '#caf0f8', minKg: 0.2, maxKg: 0.8, rpPerKg: 12000, depth: 'mid', times: ['Pagi', 'Siang', 'Senja'], rarity: 'Umum', rarityColor: '#9be15d', size: 0.8, speed: 90 },
  { id: 'kerapu', name: 'Kerapu', color: '#b56576', belly: '#e5989b', minKg: 0.8, maxKg: 3.5, rpPerKg: 25000, depth: 'mid', times: ['Siang', 'Senja'], rarity: 'Langka', rarityColor: '#ffd166', size: 1.4, speed: 70, spot: 'karang' },
  { id: 'tenggiri', name: 'Tenggiri', color: '#e0a458', belly: '#f7ede2', minKg: 1.0, maxKg: 4.0, rpPerKg: 30000, depth: 'far', times: ['Pagi', 'Siang'], rarity: 'Langka', rarityColor: '#ffd166', size: 1.5, speed: 150 },
  { id: 'kakap', name: 'Kakap Merah', color: '#e63946', belly: '#ffb4a2', minKg: 1.5, maxKg: 6.0, rpPerKg: 45000, depth: 'far', times: ['Senja'], rarity: 'Sangat Langka', rarityColor: '#ff6b9d', size: 1.7, speed: 110, spot: 'karang' },
  { id: 'buntal', name: 'Buntal', color: '#f4d35e', belly: '#fff3b0', minKg: 0.4, maxKg: 1.0, rpPerKg: 2000, depth: 'shallow', times: ['Pagi', 'Siang', 'Senja'], rarity: 'Lelucon', rarityColor: '#adb5bd', size: 1.1, speed: 40, joke: true },
];

export const SPOTS = [
  { id: 'dermaga', name: 'Dermaga', key: '1', desc: 'Dangkal, mudah', castMax: 420, depth: 'shallow', bonus: null },
  { id: 'karang', name: 'Karang', key: '2', desc: 'Ikan besar', castMax: 560, depth: 'mid', bonus: 'karang' },
  { id: 'muara', name: 'Muara', key: '3', desc: 'Campuran, bonus Senja', castMax: 500, depth: 'mid', bonus: 'senja' },
];

export const RODS = [
  { id: 'bambu', name: 'Joran Bambu', price: 0, cast: 1.0, snap: 1.0, desc: 'Joran warisan kakek' },
  { id: 'fiber', name: 'Joran Fiber', price: 300, cast: 1.25, snap: 0.85, desc: 'Lemparan lebih jauh' },
  { id: 'karbon', name: 'Joran Karbon', price: 800, cast: 1.5, snap: 0.65, desc: 'Jauh + tali kuat' },
];

export const BAITS = [
  { id: 'cacing', name: 'Cacing', price: 0, bite: 1.0, rare: 1.0, desc: 'Umpan klasik' },
  { id: 'udang', name: 'Udang', price: 150, bite: 0.55, rare: 1.0, desc: 'Gigitan lebih cepat' },
  { id: 'kilat', name: 'Umpan Kilat', price: 400, bite: 0.8, rare: 2.2, desc: 'Menarik ikan langka' },
];

export const SKY = {
  Pagi: { top: '#ffb36b', mid: '#ffd9a0', bot: '#ffe9c9', sun: '#fff3b0', sunX: 0.78, sunY: 0.16 },
  Siang: { top: '#7ec8e3', mid: '#b8e0f0', bot: '#e8f6ff', sun: '#fff9c4', sunX: 0.5, sunY: 0.10 },
  Senja: { top: '#3d1e5c', mid: '#c94b6d', bot: '#ff8c42', sun: '#ffd166', sunX: 0.30, sunY: 0.22 },
};
