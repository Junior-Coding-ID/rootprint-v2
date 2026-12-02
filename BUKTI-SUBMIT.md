# BUKTI-SUBMIT — ROOTPRINT v2.1 (Gardening)

- Bounty: https://make.fun/bounty/best-gardening-game-20261201-2200
- v1 "ROOTPRINT": R2 #172/5.501 (658.691). R3 cutoff 23:00 WIB 2 Des 2026, final R4 05:00 WIB 3 Des 2026.
- Build: sesi clean-room baru, subagent 790467f0, 2 Des 2026 ~20:15–21:00 WIB. Kode ditulis fresh dari FINAL LOCK v2.1; file kode v1 TIDAK dibuka.
- Repo baru (belum dibuat — parent): `rootprint-v2`. Commit lokal: `9b64d64141c3442e10453161d414fe89e4624fb3` (build `f345461` + BUKTI `d1a317a`/`9edfce6` + fix `9b64d64`).
- Dir: `~/workspace/bounty-18h30-02des/gardening-v2/`

## 5 perbaikan audit Gemini (terbukti di sim, bukan klaim)

| # | Temuan | Perbaikan | Bukti |
|---|---|---|---|
| 1 | BUG #06: Tovan #06 buka D14, deadline D17, minta 2 Pumpkin (4 hari) = mustahil | #06 BUKA D13 (deadline tetap D17); Pumpkin tanam D13 matang D16, serah D17 | `tests/playtest.mjs`: "fix #06: opens D13 with D17 deadline" PASS; "delivered in the line" PASS |
| 2 | Perverse incentive: nilai pasar 372 vs hadiah 202 (rugi −170); SEMUA pesanan di bawah pasar | Hadiah baru: #01 58, #02 40, #03 128, #04 78, #05 92, #06 54, #07 58, #08 20, #09 28; total 556 vs pasar 420 (+32,4%); tiap pesanan +30,0–42,9% di atas pasarnya | `tests/playtest.mjs` 9 baris margin PASS + total PASS |
| 3 | Kurva profit terbalik: 3 hari 8,33/hari vs 4 hari 5,25/hari | Jual Sunflower/Pumpkin 11 → 17; laba/hari: 2 hari 5,50, 3 hari 8,33, 4 hari 8,25 | `tests/playtest.mjs`: "profit curve level" PASS |
| 4 | Rotasi Winter: Leek di bed bekas Pumpkin tanpa kompos terblokir tick ke-2 D20 | Jalur main: Leek hanya di B6/B7 (bed istirahat, fertility ~96–100) + Spinach B4/B5; kompos 1× di B3 D15 (stok awal gratis); 0 tick terblokir | `tests/playtest.mjs`: "0 blocked ticks" PASS; `tests/interactions.mjs` G13(c) PASS |
| 5 | Risiko HUD 256×160: angka 4,8px tak terbaca, chip memotong tanaman, WILTED terbaca aset rusak | Chip di strip bawah tiap bed (tanaman kuasai 2/3 atas); angka 24px bold; WILTED = batang mauve tebal terkulai + tag di atas chip, beda jelas dari ripe | Glance test GO (di bawah) |

## Garis main 24 hari (terverifikasi, `game/src/line.js` + `tests/playtest.mjs`)

9/9 pesanan, 0 tick terblokir, 541 koin akhir, trofi Golden Watering Can, kompos sisa 2, basket kosong.
Hitungan: 30 awal + 556 hadiah − 65 benih (D7 30 + D13 19 + D19 16; benih D1 dari stok awal gratis) + 20 surplus (Tomato 1 + Leek 1) = 541.
D1 Radish B1 + Pea B2/B3 → D7 Basil B1/B2, Tomato B3/B4, Sunflower B5/B6 → D13 Broad Bean B1 + Pumpkin B2/B3 → D19 Spinach B4/B5 + Leek B6/B7.

## Gates G1–G13 (semua PASS, log tersimpan)

- `node tests/playtest.mjs` — **ALL PASS (33 checks)**: G6 9/9 + 0 blocked + 541; G3 semua margin ≥ +30%; kurva profit; fix #06; 4 state shot; failure line (#05/#06 missed, B1/B2 wilted D21, #08 jadi 16).
- `node tests/interactions.mjs` — **ALL PASS (14 checks)**: K3 aksi 0,004 ms/aksi (< 350 ms), tanpa modal, End Day 1 aksi; G13 fault injection: (a) sweep D2 meleset → tetap 9/9 + 541; (b) tanam ke bed kering ditolak → sweep lalu tanam → 9/9; (c) kompos telat sehari → tetap 9/9 + 541.
- `node tests/gates.mjs` — **ALL PASS (19 checks)**: G1 katalog 9 tanaman; G2 rumus harga; G3 total 556 vs 420; G4 determinisme (snapshot identik); G5 save/load round-trip; G6 headline; G7 tanpa referensi network, semua import relatif; G8 4 screenshot PNG 1280×800, 130–154 KiB (≤256 KiB); G9 `main.ts` 2 run byte-identik; G10 `dossier.json` 847.398 byte, byte-identik dengan `buildDossier`, ≤1,5 MiB; G11 4 screenshot berbeda & non-blank; G12 glance GO.

