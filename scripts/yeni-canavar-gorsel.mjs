// Görev KESIM-VE-EKLEME: yeni yaratıklar (assets-ham/boss/), Kara Malek'in yedi rengi ve füzyon hayvanları (assets-ham/fuzyon/; KESIM-VE-EKLEME 26 + FUZYON-50 20 + FUZYON-56 6; BINEK-DENIZ-HAVA 3 çizim) kesimi.
//   node scripts/yeni-canavar-gorsel.mjs [--grup yaratik|karaMalek|fuzyon|giris] [--kimlik a,b] [--kuru]
// Çıktı: public/boss/<görsel kimliği>.webp (uzun kenar 512, sıkı kırpım; hem Dungeondex vitrini hem savaş jetonu, ölçek boyut
// sınıfından: data/token-sizes.json), public/boss-giris/<kimlik>.webp (boss giriş kartı; kesilmez), data/yeni-canavar-gorsel.json,
// kontrol sayfaları harita/belgeler/yeni-canavar-kontrol/. Kaynaklar depo dışı (ana checkout'ta assets-ham/).
// Zemin ayırma boss hattının çekirdeği (lib/zemin-kesim.mjs `zeminAyir`): zemin her dosyada (ya da kolajda her figürün kendi kutusunda)
// dört köşeden ölçülür; gri ≈ 74–78, macenta bazılarında pembeye kayık, bazıları yeşil. İşlem boyu kaynağın kendi boyu (ince mızrak,
// kiriş, ok kopmasın). Bileşen kuralı kayıt başına (`parca`): `varsayilan` (boss-gorsel: zemine yakın renkli küçük kopuk parça atılır),
// `enBuyuk` (yalnız en büyük bileşen ve ona göre `oran`dan büyükler: Batak Yayını'nın kopuk şimşekleri, Göl Atı'nın damlaları,
// Gemi Kurdu'nun kıymıkları), `hepsi` (kopuk ama yaratığa dahil: Yâr-ı Kadim'in çizmeleri, Koro'nun salyası, Yemin Bozan'ın kılıç
// parıltısı, Bükrek başının kum halkası). İç zemin adacıkları çekirdeğin iç boşluk kuralıyla (zemine çok yakın kapalı bölge; figürün
// kendi pembesi zemine uzak kalır); Sülük Anası'nda iç boşluk kapalı (`icKip: yok`, yarı saydam pembe kese silinmez).
// Özel durumlar: Han-ı Yağma'nın baca dumanı çokgenle (`silPoligon`, kaynak px; baca dış çizgisinin 3–4 px dışı); ışıma halesi macentayla
// karışıp pembe/mor kalan ince ışıklarda ışık dekontaminasyonu (`isik`: zemin→ışık rengi doğrusuna izdüşüm; Zulmet'in altın ipliği,
// Batak Yayını'nın şimşekleri; `sil` eşiğiyle hale tamamen atılır: Kor Akrep'in iğnesi, Fener Yunusu'nun feneri).
// Kara Malek: maske kara-malek.jpg'den çıkar, yedi dosyaya aynı maske (yarı saydam kenar her dosyanın kendi zemininden
// dekontamine; yeşil zeminli mor sürümde kenar bandında yeşil taşma kırpılır); maske bir dosyada tutmazsa o dosya kendi zemininden
// kesilir ve raporlanır. kara-malek-yanki.jpg yok sayılır (kopya).
// Füzyon: 2×2 sayfalar (fuzyon-6/7/9) bağlı bileşenle (`figurler`, ızgara 2×2); kolajlarda zemin panel panel değiştiği için her figür
// kendi panelinin içindeki kutudan (`kutu`, kaynak px) kesilir. Ayı Köpek beyaz kalır (kullanıcı kararı 2026-12-04; A1'deki altın
// ton geri alındı).
// Yön: kaynak sağa bakmalı (sprite kuralı, src/ui/tokenFacing.ts); sola bakan figür (`ayna`) yatay aynalanır.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { zeminAyir, bilesenler, figurler, figurTampon, kutu, kirp, hex } from './lib/zemin-kesim.mjs';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : undefined; };
const DRY = args.includes('--kuru');
const GRUP = opt('--grup');
const ONLY = opt('--kimlik')?.split(',');
const SRC_BOSS = opt('--kaynak') ?? 'assets-ham/boss';
const SRC_FUZ = opt('--fuzyon-kaynak') ?? 'assets-ham/fuzyon';
/** Görev BINEK-DENIZ-HAVA: `binek` alanlı kayıtların kaynağı (`<bu klasör>/<binek>/<dosya>`). */
const SRC_BINEK = opt('--binek-kaynak') ?? 'assets-ham/binek';
const OUT = 'public/boss';
const OUT_GIRIS = 'public/boss-giris';
const OUT_PX = 512;
const KONTROL = 'harita/belgeler/yeni-canavar-kontrol';
const JSON_YOL = 'data/yeni-canavar-gorsel.json';

/**
 * Yaratıklar. `id`: görsel kimliği (dosya adı); `kayit`: bağlandığı kayıt (yoksa id); `gorunum`: iki görünümlü kayıtta görünüm adı
 * (ilki savaşta kullanılır; ikincisi `ikinci: true`, yalnız Dungeondex); `rol: jeton` harita jetonu (Gonca-i Bükrek başı).
 */
