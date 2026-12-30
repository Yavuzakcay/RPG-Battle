// Görev KESIM-VE-EKLEME B, FUZYON-50 ve FUZYON-56: füzyon hayvanların taban kaydı (26 + 20 + 6 + BINEK-DENIZ-HAVA 3 + BIYOM-BINEK 5), iki ebeveynden (kural `src/rules/fuzyon.ts`; elle sayı yok).
//   npx vite-node scripts/fuzyon-canavarlar.ts            → data/canavarlar-fuzyon.json + açıklamalar (TR/EN) + belge bölümü
//   npx vite-node scripts/fuzyon-canavarlar.ts -- --tablo → yalnız tabloyu yazdırır
// Ebeveyn adları SRD 5.2.1 canavar adları; SRD'de olmayan hayvanlar için stat vekili (vekil yalnız sayı/özellik kaynağı, ad olarak geçmez).
// @ts-expect-error: .mjs tablo modülü (tip bildirimi yok)
import { FUZYON_ANLATI, FUZYON_EK_NOT } from './lib/yeni-anlati.mjs';
import fs from 'node:fs';
// @ts-expect-error: .mjs modülü (tip bildirimi yok)
import { lavOzelligi } from './lib/lav-ozelligi.mjs';
import { P, aciklamaYaz, belgeBolumu, featKey } from './lib/katalog-cikti.mjs';
import type { CreatureSize, Monster } from '../src/data/types';
import { fuzyonUret, type FuzyonBoyut, type FuzyonIstisna, type FuzyonEbeveyn, type FuzyonSonuc } from '../src/rules/fuzyon';

type Ebeveyn = string | { id: string; tr: string; en: string; ucmaYok?: boolean; yalnizStat?: boolean };
/** `boyut`: FUZYON-50 kayıtlarında boyut kuralı (yoksa büyük olan); `yeni`: FUZYON-50 (anlatıya Kara Malek köken cümlesi). */
interface Tanim { id: string; en: string; tr: string; a: Ebeveyn; b: Ebeveyn; boyut?: FuzyonBoyut; yeni?: true; istisna?: FuzyonIstisna;
  /** FUZYON-56: ebeveyn ortamlarına eklenen haritalar. */
  ortamEk?: string[];
  /** BINEK-DENIZ-HAVA: binek bağı: `data/katalog-gucler.json` `ozel.binekBag` kaydı + kart metni (özellik). */
  bag?: { kayit: { name: string; etki: Record<string, unknown>; binekEylemi?: string }; en: string; metin: { tr: string; en: string } };
  /** FUZYON-56: ebeveynden gelmeyen imza güç: `data/canavar-yetenekleri.json` `abilities` kaydı + kart metni. */
  guc?: Array<{ kayit: { id: string; en: string; tr: string; cost: 'action' } & Record<string, unknown>; metin: { tr: string; en: string } }> }

/**
 * Vekiller (görevin seçtirdiği dördü raporda gerekçeli; DECISIONS.md KESIM-VE-EKLEME):
 * - Altın köpek → Mastiff (görev).
 * - Kivi → Owl: Tiny, gece avlanan, orman tabanı kuşu; kivinin gece yaşamına en yakın kuş kaydı (uçma hızı ve uçuşa bağlı Flyby alınmaz).
 * - Penguen → Crab: Tiny, kıyıda yürüyüp suda yüzen (Amphibious, yüzme 20 ft); yüzen kuş kaydı yok, deniz kıyısı yaşamına en yakın küçük Beast.
 * - Yunus → Reef Shark: Medium, hızlı yüzen sürü avcısı (Pack Tactics, yüzme 30 ft).
 * - Fener balığı → Piranha: Tiny yırtıcı balık, karanlık görüş 60 ft (karanlık derin suda av), yüzme 40 ft.
 */
const VEKIL = {
  altinKopek: { id: 'mastiff', tr: 'Altın köpek', en: 'Golden dog' },
  kivi: { id: 'owl', tr: 'Kivi', en: 'Kiwi', ucmaYok: true },
  penguen: { id: 'crab', tr: 'Penguen', en: 'Penguin' },
  yunus: { id: 'reef-shark', tr: 'Yunus', en: 'Dolphin' },
  fenerBaligi: { id: 'piranha', tr: 'Fener balığı', en: 'Anglerfish' },
} as const;

/**
 * Görev FUZYON-50 vekilleri. Kural: her SRD yaratığı en çok bir füzyonun ebeveyni (ilk 30 füzyonla birlikte). Kullanılmamış SRD
 * Beast'leri 31 (sürüler hariç) ve 20 füzyon 40 ebeveyn istediği için, uygun Beast kalmayan yerde hayvan biçimli SRD yaratığı
 * (Monstrosity/Celestial/Fey: Axe Beak, Giant Owl, Giant Eagle, Giant Vulture, Pegasus, Hippogriff, Blink Dog, Worg, Giant Elk,
 * Flying Snake, Stirge) vekil; füzyonun türü yine Beast. Gerekçeler DECISIONS.md FUZYON-50; "zayıf" işaretliler kullanıcı onayı bekler.
 * Vekil yalnız sayı/özellik kaynağı, Dungeondex'te gerçek hayvanın adı yazar.
 */
const V50 = {
  karinca: { id: 'giant-wasp', tr: 'Karınca', en: 'Ant', ucmaYok: true }, // böcek; kanatsız (uçma ve Flyby yok)
  zebra: { id: 'pony', tr: 'Zebra', en: 'Zebra' }, // at soyundan orta boy otçul
  beyazKaplan: { id: 'lion', tr: 'Beyaz kaplan', en: 'White tiger' }, // Tiger (Dikenli Kaplan) ve Saber-Toothed Tiger kullanıldı
  timsah: { id: 'constrictor-snake', tr: 'Timsah', en: 'Crocodile' }, // Crocodile ve Giant Crocodile kullanıldı; iri, yüzen sürüngen
  ornitorenk: { id: 'venomous-snake', tr: 'Ornitorenk', en: 'Platypus' }, // küçük, yüzen, zehirli
  inek: { id: 'draft-horse', tr: 'İnek', en: 'Cow' }, // SRD'de sığır yok; iri çiftlik otçulu
  // FUZYON-50 ek (kullanıcı, 2026-12-21): çizimde kanat yok, uçma (ve Flyby) alınmaz.
  flamingo: { id: 'pteranodon', tr: 'Flamingo', en: 'Flamingo', ucmaYok: true }, // uzun gagalı, sığ suda avlanan
  zurafa: { id: 'giant-elk', tr: 'Zürafa', en: 'Giraffe' }, // uzun boylu iri otçul (Celestial)
  angora: { id: 'rat', tr: 'Angora tavşanı', en: 'Angora rabbit' }, // SRD'de tavşan yok; küçük tüylü memeli
  muhabbet: { id: 'hawk', tr: 'Muhabbet kuşu', en: 'Budgie' }, // küçük kuş
  armadillo: { id: 'giant-centipede', tr: 'Armadillo', en: 'Armadillo' }, // zayıf: halkalı zırhlı küçük gövde (Badger/Giant Badger kullanıldı)
  devekusu: { id: 'axe-beak', tr: 'Deve kuşu', en: 'Ostrich' }, // uçamayan iri koşucu kuş (Monstrosity)
  murenPapagan: { id: 'hunter-shark', tr: 'Müren', en: 'Moray eel' }, // iri yırtıcı balık (Water Breathing)
  // Küçük resif balığı. SRD Seahorse'un saldırısı yok (oyun kaydındaki "Vuruş" SRD dışı): yalnız sayılar.
  papaganBaligi: { id: 'seahorse', tr: 'Papağan balığı', en: 'Parrotfish', yalnizStat: true },
  mors: { id: 'plesiosaurus', tr: 'Mors', en: 'Walrus' }, // iri, kıyıya çıkan deniz hayvanı; nefes tutar (Killer Whale İnek Balina'da)
  yak: { id: 'mule', tr: 'Yak', en: 'Yak' }, // dağ yük hayvanı (Beast of Burden)
  tukan: { id: 'giant-owl', tr: 'Tukan', en: 'Toucan', ucmaYok: true }, // iri gagalı orman kuşu; görselde kanat yok (Celestial)
  tapir: { id: 'pegasus', tr: 'Tapir', en: 'Tapir', ucmaYok: true }, // zayıf: atgillerin akrabası; kanatsız (Celestial)
  kapibara: { id: 'giant-weasel', tr: 'Kapibara', en: 'Capybara' }, // orta boy memeli (Giant Rat kullanıldı)
  kaplumbaga: { id: 'giant-crab', tr: 'Bağa kaplumbağası', en: 'Snapping turtle' }, // kabuklu, yüzen, kıskaçlı/çeneli (Archelon kullanıldı)
  olm: { id: 'frog', tr: 'Olm', en: 'Olm' }, // mağara amfibisi
  murenOlm: { id: 'giant-venomous-snake', tr: 'Müren', en: 'Moray eel' }, // uzun gövdeli yüzücü (yüzme 40)
  cita: { id: 'giant-hyena', tr: 'Çita', en: 'Cheetah' }, // zayıf: savanda koşan avcı (Panther, Tiger, Lion kullanıldı)
  katipKusu: { id: 'giant-vulture', tr: 'Kâtip kuşu', en: 'Secretary bird', ucmaYok: true }, // yırtıcı kuş; görselde kanat yok
  kostebek: { id: 'weasel', tr: 'Köstebek', en: 'Mole' }, // küçük, toprakta avlanan memeli (kazma hızlı Badger'lar kullanıldı)
  murekkep: { id: 'giant-constrictor-snake', tr: 'Mürekkep balığı', en: 'Cuttlefish' }, // zayıf: kollarıyla sarılan (ahtapotlar kullanıldı)
  kartal: { id: 'giant-eagle', tr: 'Kartal', en: 'Eagle', ucmaYok: true }, // Eagle (Kanatlı Geyik) kullanıldı; kanatsız (görev)
  kanguru: { id: 'hippogriff', tr: 'Kanguru', en: 'Kangaroo', ucmaYok: true }, // zayıf: iri, iki pençe/tekme saldırısı; uçmaz
  sempanze: { id: 'blink-dog', tr: 'Şempanze', en: 'Chimpanzee' }, // zayıf: zeki, çevik orta boy (Ape, Giant Ape, Baboon kullanıldı)
  kurt: { id: 'worg', tr: 'Kurt', en: 'Wolf' }, // Wolf ve Dire Wolf kullanıldı; iri kurt (Fey)
  koyun: { id: 'deer', tr: 'Koyun', en: 'Sheep' }, // orta boy otçul (Goat ve Giant Goat kullanıldı)
  komodo: { id: 'giant-lizard', tr: 'Komodo ejderi', en: 'Komodo dragon' }, // iri kertenkele
  semender: { id: 'flying-snake', tr: 'Semender', en: 'Salamander', ucmaYok: true }, // zayıf: küçük, yüzen, zehirli; uçmaz; ateş yok
  sivrisinek: { id: 'stirge', tr: 'Sivrisinek', en: 'Mosquito' }, // görev: Stirge'in kan emme kalıbı
  filBoyu: { id: 'ankylosaurus', tr: 'Fil', en: 'Elephant', yalnizStat: true }, // Elephant kullanıldı; Huge kara hayvanı, yalnız sayılar
} as const;

