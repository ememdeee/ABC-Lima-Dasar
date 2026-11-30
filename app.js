/* =====================================================================
   ABC LIMA DASAR — app.js  (tampilan & tombol)
   ---------------------------------------------------------------------
   File ini jalan di SEMUA browser (host maupun pemain). Tugasnya:
   1) Menangkap klik/ketikan pemain, lalu mengirimnya sebagai "aksi"
   2) Menerima "keadaan" permainan, lalu menggambar layar yang sesuai
   ===================================================================== */

let peran = null;          // 'host' (pembuat room) atau 'pemain'
let kodeRoom = null;
let namaSaya = '';
const idSaya = ambilIdSaya();

let keadaan = null;        // keadaan permainan terbaru dari wasit
let langkahTerakhir = -1;  // untuk tahu kapan pindah ke tahap baru
let batasWaktu = null;     // jam berapa (di HP ini) timer habis
let durasiTimer = 0;
let jariSaya = null;       // jari yang aku pilih ronde ini
let jawabanSaya = '';
let animasiHuruf = null;
let tungguGabung = null;   // timer "room nggak ketemu"
let terakhirDengarHost = 0;
let terakhirMintaGabung = 0;

const $ = (id) => document.getElementById(id);

// ------------------------------------------------------------------
// 1. MASUK ROOM: BUAT ATAU GABUNG
// ------------------------------------------------------------------
function buatRoomBaru() {
  const nama = ambilNama();
  if (!nama) return;
  // [SEQUENCE] host: bikin kode → siapkan wasit → sambung ke grup "ke-wasit"
  peran = 'host';
  namaSaya = nama;
  kodeRoom = buatKodeRoom();
  buatRoom(kodeRoom, nama, idSaya);                                       // wasit.js
  sambungKeRoom(kodeRoom, 'ke-wasit', terimaAksi, statusKoneksiBerubah);  // jaringan.js
  simpanSesi();
  umumkan();
}

function gabungRoom() {
  const nama = ambilNama();
  if (!nama) return;
  const kode = $('input-kode').value.trim().toUpperCase();
  if (!/^[A-Z]{4}$/.test(kode)) return tampilkanPesan('Kode room terdiri dari 4 huruf.');
  // [SEQUENCE] pemain: sambung ke grup "ke-pemain" → lapor ke host → tunggu jawaban
  peran = 'pemain';
  namaSaya = nama;
  kodeRoom = kode;
  mulaiMencariRoom(`Mencari room ${kode}…`);
}

function mulaiMencariRoom(teks) {
  $('memuat-teks').textContent = teks;
  tampilkanLayar('memuat');
  sambungKeRoom(kodeRoom, 'ke-pemain', terimaPengumuman, statusKoneksiBerubah);
  clearTimeout(tungguGabung);
  tungguGabung = setTimeout(() => {
    if (!keadaan) batalGabung(`Room ${kodeRoom} nggak ketemu. Cek lagi kodenya, dan pastikan halaman host masih terbuka.`);
  }, 10000);
}

function batalGabung(pesan) {
  clearTimeout(tungguGabung);
  keluarKeBeranda(pesan);
}

// Dipanggil jaringan.js tiap status koneksi berubah
function statusKoneksiBerubah(status) {
  $('tb-titik').className = 'titik ' + status;
  if (status !== 'tersambung') return;
  // [BRANCHING] begitu tersambung (atau nyambung lagi):
  if (peran === 'host') umumkan();                                      // host: kirim keadaan terbaru
  else kirimAksi({ jenis: 'gabung', nama: namaSaya });                  // pemain: lapor diri ke host
}

// ------------------------------------------------------------------
// 2. KIRIM AKSI & TERIMA PENGUMUMAN
// ------------------------------------------------------------------
function kirimAksi(aksi) {
  aksi.dari = idSaya;
  // [BRANCHING] host memproses aksinya sendiri langsung; pemain mengirim lewat jaringan
  if (peran === 'host') terimaAksi(aksi);
  else kirimKeGrup('ke-wasit', aksi);
}

