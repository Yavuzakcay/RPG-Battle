/**
 * Görev AKIN-20 Aşama 1: `npx vite-node scripts/akin-20.ts [--kuru]` → harita/belgeler/AKIN-20.md.
 * Tek kaynak harita/belgeler/akin-20.json (200 akın, 79 görev; oyun okumaz). Betik önce tabloyu denetler (kapsam, yinelenen
 * liste, tema, artan güç, gerçek yerleşim, su, görev sınırları), sonra belgeyi yazar. Hata varsa çıkış kodu 1.
 * Belge elle düzenlenmez.
 */
import fs from 'node:fs';
import { createMapBattle } from '../src/app/setup';
import { combatantFromMonster } from '../src/battle';
import { swimSpeedAt } from '../src/battle/srdD1';
import { getMonster, katalogMonsters, loadClassData, loadMonsters, monsters } from '../src/data';
import * as i18n from '../src/i18n';
import { crXp } from '../src/journey/encounter';
import { getMap, setVarsayilanIzgara } from '../src/map/maps';
import { seededRng } from '../src/rules/dice';

type Zorluk = 'kolay' | 'normal' | 'zor' | 'kabus';
interface Savas { harita: string; dusmanlar: Record<string, number>; gorev?: string }
interface Akin { biyom: string; bant: number; zorluk: Zorluk; ad: { tr: string; en: string }; tema: string; savaslar: Savas[]; final: string[] }
interface Gorev { harita: string; tur: string; kaynak: 'hazir' | 'yeni'; yz: boolean; ad: { tr: string; en: string } }

const oku = (y: string) => JSON.parse(fs.readFileSync(y, 'utf8'));
const tablo = oku('harita/belgeler/akin-20.json') as { gorevler: Record<string, Gorev>; akinlar: Akin[] };
setVarsayilanIzgara(2);
await Promise.all([loadMonsters(), loadClassData(), i18n.loadTrExtra()]);