/**
 * FUZYON-56 (kullanıcı kararı): bu altısında "her SRD yaratığı en çok bir füzyonda" kuralı yok, vekil yeniden kullanılır; ebeveyn adında
 * gerçek hayvan yazar.
 */
const V56 = {
  bozAyi: { id: 'brown-bear', tr: 'Boz ayı', en: 'Grizzly bear' },
  panda: { id: 'black-bear', tr: 'Panda', en: 'Panda' }, // tırmanan orman ayısı; yüzme alınmaz (istisna)
  vasak: { id: 'saber-toothed-tiger', tr: 'Vaşak', en: 'Lynx' }, // iri, sıçrayan yaban kedisi (Running Leap, Multiattack)
  sincap: { id: 'giant-weasel', tr: 'Sincap', en: 'Squirrel' }, // çevik, tırmanan küçük memeli
  tavus: { id: 'axe-beak', tr: 'Tavus kuşu', en: 'Peacock' }, // yerde gezen iri kuş
  kugu: { id: 'pteranodon', tr: 'Kuğu', en: 'Swan' }, // kıyıda uçan iri kuş (Flyby)
  kertenkele: { id: 'giant-lizard', tr: 'Kertenkele', en: 'Lizard' }, // Spider Climb
  kelebek: { id: 'giant-wasp', tr: 'Kelebek', en: 'Butterfly', yalnizStat: true }, // uçan böcek; iğnesi alınmaz
  marti: { id: 'pteranodon', tr: 'Martı', en: 'Gull' }, // deniz kıyısında uçup dalan (Flyby)
  papagan: { id: 'eagle', tr: 'Papağan', en: 'Parrot' }, // orman kuşu (Raven'ın Mimicry'si savaş dışı olduğu için seçilmedi)
  esekArisi: { id: 'giant-wasp', tr: 'Eşek arısı', en: 'Wasp' }, // zehirli Sting, Flyby
  ugurBocegi: { id: 'giant-centipede', tr: 'Uğur böceği', en: 'Ladybug', yalnizStat: true }, // kabuklu küçük böcek; yalnız sayılar
} as const;

/** BINEK-DENIZ-HAVA vekilleri (FUZYON-56'daki gibi vekil yeniden kullanılır; sayıların hepsi `istisna`da). */
const V218 = {
  suSamuru: { id: 'giant-weasel', tr: 'Su samuru', en: 'Otter' }, // sansargil
  manta: { id: 'giant-crab', tr: 'Manta vatozu', en: 'Manta ray' }, // hem havada hem suda soluyan deniz hayvanı (Amphibious)
  devKaplumbaga: { id: 'archelon', tr: 'Dev kaplumbağa', en: 'Giant tortoise' }, // Amphibious, Multiattack
  pleziozor: { id: 'plesiosaurus', tr: 'Plesiozor', en: 'Plesiosaur' }, // uzun boyunlu ısırık (10 ft)
  denizKaplumbagasi: { id: 'archelon', tr: 'Deniz kaplumbağası', en: 'Sea turtle' }, // Amphibious, Multiattack
} as const;
/** BIYOM-BINEK vekilleri (vekil yeniden kullanılır; boy, CR, hız ve sayılar `istisna`da). */
const V224 = {
  kangal: { id: 'mastiff', tr: 'Sivas kangalı', en: 'Sivas kangal' }, // iri çoban köpeği
  dagKecisi: { id: 'giant-goat', tr: 'Dağ keçisi', en: 'Mountain goat' }, // tırmanan, tos vuran
  geko: { id: 'giant-lizard', tr: 'Geko', en: 'Gecko' }, // Spider Climb
  miskOkuzu: { id: 'mule', tr: 'Misk öküzü', en: 'Musk ox' }, // yük hayvanı (Beast of Burden)
  pangolin: { id: 'giant-badger', tr: 'Pangolin', en: 'Pangolin' }, // toprakta avlanan, dayanıklı küçük memeli
  oriks: { id: 'elk', tr: 'Oriks', en: 'Oryx' }, // hızlı, boynuzlu otçul (hücum)
  kertenkele: { id: 'giant-lizard', tr: 'Kertenkele', en: 'Lizard' },
} as const;
const BUZUL = ['buzul-kamp', 'buzul-kayalik', 'buzul-acik', 'buzul-tapinak'];
const DAGLIK = ['dag', 'dag-karakol', 'dag-kayalik', 'dag-kopru', 'dag-nobetci'];
const VOLKAN = ['volkan', 'isinlanma-salonu', 'lav-tapinagi', 'kanyon-koprusu', 'volkanik-demirhane', 'derinlikler-lav-salonu'];
const KIYI = ['gemi', 'ada', 'orman-heykel-golu', 'hapishane-iskele'];
/** Mercan Ejderi'nin binici bağı (`src/battle/katalog109Ozel.ts` `mountBondEvents`; `binekEylemi`: `src/battle/binekMb2.ts`). */
const MERCAN_KABUGU: Tanim['bag'] = {
  kayit: { name: 'Mercan Kabuğu', etki: { ac: 2, resist: ['cold'], waterBreathing: true, icon: '🪸' }, binekEylemi: 'Water Jet' }, en: 'Coral Shell',
  metin: {
    tr: 'Mercan Kabuğu. Binicisi sırtındayken +2 AC ve soğuk hasarına direnç kazanır, su altında soluyabilir; inince biter. Binicisi sırtındayken binicisinin turunda bonus eylemle Water Jet kullanabilir; öbür saldırılarını yalnız binicisi yokken yapar.',
    en: 'While a rider is on its back, the rider gains a +2 bonus to AC, has Resistance to Cold damage, and can breathe underwater; this ends when the rider dismounts. While ridden, it can use its Water Jet as a Bonus Action on its rider’s turn; it makes its other attacks only when it has no rider.',
  },
};
/** BINEK-DENIZ-HAVA: Mercan Ejderi'nin üç evresi (tek hayvan, tek çizim): sayılar kullanıcı kararı; evreye göre değişenler parametrede. */
const mercan = (id: string, en: string, tr: string, e: { cr: string; size: CreatureSize; hp: number; ac: number; yuzme: number; yetenek: NonNullable<FuzyonIstisna['yetenek']>;
  bite: string; tail: string; dc: number; zar: string; uzunlukFt: number; jetonOlcek?: number }): Tanim => ({
  id, en, tr, a: V218.pleziozor, b: V218.denizKaplumbagasi, boyut: 'ortalama', yeni: true, ortamEk: KIYI, bag: MERCAN_KABUGU,
  istisna: { cr: e.cr, size: e.size, hp: e.hp, ac: e.ac, hiz: { walk: 30, swim: e.yuzme }, yetenek: e.yetenek, ozellikYok: ['Hold Breath'], ...(e.jetonOlcek ? { jetonOlcek: e.jetonOlcek } : {}),
    saldiri: { 'plesiosaurus:Bite': { ad: 'Bite', zar: e.bite, erisim: 10 }, 'archelon:Bite': { ad: 'Tail', tur: 'bludgeoning', zar: e.tail, erisim: e.size === 'L' ? 5 : 10 } },
    nefes: { ad: 'Water Jet', yetenek: 'dex', dc: e.dc, zar: e.zar, tur: 'bludgeoning', uzunlukFt: e.uzunlukFt, enFt: 5, recharge: 5 } },
});