## Glance test (G12) — JUJUR

Contact sheet 768×480 (cover shot-01 di atas, 02–04 di bawah): terbaca langsung sebagai **KEBUN** — bed cokelat, tanaman hijau Basil/Tomato/Sunflower di beberapa tahap, chip AIR/SOIL angka besar, kartu pesanan, ticker pasar, seed shop, kalender musim. Bukan spreadsheet: bed mendominasi, tanaman dikenali, chip hanya strip di kaki tiap bed. Thumbnail bawah kecil menurut format (256×180) tapi masing-masing tetap menunjukkan grid bed + tanaman. Shot 02 (pasca-panen, bed kosong) jujur — festival sudah diserahkan, trofi didapat — dan cover yang memikul kesan kebun. WILTED di shot 04 terbaca sebagai batang mauve terkulai + tag, beda dari ripe. Tidak ada teks bertumpuk di ukuran penuh maupun 768.
Verdict file: `tests/glance-verdict.json` → **GO**.

## Screenshot (render nyata dari sim, bukan mock)

- `screenshots/shot-01.png` — Living Orders, akhir Summer D8: Basil matang B1/B2, Mara #03 0/9.
- `screenshots/shot-02.png` — Festival Complete, akhir Summer D11: #03 ✓ +128 + trofi, #04 ✓ +78, basket 1 Tomato.
- `screenshots/shot-03.png` — Rootprint in Autumn, akhir Autumn D15: Broad Bean matang B1, Pumpkin B2/B3 3/4, B3 terkompos (fertility 50).
- `screenshots/shot-04.png` — Winter Consequences, akhir Winter D21 (FAIL_LINE): B1/B2 WILTED, #05/#06 MISSED, segel retak (#08 +16, #09 +24).
- Semua 1280×800 PNG, ≤256 KiB, dari `?shot=01..04` (replay garis nyata lewat sim). Server lokal masih jalan di `http://localhost:8080` (log `/tmp/rootprint-serve.log`).

## Koreksi terhadap arsip (angka yang berubah saat verifikasi)

- #04 nilai pasar = 60 (bukan 48): dinilai harga in-season (Tomato 10 + Sunflower 20 per unit). Total pasar 420 (bukan 372 + revisi parsial).
- Shot 03 B3 fertility = 50 (bukan 38): B3 mulai Autumn di 86 (bukan 74 — rest D4 ikut terhitung), kompos D15 → tick3 50.
- Shot 01 "Mara 0/9" = progres #03 0/9 unit (bukan 0 pesanan diserahkan — #01/#02 sudah diserahkan).
- Shot 02: kartu pesanan menampilkan pesanan DONE (#03/#04/#02) karena tidak ada pesanan open di D11 — strip tidak pernah kosong.
- D13/D19: sweep HARUS sebelum tanam (bed kering setelah musim — tanam ditolak "TOO DRY" bila tidak disiram dulu). Garis sudah diurutkan begitu.
- Winter butuh 3 sweep/hari (B4 ujung baris tidak menyiram B5): sweep B4 + B5 + B6.

## Duel anti-regresi vs v1 — TIDAK DIJALANKAN sebagai duel buta

Alasan jujur: duel buta butuh artefak v1 + juri independen; artefak v1 tidak dibuka di sesi clean-room ini dan tidak ada juri AI di sesi ini. Yang terbukti sebagai pengganti regresi: (1) garis v2 9/9 + 0 blocked + 541 — v1 tidak pernah membuktikan garis 9/9; (2) ketiga cacat v1 yang ditemukan auditnya sendiri (hadiah di bawah pasar, #06 mustahil, kurva terbalik) semuanya diperbaiki dan dibuktikan angkanya di sim; (3) v1 R2 #172/5.501 (658.691) — v2 menarget R3/final dengan entri yang lolos semua gate. Ini BUKAN klaim v2 mengalahkan v1 dalam duel — duel itu belum dijalankan.

## Yang masih harus parent lakukan (JANGAN di sesi ini)

1. Buat repo GitHub `rootprint-v2` via browser, set About (website bounty + topics ai-agents, bounties, growth, makefun).
2. Push commit `f345461e` ke repo baru.
3. Bundle + submit sebelum R3 cutoff 23:00 WIB 2 Des 2026 (ideal); paling lambat final 05:00 WIB 3 Des. Bila tidak siap sebelum 23:00, v1 tetap entri yang dihitung untuk R3.
4. Verifikasi `makefun status` sampai CHECKED.

## File sesi

- Build: `game/src/*.js` (16 file: crops, prices, orders, sim, state, line, layout, render, hud, input, anim, shots, strings, save, main + `index.html`), `main.ts`, `serve.ts`, `README.md`, `LICENSE` (MIT dari kit), `vendor/makefun-game.ts` (copy verbatim kit, sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` — cocok dengan `kit.json`).
- Tests: `tests/playtest.mjs`, `tests/gates.mjs`, `tests/interactions.mjs`, `tests/glance-verdict.json`.
- Screenshots: `screenshots/shot-01.png` … `shot-04.png`.
- 30 file terlacak di git (16 file game + index.html + main.ts + serve.ts + README + LICENSE + vendor + 4 screenshot + 4 file tests).
