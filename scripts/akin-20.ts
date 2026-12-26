/**
 * Görev AKIN-20: `npx vite-node scripts/akin-20.ts [--kuru]` → harita/belgeler/AKIN-20.md. Tek kaynak data/akinlar.json (200 akın;
 * oyun da onu okur) ve haritaların kendi görev kayıtları (`gorevler`, `oneriHedef`). Betik önce tabloyu denetler (kapsam,
 * yinelenen liste, tema, artan güç, gerçek yerleşim, su, görev sınırları), sonra belgeyi yazar. Hata varsa çıkış kodu 1. Belge
 * elle düzenlenmez.
 */
import fs from 'node:fs';
import { createMapBattle } from '../src/app/setup';
import { combatantFromMonster } from '../src/battle';
import { getMonster, katalogMonsters, loadClassData, loadMonsters, monsters } from '../src/data';
import * as i18n from '../src/i18n';
import { AKINLAR, oynananSavaslar, toplamXp, yenilmezMi, type AkinSavasi, type AkinTanimi, type TabloZorluk } from '../src/journey/akinTablo';
import { yalnizYuzer } from '../src/app/akinBattle';
import { getMap, setVarsayilanIzgara, type MapOneri } from '../src/map/maps';
import { seededRng } from '../src/rules/dice';

type Zorluk = TabloZorluk;
type Savas = AkinSavasi;
type Akin = AkinTanimi;

const oku = (y: string) => JSON.parse(fs.readFileSync(y, 'utf8'));
/** Savaşın görevi: haritanın kaydından (`oneri` ya da görev kimliği). */
const gorevi = (s: Savas): MapOneri | undefined => { const m = getMap(s.harita); return s.gorev === 'oneri' ? m.oneriHedef : m.gorevler?.[s.gorev ?? '']; };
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
/** Izgarası hazır olmayan harita (ACIK-DENIZ-DURUM.md): yerleşim denenemez. */
const HARITASIZ = 'deniz-acik';
/** Yalnız yüzen yaratık için haritada en az bu kadar derin su (`w`) altıgeni. */
const SU_ESIGI = 180;

// ---------- adlar ----------
const trAdlar: Record<string, { tr: string; en: string }> = Object.assign({}, ...['yeni', 'cuggul', 'fuzyon', 'cekirdek'].map((f) => oku(`data/canavarlar-${f}.json`).adlar));
const kagit = oku('data/kagit-dusmanlar.json').kagitlar as Record<string, { sheet: { name: string } }>;
const hepsi = [...monsters, ...katalogMonsters];
const byId = new Map(hepsi.map((m) => [m.id, m]));
const EK_AD: Record<string, string> = { 'tutsak-dragon': 'Tutsak Ejderha', 'kozmik-anka': 'Kozmik Anka' };
const ad = (id: string): string => (id.startsWith('kagit:') ? kagit[id.slice(6)]?.sheet.name : EK_AD[id] ?? trAdlar[id]?.tr ?? byId.get(id)?.name) ?? id;
const haritaAd = (id: string) => (id === HARITASIZ ? 'Açık Deniz' : getMap(id).name);
const toplam = (s: Savas) => toplamXp(s.dusmanlar);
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
const A = AKINLAR;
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
  hata(a.savaslar.some((s) => (s.harita === HARITASIZ) !== (s.bekliyor === 'acikDeniz')), `${E}: bekleme işareti yalnız Açık Deniz'de olmalı`);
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
    const suCanlisi = Object.keys(s.dusmanlar).filter(yalnizYuzer);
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
      const g = s.harita === HARITASIZ ? undefined : gorevi(s);
      hata(!g, `${E}: haritada böyle görev yok (${s.harita} ${s.gorev})`);
      hata(i === h.length - 1, `${E}: final savaşında görev var`);
      const kim = `${a.biyom}|${s.harita}|${s.gorev}`;
      gorevSay.set(kim, (gorevSay.get(kim) ?? 0) + 1);
    }
  });
  const n = a.savaslar.filter((s) => s.gorev).length;
  if (a.tema === 'kabus') { hata(n !== 0, `${E}: üç savaşı da boss, görev olmaz`); notlar.push(`${E}: görevli savaş yok, çünkü üç savaşı da boss.`); }
  else hata(n < 1 || n > (h.length <= 4 ? 1 : 2), `${E}: görevli savaş sayısı ${n}`);
}
for (const [kim, n] of gorevSay) hata(n > 3, `Görev ${kim} ${n} kez`);
for (const m of [...new Set(A.flatMap((a) => a.savaslar.map((s) => s.harita)))].filter((x) => x !== HARITASIZ)) for (const id of Object.keys(getMap(m).gorevler ?? {})) hata(![...gorevSay.keys()].some((k) => k.endsWith(`|${m}|${id}`)), `Kullanılmayan görev: ${m} ${id}`);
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
const oynanan = A.flatMap((a) => oynananSavaslar(a));
const oynananIdler = new Set(oynanan.flatMap((s) => Object.keys(s.dusmanlar)));
/** Yalnız bekleyen savaşlarda geçen yaratıklar: harita gelene dek Akın'da çıkmazlar. */
const bekleyenler = [...kullanilan.keys()].filter((id) => !oynananIdler.has(id));
const bekleyenSavas = savasSayisi - oynanan.length;

