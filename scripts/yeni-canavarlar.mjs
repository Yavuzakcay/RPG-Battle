// Görev KESIM-VE-EKLEME A2: yeni yaratıkların taban kayıtları (35 kayıt; Kaşgarlı Mamut NPC, stat yok) + Dungeondex yan tabloları.
// KAYNAK BELGE: harita/belgeler/YENI-CANAVARLAR-TASARIM.md (kurallar; üretilen stat tablosu bu betiğin yazdığı bölümde).
// Çalıştırma: node scripts/yeni-canavarlar.mjs   (tekrar çalıştırılabilir; aynı çıktıyı üretir)
// Yazar:  data/canavarlar-yeni.json (Monster kayıtları `kaynak: yeni-1`, `imza: bekliyor`; Dungeondex/GM yan tabloları),
//         data/aciklamalar-tr-canavar.json ve data/aciklamalar-en-canavar.json (yalnız bu kimliklerin anahtarları),
//         data/efsanevi.json (yalnız bu kimliklerin satırları), belgenin `<!-- uret:yeni-stat -->` bölümü.
// Bu görevde imza özellik, özel kural ve yeni mekanik YOK; 2. görev (ANLATI-VE-MEKANIK) bu tabloyu ve belgeyi genişletir.
// Görseller: data/yeni-canavar-gorsel.json (scripts/yeni-canavar-gorsel.mjs keser).
import fs from 'node:fs';
import { AYAR, lrOf, taban, vurus } from './lib/boss-egri.mjs';
import { ANLATI, FUZYON_EK, FUZYON_EK_NOT } from './lib/yeni-anlati.mjs';
import { EN_TUR, P, aciklamaYaz, avg, belgeBolumu, damageText, efsaneviYaz, featKey, mod, profOf, slug, spaced, TR_TUR, zarYaz } from './lib/katalog-cikti.mjs';
import { IMZA } from './lib/yeni-imza.mjs';
import { lavOzelligi } from './lib/lav-ozelligi.mjs';

export const KAYNAK = 'yeni-1';
const BELGE = 'harita/belgeler/YENI-CANAVARLAR-TASARIM.md';

// ------------------------------------------------------------------ yaratık tablosu (TEK YER)
// rol: pusu | destek | kacak | siradan | suru | tekil | boluk | boss | buyukBoss. tur: SRD yaratık türü (küçük harf).
// tema: GM seçicisindeki ve Dungeondex'teki grup; ortam: harita kimlikleri (data/monster-ortamlari.json ile aynı biçim).
// saldiri: [ad EN, ad TR (efsanevi eylem günlüğü), hasar türü, zar yüzü, { erisim, menzil, tek } ]; ilk saldırı ana saldırı.
// ana: saldırı yeteneği (str | dex). hiz: yürüme (yoksa boyuttan), yuzme, kazma (ft).
const BATI_KIYISI = ['orman-yolu', 'kale-onu', 'duz-zemin'];
const ORMAN = ['orman', 'orman-yolu', 'orman-oduncu-kampi', 'orman-ork-kampi', 'orman-kemik-acikligi', 'orman-heykel-golu'];
const BUZUL = ['buzul-kamp', 'buzul-kayalik', 'buzul-acik', 'buzul-tapinak'];
const DAG = ['dag', 'dag-karakol', 'dag-kayalik', 'dag-kopru', 'dag-nobetci'];
const BATAKLIK = ['bataklik', 'batak-kamp', 'batak-kale', 'batak-adalar', 'batak-cukur'];
const COL = ['col', 'col-gemi-enkazi', 'col-sutun-harabesi', 'col-vaha', 'col-kanyon-nehri'];
const DERINLIK = ['derinlikler-mezar-labirenti', 'derinlikler-magara-karakol', 'derinlikler-mantar-magarasi', 'derinlikler-lav-salonu', 'dungeon'];
const VOLKAN = ['volkan', 'isinlanma-salonu', 'lav-tapinagi', 'kanyon-koprusu', 'volkanik-demirhane', 'derinlikler-lav-salonu'];
const DENIZ = ['gemi', 'ada', 'col-gemi-enkazi'];
const YERLESIM = ['kale-onu', 'kale-ic-avlu', 'kale-avlu', 'sehir-meydani', 'beyaz-sehir-dis-kapi', 'beyaz-sehir-saray-avlusu'];
const BEYAZ_SEHIR = ['beyaz-sehir-dis-kapi', 'beyaz-sehir-saray-avlusu', 'sehir-meydani'];
const YOLLAR = ['orman-yolu', 'kale-onu', 'sehir-meydani', 'duz-zemin'];
const LANETLI = 'Lanetliler';

