/* =====================================================================
   ABC LIMA DASAR — kamus.js
   ---------------------------------------------------------------------
   Isinya: daftar kategori + daftar kata yang dianggap BENAR.
   Wasit (wasit.js) memakai file ini untuk memeriksa jawaban pemain.

   Mau nambah kata? Tinggal ketik di daftar kategori yang sesuai,
   pisahkan dengan koma. Huruf besar/kecil, spasi, dan tanda "-"
   tidak berpengaruh ("Kupu-kupu" = "kupu kupu" = "kupukupu").
   ===================================================================== */

// Lima kategori permainan (sesuai rancangan)
const KATEGORI = {
  hewan:  { label: 'Hewan',      ikon: '🐘', soal: 'nama hewan' },
  buah:   { label: 'Buah',       ikon: '🍎', soal: 'nama buah' },
  benda:  { label: 'Benda',      ikon: '🪑', soal: 'nama benda' },
  negara: { label: 'Negara',     ikon: '🌍', soal: 'nama negara' },
  nama:   { label: 'Nama Orang', ikon: '🙋', soal: 'nama orang' },
};

const DAFTAR_KATA = {
  hewan: `anjing, ayam, ayam jago, ayam hutan, angsa, anoa, alpaka, armadilo, arwana, anakonda, antelop,
    aligator, albatros, anemon laut, babi, babi hutan, bebek, buaya, beruang, badak, banteng, belalang,
    burung, burung hantu, bunglon, bekicot, belut, bangau, beo, bison, berang-berang, biawak, bulu babi,
    beluga, bandeng, bawal, bajing, bekantan, bintang laut, cacing, cicak, cecak, cumi-cumi, camar,
    cendrawasih, cenderawasih, celeng, cheetah, capung, cerpelai, cupang, cucut, codot, domba, dugong,
    dodo, dingo, dara, derkuku, dinosaurus, elang, emu, entok, enggang, ekidna, flamingo, feret, gajah,
    gorila, gurita, gagak, gurame, gelatik, garangan, gnu, gangsir, gabus, gerbil, harimau, hiu, hamster,
    hyena, hiena, hering, ikan, itik, iguana, impala, ibis, ikan mas, ikan lele, ikan nila, ikan koi,
    ikan badut, ikan pari, ikan hiu, ikan paus, ikan cupang, jerapah, jangkrik, jalak, jalak bali, jaguar,
    julang, jentik, kucing, kambing, kuda, kerbau, kelinci, kura-kura, kupu-kupu, kecoa, kodok, katak,
    kanguru, koala, kalajengking, kelelawar, kepiting, kerang, komodo, kancil, kakatua, kenari, kutilang,
    kuda nil, kuda laut, keledai, kijang, kasuari, kepik, kumbang, kutu, kalkun, kelabang, kerapu, kakap,
    kalong, kobra, kukang, kadal, kelomang, kuskus, lebah, lalat, lumba-lumba, landak, lele, lobster,
    laba-laba, lintah, lemur, llama, lutung, lipan, luwak, monyet, macan, macan tutul, merpati, musang,
    merak, marmut, mamut, maleo, manyar, mujair, menjangan, mandril, meerkat, mencit, nyamuk, nuri, nila,
    narwal, nautilus, ngengat, orangutan, onta, owa, oposum, orca, okapi, orong-orong, panda, penyu,
    pinguin, penguin, paus, pelikan, puma, pari, perkutut, pipit, platipus, piranha, pelatuk, pesut,
    pacet, puyuh, pelanduk, quokka, quetzal, rusa, rubah, rajawali, rakun, rayap, rangkong, remis,
    rajungan, raja udang, sapi, singa, semut, siput, serigala, simpanse, sotong, sidat, salamander,
    sigung, salmon, sarden, siamang, sriti, sanca, tikus, tupai, tokek, tawon, trenggiling, tapir, tuna,
    tongkol, teri, tenggiri, tarsius, tekukur, tiram, tarantula, tembakul, terwelu, ular, ulat, unta,
    udang, ubur-ubur, undur-undur, uir-uir, ulat sutra, ulat bulu, viper, vikuna, walet, walrus, wombat,
    walabi, wereng, weling, xerus, yak, yuyu, zebra`,

  buah: `apel, alpukat, anggur, aprikot, arbei, ara, asam, asam jawa, aren, belimbing, belimbing wuluh,
    bengkuang, blewah, bisbul, buah naga, bidara, buni, binjai, bluberi, blueberry, blackberry, ceri,
    cempedak, ciplukan, cermai, carica, cranberry, durian, delima, duku, duwet, elderberry, frambos,
    feijoa, gandaria, goji, gowok, gayam, honeydew, jeruk, jeruk bali, jeruk nipis, jeruk purut,
    jeruk lemon, jambu, jambu air, jambu biji, jambu mete, jamblang, jengkol, juwet, kelengkeng,
    kedondong, kurma, kiwi, kesemek, kweni, kecapi, kawista, kepel, kersen, kelapa, kolang-kaling,
    kemang, kundang, lemon, leci, langsat, lobi-lobi, limau, lontar, labu, lengkeng, mangga, manggis,
    melon, markisa, matoa, mengkudu, mundu, murbei, mulberi, nanas, nangka, nam-nam, nektarin, nona,
    pepaya, pisang, pir, persik, plum, pala, pomelo, pace, pinang, quince, rambutan, rambai, raspberi,
    raspberry, rukam, salak, sawo, semangka, sirsak, srikaya, stroberi, strawberry, sukun, sentul,
    simalakama, timun suri, tin, tomat, terap, tampoi, ugli, wani, yuzu, zaitun, zuriat`,

  benda: `akuarium, alarm, almari, amplop, ampelas, anglo, angklung, anting, antena, arit, arloji, asbak,
    ayakan, ayunan, alu, aki, ambal, atap, bantal, baju, baskom, balon, bangku, batu, baterai, bendera,
    benang, bolpoin, boneka, bingkai, bola, botol, buku, busur, bel, blender, beduk, bedug, bros, baut,
    bor, belanga, bak mandi, bakul, becak, bus, biola, cangkir, cermin, celana, cincin, cangkul, centong,
    cobek, cat, celengan, cetakan, ceret, colokan, charger, cawan, cikrak, cutter, dompet, dasi, dadu,
    dandang, dayung, dipan, drum, dot, dongkrak, dispenser, dulang, daster, dingklik, ember, engsel,
    eskalator, egrang, earphone, etalase, elevator, flashdisk, foto, figura, formulir, freezer, filter,
    gelas, gunting, garpu, gitar, gelang, gembok, genteng, gerobak, gayung, gendang, gong, gorden,
    guling, galon, gergaji, gamelan, globe, gantungan baju, gerabah, gawai, gesper, gaun, handuk, helm,
    headset, hp, handphone, hanger, harmonika, hiasan, harddisk, hekter, irus, ijazah, ikat pinggang,
    ikat rambut, infus, inhaler, jam, jam tangan, jam dinding, jaket, jarum, jendela, jas, jepitan,
    jepit rambut, jangka, jerigen, jala, jaring, jemuran, joran, jungkat-jungkit, kursi, kaca, kacamata,
    kunci, kertas, kalung, kipas, kipas angin, kamera, kompor, kasur, kalender, kotak, kain, kemeja, kaos,
    kaus, keranjang, kardus, kuas, kompas, kendi, kulkas, kancing, karpet, kawat, kelereng, keset,
    ketapel, keyboard, korek api, kotak pensil, kalkulator, kamus, kapur, kapak, karet, kartu, kemoceng,
    keris, ketel, kuali, kentongan, kolintang, lemari, lampu, laptop, layangan, layang-layang, lilin,
    loker, lonceng, lap, lensa, lukisan, linggis, lesung, lumpang, lakban, lem, lencana, lipstik,
    lampion, meja, mangkuk, mangkok, mobil, motor, map, masker, meteran, mikrofon, monitor, mouse, mug,
    mainan, matras, mesin cuci, mesin jahit, magnet, mistar, microwave, mahkota, mixer, mukena, nampan,
    nisan, noken, nota, neraca, obeng, oven, obor, odol, ompreng, organ, otoped, pensil, pulpen, payung,
    piring, pintu, panci, penggaris, penghapus, peniti, pisau, piano, papan, papan tulis, parfum, peluit,
    pot, printer, proyektor, palu, pancing, paku, pita, pigura, pel, perahu, pesawat, puzzle, pengki,
    penjepit, peci, piala, pompa, pipa, plester, permadani, rak, radio, rantai, raket, rok, ransel,
    rautan, remote, rice cooker, rebana, rel, roda, rompi, rubik, rumah, rakit, rantang, sapu, sendok,
    sepatu, sandal, sendal, sisir, selimut, sabun, sarung, sikat, sikat gigi, setrika, senter, spidol,
    stapler, sofa, sumpit, saringan, sepeda, sabuk, sarung tangan, seruling, suling, speaker, stetoskop,
    sekop, selang, seprai, spatula, stempel, syal, sasando, tas, topi, televisi, tv, telepon, tikar,
    tangga, tali, timbangan, tisu, toples, termos, terompet, teko, tenda, tongkat, tablet, tang,
    teropong, teleskop, tirai, truk, troli, tusuk gigi, tutup botol, tempat sampah, termometer,
    tempayan, tungku, ulekan, uang, ukulele, ubin, umbul-umbul, undangan, ulos, vas, vas bunga,
    ventilasi, violin, vakum, wajan, wastafel, wayang, wig, walkie talkie, wadah, waslap, webcam,
    xilofon, yoyo, zirah, zipper`,

  negara: `afganistan, afghanistan, afrika selatan, albania, aljazair, amerika, amerika serikat, andorra,
    angola, antigua dan barbuda, arab saudi, argentina, armenia, australia, austria, azerbaijan, bahama,
    bahrain, bangladesh, barbados, belanda, belarus, belgia, belize, benin, bhutan, bolivia,
    bosnia dan herzegovina, bosnia, botswana, brasil, brazil, brunei, brunei darussalam, bulgaria,
    burkina faso, burundi, ceko, chad, chili, cile, cina, china, denmark, djibouti, dominika, ekuador,
    el salvador, eritrea, estonia, eswatini, etiopia, ethiopia, fiji, filipina, finlandia, gabon, gambia,
    georgia, ghana, grenada, guatemala, guinea, guinea bissau, guinea khatulistiwa, guyana, haiti,
    honduras, hongaria, hungaria, india, indonesia, inggris, irak, iran, irlandia, islandia, israel,
    italia, jamaika, jepang, jerman, jordania, kamboja, kamerun, kanada, kazakhstan, kenya, kirgizstan,
    kiribati, kolombia, komoro, kongo, korea, korea selatan, korea utara, kosta rika, kosovo, kroasia,
    kuba, kuwait, laos, latvia, lebanon, libanon, lesotho, liberia, libya, liechtenstein, lituania,
    luksemburg, madagaskar, makedonia utara, maladewa, malawi, malaysia, mali, malta, maroko, marshall,
    mauritania, mauritius, meksiko, mesir, mikronesia, moldova, monako, mongolia, montenegro, mozambik,
    myanmar, namibia, nauru, nepal, niger, nigeria, nikaragua, norwegia, oman, pakistan, palau,
    palestina, panama, pantai gading, papua nugini, paraguay, peru, polandia, portugal, prancis,
    perancis, qatar, republik afrika tengah, republik dominika, rumania, romania, rusia, rwanda,
    saint kitts dan nevis, saint lucia, saint vincent dan grenadine, samoa, san marino,
    sao tome dan principe, selandia baru, senegal, serbia, seychelles, sierra leone, singapura, siprus,
    skotlandia, slovakia, slovenia, somalia, spanyol, sri lanka, sudan, sudan selatan, suriah, suriname,
    swedia, swiss, tajikistan, taiwan, tanjung verde, tanzania, thailand, tiongkok, timor leste, togo,
    tonga, trinidad dan tobago, tunisia, turki, turkmenistan, tuvalu, uganda, ukraina, uni emirat arab,
    uruguay, uzbekistan, vanuatu, vatikan, venezuela, vietnam, wales, yaman, yordania, yunani, zambia,
    zimbabwe`,

  nama: `abdul, adi, adit, aditya, agung, agus, ahmad, aisyah, aldi, alex, ali, alif, alya, amalia, amanda,
    amir, ana, andi, andika, angga, anggi, ani, anisa, anita, anjani, anna, annisa, anton, ari, arif,
    arini, arya, asep, asih, aulia, ayu, aziz, bagas, bagus, bambang, bastian, bayu, bella, beni, benny,
    bilqis, bima, bintang, bobby, bonita, bram, budi, bunga, burhan, cahya, cahyo, cakra, candra, catur,
    celine, chandra, christian, cici, cindy, cinta, citra, clara, dafa, daffa, damar, dani, danu, david,
    dedi, deni, desi, devi, dewa, dewi, dian, diana, dika, diki, dimas, dina, dinda, dodi, doni, dwi,
    edi, edwin, ega, eka, eko, elisa, ella, elsa, emil, emma, endang, erik, erna, erwin, esa, ester, eva,
    evi, fadli, fahmi, fahri, faisal, fajar, fandi, fani, farah, farhan, faris, fatimah, fauzi, febri,
    felix, fera, ferdi, fikri, fina, firman, fitri, gading, galang, galih, gani, gerry, gibran, gilang,
    gina, gita, grace, gunawan, guntur, gusti, hadi, hafiz, hamid, hana, hani, hanif, hanna, hari, haris,
    hasan, hendra, hendri, heri, herman, hesti, hilda, hilman, husein, ica, ida, ikhsan, ilham, ilyas,
    imam, indah, indra, inggrid, intan, iqbal, ira, irfan, irma, irwan, ismail, isna, ivan, iwan, jaka,
    jamal, januar, jasmine, jaya, jefri, jessica, jihan, johan, joko, joni, jono, jordan, juan, juli,
    julia, kadek, kamal, kartika, kemal, ketut, kevin, kezia, kiara, kiki, kinanti, kirana, komang, kris,
    krisna, kurnia, kusuma, laila, lala, lani, laras, leo, lestari, lia, liana, lilis, lina, linda, lisa,
    lucky, lukas, lukman, lutfi, made, maria, mario, marta, maulana, mawar, maya, mega, melati, michael,
    mikael, mira, mita, mohammad, muhamad, muhammad, mulyadi, munir, mustofa, mutiara, nabila, nadia,
    nadine, nadya, nanang, nanda, naufal, nia, nico, niko, nina, nining, nisa, novi, nur, nurul, nyoman,
    oka, oki, okta, oktavia, olga, olivia, omar, oni, opik, oscar, otong, paijo, pandu, panji, paul,
    permata, peter, petrus, prasetyo, pratiwi, prima, priyo, puji, purnama, puspita, putra, putri, qadir,
    qiara, qomar, qonita, qori, raffi, rafi, rahmat, raisa, raka, rama, rangga, rani, rara, ratih, ratna,
    rendi, reza, rian, rifqi, rina, rini, rio, riski, rizki, rizky, robi, rossa, rudi, sakti, salsa,
    salsabila, sandi, santi, sari, sasha, satria, septian, sigit, silvi, sinta, siti, slamet, sofia,
    sonia, sri, stefani, sulastri, sule, supri, surya, susi, syahrul, tasya, taufik, tegar, teguh, tia,
    tiara, tika, timothy, tina, tini, tirta, titi, tomi, toni, tono, tri, tulus, tuti, tyas, ucok, udin,
    ujang, ulfa, uli, ully, ulya, umar, umi, untung, usman, utami, valentino, vanessa, vania, vera, vero,
    vicky, victor, viktor, vina, vino, vita, vivi, wahyu, wahyudi, wawan, wati, wendi, widya, wildan,
    wina, winda, windi, wira, wisnu, wiwik, wulan, xavier, xaverius, xena, yanti, yanto, yessi, yoga,
    yogi, yohanes, yosef, yudha, yudi, yuli, yulia, yuni, yusril, yusuf, zahra, zahwa, zaenal, zainal,
    zaki, zakaria, zara, zaskia, zidan, zul, zulfa, zulkifli`,
};

