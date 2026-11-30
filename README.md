# ABC Lima Dasar

Game edukasi multiplayer dari permainan tradisional **ABC Lima Dasar**. Dimainkan 2–8 orang, masing-masing dari HP atau laptop sendiri: semua pemain mengeluarkan jari, total jarinya jadi huruf, lalu adu cepat menulis kata sesuai kategori yang diawali huruf itu.

Cukup HTML, CSS, dan JavaScript biasa. Tidak perlu install apa pun, tidak perlu akun, tidak ada server sendiri.

## Cara main

1. Satu orang (host) mengisi nama lalu menekan **Buat Room Baru**, lalu membagikan **kode room** (4 huruf) atau link undangannya.
2. Teman-teman membuka website yang sama, mengisi nama dan kode room, lalu menekan **Gabung**.
3. Host memilih kategori (Hewan, Buah, Benda, Negara, Nama Orang, atau Acak), jumlah ronde (bawaan 5), dan waktu menjawab, lalu menekan **Mulai**.
4. Tiap ronde semua pemain memilih 0–5 jari. Totalnya jadi huruf: 1 = A, 2 = B, … 26 = Z, lalu mulai lagi dari A. Kalau totalnya 0, semua memilih ulang.
5. Ketik kata sesuai kategori yang diawali huruf itu sebelum waktu habis. Jawaban benar dapat **10 poin**, salah 0.
6. Setelah ronde terakhir, skor tertinggi menang. Skor sama = juara bersama.

## Menjalankan

Butuh browser dan koneksi internet (untuk mengirim pesan antar-HP dan memuat font).

- **Di komputer sendiri:** buka folder ini di VS Code, klik kanan `index.html` → **Open with Live Server**. Bisa juga dengan klik dua kali `index.html`.
- **Coba sendirian:** buka website di 2–3 tab browser. Tiap tab dihitung sebagai pemain berbeda.
- **Online lewat GitHub Pages:** Settings → Pages → *Deploy from a branch* → `main` / `(root)`. Setelah itu game bisa dibuka di `https://ememdeee.github.io/ABC-Lima-Dasar/`.

## Isi folder

| File | Isinya |
|---|---|
| `index.html` | Kerangka semua layar: menu utama, lobby, pilih jari, huruf, menjawab, hasil ronde, hasil akhir |
| `style.css` | Tampilan bergaya Nusantara: warna batik sogan, merah bata, emas, nila; latar motif kawung |
| `kamus.js` | 5 kategori dan daftar kata yang dianggap benar |
| `jaringan.js` | Kirim-terima pesan antar-HP lewat server pesan publik (MQTT) |
| `wasit.js` | Seluruh aturan main: ronde, hitung jari, huruf, cek jawaban, skor, peringkat. Hanya jalan di browser host |
| `app.js` | Tombol dan tampilan: mengirim pilihan pemain, menggambar layar dari keadaan terbaru |

## Cara kerjanya

Karena website ini statis, browser **host** yang menjadi "wasit". Semua HP mengobrol lewat server pesan publik, mirip grup chat:

- **Aksi** (pemain → wasit): misalnya `{ jenis: 'jawab', teks: 'Hamster' }`.
- **Keadaan** (wasit → semua): kondisi permainan terbaru, yaitu tahap, ronde, huruf, kategori, skor, dan sisa waktu. Setiap HP menggambar ulang layarnya dari keadaan ini.

Konsep algoritma dari rancangan ditandai di komentar kode (`wasit.js` dan `app.js`) dengan `[SEQUENCE]`, `[LOOPING]`, `[LOOP UNTIL]`, dan `[BRANCHING]`. Alur utamanya ada di fungsi `jalankanPermainan` (`wasit.js`).

## Mengubah isi game

- **Tambah kata:** `kamus.js`, tulis di kategori yang sesuai, pisahkan dengan koma.
- **Poin & waktu:** konstanta di baris paling atas `wasit.js` (`POIN_BENAR`, `DETIK_PILIH_JARI`, …).
- **Server pesan:** `ALAMAT_SERVER_PESAN` di `jaringan.js`. Alternatif: `wss://broker.hivemq.com:8884/mqtt`.

## Catatan

- Jangan tutup atau refresh tab host selama permainan. Data room ada di browser host, jadi room ikut bubar. Pemain lain boleh refresh: mereka otomatis masuk lagi.
- Nama dan jawaban dikirim lewat server pesan **publik**. Pakai nama panggilan saja dan jangan menulis data pribadi.
- Font: [Poppins](https://fonts.google.com/specimen/Poppins) dan [Young Serif](https://fonts.google.com/specimen/Young+Serif) dari Google Fonts. Library MQTT: [MQTT.js](https://github.com/mqttjs/MQTT.js) lewat jsDelivr.