const TANIMLAR: Tanim[] = [
  { id: 'tuskwolf', en: 'Tuskwolf', tr: 'Azılı Kurt', a: 'wolf', b: 'boar' },
  { id: 'finjaw', en: 'Finjaw', tr: 'Yüzgeçli Timsah', a: 'crocodile', b: 'reef-shark' },
  { id: 'sky-jackal', en: 'Sky Jackal', tr: 'Kanatlı Çakal', a: 'jackal', b: 'blood-hawk' },
  { id: 'stingbadger', en: 'Stingbadger', tr: 'Akrep Porsuk', a: 'giant-badger', b: 'scorpion' },
  { id: 'hornbear', en: 'Hornbear', tr: 'Boynuzlu Ayı', a: 'black-bear', b: 'giant-goat' },
  { id: 'snapjaw', en: 'Snapjaw', tr: 'Kapan Çene', a: 'archelon', b: 'giant-crocodile' },
  { id: 'rat-hyena', en: 'Rat Hyena', tr: 'Sıçan Sırtlan', a: 'hyena', b: 'giant-rat' },
  { id: 'bogmaw', en: 'Bogmaw', tr: 'Batak Ağzı', a: 'hippopotamus', b: 'giant-frog' },
  { id: 'reachhorse', en: 'Reachhorse', tr: 'Kollu Denizatı', a: 'giant-seahorse', b: 'octopus' },
  { id: 'tuskbear', en: 'Tuskbear', tr: 'Mamut Ayı', a: 'mammoth', b: 'brown-bear' },
  { id: 'owlwolf', en: 'Owlwolf', tr: 'Baykuş Kurt', a: 'dire-wolf', b: 'owl' },
  { id: 'skyelk', en: 'Skyelk', tr: 'Kanatlı Geyik', a: 'elk', b: 'eagle' },
  { id: 'hornfang', en: 'Hornfang', tr: 'Boynuzlu Kılıçdiş', a: 'saber-toothed-tiger', b: 'goat' },
  { id: 'burrowboar', en: 'Burrowboar', tr: 'Kazıcı Domuz', a: 'giant-boar', b: 'badger' },
  { id: 'chameleape', en: 'Chameleape', tr: 'Bukalemun Maymun', a: 'ape', b: 'lizard' },
  { id: 'carrion-raptor', en: 'Carrion Raptor', tr: 'Leş Yırtıcısı', a: 'allosaurus', b: 'vulture' },
  { id: 'ravenbaboon', en: 'Ravenbaboon', tr: 'Kuzgun Şebek', a: 'baboon', b: 'raven' },
  { id: 'emberscorp', en: 'Emberscorp', tr: 'Kor Akrep', a: 'giant-scorpion', b: 'giant-fire-beetle' },
  { id: 'silkbat', en: 'Silkbat', tr: 'İp Yarasası', a: 'bat', b: 'spider' },
  { id: 'horned-tyrant', en: 'Horned Tyrant', tr: 'Boynuzlu Tiran', a: 'tyrannosaurus-rex', b: 'triceratops' },
  { id: 'lanternfin', en: 'Lanternfin', tr: 'Fener Yunusu', a: VEKIL.yunus, b: VEKIL.fenerBaligi },
  { id: 'kiwi-camel', en: 'Camel Bird', tr: 'Deve Kuşu', a: 'camel', b: VEKIL.kivi, istisna: { hiz: { walk: 60 } } },
  { id: 'bearhound', en: 'Bearhound', tr: 'Ayı Köpek', a: 'polar-bear', b: VEKIL.altinKopek },
  { id: 'trunk-penguin', en: 'Trunk Penguin', tr: 'Hortumlu Penguen', a: 'elephant', b: VEKIL.penguen },
  { id: 'hornback-ape', en: 'Hornback Ape', tr: 'Gergedan Maymun', a: 'giant-ape', b: 'rhinoceros' },
  { id: 'dusk-panther', en: 'Dusk Panther', tr: 'Yarasa Panter', a: 'panther', b: 'giant-bat' },
  // Görev FUZYON-50: 20 yeni füzyon; boyut ebeveyn ortalaması (Dev Sivrisinek Huge).
  { id: 'ant-zebra', en: 'Ant Zebra', tr: 'Karınca Zebra', a: V50.karinca, b: V50.zebra, boyut: 'ortalama', yeni: true },
  { id: 'web-tiger', en: 'Web Tiger', tr: 'Örümcek Kaplan', a: 'giant-spider', b: V50.beyazKaplan, boyut: 'ortalama', yeni: true },
  { id: 'platypus-croc', en: 'Armored Platypus', tr: 'Zırhlı Ornitorenk', a: V50.timsah, b: V50.ornitorenk, boyut: 'ortalama', yeni: true },
  { id: 'whale-cow', en: 'Whale Cow', tr: 'İnek Balina', a: V50.inek, b: 'killer-whale', boyut: 'ortalama', yeni: true,
    istisna: { size: 'L' } }, // FUZYON-50-BOYUT: çizim ölçeği (inek boyunda yunus gövdesi); statlar ortalama
  { id: 'tentacle-cat', en: 'Tentacle Cat', tr: 'Ahtapot Kedi', a: 'cat', b: 'giant-octopus', boyut: 'ortalama', yeni: true },
  { id: 'flamingo-giraffe', en: 'Flamingo Giraffe', tr: 'Flamingo Zürafa', a: V50.flamingo, b: V50.zurafa, boyut: 'ortalama', yeni: true },
  { id: 'angora-budgie', en: 'Angora Budgie', tr: 'Angora Muhabbet', a: V50.angora, b: V50.muhabbet, boyut: 'ortalama', yeni: true },
  { id: 'armor-ostrich', en: 'Armored Ostrich', tr: 'Zırhlı Deve Kuşu', a: V50.armadillo, b: V50.devekusu, boyut: 'ortalama', yeni: true,
    istisna: { size: 'L' } }, // FUZYON-50-BOYUT: çizim ölçeği (deve kuşu boyu); statlar ortalama
  { id: 'parrot-moray', en: 'Parrot Moray', tr: 'Papağan Müren', a: V50.murenPapagan, b: V50.papaganBaligi, boyut: 'ortalama', yeni: true },
  { id: 'walrus-yak', en: 'Walrus Yak', tr: 'Mors Yak', a: V50.mors, b: V50.yak, boyut: 'ortalama', yeni: true },
  { id: 'toucan-tapir', en: 'Toucan Tapir', tr: 'Tukan Tapir', a: V50.tukan, b: V50.tapir, boyut: 'ortalama', yeni: true },
  { id: 'capy-snapper', en: 'Capy Snapper', tr: 'Kapibara Kaplumbağa', a: V50.kapibara, b: V50.kaplumbaga, boyut: 'ortalama', yeni: true },
  { id: 'olm-moray', en: 'Olm Moray', tr: 'Olm Müren', a: V50.olm, b: V50.murenOlm, boyut: 'ortalama', yeni: true },
  { id: 'cheetah-secretary', en: 'Secretary Cheetah', tr: 'Çita Kâtip', a: V50.cita, b: V50.katipKusu, boyut: 'ortalama', yeni: true,
    istisna: { size: 'M' } }, // FUZYON-50 ek: çizim ölçeği; statlar ortalama
  { id: 'mole-cuttle', en: 'Mole Cuttle', tr: 'Köstebek Mürekkep', a: V50.kostebek, b: V50.murekkep, boyut: 'ortalama', yeni: true },
  { id: 'eagle-horse', en: 'Eagle Horse', tr: 'Kartal At', a: V50.kartal, b: 'warhorse', boyut: 'ortalama', yeni: true },
  { id: 'kanga-chimp', en: 'Kanga Chimp', tr: 'Kanguru Şempanze', a: V50.kanguru, b: V50.sempanze, boyut: 'ortalama', yeni: true,
    // FUZYON-50 ek (kullanıcı kararı): güçlendirme, Medium; Multiattack yumruk + tekme (zar ve bonus ortalamadan).
    istisna: { cr: '1', hp: 38, ac: 13, size: 'M', saldiri: { Rend: { ad: 'Kick', tur: 'bludgeoning' }, Bite: { ad: 'Fist', tur: 'bludgeoning' } } } },
  { id: 'wolf-sheep', en: 'Sheep Wolf', tr: 'Koyun Kurt', a: V50.kurt, b: V50.koyun, boyut: 'ortalama', yeni: true,
    istisna: { size: 'M' } }, // FUZYON-50 ek: çizim ölçeği; statlar ortalama
  { id: 'komodo-salamander', en: 'Komodo Salamander', tr: 'Komodo Semender', a: V50.komodo, b: V50.semender, boyut: 'ortalama', yeni: true },
  { id: 'giant-mosquito', en: 'Giant Mosquito', tr: 'Dev Sivrisinek', a: V50.sivrisinek, b: V50.filBoyu, boyut: 'H', yeni: true,
    // FUZYON-50 ek (kullanıcı kararı): güçlendirme; yapışma kalıbı aynı, saldırı +2, hasar zarı bir kademe yukarı.
    istisna: { cr: '3', hp: 59, ac: 14, bonusEk: 2, zarKademe: 1 } },
  // Görev FUZYON-56: boy ve CR kullanıcı kararı; can, AC, isabet, zar ve hareket istisnada (CR tahmini etiketle aynı).
  { id: 'grizzly-panda', en: 'Grizzly Panda', tr: 'Panda Ayı', a: V56.bozAyi, b: V56.panda, boyut: 'ortalama', yeni: true,
    istisna: { cr: '4', size: 'L', hp: 102, ac: 14, bonusEk: 1, hiz: { swim: 0 },
      saldiri: { Bite: { ad: 'Bite', zar: '2d10' }, Rend: { ad: 'Claws', tur: 'slashing', zar: '3d10' } } } },
  { id: 'squirrel-lynx', en: 'Squirrel Lynx', tr: 'Vaşincap', a: V56.vasak, b: V56.sincap, boyut: 'ortalama', yeni: true,
    istisna: { cr: '2', size: 'L', hp: 68, saldiri: { Rend: { ad: 'Claws', tur: 'slashing', zar: '2d6' }, Bite: { ad: 'Bite', zar: '2d6' } } } },
  { id: 'peaswan', en: 'Peaswan', tr: 'Tavuskuğu', a: V56.tavus, b: V56.kugu, boyut: 'ortalama', yeni: true,
    istisna: { cr: '1', size: 'M', hp: 45, ac: 13, bonusEk: 1, hiz: { swim: 30 },
      saldiri: { Beak: { ad: 'Beak', zar: '2d6' }, Bite: { ad: 'Wing Buffet', tur: 'bludgeoning', zar: '2d8' } } },
    ortamEk: ['gemi', 'ada', 'orman-heykel-golu', 'hapishane-iskele'],
    guc: [{
      kayit: { id: 'dazzling-display', en: 'Dazzling Display', tr: 'Gösterişli Kuyruk', cost: 'action', kind: 'save', save: 'wis', dc: 12, rangeFt: 30,
        conditions: ['Charmed'], noHalf: true, breakOnDamage: true, recharge: 5 },
      metin: {
        tr: 'Recharge 5–6. Kuyruğunu yelpaze gibi açar: 30 ft içinde gördüğü bir yaratık DC 12 WIS kurtarma zarı atar; kaybederse bir sonraki savaş turunun sonuna dek Charmed olur. Hedef hasar alınca etki biter.',
        en: 'Recharge 5–6. It fans out its tail. Wisdom Saving Throw: DC 12, one creature the peaswan can see within 30 feet. Failure: The target has the Charmed condition until the end of the next round. The effect ends early if the target takes damage.',
      },
    }] },
  { id: 'butterlizard', en: 'Butterlizard', tr: 'Kertenkelebek', a: V56.kertenkele, b: V56.kelebek, boyut: 'ortalama', yeni: true,
    istisna: { cr: '1/2', size: 'M', hp: 38, saldiri: { Bite: { ad: 'Bite', zar: '2d8' } } } },
  { id: 'parrot-gull', en: 'Parrot Gull', tr: 'Martağan', a: V56.marti, b: V56.papagan, boyut: 'ortalama', yeni: true,
    istisna: { cr: '1/4', size: 'M', hp: 16, hiz: { swim: 20 }, saldiri: { Bite: { ad: 'Beak', zar: '1d6' }, Talons: { ad: 'Talons', zar: '1d4' } } },
    ortamEk: ['gemi', 'ada', 'orman-heykel-golu', 'hapishane-iskele'] },
  { id: 'unlucky-wasp', en: 'Unlucky Wasp', tr: 'Uğursuz Arı', a: V56.esekArisi, b: V56.ugurBocegi, boyut: 'ortalama', yeni: true,
    istisna: { cr: '1/8', size: 'S', hp: 12, hiz: { climb: 0 }, saldiri: { Sting: { ad: 'Sting', zar: '1', ekZar: '1d6' } } } },
  // Görev BINEK-DENIZ-HAVA: deniz binekleri; boy, CR, can, AC ve hız kullanıcı kararı, isabet ve hasar CR tahmini etiketle aynı çıksın diye.
  { id: 'manta-otter', en: 'Manta Otter', tr: 'Samur Vatoz', a: V218.suSamuru, b: V218.manta, boyut: 'ortalama', yeni: true, ortamEk: KIYI,
    istisna: { cr: '2', size: 'H', hp: 60, ac: 13, multi: true, hiz: { walk: 10, swim: 60, climb: 0 }, yetenek: { str: 17, dex: 16, con: 15 },
      saldiri: { Bite: { ad: 'Bite', zar: '1d10' }, Claw: { ad: 'Tail', tur: 'bludgeoning', zar: '1d8', erisim: 10, eksiz: true } } } },
  { id: 'coral-tortoise', en: 'Coral Tortoise', tr: 'Mercan Kaplumbağası', a: V218.devKaplumbaga, b: 'ankylosaurus', boyut: 'ortalama', yeni: true, ortamEk: KIYI,
    istisna: { cr: '5', size: 'H', hp: 115, ac: 18, hiz: { walk: 30, swim: 40 }, yetenek: { str: 20, dex: 8, con: 18 },
      saldiri: { Bite: { ad: 'Bite', zar: '3d6' }, Tail: { ad: 'Stomp', tur: 'bludgeoning', zar: '2d10', erisim: 5, eksiz: true } } } },
  mercan('coral-seadragon-young', 'Young Coral Seadragon', 'Genç Mercan Ejderi', { cr: '2', size: 'L', hp: 60, ac: 14, yuzme: 40, yetenek: { str: 16, dex: 14, con: 15 },
    bite: '1d10', tail: '1d8', dc: 12, zar: '3d8', uzunlukFt: 30 }),
  mercan('coral-seadragon', 'Coral Seadragon', 'Mercan Ejderi', { cr: '6', size: 'H', hp: 125, ac: 16, yuzme: 60, yetenek: { str: 20, dex: 14, con: 18 },
    bite: '4d8', tail: '3d8', dc: 15, zar: '6d8', uzunlukFt: 60 }),
  mercan('coral-seadragon-elder', 'Elder Coral Seadragon', 'Ulu Mercan Ejderi', { cr: '12', size: 'H', hp: 200, ac: 18, yuzme: 80, yetenek: { str: 26, dex: 14, con: 22 },
    bite: '6d10', tail: '6d8', dc: 18, zar: '10d8', uzunlukFt: 90, jetonOlcek: 2.5 }),
  // Görev BIYOM-BINEK: beş biyom bineği. Kor Oriks ve Bazalt Gergedan lava dayanır (`data/biyom.json` `lav`).
  { id: 'polar-kangal', en: 'Polar Kangal', tr: 'Kutup Kangalı', a: 'polar-bear', b: V224.kangal, boyut: 'ortalama', yeni: true, ortamEk: [...BUZUL, ...DAGLIK],
    istisna: { cr: '2', size: 'L', hp: 60, ac: 13, hiz: { walk: 60, swim: 0 }, yetenek: { str: 18, dex: 14, con: 16 }, saldiri: { Rend: { ad: 'Claw', zar: '1d6' }, Bite: { ad: 'Bite', zar: '1d6' } } } },
  { id: 'crag-goat', en: 'Crag Goat', tr: 'Sarp Keçi', a: V224.dagKecisi, b: V224.geko, boyut: 'ortalama', yeni: true, ortamEk: DAGLIK,
    istisna: { cr: '1', size: 'L', hp: 45, ac: 14, hiz: { walk: 50, climb: 40 }, yetenek: { str: 17, dex: 16, con: 14 }, saldiri: { Ram: { ad: 'Ram', zar: '2d6' }, Bite: { ad: 'Bite', zar: '1d8' } } } },
  { id: 'scaled-ox', en: 'Scaled Ox', tr: 'Pullu Öküz', a: V224.miskOkuzu, b: V224.pangolin, boyut: 'ortalama', yeni: true, ortamEk: [...DAGLIK, ...BUZUL],
    istisna: { cr: '3', size: 'L', hp: 75, ac: 17, hiz: { walk: 30, burrow: 0 }, yetenek: { str: 20, dex: 8, con: 18 }, saldiri: { Hooves: { ad: 'Gore', tur: 'piercing', zar: '2d8' }, Bite: { ad: 'Tail', tur: 'slashing', zar: '1d8' } } } },
  { id: 'basalt-rhino', en: 'Basalt Rhino', tr: 'Bazalt Gergedan', a: 'rhinoceros', b: 'ankylosaurus', boyut: 'ortalama', yeni: true, ortamEk: VOLKAN,
    istisna: { cr: '5', size: 'H', hp: 115, ac: 17, hiz: { walk: 30 }, yetenek: { str: 22, dex: 8, con: 18 }, ozellikEk: [{ ebeveyn: 'mule', ad: 'Beast of Burden' }], bagisik: ['fire'] } },
  { id: 'ember-oryx', en: 'Ember Oryx', tr: 'Kor Oriks', a: V224.oriks, b: V224.kertenkele, boyut: 'ortalama', yeni: true, ortamEk: [...VOLKAN, 'col', 'col-gemi-enkazi', 'col-sutun-harabesi', 'col-vaha', 'col-kanyon-nehri'],
    istisna: { cr: '2', size: 'L', hp: 60, ac: 14, hiz: { walk: 60, climb: 0 }, yetenek: { str: 18, dex: 14, con: 15 }, ozellikYok: ['Spider Climb'], bagisik: ['fire'], saldiri: { Ram: { ad: 'Gore', tur: 'piercing', zar: '2d10' }, Bite: { ad: 'Bite', zar: '1d8' } } } },
];
/** BINEK-DENIZ-HAVA: tek hayvanın evreleri (füzyon sayısında bir; düdük penceresinde yan yana, aile adıyla). */
const AILELER = [{ id: 'coral-seadragon', tr: 'Mercan Ejderi', en: 'Coral Seadragon', uyeler: ['coral-seadragon-young', 'coral-seadragon', 'coral-seadragon-elder'],
  evre: [{ tr: 'Genç', en: 'Young' }, { tr: 'Yetişkin', en: 'Adult' }, { tr: 'Ulu', en: 'Elder' }] }];