// ---------- sabitler ----------
const BIYOMLAR: Record<string, { ad: string; haritalar: string[] }> = {
  orman: { ad: 'Orman', haritalar: ['orman-ork-kampi', 'orman-oduncu-kampi', 'orman', 'orman-heykel-golu', 'orman-kemik-acikligi', 'orman-aciklik'] },
  buzul: { ad: 'Buzul', haritalar: ['buzul-kamp', 'buzul-acik', 'buzul-kayalik', 'buzul-tapinak'] },
  dag: { ad: 'Dağ', haritalar: ['dag-kopru', 'dag-kayalik', 'dag-nobetci', 'dag-arena', 'dag-karakol'] },
  bataklik: { ad: 'Bataklık', haritalar: ['batak-kamp', 'batak-adalar', 'batak-cukur', 'batak-kale'] },
  col: { ad: 'Çöl', haritalar: ['col-vaha', 'col-kanyon-nehri', 'col-gemi-enkazi', 'col-sutun-harabesi', 'col-ejder-mezari'] },
  yeralti: { ad: 'Yeraltı', haritalar: ['derinlikler-magara-karakol', 'yeralti-nehri', 'derinlikler-mantar-magarasi', 'orman-heykel-magarasi', 'derinlikler-lav-salonu', 'derinlikler-buyuk-magara'] },
  volkan: { ad: 'Volkan', haritalar: ['kanyon-koprusu', 'isinlanma-salonu', 'volkanik-demirhane', 'volkan-hazine', 'volkan', 'lav-tapinagi'] },
  kale: { ad: 'Kale', haritalar: ['kale-onu', 'kale-ic-avlu', 'kale-esas-kare', 'kale-esas-altigen', 'kale-taht-salonu'] },
  sehir: { ad: 'Şehir', haritalar: ['taverna', 'kasaba-han', 'kasaba-demirci-tapinak', 'sehir-meydani', 'beyaz-sehir-saray-avlusu'] },
  deniz: { ad: 'Deniz', haritalar: ['gemi', 'deniz-acik', 'ada'] },
};
const BANTLAR = ['1–4', '5–8', '9–12', '13–16', '17–20'];
const ZORLUKLAR: Array<[Zorluk, string]> = [['kolay', 'Kolay'], ['normal', 'Normal'], ['zor', 'Zor'], ['kabus', 'Kâbus']];
const zAd = (z: Zorluk) => ZORLUKLAR.find(([k]) => k === z)?.[1] ?? z;
const TEMA: Record<string, string> = {
  anka: 'Anka ve ateş', asalak: 'Asalaklar', asker: 'Askerler', av: 'Boynuzlu Avcı ve sürüsü', avci: 'Pusucular', barbar: 'Barbarlar ve devler',
  bitki: 'Bitkiler', bocek: 'Dev haşereler', bukrek: 'Bükrekler ve solucanlar', buyucu: 'Büyücüler', cadi: 'Cadılar', camur: 'Çamurlar',
  canavar: 'Yaban canavarları', cuggul: 'Cuggullar', 'deniz-canavari': 'Deniz canavarları', 'deniz-halki': 'Deniz halkı', dev: 'Devler',
  'dev-canavar': 'Dev canavarlar', dinozor: 'Dinozorlar', ejderha: 'Ejderha ve soyu', elemental: 'Elementaller', fare: 'Fareler', fuzyon: 'Füzyon hayvanları',
  gnoll: 'Gnoll sürüsü', goblin: 'Goblinoidler', golem: 'Golemler', golge: 'Gölgeler', hayalet: 'Hayaletler', haydut: 'Haydutlar', hayvan: 'Hayvanlar',
  iblis: 'İblisler', kabus: 'Kâbus', kanatli: 'Kanatlılar', korkuluk: 'Korkuluklar', korsan: 'Korsanlar', kraken: 'Kraken', kult: 'Tarikat', kurt: 'Kurtlar',
  lanetli: 'Lanetliler', likantrop: 'Likantroplar', melek: 'Melekler', mora: 'Mora ve bölüğü', muhur: 'Mühür ruhları', naga: 'Nagalar', olusuz: 'Ölüsüzler',
  orumcek: 'Örümcekler', peri: 'Periler', sapkin: 'Sapkınlar', sfenks: 'Sfenksler', solucan: 'Solucanlar', surungen: 'Sürüngenler', taklit: 'Taklitçiler',
  tas: 'Taş ejderhası hattı', 'tas-laneti': 'Taşa çevirenler', vampir: 'Vampirler', yagma: 'Yağma (canlı eşyalar)',
};
/** Kullanıcının verdiği yerler; özgün final bossu burada yoksa tabloda "öneri" yazılır. */
const KARAR: Record<string, string[]> = {
  orman: ['horned-huntsman', 'walking-grove', 'bone-keeper', 'yar-i-kadim', 'deltawyrm'],
  buzul: ['efsunbaga', 'ice-lurker', 'yeti'],
  dag: ['cursed-gladiator', 'kagit:tarvok'],
  bataklik: ['leech-mother', 'mire-catfish'],
  col: ['gonca-i-bukrek', 'bukrek-yavrusu', 'cursed-king', 'statue-golem'],
  yeralti: ['zulmet', 'bone-serpent'],
  volkan: ['ash-reptile'],
  sehir: ['koro-yi-nisyan', 'cursed-judge', 'cursed-executioner', 'cursed-jailer', 'mora-company', 'han-i-yagma'],
  kale: ['taht-i-yagma', 'cursed-oathbreaker'],
  deniz: ['maelstrom-maw', 'hullworm', 'drowned-crew', 'ocean-nightmare', 'ocean-nightmare-open-sea', 'titan-of-nightmare'],
};
/** Hiçbir akında olmayanlar ve nedeni (kural 4). Burada yazılı olmayan eksik yaratık hatadır. */
const DISARIDA: Record<string, string> = {
  'dragon-of-hexonia-a': 'Kullanıcı kararı: düşman olarak hiç kullanılmaz (yalnız müttefik).',
  'dragon-of-hexonia-b': 'Kullanıcı kararı: düşman olarak hiç kullanılmaz (yalnız müttefik).',
  'ember-egg': 'Kozmik Anka\'nın diriliş yumurtası; savaşta kendisi doğar.',
  'kozmik-anka-savas': 'Kozmik Anka\'nın savaş kopyası.',
  'cekirdek-kulu': 'Yalnız Malek çağırır (Malek Koşusu).',
  'cekirdek-yankisi': 'Yalnız Malek çağırır (Malek Koşusu).',
};
/** Kural 6: yalnız 17–20 Kâbus finali. */
const EN_GUCLULER = ['deltawyrm', 'gammawyrm', 'alphawyrm', 'omegawyrm', 'sigmawyrm', 'kozmik-anka', 'tutsak-dragon', 'gonca-i-bukrek', 'kagit:hex', 'titan-of-nightmare'];
/** Zor finallerden ölçümde %5'in altında kalanlar (DENGE.md: Tarrasque %2, Yavuz %3, Hodbin %4; 20. seviye, 4 kişi). */
const OLCUMDE_COK_ZOR = ['tarrasque', 'kagit:yavuz', 'kagit:hodbin'];
const KAGIT_XP: Record<string, number> = { 'kagit:mora': 33000, 'kagit:tarvok': 41000, 'kagit:hex': 62000 };
/** SRD tablosu CR 30'da biter; üstü için yalnız bu belgenin sıralama değeri. */
const UST_XP: Record<string, number> = { '32': 200000, '35': 300000 };
/** Izgarası hazır olmayan harita (ACIK-DENIZ-DURUM.md): yerleşim denenemez. */
const HARITASIZ = 'deniz-acik';
/** Yalnız yüzen yaratık için haritada en az bu kadar derin su (`w`) altıgeni. */
const SU_ESIGI = 180;
const HEDEF_TURLERI = ['reach', 'retrieve', 'survive', 'destroy', 'protect', 'veya'];

