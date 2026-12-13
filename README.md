# Pancing Senja

[![Pancing Senja — make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![Pancing Senja — rank](https://make.fun/badge/best-fishing-game-20261213-1200/Dimas-kusnawa/pancing-senja/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![Pancing Senja — reward](https://make.fun/badge/best-fishing-game-20261213-1200/Dimas-kusnawa/pancing-senja/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Game memancing 2D di dermaga saat senja: lempar kail, tunggu gigitan, gulung ikan sebelum tali putus, dan jual hasil tangkapan hari itu.

## Cara main

- **Spasi / klik air** — lempar kail (tahan untuk isi meteran tenaga, lepas untuk melempar)
- **Klik / Spasi saat STRIKE!** — kaitkan ikan
- **Tahan Spasi / klik** — menggulung; lepas sesekali supaya tali tidak putus
- **1 / 2 / 3** — pindah spot (Dermaga, Karang, Muara)
- **B** — ganti umpan, **R** — ganti joran, **S** — toko, **M** — suara

Hari berlangsung 150 detik: Pagi → Siang → Senja. Senja membawa Kakap Merah, ikan paling berharga. Beli joran dan umpan yang lebih bagus di toko dengan koin hasil tangkapan.

## Cara jalan

```sh
cd game
python3 -m http.server 8080
```

Lalu buka http://localhost:8080/ di Chrome desktop.

Screenshot deterministik: `?shot=start|play|shop|end&seed=1`.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
