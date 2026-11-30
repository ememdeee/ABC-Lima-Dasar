/* =====================================================================
   ABC LIMA DASAR — wasit.js  (aturan permainan)
   ---------------------------------------------------------------------
   File ini HANYA bekerja di browser HOST (yang membuat room).
   Browser host menjadi "wasit": menyimpan data room, menghitung jari,
   menentukan huruf, memeriksa jawaban, menghitung skor, lalu
   mengumumkan hasilnya ke semua pemain.
   Browser pemain lain cuma mengirim pilihan & menampilkan pengumuman.

   Penanda konsep algoritma di komentar:
     [SEQUENCE]    langkah berurutan
     [LOOPING]     perulangan
     [LOOP UNTIL]  perulangan sampai kondisi terpenuhi
     [BRANCHING]   percabangan if / else
   ===================================================================== */

// ------------------------------------------------------------------
// 1. ATURAN DASAR
// ------------------------------------------------------------------
const POIN_BENAR = 10;          // jawaban benar dapat 10 poin
const DETIK_PILIH_JARI = 10;    // waktu untuk memilih jumlah jari
const DETIK_TAMPIL_HURUF = 6;   // lama animasi menghitung huruf
const MAKS_PEMAIN = 8;
const ALFABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

let room = null; // data room yang dipegang wasit (null = browser ini bukan host)

// ------------------------------------------------------------------
// 2. MEMBUAT ROOM & MENERIMA PEMAIN
// ------------------------------------------------------------------
function buatKodeRoom() {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // tanpa I dan O biar nggak ketuker sama 1 dan 0
  let kode = '';
  // [LOOPING] ambil 4 huruf acak
  for (let i = 0; i < 4; i++) kode += huruf[acak(0, huruf.length - 1)];
  return kode;
}

function buatRoom(kode, namaHost, idHost) {
  room = {
    kode: kode,
    hostId: idHost,
    pemain: [],
    fase: 'lobby',     // lobby → pilih-jari → huruf → jawab → hasil → ... → selesai
    ronde: 0,
    pengaturan: { kategori: 'acak', jumlahRonde: 5, waktuJawab: 30 },
    kategori: null,
    huruf: null,
    totalJari: 0,
    contoh: [],
    pesan: '',
    langkah: 0,        // bertambah tiap pindah tahap (dipakai layar untuk tahu ada tahap baru)
    batasWaktu: null,
    durasi: 0,
    timer: null,
    lanjutkan: null,
  };
  tambahPemain(idHost, namaHost);
  // "detak jantung": tiap 3 detik cek koneksi pemain & umumkan keadaan
  room.detak = setInterval(detakJantung, 3000);
}

function tambahPemain(id, nama) {
  room.pemain.push({
    id: id, nama: nama, skor: 0,
    jari: null, jawaban: null, hasil: null,
    terhubung: true, terakhirTerlihat: Date.now(),
  });
}

function bubarkanRoom() {
  if (!room) return;
  kirimKeGrup('ke-pemain', { jenis: 'bubar' });
  clearTimeout(room.timer);
  clearInterval(room.detak);
  room = null;
}