// Semua pesan dari host (untuk pemain) masuk ke sini
function terimaPengumuman(pesan) {
  if (pesan.jenis === 'keadaan') {
    terakhirDengarHost = Date.now();
    const adaSaya = pesan.keadaan.pemain.some((p) => p.id === idSaya);
    if (!adaSaya) {
      // belum/tidak ada di daftar pemain → minta masuk (dibatasi tiap 3 detik)
      if (Date.now() - terakhirMintaGabung > 3000) {
        terakhirMintaGabung = Date.now();
        kirimAksi({ jenis: 'gabung', nama: namaSaya });
      }
      return;
    }
    clearTimeout(tungguGabung);
    simpanSesi();
    terimaKeadaan(pesan.keadaan);
  } else if (pesan.jenis === 'tolak' && pesan.untuk === idSaya) {
    batalGabung(pesan.pesan);
  } else if (pesan.jenis === 'bubar') {
    keluarKeBeranda('Host menutup room. Permainan selesai.');
  }
}

// Dipanggil tiap ada keadaan baru (di host: langsung dari wasit.js)
function terimaKeadaan(dataBaru) {
  keadaan = dataBaru;
  gambarUlang();
}

function keluarRoom() {
  // [BRANCHING] host keluar = room bubar; pemain keluar = cuma dia yang keluar
  if (peran === 'host') {
    if (!confirm('Kamu host. Kalau keluar, room bubar untuk semua pemain. Lanjut?')) return;
    bubarkanRoom();
  } else {
    if (keadaan && keadaan.fase !== 'lobby' && keadaan.fase !== 'selesai' &&
        !confirm('Yakin keluar? Kamu nggak bisa masuk lagi sampai permainan ini selesai.')) return;
    kirimAksi({ jenis: 'keluar' });
  }
  keluarKeBeranda();
}

function keluarKeBeranda(pesan) {
  hapusSesi();
  putuskanKoneksi();
  clearTimeout(tungguGabung);
  clearInterval(animasiHuruf);
  peran = null;
  kodeRoom = null;
  keadaan = null;
  langkahTerakhir = -1;
  batasWaktu = null;
  $('topbar').hidden = true;
  $('banner').hidden = true;
  tampilkanLayar('beranda');
  if (pesan) tampilkanPesan(pesan);
}

// ------------------------------------------------------------------
// 3. MENGGAMBAR LAYAR SESUAI KEADAAN
// ------------------------------------------------------------------
function gambarUlang() {
  const k = keadaan;
  const saya = k.pemain.find((p) => p.id === idSaya);
  const sayaHost = k.hostId === idSaya;
  const tahapBaru = k.langkah !== langkahTerakhir;
  langkahTerakhir = k.langkah;

  // timer dihitung pakai jam HP sendiri
  if (k.sisaMs !== null) {
    batasWaktu = Date.now() + k.sisaMs;
    durasiTimer = k.durasiMs;
  } else {
    batasWaktu = null;
  }

  // bar atas
  $('topbar').hidden = false;
  $('tb-kode').textContent = k.kode;
  $('tb-skor').textContent = saya ? saya.skor : 0;
  if (k.fase === 'lobby') $('tb-ronde').textContent = 'Lobby';
  else if (k.fase === 'selesai') $('tb-ronde').textContent = 'Selesai';
  else $('tb-ronde').textContent = `Ronde ${k.ronde}/${k.pengaturan.jumlahRonde}`;

  // [BRANCHING] tampilkan layar sesuai tahap permainan
  if (k.fase === 'lobby') layarLobby(k, sayaHost);
  else if (k.fase === 'pilih-jari') layarPilihJari(k, tahapBaru);
  else if (k.fase === 'huruf') layarHuruf(k, tahapBaru);
  else if (k.fase === 'jawab') layarJawab(k, saya, tahapBaru);
  else if (k.fase === 'hasil') layarHasil(k, sayaHost);
  else if (k.fase === 'selesai') layarSelesai(k, sayaHost);

  tampilkanLayar(k.fase);
  perbaruiTimer();
}

function layarLobby(k, sayaHost) {
  $('lobby-kode').textContent = k.kode;
  $('lobby-jumlah').textContent = `(${k.pemain.length}/8)`;
  $('lobby-link').textContent = 'Teman buka: ' + linkUndangan();
  isiDaftar($('lobby-pemain'), k.pemain.map((p) => barisPemain(p, k)));

  $('atur-kategori').value = k.pengaturan.kategori;
  $('atur-ronde').value = String(k.pengaturan.jumlahRonde);
  $('atur-waktu').value = String(k.pengaturan.waktuJawab);
  for (const id of ['atur-kategori', 'atur-ronde', 'atur-waktu']) $(id).disabled = !sayaHost;
  $('atur-catatan').textContent = sayaHost ? 'Kamu host, jadi kamu yang mengatur permainan.' : 'Hanya host yang bisa mengubah pengaturan.';

  const cukup = k.pemain.filter((p) => p.terhubung).length >= 2;
  $('tombol-mulai').hidden = !sayaHost;
  $('tombol-mulai').disabled = !cukup;
  if (!sayaHost) $('lobby-tunggu').textContent = 'Menunggu host memulai permainan…';
  else if (!cukup) $('lobby-tunggu').textContent = 'Minimal 2 pemain. Bagikan kode room ke temanmu.';
  else $('lobby-tunggu').textContent = 'Semua sudah masuk? Tekan Mulai!';
}