// Ubah teks jadi "kunci" pembanding: huruf kecil, buang spasi & simbol.
// Contoh: "Kupu-Kupu " → "kupukupu"
function kunci(teks) {
  return String(teks || '').toLowerCase().replace(/[^a-z]/g, '');
}

// Pecah teks daftar di atas jadi array kata: "anjing, ayam" → ["anjing", "ayam"]
const DAFTAR = {};
const KAMUS = {};
for (const kategori in DAFTAR_KATA) {
  DAFTAR[kategori] = DAFTAR_KATA[kategori].split(',').map((k) => k.trim()).filter((k) => k !== '');
  // Set = kumpulan kata, biar pengecekannya cepat
  KAMUS[kategori] = new Set(DAFTAR[kategori].map(kunci));
}

// Apakah jawaban ada di kamus kategori ini?
function adaDiKamus(kategori, jawaban) {
  // Untuk nama orang, cukup nama depannya yang dicek ("Budi Santoso" → "Budi")
  if (kategori === 'nama') {
    const namaDepan = String(jawaban).trim().split(/\s+/)[0];
    return KAMUS.nama.has(kunci(namaDepan));
  }
  return KAMUS[kategori].has(kunci(jawaban));
}

// Ambil beberapa contoh jawaban benar untuk ditampilkan setelah ronde
function contohJawaban(kategori, huruf, jumlah) {
  const cocok = DAFTAR[kategori].filter((k) => kunci(k)[0] === huruf.toLowerCase());
  cocok.sort(() => Math.random() - 0.5); // acak urutannya
  return cocok.slice(0, jumlah).map((k) => k.replace(/(^|[\s-])\S/g, (h) => h.toUpperCase()));
}