// ------------------------------------------------------------------ veri
const oku = <T>(p: string): T => JSON.parse(fs.readFileSync(P(p), 'utf8')) as T;
const MON = oku<Monster[]>('data/monsters.json');
const SRD = oku<{ monsters: Record<string, { speed?: Record<string, number>; senses?: Record<string, number> }> }>('data/srd/monsters.json').monsters;
const RIDERS = oku<{ attacks: Record<string, unknown> }>('data/attack-riders.json').attacks;
const ORTAM = oku<Array<{ id: string; ortam?: string[] }>>('data/monster-ortamlari.json');
const GORSEL = oku<{ fuzyon: Record<string, { dosya: string; eyerli?: string }> }>('data/yeni-canavar-gorsel.json');
const TR = oku<{ canavar: Record<string, string> }>('data/aciklamalar-tr-canavar.json').canavar;
const EN = oku<{ canavar: Record<string, string> }>('data/aciklamalar-en-canavar.json').canavar;

const isaretli = (n: number) => (n < 0 ? `${n}` : `+${n}`);
const slug = (s: string) => s.toLowerCase().replace(/[’']/g, '').replace(/ \(.*$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function ebeveyn(e: Ebeveyn): FuzyonEbeveyn & { vekil?: { tr: string; en: string } } {
  const id = typeof e === 'string' ? e : e.id;
  const m = MON.find((x) => x.id === id);
  if (!m) throw new Error(`ebeveyn yok: ${id}`);
  const s = SRD[id];
  const hiz = { walk: s?.speed?.walk ?? m.speed, ...Object.fromEntries(['swim', 'fly', 'climb', 'burrow'].filter((k) => s?.speed?.[k]).map((k) => [k, s!.speed![k]])) };
  const duyu = { ...(m.darkvision ? { darkvision: m.darkvision } : {}),
    ...Object.fromEntries(['blindsight', 'tremorsense', 'truesight'].filter((k) => s?.senses?.[k]).map((k) => [k, s!.senses![k]])) };
  const ekler = Object.fromEntries(m.attacks.filter((a) => RIDERS[`${id}:${a.name}`]).map((a) => [a.name, RIDERS[`${id}:${a.name}`]]));
  return {
    m, hiz, duyu, ekler, ad: typeof e === 'string' ? m.name : e.en,
    ...(typeof e !== 'string' && 'ucmaYok' in e && e.ucmaYok ? { ucmaYok: true } : {}),
    ...(typeof e !== 'string' && 'yalnizStat' in e && e.yalnizStat ? { yalnizStat: true } : {}),
    ...(typeof e === 'string' ? {} : { vekil: { tr: e.tr, en: e.en } }),
  };
}

// Ebeveyn açıklamasının ek etki kısmı (ilk hasar cümlesinden sonrası) ve bonus parantezi ("(with Advantage …)").
const kalan = (metin: string | undefined, isaret: RegExp) => {
  if (!metin) return '';
  const m = isaret.exec(metin);
  return m ? metin.slice(m.index + m[0].length).trim() : '';
};
/** FUZYON-50: ilk hasar cümlesi "hasar ve …"/"hasarı."/"damage, and …" biçimindeyse (Stirge, Giant Elk) ek kısım; ilk 26'da kullanılmaz (yalnız yeni kayıtlar). */
const kalanYedek = (metin: string | undefined, isaret: RegExp) => {
  const k = kalan(metin, isaret);
  return k ? k[0]!.toUpperCase() + k.slice(1) : '';
};
/** FUZYON-50: ad gönderimi ebeveynin adından çıkmayan ebeveynler (EN "the horse", TR "at"). */
const EN_TAKMA: Record<string, string[]> = { warhorse: ['horse'] };
const TR_TAKMA: Record<string, RegExp> = { warhorse: /(?<!\p{L})at(?!\p{L})/gu };
const parantez = (metin: string | undefined) => /^[^,;(]*\+\d+ (\([^)]*\))/.exec(metin ?? '')?.[1];

/** FUZYON-GOSTERMELIK: oyunda savaş karşılığı olmayan özelliğin açıklamasına eklenen dürüst not. */
const SAVAS_DISI: Record<string, { tr: string; en: string }> = {
  Compression: { tr: 'Savaş dışı: savaşta etkisi yok.', en: 'Out of combat: it has no effect in battle.' },
  Mimicry: { tr: 'Savaş dışı: savaşta etkisi yok.', en: 'Out of combat: it has no effect in battle.' },
  'Beast of Burden': { tr: 'Savaş dışı: savaşta etkisi yok.', en: 'Out of combat: it has no effect in battle.' },
};

/** Koşul tutunca saldırının hasar ifadesinin yerine geçen hasar (`data/attack-riders.json` `replace`). */
interface Kosullu { when: string; dice: string; type: string; feet?: number }
const bosluklu = (d: string) => d.replace(/([+-])/, ' $1 ');
/** Zar ifadesinin SRD yazımındaki ortalaması (aşağı yuvarlanır): "2d8+2" → 11. */
const ortSabit = (d: string) => {
  const m = /^(\d+)d(\d+)([+-]\d+)?$/.exec(d);
  return m ? Math.floor((Number(m[1]) * (Number(m[2]) + 1)) / 2) + Number(m[3] ?? 0) : Number(d);
};
/** Koşulun kart metni; karşılığı olmayan koşulda `undefined` (üretici uyarır, test kırmızı yanar). */
const kosulluHasar = (k: Kosullu, ad: string): { tr: string; en: string } | undefined => ({
  targetBloodied: { tr: 'hedef Bloodied ise', en: 'if the target is Bloodied' },
  charge: { tr: `yaratık hemen önce hedefe doğru düz ${k.feet}+ ft ilerlediyse`, en: `if the ${ad.toLowerCase()} moved ${k.feet}+ feet straight toward the target immediately before the hit` },
} as Record<string, { tr: string; en: string }>)[k.when];

interface Def { t: Tanim; A: ReturnType<typeof ebeveyn>; B: ReturnType<typeof ebeveyn>; s: FuzyonSonuc; features: Array<[string, string, string, string, string?]>; ortam: string[] }

/** Ebeveynin İngilizce açıklamasındaki "the wolf" gibi gönderimler füzyonun adıyla (vekil adı geçmez). */
function enAd(metin: string, e: ReturnType<typeof ebeveyn>, yeni: string): string {
  const parca = e.m.name.split(' ');
  const adlar = [...new Set([e.m.name, parca[0] as string, parca[parca.length - 1] as string].map((x) => x.toLowerCase()))];
  let s = metin;
  for (const a of [...adlar, ...(EN_TAKMA[e.m.id] ?? [])]) s = s.replace(new RegExp(`\\b(the|The) ${a}\\b`, 'g'), `$1 ${yeni.toLowerCase()}`);
  // Füzyonda olmayan saldırıya gönderme (ebeveynin Tail'i) atılır.
  return s.replace(/ and can’t be targeted by the [^.]*’s Tail/, '');
}
/** Türkçe açıklamalardaki hayvan adları (SRD açıklama çevirisinde geçenler) "yaratık" olur (hal ekiyle: yaratığın, yaratığa, yaratığı). */
const TR_HAYVAN = /(?<!\p{L})(yaban domuzu|domuz|kurt|timsah|köpekbalığı|ayı|keçi|baykuş|kartal|maymun|kertenkele|akbaba|kuzgun|akrep|böcek|yarasa|örümcek|deve|fil|gergedan|panter|kaplan|geyik|porsuk|sırtlan|sıçan|kurbağa|su aygırı|ahtapot|denizatı|mamut|dinozor|piranha|yengeç|triceratops|tiranozor)(nın|nin|nun|nün|ın|in|un|ün|ya|ye|yı|yi|a|e|ı|i|u|ü)?(?!\p{L})/giu;
const HAL: Record<string, string> = { nın: 'ın', nin: 'ın', nun: 'ın', nün: 'ın', ın: 'ın', in: 'ın', un: 'ın', ün: 'ın', ya: 'a', ye: 'a', a: 'a', e: 'a', yı: 'ı', yi: 'ı', ı: 'ı', i: 'ı', u: 'ı', ü: 'ı' };
const YARATIK: Record<string, string> = { ın: 'yaratığın', a: 'yaratığa', ı: 'yaratığı' };
/** Füzyonda olmayan saldırıya gönderme (ebeveynin Tail'i) de atılır. */
const trAd = (metin: string, ebeveyn?: string) => metin
  .replace(TR_TAKMA[ebeveyn ?? ''] ?? /(?!)/g, 'yaratık')
  .replace(/(?<!\p{L})(?:worg'un|kırkayağın)/gu, 'bu yaratığın').replace(/(?<!\p{L})(?:Worg'un|Kırkayağın)/gu, 'Yaratığın')
  .replace(/(?<!\p{L})stirge'nin/gu, 'yaratığın').replace(/(?<!\p{L})Stirge'nin/gu, 'Yaratığın')
  .replace(/(?<!\p{L})stirge(?!\p{L})/gu, 'yaratık').replace(/(?<!\p{L})Stirge(?!\p{L})/gu, 'Yaratık')
  .replace(TR_HAYVAN, (_m, _a, ek?: string) => YARATIK[HAL[(ek ?? '').toLowerCase()] ?? ''] ?? 'yaratık')
  .replace(/ ve (?:yaratığın )?Tail saldırısıyla hedeflenemez/, '');

const DEFS: Def[] = TANIMLAR.map((t) => {
  const A = ebeveyn(t.a), B = ebeveyn(t.b);
  const avatar = GORSEL.fuzyon[t.id]?.dosya;
  if (!avatar || !fs.existsSync(P(`public/${avatar}`))) console.warn(`görsel yok: ${t.id}`);
  const eyerli = GORSEL.fuzyon[t.id]?.eyerli;
  const s = fuzyonUret({ id: t.id, name: t.en, avatar, ...(t.boyut ? { boyut: t.boyut } : {}), ...(t.istisna ? { istisna: t.istisna } : {}) }, A, B);
  const features: Def['features'] = [];
  for (const o of s.secim.ozellikler) {
    const k = `${o.ebeveyn}/trait:${slug(o.ad)}`;
    if (!TR[k] || !EN[k]) console.warn(`özellik açıklaması yok: ${k}`);
    const e = o.ebeveyn === A.m.id ? A : o.ebeveyn === B.m.id ? B : ebeveyn(o.ebeveyn);
    const not = SAVAS_DISI[o.ad];
    features.push(['trait', o.ad, trAd(TR[k] ?? '') + (not ? ` ${not.tr}` : ''), enAd(EN[k] ?? '', e, t.en) + (not ? ` ${not.en}` : '')]);
  }
  if (eyerli) s.rec.eyerli = eyerli; // BIYOM-BINEK: binici üstündeyken çizilen görsel
  for (const l of lavOzelligi(t.id) as Array<[string, string, string, string]>) features.push(l);
  if (t.bag) features.push(['trait', t.bag.en, t.bag.metin.tr, t.bag.metin.en]);
  const atk = s.rec.attacks.filter((a) => !a.area);
  if (s.rec.multiattack) {
    features.push(['action', 'Multiattack', `Birer ${atk.map((a) => a.name).join(' ve ')} saldırısı yapar.`,
      `The ${t.en.toLowerCase()} makes one ${atk[0]!.name} attack and one ${atk[1]!.name} attack.`]);
  }
  for (const sa of s.secim.saldirilar) {
    const a = atk.find((x) => x.name === sa.yeniAd)!;
    const k = `${sa.ebeveyn}/action:${slug(sa.ad)}`;
    const e = sa.ebeveyn === A.m.id ? A : B;
    const yedek = t.yeni;
    const eksiz = !!t.istisna?.saldiri?.[sa.ad]?.eksiz;
    const trEk = eksiz ? '' : trAd(kalan(TR[k], /hasar\./) || (yedek ? kalanYedek(TR[k], /hasarı\.|hasar ve /) : ''), sa.ebeveyn);
    const enEk = eksiz ? '' : enAd(kalan(EN[k], /damage\./) || (yedek ? kalanYedek(EN[k], /damage, and / ) : ''), e, t.en);
    const trP = parantez(TR[k]), enP = parantez(EN[k]);
    const zar = a.damageDice!.replace(/([+-])/, ' $1 ');
    const turTr = (x?: string) => ({ acid: 'asit', bludgeoning: 'ezici', cold: 'soğuk', fire: 'ateş', piercing: 'delici', poison: 'zehir', radiant: 'ışıltı', slashing: 'kesici' } as Record<string, string>)[x ?? ''] ?? x;
    const tur = turTr(a.damageType);
    // Ek hasar zarı (motorda `riders.extra`) kartta da yazar (bütün füzyonlar; yalnız metin).
    const ekZar = (s.rec.riders as Record<string, { extra?: Array<{ dice: string; type: string }> }> | undefined)?.[a.name]?.extra ?? [];
    const trZar = ekZar.map((x) => ` ve ${x.dice} ${turTr(x.type)} hasarı`).join('');
    const ortZar = (d: string) => { const [n, y] = d.split('d').map(Number) as [number, number]; return Math.floor((n * (y + 1)) / 2); };
    if (ekZar.length) a.damage = `${a.damage.replace(/\.$/, '')}${ekZar.map((x) => ` plus ${ortZar(x.dice)} (${x.dice}) ${x.type[0]!.toUpperCase()}${x.type.slice(1)} damage`).join('')}.`;
    // Koşullu hasar (motorda `riders.replace`: koşul tutarsa hasar ifadesi değişir) kartta da yazar (bütün füzyonlar; yalnız metin).
    const kosul = (s.rec.riders as Record<string, { replace?: Kosullu }> | undefined)?.[a.name]?.replace;
    const kosulMetni = kosul ? kosulluHasar(kosul, t.en) : undefined;
    if (kosul && !kosulMetni) console.warn(`koşullu hasar metni yok: ${t.id} ${a.name} (${kosul.when})`);
    const trKosul = kosul && kosulMetni ? `, ${kosulMetni.tr} ${bosluklu(kosul.dice)} ${turTr(kosul.type)} hasar` : '';
    if (kosul && kosulMetni) a.damage = `${a.damage.replace(/\.$/, '')}, or ${ortSabit(kosul.dice)} (${bosluklu(kosul.dice)}) ${kosul.type[0]!.toUpperCase()}${kosul.type.slice(1)} damage ${kosulMetni.en}.`;
    const trMetin = a.ranged
      ? `Menzilli saldırı ${isaretli(a.bonus)}${trP ? ` ${trP}` : ''}, menzil ${a.range?.[0]}/${a.range?.[1]} ft; isabette ${zar} ${tur} hasar${trZar}${trKosul}.`
      : `Yakın dövüş saldırısı ${isaretli(a.bonus)}${trP ? ` ${trP}` : ''}, erişim ${a.reachFt} ft; isabette ${zar} ${tur} hasar${trZar}${trKosul}.`;
    if (enEk) a.damage = `${a.damage} ${enEk}`;
    const enMetin = a.ranged
      ? `Ranged Attack Roll: ${isaretli(a.bonus)}${enP ? ` ${enP}` : ''}, range ${a.range?.[0]}/${a.range?.[1]} ft. Hit: ${a.damage}`
      : `Melee Attack Roll: ${isaretli(a.bonus)}${enP ? ` ${enP}` : ''}, reach ${a.reachFt} ft. Hit: ${a.damage}`;
    features.push(['action', a.name, `${trMetin}${trEk ? ` ${trEk}` : ''}`, enMetin, ...(a.name !== sa.ad ? [slug(a.name.replace(/[()]/g, ''))] : [])]);
  }
  // Nefes: Recharge kartın adında, DC ve zar metinde.
  const nf = t.istisna?.nefes;
  if (nf) {
    const a = s.rec.attacks.find((x) => x.area)!;
    features.push(['action', nf.ad, `Recharge ${nf.recharge}–6. Tazyikli Su: ${nf.uzunlukFt} ft uzunluğunda, ${nf.enFt} ft genişliğinde bir çizgideki herkes DC ${nf.dc} ${nf.yetenek.toUpperCase()} kurtarma zarı atar; kaybeden ${nf.zar} ${({ bludgeoning: 'ezici' } as Record<string, string>)[nf.tur] ?? nf.tur} hasar alır, başaran yarısını.`,
      `Recharge ${nf.recharge}–6. ${a.damage}`]);
  }
  for (const g of t.guc ?? []) features.push(['action', g.kayit.en, g.metin.tr, g.metin.en]);
  const ortam = [...new Set([...[A.m.id, B.m.id].flatMap((id) => ORTAM.find((o) => o.id === id)?.ortam ?? []), ...(t.ortamEk ?? [])])];
  return { t, A, B, s, features, ortam };
});

const tablo = DEFS.map(({ t, A, B, s }) => {
  const r = s.rec;
  const ad = (e: Def['A']) => (e.vekil ? `${e.vekil.tr} (vekil ${e.m.name})` : e.m.name);
  const hiz = Object.entries(s.hiz).map(([k, v]) => (k === 'walk' ? `${v}` : `${{ swim: 'yüzme', fly: 'uçma', climb: 'tırmanma', burrow: 'kazma' }[k]} ${v}`)).join(', ');
  const saldiri = r.attacks.map((a) => `${a.name} ${isaretli(a.bonus)} ${a.damageDice}`).join('; ') + (r.multiattack ? ' (Multiattack)' : '');
  return `| ${t.id} | ${t.tr} | ${ad(A)} + ${ad(B)} | ${r.size} | ${r.ac} | ${r.hp} | ${hiz} | ${saldiri} | ${s.secim.ozellikler.map((o) => o.ad).join(', ') || '—'} | ${s.crEtiket} | ${s.crTahmin.cr} |`;
});
const BASLIK = '| kimlik | ad | ebeveynler | boyut | AC | can | hız (ft) | saldırılar | özellikler | CR etiketi | CR tahmini |\n|---|---|---|---|---|---|---|---|---|---|---|';

if (process.argv.includes('--tablo')) {
  console.log(`${BASLIK}\n${tablo.join('\n')}`);
  process.exit(0);
}

// ------------------------------------------------------------------ çıktı
const ids = new Set(DEFS.map((d) => d.t.id));
const ours = (id: string) => ids.has(id);
const KEYS = ['id', 'name', 'size', 'ac', 'hp', 'speed', 'fly', 'swim', 'avatar', 'eyerli', 'jetonOlcek', 'abilities', 'darkvision', 'cr', 'multiattack', 'attacks', 'traits', 'packTactics', 'immunities',
  'unsupported', 'creatureType', 'kaynak', 'riders'] as const;
const pick = (o: Monster) => Object.fromEntries(KEYS.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const cikti = {
  _not: 'Görev KESIM-VE-EKLEME B, FUZYON-50, FUZYON-56, BINEK-DENIZ-HAVA, BIYOM-BINEK: 60 füzyon hayvanın 62 taban kaydı (Mercan Ejderi üç evre, `aile`) (iki ebeveynin ortalaması; kural src/rules/fuzyon.ts, tablo harita/belgeler/YENI-CANAVARLAR-TASARIM.md §5). `npx vite-node scripts/fuzyon-canavarlar.ts` üretir, elle düzenlenmez. `canavarlar`: Monster biçimi (`kaynak: fuzyon`, tür Beast); `loadMonsters` `katalogMonsters` dizisine ekler (SRD listesi 330 kalır; Wild Shape/Polymorph havuzuna bütün Beast kayıtları kural sürümü 123+ girer: src/battle/fuzyonBicim.ts). `kaynak`: iki ebeveynin kimliği (vekilde vekil kaydın kimliği, `vekil` gerçek hayvan adı). `yer`: grup "Füzyon" ve ortam (ebeveyn ortamlarının birleşimi). `dex`: Dungeondex yan tablosu. `adlar`: TR/EN ad. `ebeveyn`: Dungeondex\'te yazan ebeveyn adları. `ozellikler`: Dungeondex özellik/eylem listesi. `cr`: etiket ve CR tahmincisi (data/cr-tahmini.json). `secenek` (FUZYON-50): üretim seçenekleri (boyut kuralı; `ucmaYok`/`yalnizStat` ebeveyn kimlikleri), test aynı seçeneklerle yeniden üretir.',
  canavarlar: DEFS.map((d) => pick(d.s.rec)),
  kaynak: Object.fromEntries(DEFS.map((d) => [d.t.id, [d.A.m.id, d.B.m.id]])),
  vekil: Object.fromEntries(DEFS.filter((d) => d.A.vekil || d.B.vekil).map((d) => [d.t.id, Object.fromEntries([d.A, d.B].filter((e) => e.vekil).map((e) => [e.m.id, e.vekil]))])),
  yer: Object.fromEntries(DEFS.map((d) => [d.t.id, { tema: 'Füzyon', ortam: d.ortam }])),
  dex: Object.fromEntries(DEFS.map((d) => [d.t.id, { type: 'beast', conditionImmunities: [], ...(d.s.hiz.climb ? { tirmanma: d.s.hiz.climb } : {}), ...(d.s.hiz.burrow ? { kazma: d.s.hiz.burrow } : {}) }])),
  adlar: Object.fromEntries(DEFS.map((d) => [d.t.id, { tr: d.t.tr, en: d.t.en }])),
  ebeveyn: Object.fromEntries(DEFS.map((d) => [d.t.id, [d.A, d.B].map((e) => (e.vekil ? { ...e.vekil } : { tr: e.m.name, en: e.m.name }))])),
  // ANLATI-VE-MEKANIK 6: tek cümlelik betimleme (iki ebeveynden ne aldığı + yaşadığı yer; scripts/lib/yeni-anlati.mjs).
  // FUZYON-50: yeni 20 kaydın anlatısının sonunda köken cümlesi (FUZYON-EK-4 ile aynı).
  anlati: Object.fromEntries(DEFS.map((d) => {
    const a = FUZYON_ANLATI[d.t.id as keyof typeof FUZYON_ANLATI] as { tr: string; en: string } | undefined;
    if (!a) console.warn(`anlatı yok: ${d.t.id}`);
    return [d.t.id, a && d.t.yeni ? { tr: `${a.tr} ${FUZYON_EK_NOT.tr}`, en: `${a.en} ${FUZYON_EK_NOT.en}` } : a];
  })),
  ozellikler: Object.fromEntries(DEFS.map((d) => [d.t.id, d.features.map((f) => ({ anahtar: featKey(d.t.id, f), ad: f[1], tur: f[0] }))])),
  aile: AILELER,
  cr: Object.fromEntries(DEFS.map((d) => [d.t.id, { etiket: d.s.crEtiket, tahmin: d.s.crTahmin.cr, savunma: d.s.crTahmin.defensive, saldiri: d.s.crTahmin.offensive }])),
  secenek: Object.fromEntries(DEFS.flatMap((d) => {
    const bay = (k: 'ucmaYok' | 'yalnizStat') => [d.A, d.B].filter((e) => e[k]).map((e) => e.m.id);
    const o = { ...(d.t.boyut ? { boyut: d.t.boyut } : {}), ...(d.t.istisna ? { istisna: d.t.istisna } : {}), ...(d.t.ortamEk ? { ortamEk: d.t.ortamEk } : {}), ...(bay('ucmaYok').length ? { ucmaYok: bay('ucmaYok') } : {}), ...(bay('yalnizStat').length ? { yalnizStat: bay('yalnizStat') } : {}) };
    return Object.keys(o).length ? [[d.t.id, o]] : [];
  })),
};
// BINEK-DENIZ-HAVA: binek bağı `data/katalog-gucler.json`'a (yalnız bu kimlikler; `scripts/katalog-gucler.py` `gucler` tablosundan birleştirir).
const gucler = Object.fromEntries(DEFS.filter((d) => d.t.bag).map((d) => [d.t.id, { ozel: { binekBag: d.t.bag!.kayit } }]));
Object.assign(cikti, { gucler });
{
  const j = oku<{ canavarlar: Record<string, unknown> } & Record<string, unknown>>('data/katalog-gucler.json');
  j.canavarlar = { ...Object.fromEntries(Object.entries(j.canavarlar).filter(([k]) => !ours(k))), ...gucler };
  fs.writeFileSync(P('data/katalog-gucler.json'), JSON.stringify(j, null, 1));
}
fs.writeFileSync(P('data/canavarlar-fuzyon.json'), `${JSON.stringify(cikti, null, 1)}\n`);
aciklamaYaz(DEFS.map((d) => ({ id: d.t.id, features: d.features })), ours);

// Kimliğe bağlı ebeveyn özellikleri (motor canavar kimliğiyle okur): ebeveynin aynı değerleri füzyonun kimliğine yazılır, yeni mekanik yok.
// Bloodied Fury → canavar-yetenekleri `passive.bloodied`; Running Leap → `passive.jump` + ws92 `atlama`; Illumination → ws92 `illumination`.
// Görev FUZYON-GOSTERMELIK: Agile → `passive.traits`; Jumper → Running Leap ile aynı iki yer; saldırının "canı tam değilse avantajlı"
// parantezi → `passive.bloodFrenzy` (tek saldırılı yeni kayıtta) ya da `passive.yarali` (saldırı adıyla, kural sürümü 161+).
// Diğerleri adıyla çalışır (`packTactics`, `unsupported` "Trait: …": Amphibious, Water Breathing, Hold Breath, Spider Climb, Flyby) ya da yalnız metindir.
type Yetenek = Record<string, { passive?: Record<string, unknown> } & Record<string, unknown>>;
const YET = oku<Yetenek>('data/canavar-yetenekleri.json');
const WS = oku<{ illumination: Record<string, number[]>; atlama: Record<string, unknown>; bilesim: Record<string, { en: Record<string, number> }> } & Record<string, unknown>>('data/ws92.json');
const eskiYet = new Set(Object.keys(YET).filter(ours)); // yerinde yenilenir: dosyadaki sıra korunur
for (const id of eskiYet) YET[id] = {};
for (const t of [WS.illumination, WS.atlama, WS.bilesim] as Array<Record<string, unknown>>) for (const id of Object.keys(t)) if (ours(id)) delete t[id];
const MOTOR_AD = new Set(['Pack Tactics', 'Amphibious', 'Water Breathing', 'Hold Breath', 'Spider Climb', 'Flyby']);
// FUZYON-56 eki 2: Wild Shape havuzuna yeni giren füzyonun Multiattack'ı biçimde de kartındaki gibi (saldırıların birer kez); ilk altı
// biçim (`data/fuzyon-bicim.json`) olduğu gibi kalır.
const ILK_BICIM = new Set(oku<{ bicimler: Array<{ id: string }> }>('data/fuzyon-bicim.json').bicimler.map((b) => b.id));
for (const { s } of DEFS) {
  const say = s.rec.attacks.filter((a) => a.repeat);
  if (s.rec.multiattack && say.length > 1 && !ILK_BICIM.has(s.rec.id)) WS.bilesim[s.rec.id] = { en: Object.fromEntries(say.map((a) => [a.name, a.repeat as number])) };
}
const motorlu = new Map<string, string[]>();
const isle = (id: string, ad: string) => motorlu.set(id, [...(motorlu.get(id) ?? []), ad]);
for (const d of DEFS) {
  if (d.t.guc) YET[d.t.id] = { ...(YET[d.t.id] ?? {}), abilities: d.t.guc.map((g) => g.kayit) };
  const pas = (k: string, v: unknown) => { YET[d.t.id] = { ...(YET[d.t.id] ?? {}), passive: { ...(YET[d.t.id]?.passive ?? {}), [k]: v } }; };
  const tek = d.s.secim.saldirilar.length === 1 ? d.s.secim.saldirilar[0] : undefined;
  const yarali = d.s.secim.saldirilar.filter((x) => /doesn’t have all its Hit Points/.test(parantez(EN[`${x.ebeveyn}/action:${slug(x.ad)}`]) ?? '')).map((x) => x.yeniAd);
  if (d.t.yeni && tek && yarali.length) pas('bloodFrenzy', true);
  else if (yarali.length) pas('yarali', yarali); // kural sürümü 161+, yalnız bu adlı saldırı (Fener Yunusu)
  for (const o of d.s.secim.ozellikler) {
    const py = YET[o.ebeveyn]?.passive;
    if (MOTOR_AD.has(o.ad)) isle(d.t.id, o.ad);
    else if (o.ad === 'Bloodied Fury' && py?.bloodied) { pas('bloodied', py.bloodied); isle(d.t.id, o.ad); }
    else if (o.ad === 'Agile' && Array.isArray(py?.traits)) { pas('traits', py.traits); isle(d.t.id, o.ad); }
    else if ((o.ad === 'Running Leap' || o.ad === 'Jumper') && (py?.jump || WS.atlama[o.ebeveyn])) {
      if (py?.jump) pas('jump', py.jump);
      if (WS.atlama[o.ebeveyn]) WS.atlama[d.t.id] = WS.atlama[o.ebeveyn];
      isle(d.t.id, o.ad);
    } else if (o.ad === 'Illumination' && WS.illumination[o.ebeveyn]) { WS.illumination[d.t.id] = WS.illumination[o.ebeveyn]!; isle(d.t.id, o.ad); }
  }
}
for (const id of eskiYet) if (!Object.keys(YET[id]!).length) delete YET[id];
fs.writeFileSync(P('data/canavar-yetenekleri.json'), JSON.stringify(YET, null, 1));

// Saldırıya bağlı ebeveyn etkileri: motor ikisini de `<canavar>:<saldırı>` anahtarıyla okur; seçilen saldırının ebeveyndeki kaydı füzyonun
// kimliğine tek satır olarak yazılır (yeni mekanik yok, dosyanın biçimi korunur). A2 eki (Stirge yapışması, Worg'un avantajı)
// `canavar-ekleri-a2.json`'a, süreli durum (Giant Vulture'ın Gouge'u) `condition-effects.json`'a.
const secilenler = DEFS.flatMap((d) => d.s.secim.saldirilar.map((x) => ({ t: d.t, eb: `${x.ebeveyn}:${x.ad}`, k: `${d.t.id}:${x.yeniAd}`, ad: x.yeniAd })));
const bizimSatir = (l: string) => /^ +"([^":]+):[^"]+": /.test(l) && ours(/^ +"([^":]+):/.exec(l)![1]!);
{
  const yol = P('data/canavar-ekleri-a2.json');
  const ekler = oku<{ ekler: Record<string, { effect?: object }> }>('data/canavar-ekleri-a2.json').ekler;
  let metin = fs.readFileSync(yol, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => !bizimSatir(l)).join('\n');
  metin = metin.replace(/,(\n }\n}\s*)$/, '$1'); // önceki çalıştırmanın satırları silinince kalan virgül
  for (const { t, eb, k, ad } of secilenler) {
    const kaynakEk = ekler[eb];
    if (!kaynakEk) continue;
    const son = metin.lastIndexOf('\n }\n}');
    const kopya = { ...kaynakEk, ...(kaynakEk.effect ? { effect: { ...kaynakEk.effect, name: `${t.en} ${ad}` } } : {}),
      not_: `Görev FUZYON-50: ${eb} ekinin kopyası (scripts/fuzyon-canavarlar.ts yazar).` };
    metin = `${metin.slice(0, son)},\n  ${JSON.stringify(k)}: ${JSON.stringify(kopya)}${metin.slice(son)}`;
  }
  JSON.parse(metin);
  fs.writeFileSync(yol, metin);
}
{
  const yol = P('data/condition-effects.json');
  const satirlar = fs.readFileSync(yol, 'utf8').replace(/\r\n/g, '\n').split('\n').filter((l) => !bizimSatir(l));
  for (const { eb, k } of secilenler) {
    const i = satirlar.findIndex((l) => l.trimStart().startsWith(`${JSON.stringify(eb)}: {`));
    if (i < 0) continue;
    // Ebeveynin satırından önce: son satır olsa bile virgül doğru kalır.
    const l = satirlar[i]!.replace(JSON.stringify(eb), JSON.stringify(k));
    satirlar.splice(i, 0, l.endsWith(',') ? l : `${l},`);
  }
  JSON.parse(satirlar.join('\n'));
  fs.writeFileSync(yol, satirlar.join('\n'));
}
fs.writeFileSync(P('data/ws92.json'), `${JSON.stringify(WS, null, 2)}\n`);
const metinOzellik = DEFS.flatMap((d) => d.s.secim.ozellikler.filter((o) => !(motorlu.get(d.t.id) ?? []).includes(o.ad)).map((o) => `${d.t.id}: ${o.ad}`));
belgeBolumu('harita/belgeler/YENI-CANAVARLAR-TASARIM.md', 'fuzyon-stat',
  `${BASLIK}\n${tablo.join('\n')}\n\nMotorda çalışmayan, yalnız metin olarak duran ebeveyn özellikleri (2. görev): ${metinOzellik.join('; ') || 'yok'}.`);
const uyari = DEFS.filter((d) => d.features.some((f) => !f[2] || !f[3])).map((d) => d.t.id);
console.log(`füzyon: ${DEFS.length} kayıt, ${DEFS.reduce((t, d) => t + d.features.length, 0)} özellik/eylem${uyari.length ? `; açıklaması eksik: ${uyari.join(', ')}` : ''}`);