// ---------- adlar ----------
const trAdlar: Record<string, { tr: string; en: string }> = Object.assign({}, ...['yeni', 'cuggul', 'fuzyon', 'cekirdek'].map((f) => oku(`data/canavarlar-${f}.json`).adlar));
const kagit = oku('data/kagit-dusmanlar.json').kagitlar as Record<string, { sheet: { name: string } }>;
const hepsi = [...monsters, ...katalogMonsters];
const byId = new Map(hepsi.map((m) => [m.id, m]));
const EK_AD: Record<string, string> = { 'tutsak-dragon': 'Tutsak Ejderha', 'kozmik-anka': 'Kozmik Anka' };
const ad = (id: string): string => (id.startsWith('kagit:') ? kagit[id.slice(6)]?.sheet.name : EK_AD[id] ?? trAdlar[id]?.tr ?? byId.get(id)?.name) ?? id;
const haritaAd = (id: string) => (id === HARITASIZ ? 'Açık Deniz' : getMap(id).name);
const xp = (id: string) => (id.startsWith('kagit:') ? KAGIT_XP[id] ?? 33000 : UST_XP[byId.get(id)!.cr] ?? crXp(byId.get(id)!.cr));
const toplam = (s: Savas) => Object.entries(s.dusmanlar).reduce((t, [k, n]) => t + xp(k) * n, 0);
const liste = (s: Savas) => Object.entries(s.dusmanlar).map(([k, n]) => (n > 1 ? `${n} ${ad(k)}` : ad(k))).join(', ');
const etiket = (a: Akin) => `${BIYOMLAR[a.biyom]?.ad} ${BANTLAR[a.bant - 1]} ${zAd(a.zorluk)}`;
const finalAd = (a: Akin) => {
  const f = a.savaslar.at(-1)!.dusmanlar;
  return a.final.map((k) => ((f[k] ?? 1) > 1 ? `${f[k]} ${ad(k)}` : ad(k))).join(' + ');
};
const ozgun = (id: string) => id.startsWith('kagit:') || ['yeni-1', 'katalog-1', 'katalog-f2'].includes(String((byId.get(id) as { kaynak?: string })?.kaynak));
const oneri = (a: Akin) => a.final.some((k) => ozgun(k) && !KARAR[a.biyom]?.includes(k));