// ------------------------------------------------------------------
// 3. MENERIMA AKSI DARI PEMAIN
//    Semua klik pemain sampai ke sini sebagai "aksi", misalnya
//    { jenis: 'jawab', teks: 'Harimau', dari: 'id-pemain' }
// ------------------------------------------------------------------
function terimaAksi(aksi) {
  if (!room || !aksi || typeof aksi.dari !== 'string') return;
  const pemain = room.pemain.find((p) => p.id === aksi.dari);
  const dariHost = aksi.dari === room.hostId;
  if (pemain) pemain.terakhirTerlihat = Date.now();

  // [BRANCHING] tiap jenis aksi diproses dengan cara berbeda
  if (aksi.jenis === 'gabung') prosesGabung(aksi);
  else if (aksi.jenis === 'ping') prosesPing(pemain);
  else if (aksi.jenis === 'pilih-jari') prosesPilihJari(pemain, aksi.jari);
  else if (aksi.jenis === 'jawab') prosesJawab(pemain, aksi.teks);
  else if (aksi.jenis === 'keluar') prosesKeluar(pemain);
  // aksi di bawah ini cuma boleh dilakukan host
  else if (aksi.jenis === 'atur' && dariHost) prosesAtur(aksi);
  else if (aksi.jenis === 'mulai' && dariHost) prosesMulai();
  else if (aksi.jenis === 'koreksi' && dariHost) prosesKoreksi(aksi.idPemain);
  else if (aksi.jenis === 'lanjut' && dariHost) prosesLanjut();
  else if (aksi.jenis === 'main-lagi' && dariHost) prosesMainLagi();
}

function prosesGabung(aksi) {
  const nama = rapikanNama(aksi.nama);
  const lama = room.pemain.find((p) => p.id === aksi.dari);

  // [BRANCHING] cek syarat boleh masuk satu per satu
  if (lama) {
    lama.terhubung = true; // pemain lama yang nyambung lagi (misalnya habis refresh)
  } else if (nama === '') {
    return tolak(aksi.dari, 'Isi nama dulu ya.');
  } else if (room.fase !== 'lobby') {
    return tolak(aksi.dari, 'Permainan di room ini sudah berjalan. Tunggu sampai selesai ya.');
  } else if (room.pemain.length >= MAKS_PEMAIN) {
    return tolak(aksi.dari, 'Room sudah penuh (maksimal 8 pemain).');
  } else if (room.pemain.some((p) => p.nama.toLowerCase() === nama.toLowerCase())) {
    return tolak(aksi.dari, `Nama "${nama}" sudah dipakai di room ini. Pakai nama lain ya.`);
  } else {
    tambahPemain(aksi.dari, nama);
  }
  umumkan();
}

function tolak(idPemain, pesan) {
  kirimKeGrup('ke-pemain', { jenis: 'tolak', untuk: idPemain, pesan: pesan });
}

function prosesPing(pemain) {
  if (pemain && !pemain.terhubung) {
    pemain.terhubung = true;
    umumkan();
  }
}

function prosesPilihJari(pemain, jari) {
  if (!pemain || room.fase !== 'pilih-jari') return;
  jari = Number(jari);
  if (!Number.isInteger(jari) || jari < 0 || jari > 5) return; // cuma boleh 0–5
  pemain.jari = jari;
  cekSemuaSelesai();
}

function prosesJawab(pemain, teks) {
  if (!pemain || room.fase !== 'jawab' || pemain.jawaban !== null) return;
  pemain.jawaban = String(teks || '').trim().slice(0, 40);
  cekSemuaSelesai();
}

function prosesKeluar(pemain) {
  if (!pemain || pemain.id === room.hostId) return;
  room.pemain = room.pemain.filter((p) => p !== pemain);
  cekSemuaSelesai();
}

function prosesAtur(aksi) {
  if (room.fase !== 'lobby') return;
  const kategoriBoleh = [...Object.keys(KATEGORI), 'acak'];
  if (kategoriBoleh.includes(aksi.kategori)) room.pengaturan.kategori = aksi.kategori;
  if ([3, 5, 7, 10].includes(Number(aksi.jumlahRonde))) room.pengaturan.jumlahRonde = Number(aksi.jumlahRonde);
  if ([15, 30, 45, 60].includes(Number(aksi.waktuJawab))) room.pengaturan.waktuJawab = Number(aksi.waktuJawab);
  umumkan();
}

function prosesMulai() {
  if (room.fase !== 'lobby') return;
  if (pemainAktif().length < 2) return;
  jalankanPermainan(room);
}