const YARATIK = [
  { id: 'scarecrow', dosya: 'korkuluk' },
  { id: 'orc-hornblower', dosya: 'ork-borucu' },
  { id: 'snatcher', dosya: 'kacirici', ayna: true, holeMin: 3 },
  { id: 'yeti', dosya: 'yeti' },
  { id: 'quill-pard', dosya: 'quill-pard' },
  { id: 'lake-horse', dosya: 'gol-ati', parca: 'enBuyuk', oran: 0.02 },
  { id: 'bone-serpent', dosya: 'bone-serpent' },
  { id: 'bukrek-yavrusu', dosya: 'sand-worm-yavru' },
  { id: 'ice-lurker', dosya: 'buz-alti-kapani' },
  { id: 'ash-reptile', dosya: 'ash-reptile' },
  // Sağ üstteki kopuk mor duman lekesi atılır (yalnız en büyük bileşen ve büyük parçalar).
  { id: 'nazire', dosya: 'nazire', parca: 'enBuyuk', oran: 0.03 },
  { id: 'mora-company', dosya: 'boluk-tam', gorunum: 'tam' },
  { id: 'mora-company-yarim', kayit: 'mora-company', dosya: 'boluk-yarim', gorunum: 'yarim', ikinci: true },
  { id: 'moss-giant', dosya: 'moss-giant' },
  // UNUTULANLAR-1: yarı canda öfkeli hâl; kopuk salya damlaları figüre dahil.
  { id: 'moss-giant-ofkeli', kayit: 'moss-giant', dosya: 'moss-giant-ofkeli', gorunum: 'ofkeli', ikinci: true, parca: 'hepsi' },
  { id: 'yar-i-kadim', dosya: 'yar-i-kadim-dost', gorunum: 'dost', parca: 'hepsi' },
  { id: 'yar-i-kadim-dusman', kayit: 'yar-i-kadim', dosya: 'yar-i-kadim-dusman', gorunum: 'dusman', ikinci: true, parca: 'hepsi' },
  // Bacadan çıkan duman atılır: baca başlığının üst ve sağ dış çizgisinin 3–4 px dışından çizilen çokgen (kaynak px).
  { id: 'han-i-yagma', dosya: 'han-i-yagma', gorunum: 'yagma', parca: 'enBuyuk', oran: 0.02,
    silPoligon: [[1590, 0], [2048, 0], [2048, 340], [1732, 340], [1729, 300], [1725, 260], [1719, 220], [1713, 180], [1708, 150], [1702, 133], [1692, 121], [1680, 112], [1640, 99], [1600, 88], [1590, 85]] },
  { id: 'han-i-yagma-masum', kayit: 'han-i-yagma', dosya: 'han-i-yagma-masum', gorunum: 'masum', ikinci: true },
  { id: 'drowned-crew', dosya: 'bogulmus-tayfa', gorunum: 'tam', holeMin: 40 },
  { id: 'drowned-crew-yarim', kayit: 'drowned-crew', dosya: 'bogulmus-tayfa-yarim', gorunum: 'yarim', ikinci: true, holeMin: 40 },
  { id: 'bone-keeper', dosya: 'bone-keeper' },
  { id: 'statue-golem', dosya: 'statue-golem' },
  // Gövdeye değen şimşekler kalır; zeminde kopuk duranlar atılır.
  // İnce beyaz şimşeklerin mavi ışıması macenta zeminle karışıp mora kaçıyordu: ışık dekontaminasyonu (`isik`).
  { id: 'mire-catfish', dosya: 'batak-yayini', parca: 'enBuyuk', oran: 0.05, isik: [{ renk: [170, 190, 255] }] },
  { id: 'cursed-gladiator', dosya: 'cursed-gladiator' },
  { id: 'cursed-king', dosya: 'cursed-mummy' },
  // Küreye giden altın ışık ipliği ve kıvılcımlar kalır; ışıması macentayla karışıp pembe kalıyordu: ışık dekontaminasyonu.
  { id: 'zulmet', dosya: 'zulmet', isik: [{ renk: [255, 190, 90], alan: [0.76, 0.1, 0.96, 0.46] }] },
  { id: 'hullworm', dosya: 'gemi-kurdu', parca: 'enBuyuk', oran: 0.02 },
  { id: 'cursed-oathbreaker', dosya: 'cursed-oathbreaker', parca: 'hepsi' },
  { id: 'taht-i-yagma', dosya: 'taht-i-yagma' },
  { id: 'taht-i-yagma-masum', kayit: 'taht-i-yagma', dosya: 'taht-i-yagma-masum', gorunum: 'masum', ikinci: true },
  { id: 'leech-mother', dosya: 'suluk-anasi', icKip: 'yok' },
  { id: 'cursed-executioner', dosya: 'cursed-executioner' },
  { id: 'efsunbaga', dosya: 'efsunbaga' },
  { id: 'horned-huntsman', dosya: 'boynuzlu-avci' },
  { id: 'cursed-judge', dosya: 'cursed-judge' },
  { id: 'maelstrom-maw', dosya: 'girdap-agzi' },
  { id: 'walking-grove', dosya: 'yuruyen-koru' },
  { id: 'cursed-jailer', dosya: 'cursed-jailer' },
  { id: 'koro-yi-nisyan', dosya: 'koro-yi-nisyan', parca: 'hepsi' },
  { id: 'gonca-i-bukrek', dosya: 'sand-worm' },
  { id: 'gonca-i-bukrek-bas', kayit: 'gonca-i-bukrek', dosya: 'sand-worm-bas', rol: 'jeton', parca: 'hepsi' },
  // Görev BINEK-DENIZ-HAVA: iki binek kuş (2048 kare, sağa bakar). Tüy aralarından görünen macenta renk anahtarıyla temizlenir;
  // Ak Kartal'da soluk pembe tüy kenarı griye çekilir (`notr`).
  // BIYOM-BINEK `eyer`: varsayılan görsel eyersiz, `<id>-eyerli.webp` üstünde binici varken (`kesCift`; hiza kaynak px).
  { id: 'night-raven', binek: 'hava', dosya: 'binek-gece-kuzgunu-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-gece-kuzgunu', hiza: [1.1643, -337, -9] } },
  { id: 'white-eagle', binek: 'hava', dosya: 'binek-ak-kartal-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]], notr: true }, eyer: { dosya: 'binek-ak-kartal', hiza: [0.8828, -9, 0] } },
  // Görev BIYOM-BINEK: füzyon olmayan biyom binekleri ve lav canlıları (yeşil ya da macenta zemin; tüy arası ve kenar renk anahtarıyla).
  { id: 'polar-horse', binek: 'biyom', dosya: 'binek-kutup-ati-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-kutup-ati' } },
  { id: 'polar-camel', binek: 'biyom', dosya: 'binek-kutup-devesi-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]], notr: true }, eyer: { dosya: 'binek-kutup-devesi' } },
  { id: 'desert-bear', binek: 'biyom', dosya: 'binek-col-ayisi', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'ember-axolotl', binek: 'biyom', dosya: 'binek-kor-aksolotl-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]], sicak: { alan: [0.6, 0.2, 1, 0.5], oran: 0.6 } }, eyer: { dosya: 'binek-kor-aksolotl' } },
  { id: 'lava-seadragon-young', ayni: 'lava-seadragon' },
  { id: 'lava-seadragon', binek: 'biyom', dosya: 'binek-lav-ejderi', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'lava-seadragon-elder', ayni: 'lava-seadragon' },
  { id: 'swarm-of-cinder-piranhas', binek: 'biyom', dosya: 'binek-koz-pirana', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'swarm-of-cinder-piranhas-jeton', kayit: 'swarm-of-cinder-piranhas', rol: 'jeton', binek: 'biyom', dosya: 'binek-koz-pirana', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] },
    suru: [[0.3, 0.17, 0.25, -8], [0.62, 0.13, 0.24, 6], [0.83, 0.3, 0.27, 10], [0.14, 0.36, 0.25, -12], [0.47, 0.32, 0.29, 0], [0.7, 0.45, 0.28, -6],
      [0.3, 0.5, 0.28, 8], [0.87, 0.58, 0.25, -10], [0.13, 0.63, 0.25, 5], [0.53, 0.6, 0.31, 4], [0.33, 0.74, 0.28, -7], [0.74, 0.77, 0.28, 9], [0.52, 0.88, 0.25, -4]] },
  // Görev KOZMIK-IKI: Glargin'in çevresindeki kopuk taşlar kalır. Sima'nın sağ arka kolu kaynakta yarı saydam: yeşil payı çıkarılıp opak
  // yapılır (`opak`). Sima Parçası aynı çizim (jeton ölçeği boydan).
  { id: 'glargin', dosya: 'glargin-boss', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'bicimlenemeyen-sima', dosya: 'bicimlenemeyen-sima', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]], opak: [0.71, 0.58, 0.93, 0.74] } },
  { id: 'sima-parcasi', ayni: 'bicimlenemeyen-sima' },
  // Görev KOZMIK-BESLI: beş boss; ikinci biçimler ayrı görsel (`ikinci`, kayıtta `fazlar[].gorsel`).
  { id: 'mah-i-mevt', dosya: 'mah-i-mevt', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'karabasan', dosya: 'karabasan-1', gorunum: 'kapali', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'karabasan-2', dosya: 'karabasan-2', kayit: 'karabasan', ikinci: true, gorunum: 'acik', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'fecr-i-kazip', dosya: 'fecr-i-kazip-1', gorunum: 'tomurcuk', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] }, hale: { alan: [0, 0.69, 1, 1] } },
  { id: 'fecr-i-kazip-2', dosya: 'fecr-i-kazip-2', kayit: 'fecr-i-kazip', ikinci: true, gorunum: 'acik', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] }, hale: [{ alan: [0, 0.69, 1, 1] }, { alan: [0, 0, 1, 0.3], esik: 120, pay: 0.12, yayil: false }] },
  { id: 'hiclik-billuru', dosya: 'hiclik-billuru', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'kefen-kurdu', dosya: 'kefen-kurdu', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'kefen-surusu', ayni: 'kefen-kurdu' },
  // Görev EMMARE-KAMILE: iki CR 40 varlık; ikinci biçim 800 canda, birinci biçim Teklif'teki çıplak ruh.
  { id: 'nefs-i-emmare', dosya: 'nefs-i-emmare-1', gorunum: 'ruh', ayna: true, parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'nefs-i-emmare-2', dosya: 'nefs-i-emmare-2', kayit: 'nefs-i-emmare', ikinci: true, gorunum: 'canavar', ayna: true, parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'nefs-i-kamile', dosya: 'nefs-i-kamile-1', gorunum: 'ruh', parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'nefs-i-kamile-2', dosya: 'nefs-i-kamile-2', kayit: 'nefs-i-kamile', ikinci: true, gorunum: 'kanatli', ayna: true, parca: 'hepsi', anahtar: { alanlar: [[0, 0, 1, 1]] } },
  // Kaşgarlı Mamut: NPC, stat yok; tek kimlik, iki görünüm (bağlanmaz).
  { id: 'kasgarli-mamut', dosya: 'kasgarli-mamut', gorunum: 'alim', npc: true },
  { id: 'kasgarli-mamut-arena', kayit: 'kasgarli-mamut', dosya: 'kasgarli-mamut-arena', gorunum: 'arena', npc: true, ikinci: true },
];
/** Boss giriş görselleri (kesilmez; geniş sahne). */
const GIRIS = [{ id: 'gonca-i-bukrek', dosya: 'sand-worm-giris' }];
/** Malek'in yedi hâli: görsel kimliği = kâğıt kimliği (`data/kagit-dusmanlar.json`; Görev KARA-MALEK-KAGIT) → ham dosya (ilki maskenin kaynağı). */
const KARA_MALEK = [
  ['malek-azurit', 'kara-malek'], ['malek-kizil', 'kara-malek-bordo'], ['malek-ak', 'kara-malek-kul'], ['malek-altin', 'kara-malek-hardal'],
  ['malek-yesim', 'kara-malek-yesil'], ['malek-kara', 'kara-malek-komur'], ['malek-mor', 'kara-malek-mor'],
];
/**
 * Füzyonlar. Sayfa (2×2, bağlı bileşen): `hucre` 0 sol üst, 1 sağ üst, 2 sol alt, 3 sağ alt. Kolaj: `kutu` [x0, y0, x1, y1] kaynak px,
 * figürün panelinin içinde (köşeler o panelin zemini).
 */