// ---------- denetim ----------
const hatalar: string[] = [];
const notlar: string[] = [];
const hata = (k: boolean, m: string) => { if (k) hatalar.push(m); };
const A = tablo.akinlar;
const gor = new Map<string, string>();
const kullanilan = new Map<string, number>();
const gorevSay = new Map<string, number>();
let yerlesimDenenen = 0;
const suSayisi = new Map<string, number>();

for (const b of Object.keys(BIYOMLAR)) for (let k = 1; k <= 5; k++) for (const [z] of ZORLUKLAR) {
  hata(A.filter((a) => a.biyom === b && a.bant === k && a.zorluk === z).length !== 1, `Eksik ya da çift hücre: ${b} ${k} ${z}`);
}
for (const a of A) {
  const E = etiket(a);
  const h = a.savaslar.map((s) => s.harita);
  const beklenen = BIYOMLAR[a.biyom]!.haritalar;
  hata([...h].sort().join() !== [...beklenen].sort().join(), `${E}: haritalar biyomunkilerle aynı değil`);
  if (h.at(-1) !== beklenen.at(-1)) notlar.push(`${E}: final ${haritaAd(h.at(-1)!)} haritasında (biyomun finali ${haritaAd(beklenen.at(-1)!)}).`);
  hata(!TEMA[a.tema], `${E}: tema adı yok (${a.tema})`);
  hata(!a.final.every((k) => a.savaslar.at(-1)!.dusmanlar[k]), `${E}: final bossu son savaşta yok`);
  a.savaslar.forEach((s, i) => {
    const anahtar = Object.entries(s.dusmanlar).map(([k, n]) => `${k}:${n}`).sort().join('+');
    hata(gor.has(anahtar), `${E} ${i + 1}. savaş ile ${gor.get(anahtar)} aynı liste: ${anahtar}`);
    gor.set(anahtar, `${E} ${i + 1}. savaş`);
    if (i && toplam(s) <= toplam(a.savaslar[i - 1]!)) {
      if (a.tema === 'kabus') notlar.push(`${E}: ilk iki savaş eşit güçte (kullanıcının verdiği sıra).`);
      else hatalar.push(`${E}: ${i + 1}. savaş öncekinden güçlü değil`);
    }
    for (const [k, n] of Object.entries(s.dusmanlar)) {
      hata(!(k.startsWith('kagit:') ? kagit[k.slice(6)] : byId.has(k)), `${E}: bilinmeyen yaratık ${k}`);
      hata(k.startsWith('kagit:malek'), `${E}: Malek yalnız Malek Koşusu'nda`);
      hata(k.startsWith('dragon-of-hexonia'), `${E}: Dragon of Hexonia düşman olamaz`);
      hata(EN_GUCLULER.includes(k) && !(a.bant === 5 && a.zorluk === 'kabus' && i === h.length - 1), `${E}: ${ad(k)} yalnız 17–20 Kâbus finali`);
      kullanilan.set(k, (kullanilan.get(k) ?? 0) + n);
    }
    // Su: yürüyemeyen yüzücü yalnız derin suyu yeten haritada.
    const suCanlisi = Object.keys(s.dusmanlar).filter((k) => byId.has(k)).filter((k) => { const m = byId.get(k)!; return swimSpeedAt(k) > 0 && m.speed <= 10 && !m.fly; });
    if (s.harita !== HARITASIZ) {
      if (!suSayisi.has(s.harita)) suSayisi.set(s.harita, getMap(s.harita).tiles.flatMap((r) => [...r]).filter((c) => c === 'w').length);
      hata(suCanlisi.length > 0 && suSayisi.get(s.harita)! < SU_ESIGI, `${E} ${haritaAd(s.harita)}: su yetmez (${suCanlisi.join(', ')})`);
      // Gerçek yerleşim: bütün düşmanlar haritaya konabiliyor mu (kâğıt bosslar Medium, denenmez).
      const dusmanlar = Object.entries(s.dusmanlar).filter(([k]) => byId.has(k)).flatMap(([k, n]) => Array.from({ length: n }, (_, j) => combatantFromMonster(getMonster(k), { id: `${k}-${j}`, name: k })));
      const st = createMapBattle(dusmanlar, { mapId: s.harita, variantId: getMap(s.harita).variants[0]!.id, goals: null } as never, seededRng(1)).state;
      const yersiz = Object.values(st.combatants).filter((c) => !c.pos).map((c) => c.name);
      hata(yersiz.length > 0, `${E} ${haritaAd(s.harita)}: yerleşemeyen ${yersiz.join(', ')}`);
      yerlesimDenenen++;
    }
    if (s.gorev) {
      const g = tablo.gorevler[s.gorev];
      hata(!g || g.harita !== s.harita, `${E}: görev haritayla uyuşmuyor (${s.gorev})`);
      hata(i === h.length - 1, `${E}: final savaşında görev var`);
      gorevSay.set(s.gorev, (gorevSay.get(s.gorev) ?? 0) + 1);
    }
  });
  const n = a.savaslar.filter((s) => s.gorev).length;
  if (a.tema === 'kabus') { hata(n !== 0, `${E}: üç savaşı da boss, görev olmaz`); notlar.push(`${E}: görevli savaş yok, çünkü üç savaşı da boss.`); }
  else hata(n < 1 || n > (h.length <= 4 ? 1 : 2), `${E}: görevli savaş sayısı ${n}`);
}
for (const [id, g] of Object.entries(tablo.gorevler)) {
  hata(!HEDEF_TURLERI.includes(g.tur), `Bilinmeyen hedef türü: ${id} ${g.tur}`);
  const n = gorevSay.get(id) ?? 0;
  hata(n < 1 || n > 3, `Görev ${id} ${n} kez`);
  const m = g.harita === HARITASIZ ? null : (getMap(g.harita) as { oneriHedef?: unknown; goals?: unknown });
  hata(g.kaynak === 'hazir' && !(m?.oneriHedef || m?.goals), `${id}: haritada hazır görev yok`);
}
// Tema: biyomda en çok iki kez, farklı bantta, ortak yaratık yok.
for (const b of Object.keys(BIYOMLAR)) for (const t of Object.keys(TEMA)) {
  const L = A.filter((a) => a.biyom === b && a.tema === t);
  hata(L.length > 2, `${b}: ${TEMA[t]} teması ${L.length} kez`);
  if (L.length !== 2) continue;
  hata(L[0]!.bant === L[1]!.bant, `${b}: ${TEMA[t]} aynı bantta iki kez`);
  const [x, y] = L.map((a) => new Set(a.savaslar.flatMap((s) => Object.keys(s.dusmanlar))));
  const ortak = [...x!].filter((k) => y!.has(k));
  hata(ortak.length > 0, `${b}: ${TEMA[t]} iki akında ortak yaratık: ${ortak.join(', ')}`);
}
// Kapsam
const eksik = hepsi.map((m) => m.id).filter((id) => !kullanilan.has(id));
for (const id of eksik) hata(!DISARIDA[id], `Hiçbir akında yok: ${ad(id)} (${id})`);
for (const id of Object.keys(DISARIDA)) hata(kullanilan.has(id), `Dışarıda olmalıydı: ${id}`);
const kagitlar = Object.keys(kagit).filter((k) => !k.startsWith('malek'));
for (const k of kagitlar) hata(!A.some((a) => a.bant === 5 && a.final.includes(`kagit:${k}`)), `Kâğıt boss 17–20 finali değil: ${k}`);
for (const [b, ids] of Object.entries(KARAR)) for (const id of ids) hata(!A.some((a) => a.biyom === b && a.savaslar.some((s) => s.dusmanlar[id])), `Kullanıcının yeri boş: ${id} → ${b}`);