// ---------- belge ----------
const TUR: Record<string, string> = { reach: 'bir yere ulaş', retrieve: 'eşyayı al', survive: 'dayan', destroy: 'yok et', protect: 'masumu koru', veya: 'ikisinden biri' };
const turu = (g: MapOneri) => { const l = g.goals.list, k = l[0]!.kind; return k === 'defeat' ? 'protect' : g.goals.fail?.some((f) => f.kind === 'civilians') ? 'protect' : k; };
const o: string[] = [];
const p = (...s: string[]) => o.push(...s);
p('# AKIN-20: 10 biyom × 5 seviye bandı × 4 zorluk = 200 akın', '',
  '> Bu belge `npx vite-node scripts/akin-20.ts` ile oyunun okuduğu `data/akinlar.json`\'dan üretilir, elle düzenlenmez.', '',
  '## Nasıl okunur', '',
  '- Düşman listeleri 4 kişilik partiye göredir. Parti sayısı ya da seviyesi farklıysa önce yardımcı sayısı, yetmezse düşmanların canı ölçeklenir; boss hep kalır. Referans seviye bandın Kolay\'da 2., Normal ve Zor\'da 3., Kâbus\'ta 4. seviyesi.',
  '- Savaş sayısı biyomun harita sayısıdır; son savaş hep bosstur. Güç, savaştaki toplam XP ile ölçüldü ve her savaşta artar.',
  '- **öneri**: final bossu bizim yaratığımız; yeri önerildi ve onaylandı.',
  '- **☠**: neredeyse yenilmez final. 17–20 Kâbus\'un en güçlüleri ile ölçümde 20. seviye 4 kişilik partinin %5\'ten az kazandığı üç Zor final (Tarrasque %2, Yavuz %3, Hodbin %4).',
  '- **⏸**: haritası hazır olmayan savaş; bugün oynanmaz (`data/akinlar.json` `acik.acikDeniz`).',
  '- SRD canavarlarının ve taş ejderhalarının adları oyundaki gibi İngilizce.',
  '- Denge örneklemi `DENGE.md`\'de; listeler ölçüme göre ayarlanmadı.', '',
  '### Görev kuralı', '',
  'Görev başarısız olur ama parti ayakta kalırsa akın sürer, yalnız o savaşın ödülü düşer. Parti yenilirse eskisi gibi akın biter. Görevi yazmayan her savaşın hedefi düşmanı yenmektir; bütün düşmanlar ölürse savaş kazanılır. O zaman dayanma görevi tamamlanmış sayılır; ulaşma, taşıma ya da yok etme yapılmadıysa yalnız görev payı (ödül teklifindeki ikinci eşya) verilmez. Yok etme görevi en az 3 tur sürer.', '');