function layarPilihJari(k, tahapBaru) {
  if (tahapBaru) jariSaya = null;
  $('pj-kategori').textContent = `Kategori: ${k.kategori.ikon} ${k.kategori.label}`;
  $('pj-pesan').hidden = !k.pesan;
  $('pj-pesan').textContent = k.pesan;
  tandaiPilihanJari();
  isiStatus($('pj-status'), k.pemain, (p) => p.sudahPilih);
}

function layarHuruf(k, tahapBaru) {
  isiDaftar($('hr-tangan'), k.pemain.map((p) => {
    const kotak = el('div', { class: 'tangan-kecil' });
    kotak.innerHTML = gambarTangan(p.jari);
    kotak.append(el('b', {}, String(p.jari)), el('span', {}, p.nama));
    return kotak;
  }));
  $('hr-total').textContent = k.totalJari;
  $('hr-kategori').textContent = `Cari ${k.kategori.soal} yang diawali huruf ${k.huruf}!`;
  if (tahapBaru) mulaiAnimasiHuruf(k.totalJari, k.huruf);
}

function layarJawab(k, saya, tahapBaru) {
  if (tahapBaru) {
    jawabanSaya = '';
    $('input-jawab').value = '';
  }
  $('jw-huruf').textContent = k.huruf;
  $('jw-kategori').textContent = `${k.kategori.ikon} ${k.kategori.label}`;
  $('jw-instruksi').textContent = `Tulis ${k.kategori.soal} yang diawali huruf ${k.huruf}`;

  const sudah = saya && saya.sudahJawab;
  $('form-jawab').hidden = sudah;
  $('jw-terkirim').hidden = !sudah;
  if (sudah) $('jw-terkirim').textContent = jawabanSaya ? `Jawabanmu "${jawabanSaya}" sudah terkirim. Tunggu yang lain…` : 'Jawabanmu sudah terkirim.';
  else if (tahapBaru) setTimeout(() => $('input-jawab').focus(), 50);
  isiStatus($('jw-status'), k.pemain, (p) => p.sudahJawab);
}

function layarHasil(k, sayaHost) {
  $('hs-judul').replaceChildren('Hasil Ronde ', el('span', { class: 'angka' }, String(k.ronde)));
  $('hs-sub').textContent = `Huruf ${k.huruf} · ${k.kategori.ikon} ${k.kategori.label}`;
  isiDaftar($('hs-daftar'), k.pemain.map((p) => barisHasil(p, sayaHost)));
  $('hs-catatan-host').hidden = !sayaHost;
  $('hs-contoh').textContent = k.contoh.length
    ? k.contoh.join(', ')
    : `Di kamus belum ada ${k.kategori.soal} berawalan ${k.huruf}. Ronde ini memang susah!`;
  isiPapanSkor($('hs-skor'), k.peringkat);

  const rondeTerakhir = k.ronde >= k.pengaturan.jumlahRonde;
  $('tombol-lanjut').hidden = !sayaHost;
  $('tombol-lanjut').textContent = rondeTerakhir ? 'Lihat Hasil Akhir 🏆' : `Lanjut ke Ronde ${k.ronde + 1} →`;
  $('hs-tunggu').textContent = sayaHost ? '' : 'Menunggu host melanjutkan…';
}