const GRUPLAR: Array<[string, (id: string) => boolean]> = [
  ['SRD canavarları', (id) => !(byId.get(id) as { kaynak?: string }).kaynak],
  ['Cuggullar', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'cuggul'],
  ['Füzyon hayvanları', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'fuzyon'],
  ['Yeni yaratıklar', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'yeni-1'],
  ['Mühür ruhları', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'katalog-1'],
  ['Kadim yaratıklar ve taş ejderhaları', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'katalog-f2'],
  ['Çekirdek birimleri', (id) => (byId.get(id) as { kaynak?: string }).kaynak === 'cekirdek'],
];
const grupSatirlari = GRUPLAR.map(([n, f]) => { const g = hepsi.map((m) => m.id).filter(f); return { n, var: g.filter((id) => kullanilan.has(id)).length, hepsi: g.length }; });
hata(grupSatirlari.reduce((t, g) => t + g.hepsi, 0) !== hepsi.length, 'Kapsam grupları bütün yaratıkları kapsamıyor');
const kagitVar = kagitlar.filter((k) => kullanilan.has(`kagit:${k}`)).length;
const savasSayisi = A.reduce((t, a) => t + a.savaslar.length, 0);
const gorevli = A.reduce((t, a) => t + a.savaslar.filter((s) => s.gorev).length, 0);
const isaretli = A.reduce((t, a) => t + a.savaslar.filter((s) => s.gorev && !tablo.gorevler[s.gorev]!.yz).length, 0);