const FUZYON = [
  { id: 'tuskwolf', dosya: 'fuzyon-kolaj-kara', kutu: [20, 40, 800, 770] },
  { id: 'finjaw', dosya: 'fuzyon-kolaj-kara', kutu: [880, 10, 1720, 740] },
  { id: 'sky-jackal', dosya: 'fuzyon-kolaj-kara', kutu: [1815, 395, 2565, 1165] },
  { id: 'stingbadger', dosya: 'fuzyon-kolaj-kara', kutu: [20, 775, 810, 1530] },
  { id: 'hornbear', dosya: 'fuzyon-kolaj-kara', kutu: [930, 790, 1720, 1530], ayna: true },
  { id: 'snapjaw', dosya: 'fuzyon-kolaj-su', kutu: [10, 10, 1115, 1040] },
  { id: 'rat-hyena', dosya: 'fuzyon-kolaj-su', kutu: [1137, 10, 2245, 1045] },
  { id: 'bogmaw', dosya: 'fuzyon-kolaj-su', kutu: [10, 1135, 1110, 2180] },
  { id: 'reachhorse', dosya: 'fuzyon-kolaj-su', kutu: [1120, 1135, 2040, 2180] },
  { id: 'tuskbear', dosya: 'fuzyon-6', hucre: 0, pembeKenar: { en: 0.16, oran: 0.72 } },
  { id: 'owlwolf', dosya: 'fuzyon-6', hucre: 1 },
  { id: 'skyelk', dosya: 'fuzyon-6', hucre: 2 },
  { id: 'hornfang', dosya: 'fuzyon-6', hucre: 3 },
  { id: 'burrowboar', dosya: 'fuzyon-7', hucre: 0 },
  { id: 'chameleape', dosya: 'fuzyon-7', hucre: 1 },
  { id: 'carrion-raptor', dosya: 'fuzyon-7', hucre: 2 },
  { id: 'ravenbaboon', dosya: 'fuzyon-7', hucre: 3 },
  // İğne ucundaki turuncu ışıma halesi atılır.
  { id: 'emberscorp', dosya: 'fuzyon-9', hucre: 0, isik: [{ renk: [255, 150, 50], alan: [0.29, 0.03, 0.38, 0.13], sil: 0.75 }] },
  // İpek ipliğinin yalnız kısa bir parçası kalır (sayfanın üst %5'i silinir).
  { id: 'silkbat', dosya: 'fuzyon-9', hucre: 1, ustKes: 0.05 },
  { id: 'horned-tyrant', dosya: 'fuzyon-9', hucre: 2 },
  // Fenerin ışığı (pembe-beyaz hale) atılır; fener topu ve sapı kalır.
  { id: 'lanternfin', dosya: 'fuzyon-kolaj-3', kutu: [20, 10, 1005, 840], isik: [{ renk: [255, 250, 215], alan: [0.8, 0.15, 1, 0.45], sil: 0.9 }] },
  { id: 'kiwi-camel', dosya: 'fuzyon-kolaj-3', kutu: [1010, 10, 1815, 790] },
  { id: 'bearhound', dosya: 'fuzyon-kolaj-3', kutu: [20, 800, 1005, 1565] },
  { id: 'trunk-penguin', dosya: 'fuzyon-kolaj-3', kutu: [1015, 780, 1815, 1565] },
  { id: 'hornback-ape', dosya: 'fuzyon-kolaj-3', kutu: [1835, 10, 2570, 720] },
  { id: 'dusk-panther', dosya: 'fuzyon-kolaj-3', kutu: [1835, 740, 2570, 1565] },
  // Görev FUZYON-50: 20 yeni füzyon. Kolajlar tek macenta zemin; komşu figürün kutuya taşan ucu (bacak, boynuz, kuyruk) ayrı
  // bileşen kalır ve atılır (`enBuyuk`). Sola bakanlar aynalanır. Tek dosyalarda kutu bütün görsel.
  { id: 'ant-zebra', dosya: 'fuzyon-kolaj-4e', kutu: [10, 50, 850, 760], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'web-tiger', dosya: 'fuzyon-kolaj-4e', kutu: [812, 100, 1715, 700], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'platypus-croc', dosya: 'fuzyon-kolaj-4e', kutu: [1705, 90, 2565, 700], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'whale-cow', dosya: 'fuzyon-kolaj-4e', kutu: [220, 760, 1270, 1430], parca: 'enBuyuk', oran: 0.02 },
  { id: 'tentacle-cat', dosya: 'fuzyon-kolaj-4e', kutu: [1365, 725, 2345, 1425], parca: 'enBuyuk', oran: 0.02 },
  // İnce beyaz çizik (flamingonun sağında, zemine çizilmiş) yaratığa değmez: en büyük bileşen kalır.
  { id: 'flamingo-giraffe', dosya: 'fuzyon-kolaj-karisik-1', kutu: [0, 20, 630, 820], parca: 'enBuyuk', oran: 0.02 },
  { id: 'angora-budgie', dosya: 'fuzyon-kolaj-karisik-1', kutu: [670, 10, 1210, 600], parca: 'enBuyuk', oran: 0.02 },
  { id: 'armor-ostrich', dosya: 'fuzyon-kolaj-karisik-1', kutu: [1290, 0, 1900, 650], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  // Mors Yak'ın boynuzu müren kutusunun sol altına, mürenin kuyruğu Mors Yak kutusunun sağ üstüne girer: o parçalar zemin rengine boyanır.
  { id: 'parrot-moray', dosya: 'fuzyon-kolaj-karisik-1', kutu: [1940, 30, 2545, 775], ayna: true, parca: 'enBuyuk', oran: 0.02, boya: { renk: '#fe0bfd', kutular: [[1940, 630, 2025, 775]] } },
  // Alt soldaki düz komodo kullanılmaz (FUZYON-50; Komodo Semender tek dosyadan).
  { id: 'walrus-yak', dosya: 'fuzyon-kolaj-karisik-1', kutu: [1580, 630, 2275, 1185], ayna: true, parca: 'enBuyuk', oran: 0.02, boya: { renk: '#fe0bfd', kutular: [[1990, 630, 2275, 775]] } },
  { id: 'toucan-tapir', dosya: 'fuzyon-kolaj-karisik-2', kutu: [60, 40, 920, 670], parca: 'enBuyuk', oran: 0.02 },
  { id: 'capy-snapper', dosya: 'fuzyon-kolaj-karisik-2', kutu: [990, 70, 1830, 680], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'olm-moray', dosya: 'fuzyon-kolaj-karisik-2', kutu: [1850, 120, 2545, 750], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'cheetah-secretary', dosya: 'fuzyon-kolaj-karisik-2', kutu: [290, 680, 1340, 1305], parca: 'enBuyuk', oran: 0.02 },
  { id: 'mole-cuttle', dosya: 'fuzyon-kolaj-karisik-2', kutu: [1390, 770, 2545, 1305], ayna: true, parca: 'enBuyuk', oran: 0.02 },
  { id: 'eagle-horse', dosya: 'fuzyon-kartal-at', kutu: [0, 0, 1021, 799] },
  { id: 'kanga-chimp', dosya: 'fuzyon-kanguru-sempanze', kutu: [0, 0, 1728, 2304] },
  { id: 'wolf-sheep', dosya: 'fuzyon-koyun-kurt', kutu: [0, 0, 1472, 1433], ayna: true },
  // v2 (ateşsiz) kullanılır; ateşli .png kullanılmaz.
  { id: 'komodo-salamander', dosya: 'fuzyon-komodo-semender-v2', kutu: [0, 0, 2304, 1728], ayna: true },
  { id: 'giant-mosquito', dosya: 'dev-sivrisinek', kutu: [0, 0, 2304, 1728], ayna: true },
  // Görev FUZYON-56: altı tek dosya, hepsi sağa bakar. `anahtar`: zeminin
  // içinden göründüğü ince ya da yarı saydam yer (bıyık, tüy arası, ibik, anten, saydam kanat).
  { id: 'grizzly-panda', dosya: 'fuzyon-panda-ayi', kutu: [0, 0, 2048, 2048], parca: 'enBuyuk' },
  { id: 'squirrel-lynx', dosya: 'fuzyon-sincaplan', kutu: [0, 0, 2048, 2048], anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'peaswan', dosya: 'fuzyon-tavus-kugu', kutu: [0, 0, 2048, 2048], anahtar: { alanlar: [[0, 0, 1, 1]], mavi: true } },
  { id: 'butterlizard', dosya: 'fuzyon-kertenkelebek', kutu: [0, 0, 2048, 2048], anahtar: { alanlar: [[0, 0, 1, 1]] } },
  { id: 'parrot-gull', dosya: 'fuzyon-papagan-marti', kutu: [0, 0, 2048, 2048] },
  { id: 'unlucky-wasp', dosya: 'fuzyon-ugur-arisi', kutu: [0, 0, 2048, 2048], anahtar: { alanlar: [[0, 0, 1, 1]], notr: true } },
  // Görev BINEK-DENIZ-HAVA: deniz binekleri (tek dosya, sağa bakar). Mercan Ejderi'nin üç evresi aynı çizimi kullanır (`ayni`: dosya
  // o kaydın; jeton ölçeği boydan, Ulu evrede ayrıca `jetonOlcek`).
  { id: 'manta-otter', binek: 'deniz', dosya: 'binek-samur-vatoz-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-samur-vatoz', hiza: [0.9863, 0, 0] } },
  { id: 'coral-tortoise', binek: 'deniz', dosya: 'binek-mercan-kaplumbaga', kutu: [0, 0, 2048, 2048], parca: 'enBuyuk' },
  { id: 'coral-seadragon-young', ayni: 'coral-seadragon' },
  { id: 'coral-seadragon', binek: 'deniz', dosya: 'binek-mercan-ejderi', kutu: [0, 0, 2048, 2048], parca: 'enBuyuk' },
  { id: 'coral-seadragon-elder', ayni: 'coral-seadragon' },
  // Görev BIYOM-BINEK: biyom füzyonları (eyersiz + eyerli).
  { id: 'polar-kangal', binek: 'biyom', dosya: 'binek-kutup-kangali-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]], notr: true }, eyer: { dosya: 'binek-kutup-kangali' } },
  { id: 'crag-goat', binek: 'biyom', dosya: 'binek-sarp-keci-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-sarp-keci' } },
  { id: 'scaled-ox', binek: 'biyom', dosya: 'binek-pullu-okuz-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-pullu-okuz' } },
  { id: 'basalt-rhino', binek: 'biyom', dosya: 'binek-bazalt-gergedan-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-bazalt-gergedan' } },
  { id: 'ember-oryx', binek: 'biyom', dosya: 'binek-kor-oriks-eyersiz', parca: 'enBuyuk', anahtar: { alanlar: [[0, 0, 1, 1]] }, eyer: { dosya: 'binek-kor-oriks' } },
];