function layarSelesai(k, sayaHost) {
  const juara = k.peringkat.filter((p) => p.peringkat === 1);
  // [BRANCHING] satu juara atau seri
  if (juara.length === 1) {
    $('sl-judul').textContent = `${juara[0].nama} menang!`;
    $('sl-sub').textContent = `Dengan ${juara[0].skor} poin dari ${k.pengaturan.jumlahRonde} ronde.`;
  } else {
    $('sl-judul').textContent = 'Seri!';
    $('sl-sub').textContent = `${juara.map((p) => p.nama).join(' & ')} sama-sama juara dengan ${juara[0].skor} poin.`;
  }

  // podium 3 besar, urutan tampil: juara 2 – juara 1 – juara 3
  const tiga = k.peringkat.slice(0, 3);
  const urutanTampil = [tiga[1], tiga[0], tiga[2]].filter(Boolean);
  isiDaftar($('sl-podium'), urutanTampil.map((p) => {
    const kolom = el('div', { class: `podium-kolom juara-${p.peringkat}` });
    kolom.append(avatar(p.nama), el('b', {}, p.nama), el('span', {}, `${p.skor} poin`), el('div', { class: 'podium-balok' }, String(p.peringkat)));
    return kolom;
  }));
  isiPapanSkor($('sl-skor'), k.peringkat);

  $('tombol-main-lagi').hidden = !sayaHost;
  $('sl-tunggu').textContent = sayaHost ? '' : 'Kalau mau main lagi, tunggu host menekan "Main Lagi".';
}

// ------------------------------------------------------------------
// 4. POTONGAN-POTONGAN TAMPILAN
// ------------------------------------------------------------------
function barisPemain(p, k) {
  const li = el('li', { class: p.terhubung ? '' : 'terputus' });
  li.append(avatar(p.nama), el('span', { class: 'nama' }, p.nama));
  if (p.id === k.hostId) li.append(el('span', { class: 'lencana kuning' }, '👑 Host'));
  if (p.id === idSaya) li.append(el('span', { class: 'lencana' }, 'Kamu'));
  if (!p.terhubung) li.append(el('span', { class: 'lencana abu' }, 'terputus'));
  return li;
}

function barisHasil(p, sayaHost) {
  const benar = p.hasil && p.hasil.benar;
  const li = el('li', { class: benar ? 'benar' : 'salah' });
  const isi = el('div', { class: 'isi' });
  isi.append(
    el('b', {}, p.nama + (p.id === idSaya ? ' (kamu)' : '')),
    el('span', { class: 'jawaban' }, p.jawaban ? `“${p.jawaban}”` : '—'),
    el('small', {}, p.hasil ? p.hasil.alasan : ''),
  );
  li.append(avatar(p.nama), isi, el('span', { class: 'poin' }, benar ? '+10' : '0'));
  if (sayaHost && p.jawaban) {
    const tombol = el('button', { class: 'tombol-koreksi', title: 'Koreksi jawaban ini', 'aria-label': `Koreksi jawaban ${p.nama}` }, '⇄');
    tombol.onclick = () => kirimAksi({ jenis: 'koreksi', idPemain: p.id });
    li.append(tombol);
  }
  return li;
}

function isiStatus(wadah, daftarPemain, sudah) {
  isiDaftar(wadah, daftarPemain.map((p) => {
    const ok = sudah(p);
    const li = el('li', { class: (ok ? 'sudah' : '') + (p.terhubung ? '' : ' terputus') });
    li.append(el('span', { class: 'tanda' }, ok ? '✓' : '…'), document.createTextNode(p.nama));
    return li;
  }));
}

function isiPapanSkor(wadah, peringkat) {
  isiDaftar(wadah, peringkat.map((p) => {
    const li = el('li', { class: p.id === idSaya ? 'saya' : '' });
    li.append(el('span', { class: 'nomor' }, String(p.peringkat)), avatar(p.nama),
      el('span', { class: 'nama' }, p.nama), el('b', {}, String(p.skor)));
    return li;
  }));
}

function avatar(nama) {
  let angka = 0;
  for (const c of nama) angka = (angka * 31 + c.charCodeAt(0)) % 360; // warna dari nama
  return el('span', { class: 'avatar', style: `background:hsl(${angka} 42% 76%)` }, nama.charAt(0).toUpperCase());
}