// ---------- belge ----------
const TUR: Record<string, string> = { reach: 'bir yere ulaş', retrieve: 'eşyayı al', survive: 'dayan', destroy: 'yok et', protect: 'masumu koru', veya: 'ikisinden biri' };
const isaret = (g: Gorev) => (g.yz ? '' : ' ⚠');
const o: string[] = [];
const p = (...s: string[]) => o.push(...s);
p('# AKIN-20: 10 biyom × 5 seviye bandı × 4 zorluk = 200 akın', '',
  '> Aşama 1: yalnız tablo, kullanıcı onayı bekliyor; oyun bu tabloyu okumaz. Bu belge `npx vite-node scripts/akin-20.ts` ile `akin-20.json`\'dan üretilir, elle düzenlenmez.', '',
  '## Nasıl okunur', '',
  '- Düşman listeleri 4 kişilik partiye göredir ve sabittir. Referans seviye bandın Kolay\'da 2., Normal ve Zor\'da 3., Kâbus\'ta 4. seviyesi.',
  '- Savaş sayısı biyomun harita sayısıdır; son savaş hep bosstur. Güç, savaştaki toplam XP ile ölçüldü ve her savaşta artar.',
  '- **öneri**: final bossu bizim yaratığımız ve bu biyoma yerleştirme kararı henüz kullanıcının değil.',
  '- **⚠** (görevde): yapay zekânın iki tarafta da oynayabildiğinden emin değilim. **☠**: neredeyse yenilmez final. 17–20 Kâbus\'un en güçlüleri ile eldeki ölçümde 20. seviye 4 kişilik partinin %5\'ten az kazandığı üç Zor final (Tarrasque %2, Yavuz %3, Hodbin %4).',
  '- SRD canavarlarının ve taş ejderhalarının adları oyundaki gibi İngilizce.',
  '- Denge ölçülmedi. Listeler bugünkü Akın bütçesiyle kuruldu; Kâbus için bugün sayı yok, önerim XP bütçesinin ilk savaşta 1,0, son ara savaşta 1,7, bossta 2,4 katı.', '',
  '### Görev kuralı', '',
  'Görev başarısız olur ama parti ayakta kalırsa akın sürer, yalnız o savaşın ödülü düşer. Parti yenilirse eskisi gibi akın biter. Görevi yazmayan her savaşın hedefi düşmanı yenmektir; bütün düşmanlar ölürse görev tamamlanmamış olsa da savaş kazanılır (motorun bugünkü kuralı).', '');