function prosesKoreksi(idPemain) {
  if (room.fase !== 'hasil') return;
  const p = room.pemain.find((x) => x.id === idPemain);
  if (!p || !p.jawaban) return;
  // [BRANCHING] host membalik status jawaban: benar ↔ salah
  if (p.hasil.benar) {
    p.hasil = { benar: false, alasan: 'Dibatalkan host' };
    p.skor = p.skor - POIN_BENAR;
  } else {
    p.hasil = { benar: true, alasan: 'Disahkan host' };
    p.skor = p.skor + POIN_BENAR;
  }
  umumkan();
}

function prosesLanjut() {
  if (room.fase === 'hasil' && room.lanjutkan) room.lanjutkan();
}

function prosesMainLagi() {
  if (room.fase !== 'selesai') return;
  room.pemain = room.pemain.filter((p) => p.terhubung);
  for (const p of room.pemain) {
    p.skor = 0; p.jari = null; p.jawaban = null; p.hasil = null;
  }
  room.fase = 'lobby';
  room.ronde = 0;
  room.langkah++;
  umumkan();
}

// ------------------------------------------------------------------
// 4. JANTUNG PERMAINAN
//    Seluruh alur permainan dari ronde pertama sampai pemenang.
//    "await" artinya: berhenti di sini dulu sampai tahap itu selesai
//    (waktunya habis, atau semua pemain sudah memilih/menjawab).
// ------------------------------------------------------------------
async function jalankanPermainan(room) {
  // [SEQUENCE] persiapan sebelum ronde pertama
  room.pemain = room.pemain.filter((p) => p.terhubung);
  for (const p of room.pemain) p.skor = 0; // [LOOPING] skor semua pemain jadi 0
  room.ronde = 0;

  // [LOOP UNTIL] ronde diulang terus sampai jumlah ronde yang diatur host tercapai
  do {
    room.ronde = room.ronde + 1;

    // [SEQUENCE] urutan langkah di dalam satu ronde:
    // 1. Tentukan kategori ronde ini & kosongkan pilihan ronde sebelumnya
    room.kategori = pilihKategoriRonde(room);
    for (const p of room.pemain) {
      p.jari = null; p.jawaban = null; p.hasil = null;
    }

    // 2. Semua pemain mengeluarkan jari.
    //    [LOOP UNTIL] kalau totalnya 0 (semua mengepal), diulang sampai totalnya lebih dari 0
    let total = 0;
    do {
      await fasePilihJari(room);
      total = hitungTotalJari(room);
      if (total === 0) room.pesan = 'Total jarinya 0, jadi nggak ada hurufnya. Ulang ya!';
    } while (total === 0);
    room.pesan = '';

    // 3. Sistem mengubah total jari menjadi huruf
    room.totalJari = total;
    room.huruf = jariKeHuruf(total);
    await faseTampilHuruf(room);

    // 4. Pemain mengetik jawaban
    await faseJawab(room);

    // 5. Sistem memeriksa jawaban & menambah skor
    nilaiSemuaJawaban(room);

    // 6. Tampilkan hasil ronde, tunggu host menekan "Lanjut"
    await faseHasil(room);
  } while (room.ronde < room.pengaturan.jumlahRonde);

  // [SEQUENCE] semua ronde selesai → tampilkan peringkat & pemenang
  room.fase = 'selesai';
  room.batasWaktu = null;
  room.langkah++;
  umumkan();
}

async function fasePilihJari(room) {
  room.fase = 'pilih-jari';
  for (const p of room.pemain) p.jari = null;
  await tunggu(room, DETIK_PILIH_JARI); // selesai kalau waktu habis ATAU semua sudah memilih

  // [LOOPING] + [BRANCHING] yang belum memilih sampai waktu habis, dipilihkan acak
  for (const p of room.pemain) {
    if (p.jari === null) p.jari = acak(0, 5);
  }
}

async function faseTampilHuruf(room) {
  room.fase = 'huruf';
  await tunggu(room, DETIK_TAMPIL_HURUF);
}

