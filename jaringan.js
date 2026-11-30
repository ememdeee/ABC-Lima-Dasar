/* =====================================================================
   ABC LIMA DASAR — jaringan.js  ("kantor pos")
   ---------------------------------------------------------------------
   Website ini nggak punya server sendiri. Supaya HP-HP pemain bisa
   saling kirim pesan, kita numpang "server pesan" publik gratis (MQTT).

   Cara kerjanya mirip grup chat. Tiap room punya 2 grup:
     • .../KODE/ke-wasit   → pemain mengirim aksi ke host (wasit)
     • .../KODE/ke-pemain  → host mengumumkan keadaan permainan ke semua
   Siapa pun yang "langganan" (subscribe) sebuah grup ikut menerima
   semua pesan yang dikirim ke grup itu.
   ===================================================================== */

// Alamat server pesan publik. Kalau suatu saat server ini bermasalah,
// bisa diganti, misalnya: 'wss://broker.hivemq.com:8884/mqtt'
// (semua pemain otomatis ikut, karena mereka membuka website yang sama).
const ALAMAT_SERVER_PESAN = 'wss://broker.emqx.io:8084/mqtt';
const AWALAN_TOPIK = 'abc-lima-dasar';

let koneksi = null;
let kodeRoomTersambung = null;

// Sambung ke room tertentu dan mulai "mendengarkan" satu grup.
//   grupYangDidengar  : 'ke-wasit' (untuk host) atau 'ke-pemain' (untuk pemain)
//   saatAdaPesan      : fungsi yang dipanggil tiap ada pesan masuk
//   saatStatusBerubah : fungsi yang dipanggil saat tersambung / putus
function sambungKeRoom(kode, grupYangDidengar, saatAdaPesan, saatStatusBerubah) {
  putuskanKoneksi();
  kodeRoomTersambung = kode;
  saatStatusBerubah('menyambung');

  koneksi = mqtt.connect(ALAMAT_SERVER_PESAN, {
    clientId: 'abc5-' + Math.random().toString(36).slice(2, 10),
    clean: true,
    reconnectPeriod: 2000,   // kalau putus, coba nyambung lagi tiap 2 detik
    connectTimeout: 10000,
  });

  koneksi.on('connect', () => {
    koneksi.subscribe(alamatGrup(grupYangDidengar), { qos: 1 });
    saatStatusBerubah('tersambung');
  });
  koneksi.on('reconnect', () => saatStatusBerubah('menyambung'));
  koneksi.on('offline', () => saatStatusBerubah('putus'));

  koneksi.on('message', (topik, isi) => {
    let pesan;
    try {
      pesan = JSON.parse(new TextDecoder().decode(isi));
    } catch (e) {
      return; // pesan rusak / bukan JSON → abaikan
    }
    saatAdaPesan(pesan);
  });
}

// Kirim pesan (berupa objek) ke salah satu grup room ini
function kirimKeGrup(grup, pesan) {
  if (!koneksi) return;
  koneksi.publish(alamatGrup(grup), JSON.stringify(pesan), { qos: 1 });
}

// Tutup koneksi (pesan yang masih di jalan diselesaikan dulu)
function putuskanKoneksi() {
  if (koneksi) koneksi.end(false);
  koneksi = null;
  kodeRoomTersambung = null;
}

function alamatGrup(grup) {
  return `${AWALAN_TOPIK}/${kodeRoomTersambung}/${grup}`;
}