for (const [b, B] of Object.entries(BIYOMLAR)) {
  p(`## ${B.ad}`, '', `Savaş sırası: ${B.haritalar.map(haritaAd).join(' → ')} (final).`, '');
  p('| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |', '|---|---|---|---|---|---|---|');
  for (const a of A.filter((x) => x.biyom === b)) {
    const g = a.savaslar.flatMap((s, i) => (s.gorev ? [`${i + 1}. savaş: ${tablo.gorevler[s.gorev]!.ad.tr}${isaret(tablo.gorevler[s.gorev]!)}`] : []));
    p(`| ${BANTLAR[a.bant - 1]} | ${zAd(a.zorluk)} | **${a.ad.tr}** / ${a.ad.en} | ${TEMA[a.tema]} | ${a.savaslar.map((s, i) => `${i + 1}. *${haritaAd(s.harita)}*: ${liste(s)}`).join('<br>')} | ${finalAd(a)}${oneri(a) ? ' (öneri)' : ''}${a.final.some((k) => EN_GUCLULER.includes(k) || OLCUMDE_COK_ZOR.includes(k)) ? ' ☠' : ''} | ${g.join('<br>') || '—'} |`);
  }
  p('', `Görevler (${B.ad}):`, '', '| Görev (TR / EN) | Harita | Tür | Kaynak | Yapay zekâ | Kaç akında |', '|---|---|---|---|---|---|');
  for (const [id, g] of Object.entries(tablo.gorevler).filter(([k]) => k.startsWith(`${b}/`))) p(`| ${g.ad.tr} / ${g.ad.en} | ${haritaAd(g.harita)} | ${TUR[g.tur]} | ${g.kaynak === 'hazir' ? 'haritada hazır' : 'yeni'} | ${g.yz ? 'oynar' : '⚠ emin değilim'} | ${gorevSay.get(id)} |`);
  p('');
}
p('## Kapsam raporu', '', `- Akın: ${A.length}, savaş: ${savasSayisi}, yinelenen düşman listesi: 0.`,
  `- Gerçek savaş kurulumuyla yerleşimi denenen savaş: ${yerlesimDenenen}; yerleşemeyen düşman yok. Açık Deniz'in 20 savaşı denenemedi (haritası hazır değil), kâğıt bosslar denemeye girmedi (hepsi tek kişilik, orta boy).`,
  `- Görevli savaş: ${gorevli}; ${Object.keys(tablo.gorevler).length} farklı görev (${Object.values(tablo.gorevler).filter((g) => g.kaynak === 'hazir').length} haritada hazır, ${Object.values(tablo.gorevler).filter((g) => g.kaynak === 'yeni').length} yeni). ⚠ işaretli görevli savaş: ${isaretli}.`, '',
  '| Grup | Tabloda | Toplam |', '|---|---|---|', ...grupSatirlari.map((g) => `| ${g.n} | ${g.var} | ${g.hepsi} |`), `| Kâğıt bosslar (Mora, Tarvok, Hex, 8 iblis, 8 melek) | ${kagitVar} | ${kagitlar.length} |`, '',
  '### Konamayanlar', '', '| Yaratık | Neden |', '|---|---|', ...Object.entries(DISARIDA).map(([id, n]) => `| ${ad(id)} (\`${id}\`) | ${n} |`), '| Malek (yedi hâli) | Yalnız Malek Koşusu\'nda. |', '',
  '### Betiğin notları', '', ...notlar.map((n) => `- ${n}`), '');