const resolveSrc = (dir, ad) => {
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) { const p = path.join(dir, ad + ext); if (fs.existsSync(p)) return p; }
  // Türkçe harf kalmış dosya adı (ç, ğ, ş, ü…): ASCII karşılığıyla eşleşen dosya.
  const ascii = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').toLowerCase();
  const f = fs.existsSync(dir) ? fs.readdirSync(dir).find((x) => ascii(x.replace(/\.[^.]+$/, '')) === ad) : undefined;
  return f ? path.join(dir, f) : null;
};

/** Bileşen kuralı: tutulacak bileşenler. */
function tutulan(comps, w, h, dist, T1, { parca = 'varsayilan', oran = 0.02 } = {}) {
  const sorted = [...comps].sort((a, b) => b.n - a.n);
  const big = sorted[0];
  if (!big) return [];
  if (parca === 'hepsi') return sorted.filter((c) => c === big || c.n >= w * h * 0.00005);
  if (parca === 'enBuyuk') return sorted.filter((c) => c === big || c.n >= big.n * oran);
  return sorted.filter((c) => {
    if (c === big) return true;
    const md = c.px.reduce((n, j) => n + dist[j], 0) / c.n;
    return !(c.n < w * h * 0.0015 && md < T1 + 40);
  });
}

/** Nokta çokgenin içinde mi (çift-tek kuralı). */
function icinde(P, x, y) {
  let ic = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ic = !ic;
  }
  return ic;
}
/**
 * Işık dekontaminasyonu: zemin (B) ile ışığın rengi (F) arasındaki doğruya yakın (artık < `tol`) görünür pikselde alfa = doğru
 * üstündeki oran t, renk = (c − (1 − t)·B) / t; t < `sil` olan (hale) tamamen saydam. Işıma halesi zeminin rengini taşımaz (pembe/mor saçak kalmaz); çekirdek (doğrudan
 * uzak, beyaz) ve gövde pikselleri değişmez. `alan` kesir kutusu [x0, y0, x1, y1] (yoksa bütün görsel).
 */
function isikDekontamine(px, raw, w, h, B, { renk: F, alan, tol = 36, sil = 0.1 }) {
  const [x0, y0, x1, y1] = alan ? [alan[0] * w, alan[1] * h, alan[2] * w, alan[3] * h].map(Math.round) : [0, 0, w, h];
  const d = [F[0] - B[0], F[1] - B[1], F[2] - B[2]], dd = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  let n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const j = y * w + x, o = j * 4, i = j * 3;
    if (!px[o + 3]) continue;
    const c = [raw[i] - B[0], raw[i + 1] - B[1], raw[i + 2] - B[2]];
    const t = (c[0] * d[0] + c[1] * d[1] + c[2] * d[2]) / dd;
    if (t > 1.05) continue;
    const r = Math.hypot(c[0] - t * d[0], c[1] - t * d[1], c[2] - t * d[2]);
    if (r > tol) continue;
    if (t < sil) { px[o + 3] = 0; n++; continue; }
    const a = Math.min(1, t);
    for (let k = 0; k < 3; k++) px[o + k] = Math.max(0, Math.min(255, Math.round((raw[i + k] - (1 - a) * B[k]) / a)));
    px[o + 3] = Math.min(px[o + 3], Math.round(a * 255));
    n++;
  }
  return n;
}