async function faseJawab(room) {
  room.fase = 'jawab';
  await tunggu(room, room.pengaturan.waktuJawab); // batas waktu menjawab
}

async function faseHasil(room) {
  room.fase = 'hasil';
  await tunggu(room, 0); // 0 = tanpa batas waktu, menunggu host
}

// Umumkan tahap baru, lalu tunggu sampai waktunya habis
// ATAU sampai ada yang memanggil room.lanjutkan() (misalnya semua sudah menjawab).
function tunggu(room, detik) {
  return new Promise((selesai) => {
    room.langkah++;
    room.lanjutkan = () => {
      clearTimeout(room.timer);
      room.lanjutkan = null;
      room.batasWaktu = null;
      selesai();
    };
    // [BRANCHING] tahap yang punya batas waktu → pasang timer
    if (detik > 0) {
      room.durasi = detik * 1000;
      room.batasWaktu = Date.now() + room.durasi;
      room.timer = setTimeout(room.lanjutkan, room.durasi);
    } else {
      room.batasWaktu = null;
    }
    umumkan();
  });
}

// Kalau semua pemain yang masih terhubung sudah memilih/menjawab,
// nggak usah nunggu timer habis: langsung lanjut ke tahap berikutnya.
function cekSemuaSelesai() {
  const aktif = pemainAktif();
  let semuaSudah = false;
  // [BRANCHING] syarat "sudah semua" beda tiap tahap
  if (room.fase === 'pilih-jari') semuaSudah = aktif.every((p) => p.jari !== null);
  else if (room.fase === 'jawab') semuaSudah = aktif.every((p) => p.jawaban !== null);

  if (semuaSudah && room.lanjutkan) room.lanjutkan();
  else umumkan();
}

// ------------------------------------------------------------------
// 5. RUMUS-RUMUS PERMAINAN
// ------------------------------------------------------------------

// [BRANCHING] kalau host memilih "acak", tiap ronde kategorinya diundi
function pilihKategoriRonde(room) {
  if (room.pengaturan.kategori === 'acak') {
    const daftar = Object.keys(KATEGORI);
    return daftar[acak(0, daftar.length - 1)];
  } else {
    return room.pengaturan.kategori;
  }
}

function hitungTotalJari(room) {
  let total = 0;
  // [LOOPING] jumlahkan jari dari setiap pemain
  for (const p of room.pemain) {
    total = total + p.jari;
  }
  return total;
}

// Ubah total jari jadi huruf: 1 = A, 2 = B, ... 26 = Z, lalu mulai lagi dari A (27 = A)
function jariKeHuruf(total) {
  return ALFABET[(total - 1) % 26];
}

function nilaiSemuaJawaban(room) {
  // [LOOPING] periksa jawaban tiap pemain satu per satu
  for (const p of room.pemain) {
    if (p.jawaban === null) p.jawaban = '';
    p.hasil = periksaJawaban(p.jawaban, room.huruf, room.kategori);
    // [BRANCHING] benar dapat 10 poin, salah tidak dapat poin
    if (p.hasil.benar) {
      p.skor = p.skor + POIN_BENAR;
    }
  }
  room.contoh = contohJawaban(room.kategori, room.huruf, 6);
}

function periksaJawaban(jawaban, huruf, kategori) {
  const teks = jawaban.trim();
  // [BRANCHING] diperiksa berurutan, berhenti di syarat pertama yang gagal
  if (teks === '') {
    return { benar: false, alasan: 'Tidak menjawab' };
  } else if (kunci(teks)[0] !== huruf.toLowerCase()) {
    return { benar: false, alasan: `Tidak diawali huruf ${huruf}` };
  } else if (!adaDiKamus(kategori, teks)) {
    return { benar: false, alasan: `Bukan ${KATEGORI[kategori].soal} / belum ada di kamus` };
  } else {
    return { benar: true, alasan: 'Benar' };
  }
}