for (const [b, B] of Object.entries(BIYOMLAR)) {
  p(`## ${B.ad}`, '', `Savaş sırası: ${B.haritalar.map(haritaAd).join(' → ')} (final).`, '');
  p('| Bant | Zorluk | Akın (TR / EN) | Tema | Savaşlar | Final bossu | Görev |', '|---|---|---|---|---|---|---|');
  for (const a of A.filter((x) => x.biyom === b)) {
    const g = a.savaslar.flatMap((s, i) => (s.gorev ? [`${i + 1}. savaş: ${gorevi(s)!.ad.tr}`] : []));
    p(`| ${BANTLAR[a.bant - 1]} | ${zAd(a.zorluk)} | **${a.ad.tr}** / ${a.ad.en} | ${TEMA[a.tema]} | ${a.savaslar.map((s, i) => `${i + 1}. *${haritaAd(s.harita)}*${s.bekliyor ? ' ⏸' : ''}: ${liste(s)}`).join('<br>')} | ${finalAd(a)}${oneri(a) ? ' (öneri)' : ''}${yenilmezMi(a) ? ' ☠' : ''} | ${g.join('<br>') || '—'} |`);
  }
  p('', `Görevler (${B.ad}):`, '', '| Görev (TR / EN) | Harita | Tür | Kaç akında |', '|---|---|---|---|');
  for (const [kim, n] of gorevSay) {
    const [by, harita, gorev] = kim.split('|') as [string, string, string];
    if (by !== b) continue;
    const g = gorevi({ harita, gorev, dusmanlar: {} })!;
    p(`| ${g.ad.tr} / ${g.ad.en} | ${haritaAd(harita)} | ${TUR[turu(g)]} | ${n} |`);
  }
  p('');
}
p('## Kapsam raporu', '', `- Akın: ${A.length}, savaş: ${savasSayisi}, yinelenen düşman listesi: 0.`,
  `- Bugün oynanan savaş: ${oynanan.length}. Bekleyen: ${bekleyenSavas} (Açık Deniz haritası hazır değil, \`ACIK-DENIZ-DURUM.md\`).`,
  `- Gerçek savaş kurulumuyla yerleşimi denenen savaş: ${yerlesimDenenen}; yerleşemeyen düşman yok (kâğıt bosslar denemeye girmedi: hepsi tek kişilik, orta boy).`,
  `- Görevli savaş: ${gorevli}; ${gorevSay.size} farklı görev.`, '',
  '| Grup | Tabloda | Toplam |', '|---|---|---|', ...grupSatirlari.map((g) => `| ${g.n} | ${g.var} | ${g.hepsi} |`), `| Kâğıt bosslar (Mora, Tarvok, Hex, 8 iblis, 8 melek) | ${kagitVar} | ${kagitlar.length} |`, '',
  '### Konamayanlar', '', '| Yaratık | Neden |', '|---|---|', ...Object.entries(DISARIDA).map(([id, n]) => `| ${ad(id)} (\`${id}\`) | ${n} |`), '| Malek (yedi hâli) | Yalnız Malek Koşusu\'nda. |', '',
  '### Yalnız Açık Deniz\'de geçenler', '', `Harita gelene dek Akın\'da çıkmazlar (${bekleyenler.length}): ${bekleyenler.map(ad).join(', ')}.`, '',
  '### Betiğin notları', '', ...notlar.map((n) => `- ${n}`), '');
p('## Özgün bossların yeri', '', '| Biyom | Kullanıcının kararı | Öneri |', '|---|---|---|');
for (const [b, B] of Object.entries(BIYOMLAR)) {
  const on = [...new Set(A.filter((a) => a.biyom === b).flatMap((a) => a.final).filter((k) => ozgun(k) && !KARAR[b]!.includes(k)))];
  p(`| ${B.ad} | ${KARAR[b]!.map(ad).join('; ')} | ${on.map(ad).join('; ') || '—'} |`);
}
p('', 'Bu tablodaki bosslardan bazıları başka bir akında yardımcı olarak da geçer: Lanetli Gladyatör Şehir\'de, lanetliler Kale\'de Hex\'in maiyetinde, Kemik Yılan Çöl\'de. Ork Borucu Orman\'da, Korkuluk Kale\'den başka Bataklık\'ta, Nazire Çöl\'den başka Kale ve Şehir\'de yardımcıdır.', '');

console.log(`${A.length} akın, ${savasSayisi} savaş, ${yerlesimDenenen} yerleşim denendi, ${gorevli} görevli savaş, ${bekleyenSavas} bekleyen, kapsam ${hepsi.length - eksik.length}/${hepsi.length} + kâğıt ${kagitVar}/${kagitlar.length}`);
console.log(`Yalnız Açık Deniz: ${bekleyenler.map(ad).join(', ')}`);
for (const n of notlar) console.log('not:', n);
for (const h of hatalar) console.log('HATA:', h);
if (!process.argv.includes('--kuru')) fs.writeFileSync('harita/belgeler/AKIN-20.md', o.join('\n'));
console.log(hatalar.length ? `${hatalar.length} hata` : 'Denetim temiz.');
process.exit(hatalar.length ? 1 : 0);