/**
 * FUZYON-56 `anahtar`: macentayla karışmış ince ya da yarı saydam yer (bıyık, tüy arası, saydam böcek kanadı) için renk anahtarı. Alandaki
 * her piksel ham renkten yeniden hesaplanır: zemin payı = pikselin macenta fazlası (min(R,B) − G) / zeminin macenta fazlası; alfa = 1 − pay,
 * renk = zemin payı çıkarılmış hâli. Böylece ince çizgi kopmaz, mor/pembe kalmaz; macenta fazlası olmayan (gövde) piksel tam opak ve aynen
 * kalır. `taban`: bu alfanın altı saydam (JPEG gürültüsü). `alanlar`: kesir kutuları [x0, y0, x1, y1] (kaynak görselin oranı).
 * `mavi`: kalan mor (B en yüksek, R ≥ G) maviye çekilir (R düşer, G biraz artar; yumuşak geçişle). `notr`: açık ve soluk pembe (saydam kanat; en koyu kanal > 110, fark < 75)
 * griye çekilir; doygun kırmızı ve kahverengi damar aynen. `gorunen`: yalnız kesimden sonra görünür kalan pikseller (2×2 sayfada komşu
 * figür geri gelmesin; BIYOM-BINEK). `sicak` { alan, oran }: yeşil zeminle karışıp sarıya dönen ince turuncu yer (Kor Aksolotl'ın solungacı):
 * zemin payı, G/R oranı `oran`a inene kadar. `opak` [x0, y0, x1, y1] (KOZMIK-IKI, Sima'nın bulanık kenarlı arka kolu): kutuda yeşile kayan
 * (G > B) kırmızı pikselin zemin payı G/R 0,6'ya inene kadar çıkarılır; yarıdan çoğu figür olan piksel tam opak, gerisi saydam.
 */
function renkAnahtari(px, raw, w, h, B, { alanlar, taban = 0.12, mavi = false, notr = false, gorunen = false, sicak, opak }) {
  // Zeminin baskın kanalları (macenta R+B, yeşil G); fazla = min(baskın) − max(öbür).
  const K = [0, 1, 2].filter((c) => B[c] > 128), O = [0, 1, 2].filter((c) => B[c] <= 128);
  const fazla = (q, i) => Math.min(...K.map((c) => q[i + c])) - Math.max(...O.map((c) => q[i + c]));
  const top = fazla(B, 0);
  let n = 0;
  for (const alan of alanlar) {
    const [x0, y0, x1, y1] = [alan[0] * w, alan[1] * h, alan[2] * w, alan[3] * h].map(Math.round);
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const j = y * w + x, o = j * 4, i = j * 3;
      if (gorunen && !px[o + 3]) continue;
      let pay = Math.max(0, fazla(raw, i)) / top;
      if (sicak && x >= sicak.alan[0] * w && y >= sicak.alan[1] * h && x < sicak.alan[2] * w && y < sicak.alan[3] * h && raw[i] > raw[i + 2] + 45)
        pay = Math.max(pay, (raw[i + 1] - sicak.oran * raw[i]) / (B[1] - sicak.oran * B[0]));
      const sert = opak && x >= opak[0] * w && y >= opak[1] * h && x < opak[2] * w && y < opak[3] * h;
      if (sert && raw[i + 1] > raw[i + 2] + 4) pay = Math.max(pay, (raw[i + 1] - 0.6 * raw[i]) / (B[1] - 0.6 * B[0]));
      const a = 1 - pay;
      if (a < (sert ? 0.5 : taban)) { px[o + 3] = 0; continue; }
      for (let k = 0; k < 3; k++) px[o + k] = Math.max(0, Math.min(255, Math.round((raw[i + k] - pay * B[k]) / a)));
      px[o + 3] = sert ? 255 : Math.round(255 * Math.min(1, (a - taban) / (0.95 - taban)));
      const [r, g, b] = [px[o], px[o + 1], px[o + 2]], ust = Math.max(r, b), alt = Math.min(r, g, b);
      if (mavi && b >= r && r > g - 15) { // yumuşak geçiş: r − g −15 → 0, 20 → tam
        const t = Math.min(1, (r - g + 15) / 35), g2 = g + 0.34 * (b - g);
        px[o] = Math.round(r + t * (Math.min(r, 0.55 * g) - r)); px[o + 1] = Math.round(g + t * (g2 - g));
      }
      if (notr && r > g && b >= g - 12 && alt > 110 && ust - alt < 75) { px[o] = g + Math.round((r - g) * 0.15); px[o + 2] = g; }
      n++;
    }
  }
  return n;
}

/**
 * BIYOM-BINEK `pembeKenar` { en, oran }: figürün sol kenarında zeminden yansımış pembe ton (Mamut Ayı'nın sırt kürkü): satırın ilk opak
 * pikselinden `en` (figür eninin oranı) kadar içeride B, G × `oran`a iner ve kenara doğru güçlenir; parlaklık ve çizgi aynı kalır.
 */
function kenarTonu(px, w, h, { en, oran }) {
  const k = kutu(px, w, h, 0), pay = (k.x1 - k.x0) * en;
  for (let y = k.y0; y <= k.y1; y++) {
    let x0 = k.x0; while (x0 <= k.x1 && px[(y * w + x0) * 4 + 3] < 24) x0++;
    for (let x = x0; x <= Math.min(k.x1, x0 + pay); x++) {
      const o = (y * w + x) * 4, [r, g, b] = [px[o], px[o + 1], px[o + 2]], hedef = g * oran;
      if (r <= g || b <= hedef) continue;
      const t = Math.min(1, 2 * (1 - (x - x0) / pay));
      px[o + 2] = Math.round(b + (hedef - b) * t);
      px[o + 1] = Math.min(255, Math.round(g + (b - hedef) * 0.12 * t));
    }
  }
}