// Gambar tangan dengan sejumlah jari terangkat (0–5)
function gambarTangan(jumlah) {
  const xJari = [26, 39, 52, 65];      // telunjuk, tengah, manis, kelingking
  const atasNaik = [12, 6, 10, 20];    // ujung jari kalau diangkat
  let jari = '';
  for (let i = 0; i < 4; i++) {
    const atas = i < Math.min(jumlah, 4) ? atasNaik[i] : 44;
    jari += `<rect x="${xJari[i]}" y="${atas}" width="12" height="${74 - atas}" rx="6"/>`;
  }
  const telapak = '<rect x="20" y="52" width="63" height="50" rx="18"/>';
  // jempol: kalau 5 jari, jempol terbuka ke samping; selain itu menempel di sisi telapak
  const jempol = jumlah === 5
    ? '<rect x="14" y="52" width="13" height="42" rx="6.5" transform="rotate(-38 20.5 94)"/>'
    : '<rect x="14" y="66" width="13" height="28" rx="6.5" transform="rotate(-10 20.5 94)"/>';
  return `<svg class="tangan" viewBox="-8 0 98 108" aria-hidden="true">${jempol}${jari}${telapak}</svg>`;
}

function tandaiPilihanJari() {
  for (const b of document.querySelectorAll('.tombol-jari')) {
    b.classList.toggle('dipilih', Number(b.dataset.jari) === jariSaya);
  }
}

// Animasi menghitung: A, B, C, ... sampai huruf hasil
function mulaiAnimasiHuruf(total, huruf) {
  clearInterval(animasiHuruf);
  const kotak = $('hr-huruf');
  kotak.classList.remove('muncul');
  let ke = 0;
  const jeda = Math.max(60, Math.min(260, 2600 / total));
  // [LOOPING] tiap jeda waktu, maju satu huruf
  animasiHuruf = setInterval(() => {
    ke++;
    kotak.textContent = ALFABET[(ke - 1) % 26];
    $('hr-hitung').textContent = `jari ke-${ke}`;
    // [BRANCHING] sudah sampai total jari → berhenti & tampilkan hurufnya
    if (ke >= total) {
      clearInterval(animasiHuruf);
      kotak.textContent = huruf;
      kotak.classList.add('muncul');
      $('hr-hitung').textContent = `${total} jari → huruf ${huruf}`;
    }
  }, jeda);
}

// ------------------------------------------------------------------
// 5. ALAT BANTU
// ------------------------------------------------------------------
function el(tag, atribut, teks) {
  const e = document.createElement(tag);
  for (const nama in atribut) e.setAttribute(nama, atribut[nama]);
  if (teks !== undefined) e.textContent = teks;
  return e;
}

function isiDaftar(wadah, isi) {
  wadah.replaceChildren(...isi);
}

function tampilkanLayar(nama) {
  for (const layar of document.querySelectorAll('.layar')) {
    layar.hidden = layar.id !== 'layar-' + nama;
  }
}

let jedaPesan = null;
function tampilkanPesan(teks) {
  const t = $('toast');
  t.textContent = teks;
  t.classList.add('tampil');
  clearTimeout(jedaPesan);
  jedaPesan = setTimeout(() => t.classList.remove('tampil'), 3500);
}

function perbaruiTimer() {
  const sisa = batasWaktu ? Math.max(0, batasWaktu - Date.now()) : 0;
  for (const e of document.querySelectorAll('.sisa-waktu')) e.textContent = Math.ceil(sisa / 1000);
  for (const e of document.querySelectorAll('.timer-isi')) {
    e.style.width = (durasiTimer ? (sisa / durasiTimer) * 100 : 0) + '%';
    e.classList.toggle('mepet', sisa < 5000);
  }
}

function ambilNama() {
  const nama = $('input-nama').value.trim();
  if (!nama) {
    tampilkanPesan('Isi nama dulu ya.');
    $('input-nama').focus();
    return '';
  }
  try { localStorage.setItem('abc5-nama', nama); } catch (e) {}
  return nama;
}

function linkUndangan() {
  return location.origin + location.pathname + '?room=' + (keadaan ? keadaan.kode : kodeRoom);
}

// ID unik untuk tab ini (tetap sama walau halaman di-refresh)
function ambilIdSaya() {
  let id = null;
  try { id = sessionStorage.getItem('abc5-id'); } catch (e) {}
  if (!id) {
    id = 'p-' + Math.random().toString(36).slice(2, 10);
    try { sessionStorage.setItem('abc5-id', id); } catch (e) {}
  }
  return id;
}

function simpanSesi() {
  try { sessionStorage.setItem('abc5-sesi', JSON.stringify({ peran, kode: kodeRoom, nama: namaSaya })); } catch (e) {}
}
function ambilSesi() {
  try { return JSON.parse(sessionStorage.getItem('abc5-sesi')); } catch (e) { return null; }
}
function hapusSesi() {
  try { sessionStorage.removeItem('abc5-sesi'); } catch (e) {}
}