p('## Özgün bossların yeri', '', '| Biyom | Kullanıcının kararı | Öneri |', '|---|---|---|');
for (const [b, B] of Object.entries(BIYOMLAR)) {
  const on = [...new Set(A.filter((a) => a.biyom === b).flatMap((a) => a.final).filter((k) => ozgun(k) && !KARAR[b]!.includes(k)))];
  p(`| ${B.ad} | ${KARAR[b]!.map(ad).join('; ')} | ${on.map(ad).join('; ') || '—'} |`);
}
p('', 'Bu tablodaki bosslardan bazıları başka bir akında yardımcı olarak da geçer: Lanetli Gladyatör Şehir\'de, lanetliler Kale\'de Hex\'in maiyetinde, Kemik Yılan Çöl\'de. Ork Borucu Orman\'da, Korkuluk Kale\'den başka Bataklık\'ta, Nazire Çöl\'den başka Kale ve Şehir\'de yardımcıdır.', '',
  '## Onaydan sonra gereken işler', '',
  '1. **Açık Deniz haritası oynanabilir değil.** Izgarası ertelendi, beş kural parçası yapılmadı (`ACIK-DENIZ-DURUM.md`). Deniz\'in 20 akınının 2. savaşı ona bağlı.',
  '2. Su canlıları: otomatik yerleşim, yalnız yüzebilen yaratığı da karaya koyabiliyor (Ada, Güverte, Mielikki Gölü, Kütük Adaları\'nda ölçüldü). Suya yerleştirme gerekir.',
  '3. Ocean-Nightmare Güverte\'ye sığıyor, ama harita seçicinin Gargantuan süzgeci gemiyi reddediyor; bu savaş için istisna gerekir.',
  '4. Görev başarısızlığı: motor bunu bugün savaş yenilgisi sayıyor. "Parti ayaktaysa akın sürer, ödül düşer" kuralı koşu katmanında yazılacak; motor değişmez.',
  '5. Yeni görevlerin yeri (altıgenler, sandık, fıçı) haritanın kendi hedef kaydına eklenecek; ikinci bir liste açılmayacak. Yeni hedef türü gerekmiyor.',
  '6. Masum koruma görevleri (Han İçi, Şehir Meydanı) için Akın savaş kurulumunun masumları da yerleştirmesi gerekir.',
  '7. Kâğıt bossların Akın düşman listesinden kurulması (Malek Koşusu\'ndaki yolla).',
  '8. Kâbus zorluğu, Kale / Şehir / Deniz biyomları, iki akındaki final haritası değişimi (Betiğin notları).',
  '9. Denge ölçümü (`npm run sim:akin`). Liste bandın tek seviyesine göre kurulduğu için en çok 1–4 bandında 1. seviye parti zorlanır.', '');

console.log(`${A.length} akın, ${savasSayisi} savaş, ${yerlesimDenenen} yerleşim denendi, ${gorevli} görevli savaş (${isaretli} ⚠), kapsam ${hepsi.length - eksik.length}/${hepsi.length} + kâğıt ${kagitVar}/${kagitlar.length}`);
for (const n of notlar) console.log('not:', n);
for (const h of hatalar) console.log('HATA:', h);
if (!process.argv.includes('--kuru')) fs.writeFileSync('harita/belgeler/AKIN-20.md', o.join('\n'));
console.log(hatalar.length ? `${hatalar.length} hata` : 'Denetim temiz.');
process.exit(hatalar.length ? 1 : 0);