/** Bir kayıt: zemin ayır → çokgen silme / ışık dekontaminasyonu / üst kesme → bileşen kuralı → yalnız figürün tamponu. `girdi`: dosya yolu ya da { buf } (kolaj kutusu). */
async function ayir(girdi, kayit, { onceki } = {}) {
  const z = onceki ?? await zeminAyir(girdi, { work: 4096, icKip: kayit.icKip ?? 'varsayilan', ...(kayit.holeMin ? { holeMin: kayit.holeMin } : {}) });
  const { px, w, h, dist, T1 } = z;
  let efektSilinen = 0;
  if (kayit.silPoligon) {
    const s = w / z.meta.width, P = kayit.silPoligon.map(([x, y]) => [x * s, y * s]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (icinde(P, x + 0.5, y + 0.5)) { const o = (y * w + x) * 4; if (px[o + 3]) efektSilinen++; px[o + 3] = 0; }
  }
  if (kayit.isik) {
    const { data } = await sharp(girdi ?? z.kaynakBuf).removeAlpha().resize(w, h).raw().toBuffer({ resolveWithObject: true });
    for (const e of kayit.isik) efektSilinen += isikDekontamine(px, data, w, h, z.zemin, e);
  }
  if (kayit.anahtar) {
    const { data } = await sharp(girdi ?? z.kaynakBuf).removeAlpha().resize(w, h).raw().toBuffer({ resolveWithObject: true });
    renkAnahtari(px, data, w, h, z.zemin, kayit.anahtar);
  }
  if (kayit.hale) {
    const { data } = await sharp(girdi ?? z.kaynakBuf).removeAlpha().resize(w, h).raw().toBuffer({ resolveWithObject: true });
    for (const e of [kayit.hale].flat()) efektSilinen += haleSil(px, data, w, h, z.zemin, e);
  }
  if (kayit.pembeKenar) kenarTonu(px, w, h, kayit.pembeKenar);
  if (kayit.ustKes) for (let y = 0; y < Math.round(h * kayit.ustKes); y++) for (let x = 0; x < w; x++) px[(y * w + x) * 4 + 3] = 0;
  const { comps } = bilesenler(px, w, h);
  const keep = tutulan(comps, w, h, dist, T1, kayit);
  const buf = figurTampon(px, w, h, { parcalar: keep });
  return {
    buf, w, h,
    olc: {
      hamBoyut: [z.meta.width, z.meta.height], zemin: hex(z.zemin), esik: [Math.round(z.T0), Math.round(z.T1)], icBosluk: z.holes,
      atilanParca: comps.length - keep.length, kenarSizinti: Number((z.edge ? z.leak / z.edge : 0).toFixed(3)), ...(efektSilinen ? { efektSilinen } : {}),
    },
  };
}

/**
 * KOZMIK-BESLI `hale` { alan, esik }: ışığın zemine karışmış halesi (Fecr'in fenerleri; macenta zeminde pembe). Kutuda zemine çalan açık
 * pikselden başlayıp açık (R ≥ `esik`) komşulara yayılır, hepsi silinir; koyu çizgide durur: fenerin camı ve ince ipi yerinde kalır. Sınırın
 * 3 px'lik geçişi yeniden ayrılır (`yayil: false`: yalnız payı `pay`ı aşan pikseller; çizgisiz sarı yaprağın yanındaki ışık izleri): ön renk yakındaki en koyu piksel, arka renk yakındaki hale.
 */
function haleSil(px, raw, w, h, B, { alan, esik = 205, pay: enAz = 0.3, yayil = true }) {
  const [x0, y0, x1, y1] = [alan[0] * w, alan[1] * h, alan[2] * w, alan[3] * h].map(Math.round);
  const fazla = (i) => Math.min(raw[i], raw[i + 2]) - raw[i + 1], top = Math.min(B[0], B[2]) - B[1];
  const sil = new Uint8Array(w * h), yigin = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const j = y * w + x, i = j * 3; if (raw[i] >= esik && fazla(i) > enAz * top) { sil[j] = 1; yigin.push(j); } }
  while (yayil && yigin.length) {
    const j = yigin.pop(), x = j % w, y = (j - x) / w;
    for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
      if (nx < x0 || ny < y0 || nx >= x1 || ny >= y1) continue;
      const k = ny * w + nx;
      if (!sil[k] && raw[k * 3] >= esik) { sil[k] = 1; yigin.push(k); }
    }
  }
  let n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const j = y * w + x, o = j * 4;
    if (sil[j]) { if (px[o + 3]) n++; px[o + 3] = 0; continue; }
    let on = j, sayi = 0; const arka = [0, 0, 0];
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < x0 || ny < y0 || nx >= x1 || ny >= y1) continue;
      const k = ny * w + nx;
      if (sil[k]) { sayi++; for (let c = 0; c < 3; c++) arka[c] += raw[k * 3 + c]; } else if (raw[k * 3] < raw[on * 3]) on = k;
    }
    if (!sayi) continue;
    let pay = 0, boy = 0;
    for (let c = 0; c < 3; c++) { const a = arka[c] / sayi, f = raw[on * 3 + c] - a; pay += (raw[j * 3 + c] - a) * f; boy += f * f; }
    const alfa = boy ? Math.max(0, Math.min(1, pay / boy)) : 1;
    for (let c = 0; c < 3; c++) px[o + c] = raw[on * 3 + c];
    px[o + 3] = Math.round(255 * alfa);
  }
  return n;
}

/** Tek kayıt: `ayir` → kırp → 512 → (ayna) WebP. */
async function kes(girdi, kayit, secenek) {
  const { buf, w, h, olc } = await ayir(girdi, kayit, secenek);
  const k = kutu(buf, w, h, 4);
  const cw = k.x1 - k.x0 + 1, ch = k.y1 - k.y0 + 1, s = Math.min(1, OUT_PX / Math.max(cw, ch));
  const ow = Math.round(cw * s), oh = Math.round(ch * s);
  let img = kirp(buf, w, h, k).resize(ow, oh, { kernel: 'lanczos3' });
  if (kayit.ayna) img = img.flop();
  const webp = await img.webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  return { webp, boyut: [ow, oh], ...olc };
}

/**
 * BIYOM-BINEK: eyersiz (varsayılan) ve eyerli hâl tek ölçekte, aynı tuvalde: gövde iki görselde aynı boyda ve aynı yerdedir. `eyer.hiza`
 * [ölçek, dx, dy]: eyerli çizim noktası = ölçek × eyersiz çizim noktası + (dx, dy) (kaynak px; ölçüm: gövdenin normalize korelasyonu).
 * Tuval iki figürün ortak kutusu, uzun kenar 512.
 */
async function kesCift(src, srcEyer, kayit) {
  const [A, E] = await Promise.all([ayir(src, kayit), ayir(srcEyer, { ...kayit, ...kayit.eyer })]);
  const [S, dx, dy] = kayit.eyer.hiza ?? [1, 0, 0];
  const ka = kutu(A.buf, A.w, A.h, 4), ke = kutu(E.buf, E.w, E.h, 4);
  const a = { x0: ka.x0 * S + dx, y0: ka.y0 * S + dy, x1: (ka.x1 + 1) * S + dx, y1: (ka.y1 + 1) * S + dy };
  const X0 = Math.min(a.x0, ke.x0), Y0 = Math.min(a.y0, ke.y0), X1 = Math.max(a.x1, ke.x1 + 1), Y1 = Math.max(a.y1, ke.y1 + 1);
  const s = Math.min(1, OUT_PX / Math.max(X1 - X0, Y1 - Y0)), ow = Math.round((X1 - X0) * s), oh = Math.round((Y1 - Y0) * s);
  const koy = async (p, k, q) => {
    const left = Math.round((q.x0 - X0) * s), top = Math.round((q.y0 - Y0) * s);
    const g = Math.min(ow - left, Math.round((q.x1 - q.x0) * s)), y = Math.min(oh - top, Math.round((q.y1 - q.y0) * s));
    const input = await kirp(p.buf, p.w, p.h, k).resize(g, y, { kernel: 'lanczos3', fit: 'fill' }).png().toBuffer();
    return sharp({ create: { width: ow, height: oh, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input, left, top }])
      .webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  };
  return {
    webp: await koy(A, ka, a), webpEyer: await koy(E, ke, { x0: ke.x0, y0: ke.y0, x1: ke.x1 + 1, y1: ke.y1 + 1 }), boyut: [ow, oh], ...A.olc,
  };
}

/** Eyerli hâli olan kayıt: iki dosya, kayıtta `eyerli` yolu. Yoksa tek kesim. */
async function kesYaz(y, src, dir) {
  if (!y.eyer) { const r = await kes(src, y); yaz(OUT, y.id, r.webp); return r; }
  const e = resolveSrc(dir, y.eyer.dosya);
  if (!e) throw new Error(`${y.id}: eyerli kaynak yok (${y.eyer.dosya})`);
  const { webpEyer, ...r } = await kesCift(src, e, y);
  yaz(OUT, y.id, r.webp); yaz(OUT, `${y.id}-eyerli`, webpEyer);
  return { ...r, webpEyer, eyerli: `boss/${y.id}-eyerli.webp`, eyerliKaynak: path.basename(e) };
}

/**
 * Sürü jetonu (BIYOM-BINEK, Köz Pirana): aynı kesimin küçük kopyaları sabit düzende (`suru`: [x, y, en, açı] tuval oranı; merkez), arkadan
 * öne. Çizim değişmez, yalnız küçültülüp dizilir.
 */
async function suruKes(girdi, y) {
  const { buf, w, h, olc } = await ayir(girdi, y), k = kutu(buf, w, h, 4);
  const tek = await kirp(buf, w, h, k).png().toBuffer();
  const comps = [];
  for (const [cx, cy, en, aci] of y.suru) {
    const { data, info } = await sharp(await sharp(tek).resize({ width: Math.round(en * OUT_PX) }).png().toBuffer()).rotate(aci, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true });
    comps.push({ input: data, left: Math.round(cx * OUT_PX - info.width / 2), top: Math.round(cy * OUT_PX - info.height / 2) });
  }
  const webp = await sharp({ create: { width: OUT_PX, height: OUT_PX, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(comps)
    .webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  return { webp, boyut: [OUT_PX, OUT_PX], ...olc };
}

/** Kısmi çalıştırmada (`--kimlik`) kontrol sayfası bütün grubu göstersin: kesilmeyen kaydın görseli diskten. */
const diskten = (id) => { const p = path.join(OUT, `${id}.webp`); return fs.existsSync(p) ? fs.readFileSync(p) : null; };
const diskKontrol = (y, liste) => { for (const id of [y.id, ...(y.eyer ? [`${y.id}-eyerli`] : [])]) { const b = y.ayni ? null : diskten(id); if (b) liste.push([id, b]); } };
const yaz = (dir, id, b) => { if (!DRY) { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `${id}.webp`), b); } };
const prev = fs.existsSync(JSON_YOL) ? JSON.parse(fs.readFileSync(JSON_YOL, 'utf8')) : {};
const veri = { yaratik: { ...(prev.yaratik ?? {}) }, ikinci: { ...(prev.ikinci ?? {}) }, npc: { ...(prev.npc ?? {}) }, giris: { ...(prev.giris ?? {}) },
  karaMalek: { ...(prev.karaMalek ?? {}) }, fuzyon: { ...(prev.fuzyon ?? {}) } };