export const YARATIKLAR = [
  { id: 'scarecrow', en: 'Scarecrow', tr: 'Korkuluk', rol: 'pusu', size: 'M', tur: 'construct', cr: 1, tema: 'Batı Kıyısı', ortam: BATI_KIYISI,
    saldiri: [['Sickle', 'Orak', 'slashing', 4]] },
  { id: 'orc-hornblower', en: 'Orc Hornblower', tr: 'Ork Borucu', rol: 'destek', size: 'M', tur: 'humanoid', cr: 1, tema: 'Orman', karanlikGorus: 60,
    ortam: ['orman-ork-kampi', 'orman-oduncu-kampi', 'orman', 'batak-kamp', 'buzul-kamp'], saldiri: [['Handaxe', 'El Baltası', 'slashing', 6]] },
  { id: 'snatcher', en: 'Snatcher', tr: 'Kaçırıcı', rol: 'kacak', size: 'M', tur: 'humanoid', cr: 2, tema: 'Yollar', ortam: [...YOLLAR, 'kasaba-han'],
    saldiri: [['Club', 'Sopa', 'bludgeoning', 6]] },
  { id: 'yeti', en: 'Yeti', tr: 'Yeti', rol: 'siradan', size: 'L', tur: 'monstrosity', cr: 3, tema: 'Buzul', ortam: BUZUL,
    saldiri: [['Claw', 'Pençe', 'slashing', 6]] },
  { id: 'quill-pard', en: 'Thorned Tiger', tr: 'Dikenli Kaplan', rol: 'suru', size: 'L', tur: 'monstrosity', cr: 4, tema: 'Dağ', ortam: DAG, ana: 'dex', hiz: { yurume: 50 },
    saldiri: [['Bite', 'Isırık', 'piercing', 8], ['Claw', 'Pençe', 'slashing', 6]] },
  { id: 'lake-horse', en: 'Lake Horse', tr: 'Göl Atı', rol: 'pusu', size: 'L', tur: 'fey', cr: 4, tema: 'Göl ve nehir kıyıları',
    ortam: ['orman-heykel-golu', 'orman', 'bataklik', 'batak-adalar'], hiz: { yurume: 60, yuzme: 60 },
    saldiri: [['Hooves', 'Toynak', 'bludgeoning', 8], ['Bite', 'Isırık', 'piercing', 6]] },
  { id: 'bone-serpent', en: 'Bone Serpent', tr: 'Kemik Yılanı', rol: 'pusu', size: 'L', tur: 'undead', cr: 5, tema: 'Derinlikler', ortam: DERINLIK,
    saldiri: [['Bite', 'Isırık', 'piercing', 10], ['Tail', 'Kuyruk', 'bludgeoning', 8, { erisim: 10 }]] },
  { id: 'bukrek-yavrusu', en: 'Bükrek Hatchling', tr: 'Bükrek Yavrusu', rol: 'pusu', size: 'L', tur: 'monstrosity', cr: 5, tema: 'Çöl', ortam: COL, hiz: { kazma: 30 },
    saldiri: [['Bite', 'Isırık', 'piercing', 10], ['Mandibles', 'Çeneler', 'slashing', 8]] },
  { id: 'ice-lurker', en: 'Ice Lurker', tr: 'Buz Altı Kapanı', rol: 'pusu', size: 'L', tur: 'monstrosity', cr: 5, tema: 'Buzul', ortam: ['buzul-acik', 'buzul-kayalik', 'buzul-kamp'],
    hiz: { yuzme: 40 }, saldiri: [['Bite', 'Isırık', 'piercing', 10], ['Claw', 'Pençe', 'slashing', 8]] },
  { id: 'ash-reptile', en: 'Ash Reptile', tr: 'Kül Sürüngeni', rol: 'suru', size: 'M', tur: 'monstrosity', cr: 6, tema: 'Volkan', ortam: VOLKAN, ana: 'dex',
    saldiri: [['Bite', 'Isırık', 'piercing', 8], ['Claw', 'Pençe', 'slashing', 6]] },
  { id: 'nazire', en: 'Nazire', tr: 'Nazire', rol: 'tekil', size: 'M', tur: 'monstrosity', cr: 6, tema: 'Yollar', ortam: [...YOLLAR, 'col', 'dag'],
    saldiri: [['Longsword', 'Uzun Kılıç', 'slashing', 8], ['Slam', 'Darbe', 'bludgeoning', 6]] },
  { id: 'mora-company', en: "Mora's Company", tr: 'Mora Bölüğü', rol: 'boluk', size: 'H', tur: 'humanoid', cr: 7, tema: 'Yerleşimler', ortam: YERLESIM,
    saldiri: [['Spear', 'Mızrak', 'piercing', 8], ['Shield Bash', 'Kalkan Darbesi', 'bludgeoning', 6]],
    gorunum: [['tam', 'Tam bölük', 'Full company'], ['yarim', 'Yarım bölük', 'Half company', 'boss/mora-company-yarim.webp']] },
  { id: 'moss-giant', en: 'Moss Giant', tr: 'Yosun Devi', rol: 'tekil', size: 'H', tur: 'giant', cr: 8, tema: 'Bataklık', ortam: BATAKLIK,
    saldiri: [['Slam', 'Darbe', 'bludgeoning', 10]] },
  { id: 'yar-i-kadim', en: 'Old Friend', tr: 'Yâr-ı Kadim', rol: 'tekil', size: 'M', tur: 'aberration', cr: 9, tema: 'Kamp ateşi',
    ortam: ['orman-oduncu-kampi', 'buzul-kamp', 'batak-kamp', 'duz-zemin'],
    saldiri: [['Walking Stick', 'Değnek', 'bludgeoning', 6], ['Clutching Hands', 'Kavrayan Eller', 'slashing', 8]],
    gorunum: [['dost', 'Dost', 'Friend'], ['dusman', 'Düşman', 'Foe', 'boss/yar-i-kadim-dusman.webp']] },
  { id: 'han-i-yagma', en: 'The Hungry Inn', tr: 'Han-ı Yağma', rol: 'boss', size: 'H', tur: 'construct', cr: 9, tema: 'Yerleşimler', ortam: ['kasaba-han'],
    hiz: { yurume: 0 }, saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Tongue', 'Dil', 'bludgeoning', 8, { erisim: 15 }]],
    // Masum görünüm yalnız Dungeondex'te ("önce"); savaş haritasında masum jeton yok.
    gorunum: [['masum', 'Önce', 'Before', 'boss/han-i-yagma-masum.webp'], ['tam', 'Sonra', 'After']] },
  { id: 'drowned-crew', en: 'Drowned Crew', tr: 'Boğulmuş Tayfa', rol: 'boluk', size: 'H', tur: 'undead', cr: 9, tema: 'Deniz', ortam: DENIZ, hiz: { yuzme: 30 },
    saldiri: [['Cutlass', 'Pala', 'slashing', 8], ['Hook', 'Kanca', 'piercing', 6]],
    gorunum: [['tam', 'Tam tayfa', 'Full crew'], ['yarim', 'Yarım tayfa', 'Half crew', 'boss/drowned-crew-yarim.webp']] },
  { id: 'bone-keeper', en: 'Bone Keeper', tr: 'Kemik Bekçisi', rol: 'boss', size: 'H', tur: 'undead', cr: 10, tema: 'Orman', ortam: ['orman-kemik-acikligi', 'orman'],
    saldiri: [['Claw', 'Pençe', 'slashing', 8], ['Antler Gore', 'Boynuz Darbesi', 'piercing', 10]] },
  { id: 'statue-golem', en: 'Chained Colossus', tr: 'Zincirli Heykel', rol: 'boss', size: 'H', tur: 'construct', cr: 10, tema: 'Çöl', ortam: ['col-sutun-harabesi', 'col', 'dungeon'],
    saldiri: [['Slam', 'Darbe', 'bludgeoning', 10]] },
  { id: 'mire-catfish', en: 'Mire Catfish', tr: 'Batak Yayını', rol: 'pusu', size: 'H', tur: 'monstrosity', cr: 10, tema: 'Bataklık', ortam: BATAKLIK, hiz: { yuzme: 40 },
    saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Tail', 'Kuyruk', 'bludgeoning', 8]] },
  { id: 'cursed-gladiator', en: 'Cursed Gladiator', tr: 'Lanetli Gladyatör', rol: 'boss', size: 'L', tur: 'monstrosity', cr: 11, tema: LANETLI, ortam: DAG,
    saldiri: [['Stocks', 'Boyunduruk', 'bludgeoning', 10], ['Fist', 'Yumruk', 'bludgeoning', 8]] },
  { id: 'cursed-king', en: 'Cursed King', tr: 'Lanetli Kral', rol: 'boss', size: 'M', tur: 'undead', cr: 12, tema: LANETLI, ortam: ['col-sutun-harabesi', 'col', 'dungeon'],
    saldiri: [['Rotting Fist', 'Çürük Yumruk', 'bludgeoning', 8], ['Claw', 'Pençe', 'slashing', 6]] },
  { id: 'zulmet', en: 'Zulmet', tr: 'Zulmet', rol: 'boss', size: 'L', tur: 'aberration', cr: 12, tema: 'Derinlikler', ortam: DERINLIK,
    saldiri: [['Claw', 'Pençe', 'slashing', 8], ['Bite', 'Isırık', 'piercing', 10]] },
  { id: 'hullworm', en: 'Hullworm', tr: 'Gemi Kurdu', rol: 'tekil', size: 'H', tur: 'monstrosity', cr: 12, tema: 'Deniz', ortam: DENIZ, hiz: { yuzme: 40 },
    saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Ram', 'Toslama', 'bludgeoning', 10]] },
  { id: 'cursed-oathbreaker', en: 'Cursed Oathbreaker', tr: 'Lanetli Yemin Bozan', rol: 'boss', size: 'L', tur: 'undead', cr: 13, tema: LANETLI, ortam: BATI_KIYISI,
    hiz: { yurume: 60 }, saldiri: [['Longsword', 'Uzun Kılıç', 'slashing', 8], ['Hooves', 'Toynak', 'bludgeoning', 8]] },
  { id: 'taht-i-yagma', en: 'The Hungry Throne', tr: 'Taht-ı Yağma', rol: 'boss', size: 'H', tur: 'construct', cr: 13, tema: 'Yerleşimler', ortam: ['kale-taht-salonu'],
    hiz: { yurume: 0 }, saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Carpet Tongue', 'Halı Dil', 'bludgeoning', 8, { erisim: 15 }]] },
  { id: 'leech-mother', en: 'Leech Mother', tr: 'Sülük Anası', rol: 'boss', size: 'H', tur: 'monstrosity', cr: 13, tema: 'Bataklık', ortam: BATAKLIK, hiz: { yuzme: 30 },
    saldiri: [['Bite', 'Isırık', 'piercing', 10], ['Body Slam', 'Gövde Darbesi', 'bludgeoning', 10]] },
  { id: 'cursed-executioner', en: 'Cursed Executioner', tr: 'Lanetli Cellat', rol: 'boss', size: 'L', tur: 'undead', cr: 14, tema: LANETLI, ortam: BEYAZ_SEHIR,
    saldiri: [['Greataxe', 'Büyük Balta', 'slashing', 12], ['Chain', 'Zincir', 'bludgeoning', 8, { erisim: 10 }]] },
  { id: 'efsunbaga', en: 'Spelltoad', tr: 'Efsunbağa', rol: 'boss', size: 'H', tur: 'monstrosity', cr: 14, tema: 'Buzul', ortam: BUZUL,
    saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Tongue', 'Dil', 'bludgeoning', 8, { erisim: 15 }]] },
  { id: 'horned-huntsman', en: 'Horned Huntsman', tr: 'Boynuzlu Avcı', rol: 'boss', size: 'M', tur: 'fey', cr: 14, tema: 'Orman', ortam: ORMAN, ana: 'dex',
    // Uzun yay ana saldırı (Multiattack); Av Bıçağı yakın dövüş için tek saldırı ve efsanevi eylem.
    saldiri: [['Longbow', 'Uzun Yay', 'piercing', 8, { menzil: [150, 600] }], ['Hunting Knife', 'Av Bıçağı', 'piercing', 6, { tek: true }]] },
  { id: 'cursed-judge', en: 'Cursed Judge', tr: 'Lanetli Kadı', rol: 'boss', size: 'L', tur: 'undead', cr: 15, tema: LANETLI, ortam: BEYAZ_SEHIR,
    saldiri: [['Scepter', 'Asa', 'bludgeoning', 8], ['Grasp', 'Kavrayış', 'bludgeoning', 6]] },
  { id: 'maelstrom-maw', en: 'Maelstrom Maw', tr: 'Girdap Ağzı', rol: 'boss', size: 'H', tur: 'monstrosity', cr: 15, tema: 'Deniz', ortam: DENIZ, hiz: { yurume: 5, yuzme: 20 },
    saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Tendril', 'Dokunaç', 'bludgeoning', 8, { erisim: 15 }]] },
  { id: 'walking-grove', en: 'Walking Grove', tr: 'Yürüyen Koru', rol: 'boss', size: 'H', tur: 'plant', cr: 15, tema: 'Orman', ortam: ORMAN,
    saldiri: [['Branch Slam', 'Dal Darbesi', 'bludgeoning', 10, { erisim: 15 }], ['Root Lash', 'Kök Kırbacı', 'bludgeoning', 8]] },
  { id: 'cursed-jailer', en: 'Cursed Jailer', tr: 'Lanetli Zindancı', rol: 'boss', size: 'H', tur: 'aberration', cr: 16, tema: LANETLI,
    ortam: [...BEYAZ_SEHIR, 'hapishane-dis-halka', 'hapishane-hucre-platformu', 'hapishane-mudur-kulesi', 'hapishane-iskele'],
    saldiri: [['Cage Slam', 'Kafes Darbesi', 'bludgeoning', 10], ['Chain', 'Zincir', 'bludgeoning', 8, { erisim: 15 }]] },
  { id: 'koro-yi-nisyan', en: 'Choir of Oblivion', tr: 'Koro-yı Nisyan', rol: 'boss', size: 'H', tur: 'aberration', cr: 17, tema: 'Yerleşimler', ortam: ['kasaba-lagim', 'derinlikler-mantar-magarasi'],
    saldiri: [['Bite', 'Isırık', 'piercing', 10], ['Slam', 'Darbe', 'bludgeoning', 8]] },
  // Görev BINEK-DENIZ-HAVA: iki binek kuş (sayılar kullanıcı kararı; isabet ve hasar CR tahmini etiketle aynı çıksın diye). Füzyon değil.
  { id: 'night-raven', en: 'Night Raven', tr: 'Gece Kuzgunu', rol: 'siradan', size: 'L', tur: 'beast', cr: 2, tema: 'Dağ',
    ortam: [...DAG, ...ORMAN, ...BATAKLIK], hiz: { yurume: 10, ucma: 80 }, karanlikGorus: 120, yetenek: { dex: 16 }, beceri: ['stealth'], ozellik: ['Flyby'],
    sabit: { ac: 14, hp: 45, atk: 6, dc: 12, tur: 17, vurus: 2 }, saldiri: [['Beak', 'Gaga', 'piercing', 8], ['Talons', 'Pençeler', 'slashing', 8]] },
  { id: 'white-eagle', en: 'White Eagle', tr: 'Ak Kartal', rol: 'siradan', size: 'L', tur: 'beast', cr: 2, tema: 'Dağ',
    ortam: [...DAG, ...BUZUL, 'gemi', 'ada'], hiz: { yurume: 10, ucma: 80 }, karanlikGorus: 0, yetenek: { dex: 14 }, beceri: ['perception'],
    sabit: { ac: 13, hp: 59, atk: 6, dc: 12, tur: 17, vurus: 2 }, saldiri: [['Beak', 'Gaga', 'piercing', 8], ['Talons', 'Pençeler', 'slashing', 8]] },
  // Görev BIYOM-BINEK: füzyon olmayan biyom binekleri, vahşi Çöl Ayısı ve lav canlıları (sayılar CR tahmini etiketle aynı çıksın diye).
  { id: 'polar-horse', en: 'Polar Horse', tr: 'Kutup Atı', rol: 'siradan', size: 'L', tur: 'beast', cr: 1, tema: 'Buzul', ortam: [...BUZUL, ...DAG], hiz: { yurume: 40 },
    karanlikGorus: 0, yetenek: { dex: 10, con: 16, int: 2, wis: 11 }, ozellik: ['Beast of Burden'],
    sabit: { ac: 11, hp: 34, atk: 7, dc: 12, tur: 9, vurus: 1 }, saldiri: [['Hooves', 'Toynak', 'bludgeoning', 8, { zarN: 1 }]] },
  { id: 'polar-camel', en: 'Polar Camel', tr: 'Kutup Devesi', rol: 'siradan', size: 'L', tur: 'beast', cr: 2, tema: 'Buzul', ortam: [...BUZUL, ...COL], hiz: { yurume: 40 },
    karanlikGorus: 60, yetenek: { dex: 10, con: 17, int: 2, wis: 12, cha: 5 }, ozellik: ['Beast of Burden'],
    sabit: { ac: 12, hp: 68, atk: 7, dc: 13, tur: 9, vurus: 1 }, saldiri: [['Claw', 'Pençe', 'slashing', 8, { zarN: 1 }]] },
  { id: 'desert-bear', en: 'Desert Bear', tr: 'Çöl Ayısı', rol: 'siradan', size: 'L', tur: 'beast', cr: 3, tema: 'Çöl', ortam: COL, hiz: { yurume: 40 },
    karanlikGorus: 60, yetenek: { dex: 12, con: 17, int: 2, wis: 13 },
    sabit: { ac: 12, hp: 93, atk: 7, dc: 13, tur: 20, vurus: 2 }, saldiri: [['Bite', 'Isırık', 'piercing', 10, { zarN: 1 }], ['Claw', 'Pençe', 'slashing', 10, { zarN: 1 }]] },
  { id: 'ember-axolotl', en: 'Ember Axolotl', tr: 'Kor Aksolotl', rol: 'siradan', size: 'L', tur: 'beast', cr: 3, tema: 'Volkan', ortam: VOLKAN, hiz: { yurume: 30 },
    karanlikGorus: 60, yetenek: { dex: 12, con: 16, int: 2, wis: 12, cha: 8 },
    sabit: { ac: 14, hp: 102, atk: 5, dc: 13, tur: 18, vurus: 2 }, saldiri: [['Bite', 'Isırık', 'piercing', 10, { zarN: 1 }], ['Tail', 'Kuyruk', 'bludgeoning', 8, { zarN: 1 }]] },
  // Lav Ejderi: Mercan Ejderi'nin lav hâli (üç evre, tek çizim; sayılar `scripts/fuzyon-canavarlar.ts` `mercan` ile aynı).
  ...[
    { id: 'lava-seadragon-young', en: 'Young Lava Seadragon', tr: 'Genç Lav Ejderi', size: 'L', cr: 2, ac: 14, hp: 60, atk: 5, dc: 12, tur: 14, bite: [1, 10], tail: [1, 8], kuyruk: 5, ab: { dex: 14, con: 15 } },
    { id: 'lava-seadragon', en: 'Lava Seadragon', tr: 'Lav Ejderi', size: 'H', cr: 6, ac: 16, hp: 125, atk: 8, dc: 15, tur: 41, bite: [4, 8], tail: [3, 8], kuyruk: 10, ab: { dex: 14, con: 18 } },
    { id: 'lava-seadragon-elder', en: 'Elder Lava Seadragon', tr: 'Ulu Lav Ejderi', size: 'H', cr: 12, ac: 18, hp: 200, atk: 12, dc: 18, tur: 76, bite: [6, 10], tail: [6, 8], kuyruk: 10, ab: { dex: 14, con: 22 }, olcek: 2.5 },
  ].map((e) => ({ id: e.id, en: e.en, tr: e.tr, rol: 'siradan', size: e.size, tur: 'beast', cr: e.cr, tema: 'Volkan', ortam: VOLKAN, hiz: { yurume: 30 }, karanlikGorus: 60,
    yetenek: { ...e.ab, int: 3, wis: 13, cha: 6 }, sabit: { ac: e.ac, hp: e.hp, atk: e.atk, dc: e.dc, tur: e.tur, vurus: 2 }, ...(e.olcek ? { jetonOlcek: e.olcek } : {}),
    saldiri: [['Bite', 'Isırık', 'piercing', e.bite[1], { zarN: e.bite[0], erisim: 10 }], ['Tail', 'Kuyruk', 'bludgeoning', e.tail[1], { zarN: e.tail[0], erisim: e.kuyruk }]] })),
  { id: 'swarm-of-cinder-piranhas', en: 'Swarm of Cinder Piranhas', tr: 'Köz Pirana Sürüsü', rol: 'suru', size: 'M', tur: 'beast', cr: 2, tema: 'Volkan', ortam: VOLKAN, ana: 'dex', hiz: { yurume: 5 },
    karanlikGorus: 60, yetenek: { str: 13, dex: 16, con: 9, int: 1, wis: 7, cha: 2 }, ozellik: ['Swarm'], tekAd: { tr: 'Tek balık', en: 'Single fish' }, jeton: { dosya: 'boss/swarm-of-cinder-piranhas-jeton.webp', olcek: 1.1 },
    sabit: { ac: 13, hp: 45, atk: 5, dc: 11, tur: 15, vurus: 1 }, saldiri: [['Bites', 'Isırıklar', 'piercing', 4, { zarN: 2 }]] },
  // Görev KOZMIK-IKI: iki Warlock hamisi (kullanıcı onaylı AC ve can; saldırı, DC ve vuruş hasarı SRD'nin aynı CR'deki canavarları: Ancient
  // Gold/Red Dragon CR 24, Ancient White/Brass Dragon ve Pit Fiend CR 20) ve Sima'nın parçası. `ozelAd`: adın önüne tanımlık gelmez.
  { id: 'glargin', en: 'Glargin', tr: 'Glargin', ozelAd: true, rol: 'boss', size: 'H', tur: 'aberration', cr: 24, tema: 'Derinlikler', ortam: [...new Set([...DERINLIK, ...VOLKAN])], hiz: { ucma: 30 }, suzulme: 5,
    yetenek: { dex: 10, int: 18, wis: 18, cha: 22 }, sabit: { ac: 22, hp: 430, atk: 17, dc: 22, tur: 86, vurus: 3 }, saldiri: [['Grasping Arm', 'Kavrayan Kol', 'bludgeoning', 8, { zarN: 2, erisim: 15 }]] },
  { id: 'bicimlenemeyen-sima', en: 'The Unshapen Visage', tr: 'Biçimlenemeyen Sima', ozelAd: true, rol: 'boss', size: 'H', tur: 'ooze', cr: 20, tema: 'Derinlikler', ortam: [...DERINLIK, ...BATAKLIK], hiz: { yurume: 30 }, lr: 2,
    karanlikGorus: 120, yetenek: { dex: 8, int: 16, wis: 18, cha: 20 }, sabit: { ac: 20, hp: 335, atk: 14, dc: 21, tur: 72, vurus: 3 },
    tekrar: [1, 2], saldiri: [['Lashing Tendril', 'Kamçı Dokunaç', 'bludgeoning', 6, { zarN: 2, erisim: 60 }], ['Pseudopod', 'Yalancı Kol', 'bludgeoning', 8, { zarN: 2, erisim: 15 }]] },
  { id: 'sima-parcasi', en: 'Visage Fragment', tr: 'Sima Parçası', rol: 'siradan', size: 'L', tur: 'ooze', cr: 5, tema: 'Derinlikler', ortam: [...DERINLIK, ...BATAKLIK], hiz: { yurume: 30 },
    saldiri: [['Pseudopod', 'Yalancı Kol', 'bludgeoning', 6, { erisim: 10 }]] },
  // Görev KOZMIK-BESLI: beş boss (kullanıcı onaylı CR, AC, can, saldırı, DC; dördünün canı, üçünün DC'si tek ölçüm ayarıyla arttı: harita/belgeler/DENGE.md) ve Kefen Kurdu'nun küçük sürüsü. `coklu`: Multiattack metni (plan
  // `data/multiattack-bizim.json`). Biçim değiştirenin ikinci görünümü `gorunum`da.
  { id: 'mah-i-mevt', en: 'The Grave Moon', tr: 'Mah-ı Mevt', ozelAd: true, rol: 'boss', size: 'G', tur: 'undead', cr: 25, tema: 'Derinlikler', ortam: DERINLIK, hiz: { ucma: 30 }, suzulme: 5,
    karanlikGorus: 120, yetenek: { dex: 10, int: 20, wis: 20, cha: 24 }, sabit: { ac: 21, hp: 440, atk: 17, dc: 23, tur: 95, vurus: 3 },
    coklu: { tr: 'Üç saldırı yapar; Kemik Darbesi (Bone Crash) ve Kabir Işını’nı (Grave Beam) dilediği gibi karıştırır.', en: 'The Grave Moon makes three attacks, using Bone Crash and Grave Beam in any combination.' },
    saldiri: [['Bone Crash', 'Kemik Darbesi', 'bludgeoning', 10, { zarN: 3, erisim: 15 }], ['Grave Beam', 'Kabir Işını', 'necrotic', 10, { zarN: 3, menzil: [120, 120], tek: true }]] },
  { id: 'karabasan', en: 'The Nightcoil', tr: 'Karabasan', ozelAd: true, rol: 'boss', size: 'G', tur: 'aberration', cr: 23, tema: 'Derinlikler', ortam: [...DERINLIK, ...BATAKLIK], hiz: { yurume: 40 },
    yetenek: { dex: 14, int: 18, wis: 20, cha: 22 }, sabit: { ac: 21, hp: 540, atk: 16, dc: 23, tur: 100, vurus: 3 }, tekrar: [2, 1],
    gorunum: [['kapali', 'Gözler kapalı', 'Eyes closed'], ['acik', 'Gözler açık', 'Eyes open', 'boss/karabasan-2.webp']],
    saldiri: [['Bite', 'Isırık', 'piercing', 12, { zarN: 4, erisim: 15 }], ['Constrict', 'Sıkma', 'bludgeoning', 10, { zarN: 4, erisim: 15 }]] },
  { id: 'fecr-i-kazip', en: 'The False Dawn', tr: 'Fecr-i Kâzip', ozelAd: true, rol: 'boss', size: 'H', tur: 'aberration', cr: 22, tema: 'Derinlikler', ortam: [...DERINLIK, ...BATAKLIK], hiz: { yurume: 40 },
    yetenek: { dex: 14, int: 16, wis: 18, cha: 22 }, sabit: { ac: 20, hp: 570, atk: 15, dc: 22, tur: 95, vurus: 3 }, tekrar: [2, 1],
    gorunum: [['tomurcuk', 'Tomurcuk', 'Bud'], ['acik', 'Açık göz', 'Open eye', 'boss/fecr-i-kazip-2.webp']],
    saldiri: [['Claw', 'Pençe', 'slashing', 10, { zarN: 3, erisim: 15 }], ['Bite', 'Isırık', 'piercing', 8, { zarN: 5, erisim: 10 }]] },
  { id: 'hiclik-billuru', en: 'The Null Prism', tr: 'Hiçlik Billuru', ozelAd: true, rol: 'boss', size: 'H', tur: 'construct', cr: 22, tema: 'Derinlikler', ortam: [...DERINLIK, ...DAG], hiz: { ucma: 30 }, suzulme: 5,
    karanlikGorus: 120, yetenek: { dex: 10, int: 22, wis: 18, cha: 10 }, sabit: { ac: 22, hp: 520, atk: 15, dc: 22, tur: 100, vurus: 3 },
    coklu: { tr: 'Üç saldırı yapar; Billur Darbesi (Shard Slam) ve Kuvvet Işını’nı (Force Ray) dilediği gibi karıştırır.', en: 'The Null Prism makes three attacks, using Shard Slam and Force Ray in any combination.' },
    saldiri: [['Shard Slam', 'Billur Darbesi', 'bludgeoning', 10, { zarN: 3, erisim: 10 }], ['Force Ray', 'Kuvvet Işını', 'force', 12, { zarN: 3, menzil: [120, 120], tek: true }]] },
  { id: 'kefen-kurdu', en: 'The Shroudworm Host', tr: 'Kefen Kurdu', ozelAd: true, rol: 'boss', size: 'H', tur: 'undead', cr: 21, tema: 'Derinlikler', ortam: [...DERINLIK, ...COL], hiz: { yurume: 40 },
    yetenek: { dex: 12, int: 6, wis: 16, cha: 10 }, ozellik: ['Swarm'], suruBoyu: { tr: 'bir kurdun', en: 'worm' }, sabit: { ac: 18, hp: 440, atk: 14, dc: 21, tur: 95, vurus: 3 },
    saldiri: [['Bites', 'Isırıklar', 'piercing', 8, { zarN: 4, erisim: 10 }]] },
  { id: 'kefen-surusu', en: 'Shroudworm Swarm', tr: 'Kefen Sürüsü', rol: 'siradan', size: 'M', tur: 'undead', cr: 5, tema: 'Derinlikler', ortam: [...DERINLIK, ...COL], hiz: { yurume: 30 },
    ozellik: ['Swarm'], suruBoyu: { tr: 'bir kurdun', en: 'worm' }, saldiri: [['Bites', 'Isırıklar', 'piercing', 6]] },
  // Görev EMMARE-KAMILE: iki CR 40 varlık (kullanıcı onaylı AC, can, saldırı, DC, 6 Legendary Resistance, 5 efsanevi eylem; saldırı zarları taban eğrisinin
  // CR 40'a uzatılmışı). Yeterlilik +11 (CR 37–40), STR 28: +20 ve DC 28 (CHA 28) bundan çıkar. Sekiz güç ve Teklif: `mek.nefs`.
  { id: 'nefs-i-emmare', en: 'The Commanding Self', tr: 'Nefs-i Emmare', ozelAd: true, rol: 'boss', size: 'G', tur: 'fiend', cr: 40, tema: 'Derinlikler', ortam: [...new Set([...DERINLIK, ...VOLKAN])], hiz: { yurume: 50 }, lr: 6, efsaneviHak: 5,
    karanlikGorus: 120, yetenek: { dex: 14, con: 28, int: 20, wis: 24, cha: 28 }, sabit: { ac: 25, hp: 1600, atk: 20, dc: 28, tur: 168, vurus: 4 }, tekrar: [2, 2],
    gorunum: [['ruh', 'Birinci biçim', 'First form'], ['canavar', 'İkinci biçim', 'Second form', 'boss/nefs-i-emmare-2.webp']],
    saldiri: [['Chained Fist', 'Zincirli Yumruk', 'bludgeoning', 10, { zarN: 6, erisim: 15 }], ['Rending Claw', 'Yırtıcı Pençe', 'slashing', 10, { zarN: 6, erisim: 15 }]] },
  { id: 'nefs-i-kamile', en: 'The Perfected Self', tr: 'Nefs-i Kâmile', ozelAd: true, rol: 'boss', size: 'G', tur: 'celestial', cr: 40, tema: 'Yerleşimler', ortam: [...BEYAZ_SEHIR, ...DAG], hiz: { yurume: 50 }, lr: 6, efsaneviHak: 5,
    karanlikGorus: 120, yetenek: { dex: 14, con: 28, int: 24, wis: 28, cha: 28 }, sabit: { ac: 25, hp: 1600, atk: 20, dc: 28, tur: 168, vurus: 4 }, tekrar: [2, 2],
    gorunum: [['ruh', 'Birinci biçim', 'First form'], ['kanatli', 'İkinci biçim', 'Second form', 'boss/nefs-i-kamile-2.webp']],
    saldiri: [['Golden Palm', 'Altın Avuç', 'bludgeoning', 10, { zarN: 6, erisim: 15 }], ['Pale Talon', 'Ak Pençe', 'slashing', 10, { zarN: 6, erisim: 15 }]] },
  // Kullanıcı onaylı sayılar: AC 24, can ≈ 610, saldırı +18, DC 25, tur hasarı ≈ 120. Savaş jetonu kumdan fırlamış baş.
  { id: 'gonca-i-bukrek', en: 'Gonca-i Bükrek', tr: 'Gonca-i Bükrek', rol: 'buyukBoss', size: 'G', tur: 'monstrosity', cr: 27, tema: 'Çöl', ortam: COL, hiz: { kazma: 40 },
    sabit: { ac: 24, hp: 610, atk: 18, dc: 25, tur: 120 }, jeton: { dosya: 'boss/gonca-i-bukrek-bas.webp', olcek: 3.3 },
    saldiri: [['Bite', 'Isırık', 'piercing', 12], ['Body Slam', 'Gövde Darbesi', 'bludgeoning', 10, { erisim: 15 }]] },
];

// ------------------------------------------------------------------ kurallar (belge §2)
// Eğri, vuruş sayısı ve Legendary Resistance kuralı ortak: `scripts/lib/boss-egri.mjs` (Cuggul üreticisi de okur).
export { lrOf, taban, vurus };
const BOSS = new Set(['boss', 'buyukBoss']);
/** Boyut şablonu (STR, DEX, CON, INT, WIS, CHA) ve yürüme hızı, varsayılan erişim. */
const BOYUT = {
  M: { ab: [12, 12, 12, 8, 10, 8], hiz: 30, erisim: 5 },
  L: { ab: [16, 12, 14, 6, 12, 8], hiz: 40, erisim: 5 },
  H: { ab: [20, 8, 18, 6, 12, 8], hiz: 40, erisim: 10 },
  G: { ab: [26, 6, 22, 4, 12, 8], hiz: 50, erisim: 15 },
};
/** Türün zihin puanları (INT, WIS, CHA). */
const ZIHIN = { construct: [3, 10, 1], humanoid: [10, 11, 10], monstrosity: [4, 12, 6], fey: [10, 14, 14], undead: [8, 10, 6], giant: [8, 10, 8],
  aberration: [14, 14, 12], plant: [4, 12, 6], beast: [3, 14, 7], ooze: [2, 8, 2], fiend: [14, 14, 16], celestial: [16, 18, 18] };
/** Rol eki (yetenek → artı). */
const ROL_EK = { pusu: { dex: 4 }, kacak: { dex: 4 }, suru: { dex: 2, wis: 2 }, destek: { wis: 2, cha: 4 }, boluk: { con: 2 }, boss: { con: 2, wis: 2, cha: 2 },
  buyukBoss: { con: 2, wis: 2, cha: 2 }, tekil: {}, siradan: {} };
const ROL_AD = { pusu: 'pusu', kacak: 'kaçak', suru: 'sürü', destek: 'destek', boluk: 'bölük', boss: 'boss', buyukBoss: 'büyük boss', tekil: 'tekil', siradan: 'sıradan' };
const ABL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const SAYI_EN = ['zero', 'one', 'two', 'three', 'four'];
const SAYI_TR = ['sıfır', 'bir', 'iki', 'üç', 'dört'];

/** İngilizce cümlede yaratığın adı (özel adda tanımlık yok). */
const kim = (y, t = 'T') => (y.ozelAd ? y.en : `${t}he ${y.en}`);

function yetenekler(y, atkMod) {
  const B = BOYUT[y.size];
  const ab = Object.fromEntries(ABL.map((k, i) => [k, B.ab[i]]));
  const [i, w, c] = ZIHIN[y.tur];
  Object.assign(ab, { int: i, wis: w, cha: c });
  for (const [k, v] of Object.entries(ROL_EK[y.rol])) ab[k] += v;
  ab.con = Math.min(28, ab.con + Math.floor(y.cr / 3));
  ab[y.ana ?? 'str'] = 10 + 2 * atkMod;
  return { ...ab, ...(y.yetenek ?? {}) };
}

const ABIL_EN = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
function alanEn(a) {
  const who = a.targets === 'enemies' ? 'each enemy' : 'each creature';
  if (a.shape === 'line') return `${who} in a ${a.sizeFt}-foot-long, ${a.widthFt}-foot-wide Line`;
  if (a.shape === 'cone') return `${who} in a ${a.sizeFt}-foot Cone`;
  if (a.shape === 'emanation') return `${who} in a ${a.sizeFt}-foot Emanation originating from it`;
  return `${who} in a ${a.sizeFt}-foot-radius Sphere`;
}
/** İmza saldırı ekinin `attack-riders` biçimi (kayıtta `riders`). DC ve kaçış DC'si `taban.dc`. */
function riderYaz(im, ekZar, T, vurus) {
  const r = im.rider ?? {};
  const out = {};
  const text = [];
  if (ekZar) { out.extra = [{ dice: ekZar, type: im.ek.tur }]; }
  // BIYOM-BINEK: koşullu yerine geçen hasar (Bloodied sürü).
  if (r.yerine) out.replace = r.yerine;
  if (r.grapple) {
    out.grapple = { escapeDc: T.dc, restrained: !!r.grapple.restrained, ...(r.grapple.maxSize ? { maxSize: r.grapple.maxSize } : {}) };
    text.push(`The target has the Grappled condition (escape DC ${T.dc})${r.grapple.restrained ? ' and the Restrained condition while grappled' : ''}`);
  }
  // BINEK-DENIZ-HAVA: yalnız ek zarlı hücum (Talons; Prone ve kurtarma yok).
  if (r.charge?.zar) {
    out.charge = { feet: r.charge.feet, extra: [{ dice: r.charge.zar, type: r.charge.tur }] };
    text.push(`If it moved at least ${r.charge.feet} feet straight toward the target, +${r.charge.zar} ${EN_TUR(r.charge.tur)}`);
  }
  // YAKINDA-SIFIR Tur 7 (136+): Prone hedefe ek hasar (Hooves on the Fallen; `when: targetProne`, 135 ve altında koşul tutmaz).
  if (r.yerde) {
    const n = Math.max(1, Math.round((vurus * r.yerde.extraFrac) / 4.5));
    out.conditional = [{ dice: `${n}d8`, type: 'bludgeoning', when: 'targetProne' }];
    text.push(`If the target is Prone, +${n}d8 Bludgeoning`);
  }
  // KOZMIK-BESLI (232+): ikinci biçimde Frightened hedefe ek hasar (`when: faz2Frightened`).
  if (r.korkan) out.conditional = [...(out.conditional ?? []), { dice: r.korkan, type: 'psychic', when: 'faz2Frightened' }];
  if (r.charge && !r.charge.zar) {
    const n = Math.max(1, Math.round((vurus * r.charge.extraFrac) / 4.5));
    out.charge = { feet: r.charge.feet, extra: [{ dice: `${n}d8`, type: 'bludgeoning' }], ...(r.charge.prone ? { prone: true } : {}), ...(r.charge.save ? { save: { ability: r.charge.save, dc: T.dc } } : {}) };
    text.push(`If it moved at least ${r.charge.feet} feet straight toward the target, +${n}d8 Bludgeoning and a DC ${T.dc} Strength save or Prone`);
  }
  if (!Object.keys(out).length) return undefined;
  return { ...out, ...(text.length ? { text: text.join('. ') } : {}), status: 'uygulandı' };
}
/** A2 eki (109+ `data/katalog-gucler.json` `ekler`): yutma zarı ve kaçış DC'si eğriden. */
function a2Yaz(e, T) {
  if (!e.swallow) return e;
  const { diceFrac, ...sw } = e.swallow;
  return { ...e, swallow: { dice: `${Math.max(2, Math.round((T.tur * diceFrac) / 3.5))}d6`, escapeDc: T.dc, ...sw } };
}

/**
 * Katalog güç kaydı (109+): imzanın `guc` alanı + Tur 7 (136+) özel kuralları `mek` → `ozel.yeni` ve Bölük (`boluk`): faz 2'de
 * Multiattack tekrarı yarıya (`faz2.tekrar`; vuruş sayısı yarıya, ana saldırıya fazlası).
 */
function gucYaz(I, coklu, n) {
  let g = I.guc ? { ...I.guc } : undefined;
  if (I.mek) g = { ...(g ?? {}), ozel: { ...(g?.ozel ?? {}), yeni: I.mek } };
  if (I.boluk && coklu.length) {
    const n2 = Math.max(1, Math.ceil(n / 2));
    const t2 = coklu.length === 1 ? [n2] : [Math.ceil(n2 / 2), Math.floor(n2 / 2)];
    g = { ...(g ?? {}), faz2: { ...(g?.faz2 ?? {}), tekrar: Object.fromEntries(coklu.map((a, i) => [a.name, t2[i] ?? 0])) } };
  }
  return g;
}

/** BINEK-DENIZ-HAVA: SRD özelliği (motor `unsupported` "Trait: …" satırından okur, `src/battle/monsterTraits.ts`). */
const OZELLIK = {
  'Beast of Burden': ['trait', 'Beast of Burden', 'Taşıma kapasitesi hesabında bir boy büyük sayılır. Savaş dışı: savaşta etkisi yok.', 'It counts as one size larger for the purpose of determining its carrying capacity. Out of combat: it has no effect in battle.'],
  Swarm: ['trait', 'Swarm', 'Sürü başka bir yaratığın alanını paylaşabilir (karşılıklı) ve Tiny bir balığın sığabileceği her açıklıktan geçebilir. Sürü Hit Point kazanamaz, geçici Hit Point de alamaz.', 'The swarm can occupy another creature’s space and vice versa, and the swarm can move through any opening large enough for a Tiny fish. The swarm can’t regain Hit Points or gain Temporary Hit Points.'],
  Flyby: ['trait', 'Flyby', 'Uçarak düşmanın erişiminden çıkınca fırsat saldırısı almaz.', 'It doesn’t provoke an Opportunity Attack when it flies out of an enemy’s reach.'],
};

/** KOZMIK-BESLI: balıktan başka sürünün Swarm satırı (tek hayvanın adı `suruBoyu`; `en` çıplak ad, `tr` tamlayan). */
const suruMetni = (b) => [OZELLIK.Swarm[0], OZELLIK.Swarm[1], OZELLIK.Swarm[2].replace('bir balığın', b.tr), OZELLIK.Swarm[3].replace('Tiny fish', `Tiny ${b.en}`)];

/** Bir yaratığın kaydı ve Dungeondex özellikleri. */
function kayit(y) {
  const boss = BOSS.has(y.rol);
  const T0 = y.sabit ?? taban(y.cr, boss);
  // ANLATI-VE-MEKANIK: imza kaydı (scripts/lib/yeni-imza.mjs); fonksiyon alanları eğri değerleriyle çözülür.
  const I = Object.fromEntries(Object.entries(IMZA[y.id] ?? {}).map(([k, v]) => [k, typeof v === 'function' ? v(T0) : v]));
  const T = { ...T0, ...(I.stat ? { ac: T0.ac + (I.stat.acEk ?? 0), hp: Math.round(T0.hp * (I.stat.hpCarpan ?? 1)) } : {}) };
  const pb = profOf(y.cr);
  const am = T.atk - pb; // saldırı yeteneğinin değiştiricisi (saldırı bonusu = değiştirici + yeterlilik)
  const ab = yetenekler(y, am);
  const B = BOYUT[y.size];
  const n = y.sabit?.vurus ?? vurus(y.cr);
  const coklu = y.saldiri.filter((s) => !s[4]?.tek);
  // Vuruşların saldırılara dağılımı: tek saldırı türünde hepsi onda; iki türde ana saldırıya fazlası (2 → 1/1, 3 → 2/1, 4 → 2/2).
  // `tekrar`: kayıtta elle (KOZMIK-IKI: Sima önce dokunaçla çeker, sonra iki kolla vurur; Multiattack veri sırasıyla yürür).
  const tekrar = y.tekrar ?? (coklu.length === 1 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)]);
  const vurusBasina = T.tur / n;
  const riders = {};
  const a2 = {};
  const attacks = y.saldiri.map((s, k) => {
    const [ad, , tur0, yuz, o = {}] = s;
    const im = I.saldiri?.[ad] ?? {};
    const tur = im.tur ?? tur0;
    // İmza eki: vuruş başına hasarın `pay` kadarı ikinci türde (toplam eğride kalır).
    const ekOrt = im.ek ? vurusBasina * (im.ek.pay ?? 0) : 0;
    const ekZar = im.ek ? `${im.ek.zarN ?? Math.max(1, Math.round(ekOrt / ((im.ek.yuz + 1) / 2)))}d${im.ek.yuz}` : undefined;
    const zarN = o.zarN ?? Math.max(1, Math.round((vurusBasina - ekOrt - am) / ((yuz + 1) / 2))); // `zarN`: sabit zar sayısı (BIYOM-BINEK)
    const dice = zarYaz(zarN, yuz, am);
    const rep = o.tek ? 0 : (tekrar[coklu.indexOf(s)] ?? 1);
    const r = riderYaz(im, ekZar, T, vurusBasina);
    if (r) riders[ad] = r;
    if (im.a2) a2[ad] = a2Yaz(im.a2, T);
    const ekMetin = ekZar ? ` plus ${avg(ekZar)} (${ekZar}) ${EN_TUR(im.ek.tur)} damage` : '';
    return { _ek: ekZar ? `${ekZar} ${TR_TUR[im.ek.tur]}` : undefined, _ekZar: ekZar, name: ad, bonus: T.atk, damage: ekMetin ? damageText(dice, tur).replace(/ damage\.$/, ` damage${ekMetin}.`) : damageText(dice, tur), damageDice: dice, damageType: tur,
      ...(r?.text ? { rider: r.text } : {}),
      ...(o.menzil ? { ranged: true, range: o.menzil } : { ranged: false, reachFt: im.erisim ?? o.erisim ?? B.erisim }), repeat: rep, _k: k };
  });
  // Yeni imza saldırıları: kurtarma zarlı (nefes, bakış…; Recharge) ve menzilli tek saldırı (Multiattack dışı).
  const yeniSaldiri = (I.yeni ?? []).map((n) => {
    if (n.kind === 'menzil') {
      const dice = zarYaz(Math.max(1, Math.round((vurusBasina - am) / ((n.zar + 1) / 2))), n.zar, am);
      return { atk: { name: n.ad, bonus: T.atk, damage: damageText(dice, n.tur), damageDice: dice, damageType: n.tur, ranged: true, range: n.menzil, repeat: 0 }, n };
    }
    const dice = n.zarN ? `${n.zarN}d${n.zar}` : n.oran ? `${Math.max(1, Math.round((T.tur * n.oran) / ((n.zar + 1) / 2)))}d${n.zar}` : undefined;
    const half = n.half !== false && !!dice;
    const r = n.alan.origin === 'point' ? n.alan.rangeFt : n.alan.sizeFt;
    const kosulTxt = (n.kosul ?? []).map((c) => `the ${c.condition} condition${c.saveEnds ? ' (repeat the save at the end of each turn)' : ' until the end of its next turn'}`).join(', ');
    const atk = { name: n.ad, bonus: 0,
      damage: `${ABIL_EN[n.yetenek]} Saving Throw: DC ${T.dc}, ${alanEn(n.alan)}. Failure: ${dice ? `${avg(dice)} (${dice}) ${EN_TUR(n.tur)} damage` : 'no damage'}${kosulTxt ? ` and ${kosulTxt}` : ''}.${half ? ' Success: Half damage.' : ''}`,
      save: { ability: n.yetenek, dc: T.dc, halfOnSave: half }, ranged: true, range: [r, r], ...(dice ? { damageDice: dice, damageType: n.tur } : {}),
      ...(n.recharge ? { recharge: n.recharge } : {}), repeat: 0, area: n.alan };
    if (n.kosul?.length) riders[n.ad] = { conditions: n.kosul.map((c) => ({ condition: c.condition, owner: 'target', ...(c.saveEnds ? { saveEnds: { ability: n.yetenek, dc: T.dc }, maxRounds: c.maxRounds ?? 10, ...(c.eski ? { eski: c.eski } : {}) } : { end: c.end ?? 'turnEnd', rounds: c.rounds ?? 1 }) })), status: 'uygulandı' };
    if (n.a2) a2[n.ad] = n.a2;
    return { atk, n };
  });
  const turHasar = attacks.reduce((t, a) => t + (a.repeat * (avg(a.damageDice) + (a._ekZar ? avg(a._ekZar) : 0))), 0);
  const lr = boss ? y.lr ?? lrOf(y.cr) : 0;
  const yuzucu = !!y.hiz?.yuzme;
  const hiz = y.hiz?.yurume ?? (y.suzulme ? y.hiz.ucma : B.hiz);
  const multi = n > 1;
  const cokluMetin = (dil) => {
    if (y.coklu) return y.coklu[dil];
    const parts = attacks.filter((a) => a.repeat > 0).map((a) => (dil === 'en' ? `${SAYI_EN[a.repeat]} ${a.name} attack${a.repeat > 1 ? 's' : ''}` : `${SAYI_TR[a.repeat]} ${a.name}`));
    return dil === 'en' ? `${kim(y)} makes ${parts.join(' and ')}.` : `${parts.join(' ve ')} saldırısı yapar.`.replace(/^./, (c) => c.toUpperCase());
  };
  // METIN-DUZELT PR B: isabette yakalayan saldırının satırı bunu da söyler (boyut sınırı, kaçış DC, Restrained).
  const BOY_TR = { S: 'Small', M: 'Medium', L: 'Large', H: 'Huge' };
  const tutma = (a, dil) => {
    const g = riders[a.name]?.grapple;
    if (!g) return '';
    const boy = g.maxSize ? BOY_TR[g.maxSize] : '';
    return dil === 'en'
      ? ` ${boy ? `If the target is ${boy} or smaller, it` : 'The target'} has the Grappled condition (escape DC ${g.escapeDc})${g.restrained ? ' and the Restrained condition until the grapple ends' : ''}.`
      : ` ${boy ? `${boy} ya da daha küçük hedef` : 'Hedef'} yakalanır (Grappled, kaçış DC ${g.escapeDc})${g.restrained ? '; tutulurken Restrained olur' : ''}.`;
  };
  // BINEK-DENIZ-HAVA: ek zarlı hücum kartta da yazar.
  const hucum = (a, dil) => {
    const c = riders[a.name]?.charge;
    if (!c || c.prone) return '';
    const x = c.extra[0];
    return dil === 'en' ? ` If it moved ${c.feet}+ feet straight toward the target immediately before the hit, the target takes an extra ${avg(x.dice)} (${x.dice}) ${EN_TUR(x.type)} damage.`
      : ` Hemen önce hedefe doğru düz ${c.feet}+ ft ilerlediyse ayrıca ${x.dice} ${TR_TUR[x.type]} hasar.`;
  };
  // BIYOM-BINEK: yaralı hedefe avantaj ve Bloodied sürünün küçülen ısırığı (SRD Swarm of Piranhas kalıbı).
  const suruAv = (a, dil) => (I.yetenek?.passive?.yarali ? (dil === 'en' ? ' (with Advantage if the target doesn’t have all its Hit Points)' : ' (hedefin canı tam değilse Advantage ile)') : '');
  const suruAz = (a, dil) => {
    const x = riders[a.name]?.replace;
    if (!x) return '';
    return dil === 'en' ? ` If the swarm is Bloodied, the ${EN_TUR(x.type)} damage is ${avg(x.dice)} (${spaced(x.dice)}) instead.` : ` Sürü Bloodied ise ${TR_TUR[x.type]} hasar ${spaced(x.dice)} olur.`;
  };
  const trSaldiri = (a) => (a.ranged
    ? `Menzilli saldırı +${a.bonus}, menzil ${a.range[0]}/${a.range[1]} ft; isabette ${spaced(a.damageDice)} ${TR_TUR[a.damageType]} hasar.`
    : `Yakın dövüş saldırısı +${a.bonus}${suruAv(a, 'tr')}, erişim ${a.reachFt} ft; isabette ${spaced(a.damageDice)} ${TR_TUR[a.damageType]}${a._ek ? `, ayrıca ${a._ek}` : ''} hasar.${tutma(a, 'tr')}${hucum(a, 'tr')}${suruAz(a, 'tr')}`);
  const enSaldiri = (a) => (a.ranged ? `Ranged Attack Roll: +${a.bonus}, range ${a.range[0]}/${a.range[1]} ft. Hit: ${a.damage}` : `Melee Attack Roll: +${a.bonus}${suruAv(a, 'en')}, reach ${a.reachFt} ft. Hit: ${a.damage}${tutma(a, 'en')}${hucum(a, 'en')}${suruAz(a, 'en')}`);
  const efsAtk = attacks.find((a) => !a.ranged) ?? attacks[0];
  const efsTr = y.saldiri[efsAtk._k][1];
  const features = [
    ...(yuzucu ? [['trait', 'Amphibious', 'Hem havada hem suda soluyabilir.', 'It can breathe air and water.']] : []),
    ...(y.ozellik ?? []).map((o) => (o === 'Swarm' && y.suruBoyu ? suruMetni(y.suruBoyu) : OZELLIK[o])),
    ...lavOzelligi(y.id),
    ...(lr ? [['trait', `Legendary Resistance (${lr}/Day)`, `Başarısız olduğu kurtarma zarını başarılı sayar (günde ${lr} kez).`,
      `If ${kim(y, 't')} fails a saving throw, it can choose to succeed instead (${lr}/Day).`, 'legendary-resistance']] : []),
    ...(multi ? [['action', 'Multiattack', cokluMetin('tr'), cokluMetin('en')]] : []),
    ...attacks.map((a) => ['action', a.name, trSaldiri(a), enSaldiri(a)]),
    ...yeniSaldiri.filter((x) => x.n.kind === 'menzil').map((x) => ['action', x.atk.name, trSaldiri(x.atk), enSaldiri(x.atk)]),
    // Kurtarma zarlı imza saldırısının satırı: DC ve zar metne eklenir (açıklama ile veri aynı sayıyı söyler).
    ...(I.calisan ?? []).map((f) => {
      const x = yeniSaldiri.find((y2) => y2.n.kind !== 'menzil' && f[0] === 'action' && f[1].replace(/ \(.*$/, '') === y2.atk.name);
      if (!x) return f;
      const d = x.atk.damageDice;
      return [f[0], f[1], `${f[2]} Kurtarma DC ${x.atk.save.dc}${d ? `; hasar ${spaced(d)}` : ''}.`, `${f[3]} Save DC ${x.atk.save.dc}${d ? `; damage ${avg(d)} (${d})` : ''}.`, ...f.slice(4)];
    }),
    // Görev YAKINDA-SIFIR Tur 7: eskiden "planlı" duran imza özel kuralları (136+, `src/battle/yeniImza.ts`).
    ...(I.calisanEk ?? []),
    ...(boss && !I.efsanevi ? [['legendary', efsAtk.name, `Bir ${efsAtk.name} saldırısı yapar.`, `${kim(y)} makes one ${efsAtk.name} attack.`]] : []),
    ...(boss && I.efsanevi ? I.efsanevi.filter((e) => e.kind === 'strike' && !(I.calisan ?? []).some((f) => f[0] === 'legendary' && f[1] === e.en))
      .map((e) => ['legendary', e.en, `Bir ${e.attack} saldırısı yapar.`, `${kim(y)} makes one ${e.attack} attack.`]) : []),
  ];
  const traits = features.filter((f) => f[0] === 'trait').map((f) => f[1]);
  const kazma = y.hiz?.kazma;
  return {
    y, T, turHasar, lr,
    rec: {
      id: y.id, name: y.en, size: y.size, ac: T.ac, hp: T.hp, speed: hiz, ...(y.hiz?.ucma ? { fly: y.hiz.ucma } : {}), ...(y.suzulme ? { suzulme: { ft: y.suzulme } } : {}), ...(yuzucu ? { swim: y.hiz.yuzme } : {}),
      ...(y.jeton ? { avatar: y.jeton.dosya, jetonOlcek: y.jeton.olcek } : y.jetonOlcek ? { jetonOlcek: y.jetonOlcek } : {}),
      abilities: ab,
      ...(boss ? { saves: Object.fromEntries([y.ana ?? 'str', 'con', 'wis'].map((k) => [k, mod(ab[k]) + pb])) } : {}),
      skills: { perception: mod(ab.wis) + pb, ...(['pusu', 'kacak', 'suru'].includes(y.rol) || y.beceri?.includes('stealth') ? { stealth: mod(ab.dex) + pb } : {}) },
      darkvision: I.darkvision ?? y.karanlikGorus ?? (y.tur === 'humanoid' ? 0 : y.tur === 'aberration' ? 120 : 60),
      cr: String(y.cr), multiattack: multi,
      attacks: [...attacks.map(({ _k, _ek, _ekZar, ...a }) => a), ...yeniSaldiri.map((x) => x.atk)],
      traits: [traits.join(', '), multi ? `Multiattack: ${cokluMetin('en')}` : ''].filter(Boolean).join('. '),
      ...(I.direnc ? { resistances: I.direnc } : {}), ...(I.bagisik ? { immunities: I.bagisik } : {}), ...(I.zayif ? { vulnerabilities: I.zayif } : {}),
      ...(I.pack ? { packTactics: true } : {}),
      ...(I.faz2 ? { faz2: I.faz2 } : I.boluk ? { faz2: { surum: 136, not: I.boluk } } : {}),
      // KOZMIK-BESLI: görseli değişen faz (`FazBlock[]`, 124+).
      ...(I.fazlar ? { fazlar: I.fazlar } : {}),
      ...(I.ozel ? { ozel: I.ozel } : {}),
      ...(Object.keys(riders).length ? { riders } : {}),
      // `unsupported`: srdK19 canavar özelliği ayrıştırıcısının okuduğu iz satırları (durum bağışıklığı, duyular, Magic Resistance) + planlılar.
      unsupported: [
        ...(kazma ? [`Hız: Burrow ${kazma} ft (yalnızca yürüme/uçma kullanılır)`] : []),
        ...(yuzucu ? ['Trait: Amphibious'] : []),
        ...(y.ozellik ?? []).map((o) => `Trait: ${o}`),
        ...(I.durum?.length ? [`Durum bağışıklığı: ${I.durum.join(', ')}`] : []),
        ...Object.entries(I.duyu ?? {}).map(([k, v]) => `Duyu: ${k[0].toUpperCase()}${k.slice(1)} ${v} ft`),
        ...(I.iz ?? []),
      ],
      creatureType: y.tur, kaynak: KAYNAK, imza: 'var',
    },
    dex: { type: y.tur, conditionImmunities: I.durum ?? [], ...(kazma ? { kazma } : {}) },
    features,
    imzaOzet: { calisan: [...(I.calisan ?? []), ...(I.calisanEk ?? [])].map((f) => f[1]) },
    ...(I.kismi ? { kismi: I.kismi } : {}),
    a2, yetenek: I.yetenek, guc: gucYaz(I, attacks.filter((a) => a.repeat > 0), n), tepki: I.tepki,
    ...(boss ? { efsanevi: { uses: y.efsaneviHak ?? 3, srd: I.efsanevi ? `ANLATI-VE-MEKANIK (harita/belgeler/YENI-YARATIK-MEKANIK.md): ${y.efsaneviHak ?? 3} hak, imza eylemleri` : 'KESIM-VE-EKLEME (taban; harita/belgeler/YENI-CANAVARLAR-TASARIM.md §2): 3 hak, ana yakın dövüş saldırısını yineleyen tek eylem',
      actions: I.efsanevi ?? [{ id: slug(efsAtk.name), tr: efsTr, en: efsAtk.name, kind: 'strike', attack: efsAtk.name }] } } : {}),
  };
}

// ------------------------------------------------------------------ çıktı
const GORSEL = JSON.parse(fs.readFileSync(P('data/yeni-canavar-gorsel.json'), 'utf8'));
// ANLATI-VE-MEKANIK 7: ölçüm ayar turu, düğme CR (`data/boss-cr-ayar.json` `kaydir`; DENGE-DEVAM ile aynı düğme). Kaydırılan kaydın
// bütün değerleri yeni CR'nin eğrisinden; sabit sayılı kayıt (Gonca-i Bükrek) kaydırılmaz.
const DEFS = YARATIKLAR.map((y) => kayit(AYAR[y.id] && !y.sabit ? { ...y, cr: y.cr + AYAR[y.id] } : y));
for (const d of DEFS) {
  const g = GORSEL.yaratik?.[d.y.id];
  if (!g) { console.warn(`görsel yok: ${d.y.id}`); continue; }
  if (!d.rec.avatar && fs.existsSync(P(`public/${g.dosya}`))) d.rec.avatar = g.dosya;
  // BIYOM-BINEK: binici üstündeyken çizilen eyerli görsel (yalnız görünüm).
  if (g.eyerli) d.rec.eyerli = g.eyerli;
}
const ids = new Set(DEFS.map((d) => d.y.id));
const ours = (id) => ids.has(id);

// Görünümler (Dungeondex vitrini): ilk savaş görünümü kaydın görseli; ikinci görünümler `yeni-canavar-gorsel.json` `ikinci`.
const gorunumler = {};
for (const d of DEFS) {
  const g = GORSEL.yaratik?.[d.y.id];
  if (d.y.gorunum) {
    gorunumler[d.y.id] = d.y.gorunum.map(([id, tr, en, dosya]) => ({ id, ad: { tr, en }, dosya: dosya ?? g.dosya, ...(dosya ? {} : { savas: true }) }));
  } else if (g && d.rec.avatar !== g.dosya) {
    // Gonca-i Bükrek: savaş jetonu baş, Dungeondex vitrini tam boy.
    gorunumler[d.y.id] = [{ id: 'tam', ad: d.y.tekAd ?? { tr: 'Tam boy', en: 'Full body' }, dosya: g.dosya }];
  }
}
const giris = Object.fromEntries(Object.entries(GORSEL.giris ?? {}).filter(([id, v]) => ids.has(id) && fs.existsSync(P(`public/${v.dosya}`))).map(([id, v]) => [id, v.dosya]));

const MONSTER_KEYS = ['id', 'name', 'size', 'ac', 'hp', 'speed', 'fly', 'suzulme', 'swim', 'avatar', 'eyerli', 'jetonOlcek', 'abilities', 'saves', 'skills', 'darkvision', 'cr', 'multiattack',
  'packTactics', 'faz2', 'fazlar', 'ozel', 'attacks', 'traits', 'resistances', 'immunities', 'vulnerabilities', 'unsupported', 'creatureType', 'kaynak', 'riders', 'imza'];
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));

const AILELER = [{ id: 'lava-seadragon', tr: 'Lav Ejderi', en: 'Lava Seadragon', uyeler: ['lava-seadragon-young', 'lava-seadragon', 'lava-seadragon-elder'],
  evre: [{ tr: 'Genç', en: 'Young' }, { tr: 'Yetişkin', en: 'Adult' }, { tr: 'Ulu', en: 'Elder' }] }];

const anlatiOf = (id) => (FUZYON_EK[id] ? { tr: `${ANLATI[id].tr} ${FUZYON_EK_NOT.tr}`, en: `${ANLATI[id].en} ${FUZYON_EK_NOT.en}` } : ANLATI[id]);

const out = {
  _not: 'Görev KESIM-VE-EKLEME A2: yeni yaratıkların taban kayıtları (54; kaynak belge harita/belgeler/YENI-CANAVARLAR-TASARIM.md). `node scripts/yeni-canavarlar.mjs` üretir, elle düzenlenmez. `canavarlar`: Monster biçimi (`kaynak: yeni-1`, `imza: bekliyor`); `loadMonsters` `katalogMonsters` dizisine ekler, Game Master seçicisinde ve Dungeondex\'te görünür. `yer`: tema (grup) ve ortam (harita kimlikleri). `dex`: Dungeondex yan tablosu (tür, kazma). `adlar`: TR/EN ad. `ozellikler`: Dungeondex özellik/eylem listesi. `gorunumler`: Dungeondex vitrin görünümleri (`savas`: savaşta kullanılan). `giris`: boss giriş kartı görseli. `ebeveyn`: füzyon sayılan kayıtlar (FUZYON-EK-4; yalnız etiket ve hikâye) ve ebeveyn adları. `taban`: CR eğrisi değerleri ve rol (2. görevin imza özellikleri DC\'yi buradan alır).',
  canavarlar: DEFS.map((d) => pick(d.rec, MONSTER_KEYS)),
  yer: Object.fromEntries(DEFS.map((d) => [d.y.id, { tema: d.y.tema, ortam: d.y.ortam }])),
  dex: Object.fromEntries(DEFS.map((d) => [d.y.id, d.dex])),
  adlar: Object.fromEntries(DEFS.map((d) => [d.y.id, { tr: d.y.tr, en: d.y.en }])),
  ozellikler: Object.fromEntries(DEFS.map((d) => [d.y.id, d.features.map((f) => ({ anahtar: featKey(d.y.id, f), ad: f[1], tur: f[0] }))])),
  gorunumler,
  giris,
  // BIYOM-BINEK: aynı yaratığın yaş evreleri (füzyon dosyasındaki `aile` ile aynı biçim; düdük penceresi yan yana gösterir).
  aile: AILELER,
  // ANLATI-VE-MEKANIK 6: anlatı metni (Dungeondex kartının açıklaması; tek kaynak scripts/lib/yeni-anlati.mjs).
  // FUZYON-EK-4: füzyon sayılanlarda sonuna köken cümlesi.
  anlati: Object.fromEntries(DEFS.map((d) => [d.y.id, anlatiOf(d.y.id)])),
  // FUZYON-EK-4: füzyon sayılan kayıtlar ve ebeveynleri (yalnız görünüm ve hikâye; `kaynak`, tür ve statlar aynı).
  ebeveyn: Object.fromEntries(DEFS.filter((d) => FUZYON_EK[d.y.id]).map((d) => [d.y.id, FUZYON_EK[d.y.id]])),
  taban: Object.fromEntries(DEFS.map((d) => [d.y.id, { cr: d.y.cr, rol: d.y.rol, ...d.T, turGercek: d.turHasar, ...(d.lr ? { lr: d.lr } : {}) }])),
  // YAKINDA-SIFIR Tur 7: yaklaşık uygulanan imza özellikleri (özellik adı → neden; `src/data/gostermelik.ts` envanterde `kismi`).
  kismi: Object.fromEntries(DEFS.filter((d) => d.kismi).map((d) => [d.y.id, d.kismi])),
};
fs.writeFileSync(P('data/canavarlar-yeni.json'), `${JSON.stringify(out, null, 1)}\n`);
aciklamaYaz(DEFS.map((d) => ({ id: d.y.id, features: d.features })), ours);

// ANLATI-VE-MEKANIK: imza verisi ortak tablolara (yalnız bu kimliklerin satırları silinip yazılır; dosyanın geri kalanı aynı).
// - data/katalog-gucler.json `canavarlar.<id>` (109+ katalog güç katmanı: auralar, pasif, A2 ekleri `ekler`, faz2 eklemeleri, bağlı alan,
//   kuşatma, yakalama sınırı). `scripts/katalog-gucler.py` yeniden çalışınca `canavarlar-yeni.json` `gucler` tablosundan birleştirir.
// - data/canavar-yetenekleri.json `<id>` (srdK19 canavar yetenekleri ve pasifleri).
// - data/monster-reactions.json `monsters.<id>` (tepkiler).
const gucler = {};
for (const d of DEFS) {
  const g = { ...(d.guc ?? {}), ...(Object.keys(d.a2).length ? { ekler: d.a2 } : {}) };
  if (Object.keys(g).length) gucler[d.y.id] = g;
}
out.gucler = gucler;
fs.writeFileSync(P('data/canavarlar-yeni.json'), `${JSON.stringify(out, null, 1)}\n`);
{
  const f = P('data/katalog-gucler.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.canavarlar = { ...Object.fromEntries(Object.entries(j.canavarlar).filter(([k]) => !ours(k))), ...gucler };
  fs.writeFileSync(f, JSON.stringify(j, null, 1));
}
{
  const f = P('data/canavar-yetenekleri.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  const kept = Object.fromEntries(Object.entries(j).filter(([k]) => !ours(k)));
  for (const d of DEFS) if (d.yetenek) kept[d.y.id] = d.yetenek;
  fs.writeFileSync(f, JSON.stringify(kept, null, 1));
}
{
  // El yazımı biçim korunur (tepki başına tek satır): yalnız bu kimliklerin blokları silinip `monsters` sonuna eklenir.
  const f = P('data/monster-reactions.json');
  const lines = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const keep = [];
  for (let n = 0; n < lines.length; n++) {
    const m = /^ {4}"([^"]+)": \[$/.exec(lines[n]);
    if (m && ours(m[1])) { while (n < lines.length && !/^ {4}\],?$/.test(lines[n])) n++; continue; }
    keep.push(lines[n]);
  }
  let txt = keep.join('\n');
  const close = txt.lastIndexOf('\n  }\n}');
  const head = txt.slice(0, close).replace(/,\s*$/, '');
  const rows = DEFS.filter((d) => d.tepki).map((d) => `    "${d.y.id}": [\n${d.tepki.map((r) => `      ${JSON.stringify(r).replace(/":/g, '": ').replace(/,"/g, ', "').replace(/^\{/, '{ ').replace(/\}$/, ' }')}`).join(',\n')}\n    ]`);
  txt = rows.length ? `${head},\n${rows.join(',\n')}${txt.slice(close)}` : `${head}${txt.slice(close)}`;
  JSON.parse(txt);
  fs.writeFileSync(f, txt);
}
const efs = efsaneviYaz(DEFS.map((d) => ({ id: d.y.id, efsanevi: d.efsanevi })), ours);

// Belgenin üretilen bölümü: taban stat tablosu.
const satir = (d) => {
  const R = d.rec;
  const hiz = [...(R.suzulme ? [] : [`${R.speed} ft`]), ...(R.fly ? [`uçma ${R.fly}`] : []), ...(R.swim ? [`yüzme ${R.swim}`] : []), ...(d.dex.kazma ? [`kazma ${d.dex.kazma}`] : [])].join(', ');
  const atk = R.attacks.map((a) => `${a.name} ${a.damageDice}${a.repeat > 1 ? ` ×${a.repeat}` : a.repeat === 0 ? ' (tek)' : ''}`).join('; ');
  return `| ${d.y.id} | ${d.y.en} / ${d.y.tr} | ${ROL_AD[d.y.rol]} | ${d.y.size} | ${d.y.tur} | ${d.y.cr} | ${R.ac} | ${R.hp} | +${d.T.atk} | ${d.T.dc} | ${d.T.tur} / ${d.turHasar} | ${hiz} | ${atk} | ${d.lr || '—'} | ${d.y.tema} |`;
};
belgeBolumu(BELGE, 'yeni-stat', [
  '| kimlik | ad (EN / TR) | rol | boyut | tür | CR | AC | can | saldırı | DC | tur hasarı (eğri / gerçek) | hız | saldırılar | LR | grup |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...DEFS.map(satir),
].join('\n'));

console.log(`KESIM-VE-EKLEME A2: ${DEFS.length} kayıt, ${Object.values(out.ozellikler).flat().length} özellik/eylem, ${efs} efsanevi kayıt, ${Object.keys(gorunumler).length} çok görünümlü, ${Object.keys(giris).length} giriş görseli.`);
if (process.argv.includes('--tablo')) console.table(DEFS.map((d) => ({ id: d.y.id, cr: d.y.cr, ac: d.rec.ac, hp: d.rec.hp, atk: d.T.atk, egri: d.T.tur, gercek: d.turHasar, ab: Object.values(d.rec.abilities).join('/') })));