// ------------------------------------------------------------------
// 6. PASANG TOMBOL & MULAI
// ------------------------------------------------------------------
function mulaiAplikasi() {
  // [LOOPING] bikin 6 tombol jari: 0 sampai 5
  for (let n = 0; n <= 5; n++) {
    const b = el('button', { class: 'tombol-jari', 'data-jari': n, 'aria-label': `${n} jari` });
    b.innerHTML = gambarTangan(n) + `<span>${n}</span>`;
    b.onclick = () => {
      jariSaya = n;
      tandaiPilihanJari();
      kirimAksi({ jenis: 'pilih-jari', jari: n });
    };
    $('pj-pilihan').append(b);
  }

  $('tombol-buat').onclick = buatRoomBaru;
  $('tombol-gabung').onclick = gabungRoom;
  $('tombol-batal').onclick = () => batalGabung();
  $('input-nama').onkeydown = (e) => { if (e.key === 'Enter') ($('input-kode').value ? gabungRoom() : buatRoomBaru()); };
  $('input-kode').onkeydown = (e) => { if (e.key === 'Enter') gabungRoom(); };
  $('input-kode').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); };

  $('tombol-salin').onclick = () => {
    const link = linkUndangan();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(link).then(() => tampilkanPesan('Link undangan disalin!'), () => prompt('Salin link ini:', link));
    } else {
      prompt('Salin link ini:', link);
    }
  };

  const kirimPengaturan = () => kirimAksi({
    jenis: 'atur',
    kategori: $('atur-kategori').value,
    jumlahRonde: Number($('atur-ronde').value),
    waktuJawab: Number($('atur-waktu').value),
  });
  $('atur-kategori').onchange = kirimPengaturan;
  $('atur-ronde').onchange = kirimPengaturan;
  $('atur-waktu').onchange = kirimPengaturan;

  $('tombol-mulai').onclick = () => kirimAksi({ jenis: 'mulai' });
  $('tombol-lanjut').onclick = () => kirimAksi({ jenis: 'lanjut' });
  $('tombol-main-lagi').onclick = () => kirimAksi({ jenis: 'main-lagi' });
  for (const b of document.querySelectorAll('.tombol-keluar')) b.onclick = keluarRoom;

  $('form-jawab').onsubmit = (e) => {
    e.preventDefault();
    const teks = $('input-jawab').value.trim();
    if (!teks) return tampilkanPesan('Jawabannya masih kosong.');
    jawabanSaya = teks;
    kirimAksi({ jenis: 'jawab', teks: teks });
  };

  // timer di layar diperbarui 5x per detik
  setInterval(perbaruiTimer, 200);

  // pemain: tiap 3 detik kirim "ping" ke host & cek host masih ada kabar atau nggak
  setInterval(() => {
    if (peran !== 'pemain' || !keadaan) return;
    kirimAksi({ jenis: 'ping' });
    const hostDiam = Date.now() - terakhirDengarHost > 12000;
    $('banner').hidden = !hostDiam;
    $('banner').textContent = 'Koneksi ke host putus. Menunggu host kembali…';
  }, 3000);

  // host menutup/refresh halaman → kasih tahu semua pemain room bubar
  window.addEventListener('beforeunload', (e) => {
    if (peran === 'host' && keadaan && keadaan.fase !== 'lobby') e.preventDefault();
  });
  window.addEventListener('pagehide', () => {
    if (peran === 'host') bubarkanRoom();
  });

  // isi otomatis: nama terakhir & kode dari link undangan (?room=KODE)
  try { $('input-nama').value = localStorage.getItem('abc5-nama') || ''; } catch (e) {}
  const kodeDariLink = new URLSearchParams(location.search).get('room');
  if (kodeDariLink) $('input-kode').value = kodeDariLink.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

  // habis refresh? pemain otomatis masuk lagi ke room-nya
  const sesi = ambilSesi();
  if (sesi && sesi.peran === 'pemain' && sesi.kode) {
    peran = 'pemain';
    namaSaya = sesi.nama;
    kodeRoom = sesi.kode;
    mulaiMencariRoom(`Menyambung lagi ke room ${sesi.kode}…`);
  } else if (sesi && sesi.peran === 'host') {
    hapusSesi();
    tampilkanPesan('Room sebelumnya bubar karena halaman host ditutup/di-refresh.');
  }
}

mulaiAplikasi();