const atlanan = [];
const kontrol = { yaratik: [], karaMalek: [], fuzyon: [] };
const secili = (id) => !ONLY || ONLY.includes(id);

if (!GRUP || GRUP === 'yaratik') for (const y of YARATIK) {
  if (!secili(y.id)) { diskKontrol(y, kontrol.yaratik); continue; }
  if (y.ayni) continue;
  const dir = y.binek ? path.join(SRC_BINEK, y.binek) : SRC_BOSS, src = resolveSrc(dir, y.dosya);
  if (!src) { atlanan.push(`${y.id}: kaynak yok (${y.dosya})`); continue; }
  const r = y.suru ? await suruKes(src, y) : await kesYaz(y, src, dir);
  if (y.suru) yaz(OUT, y.id, r.webp);
  const { webp, webpEyer, ...olc } = r;
  const satir = { dosya: `boss/${y.id}.webp`, kaynak: path.basename(src), ...(y.gorunum ? { gorunum: y.gorunum } : {}), ...(y.ayna ? { ayna: true } : {}), ...olc };
  if (y.npc) veri.npc[y.id] = { kayit: y.kayit ?? y.id, bagli: false, ...satir };
  else if (y.ikinci) veri.ikinci[y.id] = { kayit: y.kayit, bagli: false, ...satir };
  else if (y.rol === 'jeton') veri.yaratik[y.kayit] = { ...(veri.yaratik[y.kayit] ?? {}), jeton: satir.dosya, jetonKaynak: satir.kaynak };
  else veri.yaratik[y.id] = { ...(veri.yaratik[y.id]?.jeton ? { jeton: veri.yaratik[y.id].jeton, jetonKaynak: veri.yaratik[y.id].jetonKaynak } : {}), ...satir };
  for (const a of YARATIK.filter((q) => q.ayni === y.id)) veri.yaratik[a.id] = { ...veri.yaratik[y.id], ayni: y.id };
  kontrol.yaratik.push([y.id, webp]);
  if (webpEyer) kontrol.yaratik.push([`${y.id}-eyerli`, webpEyer]);
  console.log(y.id.padEnd(24), r.boyut.join('x').padEnd(9), 'zemin', r.zemin, 'atılan', r.atilanParca, 'sızıntı', r.kenarSizinti, r.efektSilinen ? `efekt ${r.efektSilinen}` : '');
}
if (!GRUP || GRUP === 'giris') for (const g of GIRIS.filter((q) => secili(q.id))) {
  const src = resolveSrc(SRC_BOSS, g.dosya);
  if (!src) { atlanan.push(`${g.id} giriş: kaynak yok (${g.dosya})`); continue; }
  const meta = await sharp(src).metadata();
  const b = await sharp(src).resize({ width: Math.min(1600, meta.width) }).webp({ quality: 82 }).toBuffer();
  yaz(OUT_GIRIS, g.id, b);
  const m2 = await sharp(b).metadata();
  veri.giris[g.id] = { dosya: `boss-giris/${g.id}.webp`, kaynak: path.basename(src), boyut: [m2.width, m2.height], hamBoyut: [meta.width, meta.height] };
  console.log('giriş', g.id, `${m2.width}x${m2.height}`);
}

/** Kara Malek: maske ilk dosyadan, aynı maske yedisine. */
if (!GRUP || GRUP === 'karaMalek') {
  const [baseId, baseFile] = KARA_MALEK[0];
  const baseSrc = resolveSrc(SRC_BOSS, baseFile);
  if (!baseSrc) atlanan.push('kara-malek: maske kaynağı yok');
  else {
    const z = await zeminAyir(baseSrc, { work: 4096 });
    const { comps } = bilesenler(z.px, z.w, z.h);
    const keep = tutulan(comps, z.w, z.h, z.dist, z.T1, {});
    const maske = figurTampon(z.px, z.w, z.h, { parcalar: keep });
    const { w, h } = z;
    const A = new Uint8Array(w * h); for (let j = 0; j < w * h; j++) A[j] = maske[j * 4 + 3];
    const k = kutu(maske, w, h, 4);
    for (const [id, file] of KARA_MALEK) {
      if (!secili(id)) continue;
      const src = resolveSrc(SRC_BOSS, file);
      if (!src) { atlanan.push(`${id}: kaynak yok (${file})`); continue; }
      const meta = await sharp(src).metadata();
      let px, zemin, uyum = 1, kendi = false, yesilTemiz = 0;
      if (meta.width !== w || meta.height !== h) { kendi = true; }
      else {
        const { data } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        // Dosyanın kendi zemini (dört köşe medyanı) ve maskeyle uyumu: maske dışı zemine yakın, maske içi (tam opak) zeminden uzak olmalı.
        const zz = await zeminAyir(src, { work: 4096 });
        zemin = zz.zemin;
        const d = (i) => Math.hypot(data[i] - zemin[0], data[i + 1] - zemin[1], data[i + 2] - zemin[2]);
        let bad = 0, tot = 0;
        for (let j = 0; j < w * h; j++) { const a = A[j]; if (a > 0 && a < 255) continue; tot++; const dd = d(j * 3); if ((a === 255 && dd < zz.T0) || (a === 0 && dd > zz.T1 + 20)) bad++; }
        uyum = 1 - bad / tot;
        px = new Uint8ClampedArray(w * h * 4);
        for (let j = 0; j < w * h; j++) {
          const i = j * 3, o = j * 4, a = A[j] / 255;
          if (!a) continue;
          for (let c = 0; c < 3; c++) px[o + c] = a >= 1 ? data[i + c] : Math.max(0, Math.min(255, (data[i + c] - (1 - a) * zemin[c]) / a));
          px[o + 3] = A[j];
        }
        if (uyum < 0.995) kendi = true;
        // Yeşil zeminli dosyada (kara-malek-mor) maskenin kenar bandındaki yeşil taşması: g, max(r, b)'ye kırpılır (figürün kendi
        // yeşili/camgöbeği iç bölgede kalır; bant = 5×5 komşuluğunda yarı saydamdan az opak piksel bulunan opak pikseller).
        if (zemin[1] > zemin[0] + 100 && zemin[1] > zemin[2] + 100) {
          let ds = 0;
          for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
            const o = (y * w + x) * 4; if (!px[o + 3]) continue;
            let kenar = false;
            for (let dy = -2; dy <= 2 && !kenar; dy++) for (let dx = -2; dx <= 2; dx++) if (A[(y + dy) * w + x + dx] < 128) { kenar = true; break; }
            if (!kenar) continue;
            const m = Math.max(px[o], px[o + 2]) + 6;
            if (px[o + 1] > m) { px[o + 1] = m; ds++; }
          }
          yesilTemiz = ds;
        }
      }
      let webp, boyut;
      if (kendi) {
        const r = await kes(src, {});
        webp = r.webp; boyut = r.boyut; zemin = r.zemin;
        atlanan.push(`${id}: ortak maske tutmadı (uyum ${(uyum * 100).toFixed(2)} %), kendi zemininden kesildi`);
      } else {
        const cw = k.x1 - k.x0 + 1, ch = k.y1 - k.y0 + 1, s = Math.min(1, OUT_PX / Math.max(cw, ch));
        boyut = [Math.round(cw * s), Math.round(ch * s)];
        webp = await kirp(px, w, h, k).resize(boyut[0], boyut[1], { kernel: 'lanczos3' }).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
        zemin = hex(zemin);
      }
      yaz(OUT, id, webp);
      veri.karaMalek[id] = { dosya: `boss/${id}.webp`, kaynak: path.basename(src), bagli: true, maske: kendi ? 'kendi' : 'ortak', uyum: Number((uyum * 100).toFixed(2)), boyut, zemin, ...(yesilTemiz ? { yesilTemiz } : {}) };
      kontrol.karaMalek.push([id, webp]);
      console.log(id.padEnd(20), boyut.join('x'), kendi ? 'KENDİ' : 'ortak maske', `uyum ${(uyum * 100).toFixed(2)} %`);
    }
  }
}