function hitungPeringkat(room) {
  const urut = [...room.pemain].sort((a, b) => b.skor - a.skor); // skor terbesar di atas
  const hasil = [];
  // [LOOPING] beri nomor peringkat ke tiap pemain
  for (let i = 0; i < urut.length; i++) {
    let peringkat = i + 1;
    // [BRANCHING] skor sama dengan pemain di atasnya → peringkatnya juga sama
    if (i > 0 && urut[i].skor === urut[i - 1].skor) peringkat = hasil[i - 1].peringkat;
    hasil.push({ id: urut[i].id, nama: urut[i].nama, skor: urut[i].skor, peringkat: peringkat });
  }
  return hasil;
}

// ------------------------------------------------------------------
// 6. MENGUMUMKAN KEADAAN KE SEMUA PEMAIN
// ------------------------------------------------------------------
function umumkan() {
  if (!room) return;
  const keadaan = keadaanUntukUmum();
  kirimKeGrup('ke-pemain', { jenis: 'keadaan', keadaan: keadaan });
  terimaKeadaan(keadaan); // layar host sendiri juga diperbarui (fungsi di app.js)
}

// Data yang boleh dilihat semua orang. Pilihan jari & jawaban pemain lain
// sengaja disembunyikan sampai waktunya dibuka, biar nggak bisa nyontek.
function keadaanUntukUmum() {
  const jariDibuka = ['huruf', 'jawab', 'hasil', 'selesai'].includes(room.fase);
  const jawabanDibuka = ['hasil', 'selesai'].includes(room.fase);
  return {
    kode: room.kode,
    hostId: room.hostId,
    fase: room.fase,
    langkah: room.langkah,
    ronde: room.ronde,
    pengaturan: room.pengaturan,
    kategori: room.kategori ? { kode: room.kategori, ...KATEGORI[room.kategori] } : null,
    huruf: room.huruf,
    totalJari: room.totalJari,
    contoh: room.contoh,
    pesan: room.pesan,
    sisaMs: room.batasWaktu ? Math.max(0, room.batasWaktu - Date.now()) : null,
    durasiMs: room.durasi,
    peringkat: hitungPeringkat(room),
    pemain: room.pemain.map((p) => ({
      id: p.id,
      nama: p.nama,
      skor: p.skor,
      terhubung: p.terhubung,
      sudahPilih: p.jari !== null,
      jari: jariDibuka ? p.jari : null,
      sudahJawab: p.jawaban !== null,
      jawaban: jawabanDibuka ? p.jawaban : null,
      hasil: jawabanDibuka ? p.hasil : null,
    })),
  };
}

// Tiap 3 detik: cek siapa yang masih terhubung, lalu umumkan keadaan
// (pengumuman rutin ini juga jadi tanda buat pemain bahwa host masih ada).
function detakJantung() {
  if (!room) return;
  const sekarang = Date.now();
  let berubah = false;
  // [LOOPING] cek pemain satu per satu
  for (const p of [...room.pemain]) {
    if (p.id === room.hostId) continue;
    const diam = sekarang - p.terakhirTerlihat;
    // [BRANCHING] 12 detik tanpa kabar = dianggap terputus
    if (p.terhubung && diam > 12000) {
      p.terhubung = false;
      berubah = true;
    }
    // di lobby, yang hilang lebih dari 30 detik dikeluarkan dari daftar
    if (!p.terhubung && room.fase === 'lobby' && diam > 30000) {
      room.pemain = room.pemain.filter((x) => x !== p);
      berubah = true;
    }
  }
  if (berubah) cekSemuaSelesai();
  else umumkan();
}

// ------------------------------------------------------------------
// 7. ALAT BANTU KECIL
// ------------------------------------------------------------------
function acak(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pemainAktif() {
  return room.pemain.filter((p) => p.terhubung);
}

function rapikanNama(nama) {
  return String(nama || '').trim().replace(/\s+/g, ' ').slice(0, 15);
}