if (!GRUP || GRUP === 'fuzyon') {
  const sayfaOnbellek = new Map();
  for (const f of FUZYON) {
    if (f.ayni) continue;
    if (!secili(f.id)) { diskKontrol(f, kontrol.fuzyon); continue; }
    const dir = f.binek ? path.join(SRC_BINEK, f.binek) : SRC_FUZ, src = resolveSrc(dir, f.dosya);
    if (!src) { atlanan.push(`${f.id}: kaynak yok (${f.dosya})`); continue; }
    let r;
    if (f.eyer) r = await kesYaz(f, src, dir);
    else if (f.kutu) {
      const [x0, y0, x1, y1] = f.kutu;
      let buf = await sharp(src).extract({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 }).png().toBuffer();
      // FUZYON-50 `boya`: kutuya giren komşu figür parçası (kaynak px dikdörtgenleri) zemin rengine boyanır; köşe zemini doğru ölçülsün.
      if (f.boya) {
        const svg = f.boya.kutular.map(([a, b, c, d]) => `<rect x="${a - x0}" y="${b - y0}" width="${c - a}" height="${d - b}" fill="${f.boya.renk}"/>`).join('');
        buf = await sharp(buf).composite([{ input: Buffer.from(`<svg width="${x1 - x0}" height="${y1 - y0}">${svg}</svg>`) }]).png().toBuffer();
      }
      r = await kes(buf, f);
    } else {
      // 2×2 sayfa: bütün sayfa bir kez ayrılır; figür bağlı bileşenle (en büyük bileşenler, ızgaradaki yerine göre).
      if (!sayfaOnbellek.has(src)) {
        const z = await zeminAyir(src, { work: 4096 });
        const adet = FUZYON.filter((q) => q.dosya === f.dosya).length;
        const { comps } = bilesenler(z.px, z.w, z.h);
        const { figs } = figurler(comps, z.w, z.h, adet, { pay: 3, tutAlan: Math.round(z.w * z.h * 0.002) });
        sayfaOnbellek.set(src, { z, figs });
      }
      const { z, figs } = sayfaOnbellek.get(src);
      const sira = FUZYON.filter((q) => q.dosya === f.dosya).sort((a, b) => a.hucre - b.hucre).findIndex((q) => q.id === f.id);
      const fig = figs[sira];
      const px = figurTampon(z.px, z.w, z.h, fig);
      r = await kes(src, f, { onceki: { ...z, px } });
    }
    if (!f.eyer) yaz(OUT, f.id, r.webp);
    const { webp, webpEyer, ...olc } = r;
    veri.fuzyon[f.id] = { dosya: `boss/${f.id}.webp`, kaynak: path.basename(src), ...(f.kutu ? { kutu: f.kutu } : f.hucre !== undefined ? { hucre: f.hucre } : {}), ...(f.ayna ? { ayna: true } : {}), ...olc };
    for (const a of FUZYON.filter((q) => q.ayni === f.id)) veri.fuzyon[a.id] = { ...veri.fuzyon[f.id], ayni: f.id };
    kontrol.fuzyon.push([f.id, webp]);
    if (webpEyer) kontrol.fuzyon.push([`${f.id}-eyerli`, webpEyer]);
    console.log(f.id.padEnd(18), r.boyut.join('x').padEnd(9), 'zemin', r.zemin, 'atılan', r.atilanParca, r.efektSilinen ? `efekt ${r.efektSilinen}` : '');
  }
}

if (!DRY) {
  const sirali = (o, list) => Object.fromEntries([...list.filter((id) => o[id]), ...Object.keys(o).filter((id) => !list.includes(id))].map((id) => [id, o[id]]));
  fs.writeFileSync(JSON_YOL, `${JSON.stringify({
    _not: 'Görev KESIM-VE-EKLEME: yeni yaratıkların, Kara Malek\'in ve füzyon hayvanlarının görselleri; node scripts/yeni-canavar-gorsel.mjs üretir (kaynak depo dışı assets-ham/boss/, assets-ham/fuzyon/), elle düzenlenmez. `dosya` public/ altındaki yol (Dungeondex vitrini ve savaş jetonu; jeton ölçeği boyut sınıfından). `yaratik`: kayıt kimliği → ilk görünüm (savaşta kullanılan); `jeton` farklı harita jetonu (Gonca-i Bükrek: yalnız kumdan fırlamış baş), `gorunum` iki görünümlü kayıtta görünüm adı. `ikinci`: ikinci görünümler (yalnız Dungeondex; `kayit` bağlı kayıt; görünüm değişimi 2. görevde). `npc`: Kaşgarlı Mamut (stat yok, bağlanmaz). `giris`: boss giriş kartı görseli (kesilmez). `karaMalek`: yedi renk, aynı siluet (`maske: ortak` = kara-malek.jpg\'nin maskesi, `uyum` maskenin dosyaya uyumu %); bağlanmaz (3. görev). `fuzyon`: füzyon hayvanları (KESIM-VE-EKLEME 26 + FUZYON-50 20; `hucre` 2×2 sayfadaki yer, `kutu` kolajdaki panel kutusu kaynak px; `boya` kesimden önce komşu figüre değen köşelerin zemin rengine boyanması; Ayı Köpek beyaz; `ayni`: çizimi o kayıtla ortak, BINEK-DENIZ-HAVA). `ayna`: kaynak sola bakıyordu, yatay aynalandı. Kontrol: harita/belgeler/yeni-canavar-kontrol/.',
    yaratik: sirali(veri.yaratik, YARATIK.filter((y) => !y.ikinci && !y.npc && y.rol !== 'jeton').map((y) => y.id)),
    ikinci: sirali(veri.ikinci, YARATIK.filter((y) => y.ikinci && !y.npc).map((y) => y.id)),
    npc: sirali(veri.npc, YARATIK.filter((y) => y.npc).map((y) => y.id)),
    giris: veri.giris,
    karaMalek: sirali(veri.karaMalek, KARA_MALEK.map(([id]) => id)),
    fuzyon: sirali(veri.fuzyon, FUZYON.map((f) => f.id)),
  }, null, 1)}\n`);
  // Kontrol sayfaları: koyu ve açık zeminde ızgara (grup başına).
  fs.mkdirSync(KONTROL, { recursive: true });
  const T = 200, G = 6, SUT = 8;
  for (const [grup, list] of Object.entries(kontrol)) {
    if (!list.length) continue;
    for (const [ad, bg, fg] of [['koyu', '#1c1f26', '#ddd'], ['acik', '#f2efe6', '#222']]) {
      const comps = [];
      for (let i = 0; i < list.length; i++) {
        const [id, b] = list[i];
        const x = G + (i % SUT) * (T + G), y = G + Math.floor(i / SUT) * (T + 26 + G);
        comps.push({ input: await sharp(b).resize(T, T, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: x, top: y });
        comps.push({ input: Buffer.from(`<svg width="${T}" height="22"><text x="2" y="16" font-size="13" font-family="sans-serif" fill="${fg}">${id}</text></svg>`), left: x, top: y + T + 2 });
      }
      const satir = Math.ceil(list.length / SUT);
      await sharp({ create: { width: G + SUT * (T + G), height: G + satir * (T + 26 + G), channels: 3, background: bg } }).composite(comps).jpeg({ quality: 85 })
        .toFile(path.join(KONTROL, `${grup}-${ad}.jpg`));
    }
  }
}
if (atlanan.length) console.log('ATLANAN / NOT:', atlanan.join(' | '));
