// Görev KESIM-VE-EKLEME B: 26 füzyon hayvanın taban kaydı, iki ebeveynden (kural `src/rules/fuzyon.ts`; elle sayı yok).
//   npx vite-node scripts/fuzyon-canavarlar.ts            → data/canavarlar-fuzyon.json + açıklamalar (TR/EN) + belge bölümü
//   npx vite-node scripts/fuzyon-canavarlar.ts -- --tablo → yalnız tabloyu yazdırır
// Ebeveyn adları SRD 5.2.1 canavar adları; SRD'de olmayan hayvanlar için stat vekili (vekil yalnız sayı/özellik kaynağı, ad olarak geçmez).
// @ts-expect-error: .mjs tablo modülü (tip bildirimi yok)
import { FUZYON_ANLATI } from './lib/yeni-anlati.mjs';
import fs from 'node:fs';
import { P, aciklamaYaz, belgeBolumu, featKey } from './lib/katalog-cikti.mjs';
import type { Monster } from '../src/data/types';
import { fuzyonUret, type FuzyonEbeveyn, type FuzyonSonuc } from '../src/rules/fuzyon';

type Ebeveyn = string | { id: string; tr: string; en: string; ucmaYok?: boolean };
interface Tanim { id: string; en: string; tr: string; a: Ebeveyn; b: Ebeveyn }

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
  { id: 'kiwi-camel', en: 'Camel Bird', tr: 'Deve Kuşu', a: 'camel', b: VEKIL.kivi },
  { id: 'bearhound', en: 'Bearhound', tr: 'Ayı Köpek', a: 'polar-bear', b: VEKIL.altinKopek },
  { id: 'trunk-penguin', en: 'Trunk Penguin', tr: 'Hortumlu Penguen', a: 'elephant', b: VEKIL.penguen },
  { id: 'hornback-ape', en: 'Hornback Ape', tr: 'Gergedan Maymun', a: 'giant-ape', b: 'rhinoceros' },
  { id: 'dusk-panther', en: 'Dusk Panther', tr: 'Yarasa Panter', a: 'panther', b: 'giant-bat' },
];

// ------------------------------------------------------------------ veri
const oku = <T>(p: string): T => JSON.parse(fs.readFileSync(P(p), 'utf8')) as T;
const MON = oku<Monster[]>('data/monsters.json');
const SRD = oku<{ monsters: Record<string, { speed?: Record<string, number>; senses?: Record<string, number> }> }>('data/srd/monsters.json').monsters;
const RIDERS = oku<{ attacks: Record<string, unknown> }>('data/attack-riders.json').attacks;
const ORTAM = oku<Array<{ id: string; ortam?: string[] }>>('data/monster-ortamlari.json');
const GORSEL = oku<{ fuzyon: Record<string, { dosya: string }> }>('data/yeni-canavar-gorsel.json');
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
    ...(typeof e === 'string' ? {} : { vekil: { tr: e.tr, en: e.en } }),
  };
}

// Ebeveyn açıklamasının ek etki kısmı (ilk hasar cümlesinden sonrası) ve bonus parantezi ("(with Advantage …)").
const kalan = (metin: string | undefined, isaret: RegExp) => {
  if (!metin) return '';
  const m = isaret.exec(metin);
  return m ? metin.slice(m.index + m[0].length).trim() : '';
};
const parantez = (metin: string | undefined) => /^[^,;(]*\+\d+ (\([^)]*\))/.exec(metin ?? '')?.[1];

interface Def { t: Tanim; A: ReturnType<typeof ebeveyn>; B: ReturnType<typeof ebeveyn>; s: FuzyonSonuc; features: Array<[string, string, string, string, string?]>; ortam: string[] }

/** Ebeveynin İngilizce açıklamasındaki "the wolf" gibi gönderimler füzyonun adıyla (vekil adı geçmez). */
function enAd(metin: string, e: ReturnType<typeof ebeveyn>, yeni: string): string {
  const parca = e.m.name.split(' ');
  const adlar = [...new Set([e.m.name, parca[0] as string, parca[parca.length - 1] as string].map((x) => x.toLowerCase()))];
  let s = metin;
  for (const a of adlar) s = s.replace(new RegExp(`\\b(the|The) ${a}\\b`, 'g'), `$1 ${yeni.toLowerCase()}`);
  // Füzyonda olmayan saldırıya gönderme (ebeveynin Tail'i) atılır.
  return s.replace(/ and can’t be targeted by the [^.]*’s Tail/, '');
}
/** Türkçe açıklamalardaki hayvan adları (SRD açıklama çevirisinde geçenler) "yaratık" olur (hal ekiyle: yaratığın, yaratığa, yaratığı). */
const TR_HAYVAN = /(?<!\p{L})(yaban domuzu|domuz|kurt|timsah|köpekbalığı|ayı|keçi|baykuş|kartal|maymun|kertenkele|akbaba|kuzgun|akrep|böcek|yarasa|örümcek|deve|fil|gergedan|panter|kaplan|geyik|porsuk|sırtlan|sıçan|kurbağa|su aygırı|ahtapot|denizatı|mamut|dinozor|piranha|yengeç|triceratops|tiranozor)(nın|nin|nun|nün|ın|in|un|ün|ya|ye|yı|yi|a|e|ı|i|u|ü)?(?!\p{L})/giu;
const HAL: Record<string, string> = { nın: 'ın', nin: 'ın', nun: 'ın', nün: 'ın', ın: 'ın', in: 'ın', un: 'ın', ün: 'ın', ya: 'a', ye: 'a', a: 'a', e: 'a', yı: 'ı', yi: 'ı', ı: 'ı', i: 'ı', u: 'ı', ü: 'ı' };
const YARATIK: Record<string, string> = { ın: 'yaratığın', a: 'yaratığa', ı: 'yaratığı' };
/** Füzyonda olmayan saldırıya gönderme (ebeveynin Tail'i) de atılır. */
const trAd = (metin: string) => metin
  .replace(TR_HAYVAN, (_m, _a, ek?: string) => YARATIK[HAL[(ek ?? '').toLowerCase()] ?? ''] ?? 'yaratık')
  .replace(/ ve (?:yaratığın )?Tail saldırısıyla hedeflenemez/, '');

const DEFS: Def[] = TANIMLAR.map((t) => {
  const A = ebeveyn(t.a), B = ebeveyn(t.b);
  const avatar = GORSEL.fuzyon[t.id]?.dosya;
  if (!avatar || !fs.existsSync(P(`public/${avatar}`))) console.warn(`görsel yok: ${t.id}`);
  const s = fuzyonUret({ id: t.id, name: t.en, avatar }, A, B);
  const features: Def['features'] = [];
  for (const o of s.secim.ozellikler) {
    const k = `${o.ebeveyn}/trait:${slug(o.ad)}`;
    if (!TR[k] || !EN[k]) console.warn(`özellik açıklaması yok: ${k}`);
    const e = o.ebeveyn === A.m.id ? A : B;
    features.push(['trait', o.ad, trAd(TR[k] ?? ''), enAd(EN[k] ?? '', e, t.en)]);
  }
  const atk = s.rec.attacks;
  if (s.rec.multiattack) {
    features.push(['action', 'Multiattack', `Birer ${atk.map((a) => a.name).join(' ve ')} saldırısı yapar.`,
      `The ${t.en.toLowerCase()} makes one ${atk[0]!.name} attack and one ${atk[1]!.name} attack.`]);
  }
  for (const sa of s.secim.saldirilar) {
    const a = atk.find((x) => x.name === sa.yeniAd)!;
    const k = `${sa.ebeveyn}/action:${slug(sa.ad)}`;
    const e = sa.ebeveyn === A.m.id ? A : B;
    const trEk = trAd(kalan(TR[k], /hasar\./)), enEk = enAd(kalan(EN[k], /damage\./), e, t.en);
    const trP = parantez(TR[k]), enP = parantez(EN[k]);
    const zar = a.damageDice!.replace(/([+-])/, ' $1 ');
    const tur = { acid: 'asit', bludgeoning: 'ezici', cold: 'soğuk', fire: 'ateş', piercing: 'delici', poison: 'zehir', slashing: 'kesici' }[a.damageType ?? ''] ?? a.damageType;
    const trMetin = a.ranged
      ? `Menzilli saldırı ${isaretli(a.bonus)}${trP ? ` ${trP}` : ''}, menzil ${a.range?.[0]}/${a.range?.[1]} ft; isabette ${zar} ${tur} hasar.`
      : `Yakın dövüş saldırısı ${isaretli(a.bonus)}${trP ? ` ${trP}` : ''}, erişim ${a.reachFt} ft; isabette ${zar} ${tur} hasar.`;
    if (enEk) a.damage = `${a.damage} ${enEk}`;
    const enMetin = a.ranged
      ? `Ranged Attack Roll: ${isaretli(a.bonus)}${enP ? ` ${enP}` : ''}, range ${a.range?.[0]}/${a.range?.[1]} ft. Hit: ${a.damage}`
      : `Melee Attack Roll: ${isaretli(a.bonus)}${enP ? ` ${enP}` : ''}, reach ${a.reachFt} ft. Hit: ${a.damage}`;
    features.push(['action', a.name, `${trMetin}${trEk ? ` ${trEk}` : ''}`, enMetin, ...(a.name !== sa.ad ? [slug(a.name.replace(/[()]/g, ''))] : [])]);
  }
  const ortam = [...new Set([A.m.id, B.m.id].flatMap((id) => ORTAM.find((o) => o.id === id)?.ortam ?? []))];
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
const KEYS = ['id', 'name', 'size', 'ac', 'hp', 'speed', 'fly', 'swim', 'avatar', 'abilities', 'darkvision', 'cr', 'multiattack', 'attacks', 'traits', 'packTactics',
  'unsupported', 'creatureType', 'kaynak', 'riders'] as const;
const pick = (o: Monster) => Object.fromEntries(KEYS.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const cikti = {
  _not: 'Görev KESIM-VE-EKLEME B: 26 füzyon hayvanın taban kaydı (iki ebeveynin ortalaması; kural src/rules/fuzyon.ts, tablo harita/belgeler/YENI-CANAVARLAR-TASARIM.md §5). `npx vite-node scripts/fuzyon-canavarlar.ts` üretir, elle düzenlenmez. `canavarlar`: Monster biçimi (`kaynak: fuzyon`, tür Beast); `loadMonsters` `katalogMonsters` dizisine ekler (SRD listesi 330 kalır; Wild Shape/Polymorph havuzları yalnız SRD listesinden, füzyon girmez). `kaynak`: iki ebeveynin kimliği (vekilde vekil kaydın kimliği, `vekil` gerçek hayvan adı). `yer`: grup "Füzyon" ve ortam (ebeveyn ortamlarının birleşimi). `dex`: Dungeondex yan tablosu. `adlar`: TR/EN ad. `ebeveyn`: Dungeondex\'te yazan ebeveyn adları. `ozellikler`: Dungeondex özellik/eylem listesi. `cr`: etiket ve CR tahmincisi (data/cr-tahmini.json).',
  canavarlar: DEFS.map((d) => pick(d.s.rec)),
  kaynak: Object.fromEntries(DEFS.map((d) => [d.t.id, [d.A.m.id, d.B.m.id]])),
  vekil: Object.fromEntries(DEFS.filter((d) => d.A.vekil || d.B.vekil).map((d) => [d.t.id, Object.fromEntries([d.A, d.B].filter((e) => e.vekil).map((e) => [e.m.id, e.vekil]))])),
  yer: Object.fromEntries(DEFS.map((d) => [d.t.id, { tema: 'Füzyon', ortam: d.ortam }])),
  dex: Object.fromEntries(DEFS.map((d) => [d.t.id, { type: 'beast', conditionImmunities: [], ...(d.s.hiz.climb ? { tirmanma: d.s.hiz.climb } : {}), ...(d.s.hiz.burrow ? { kazma: d.s.hiz.burrow } : {}) }])),
  adlar: Object.fromEntries(DEFS.map((d) => [d.t.id, { tr: d.t.tr, en: d.t.en }])),
  ebeveyn: Object.fromEntries(DEFS.map((d) => [d.t.id, [d.A, d.B].map((e) => (e.vekil ? { ...e.vekil } : { tr: e.m.name, en: e.m.name }))])),
  // ANLATI-VE-MEKANIK 6: tek cümlelik betimleme (iki ebeveynden ne aldığı + yaşadığı yer; scripts/lib/yeni-anlati.mjs).
  anlati: Object.fromEntries(DEFS.map((d) => [d.t.id, FUZYON_ANLATI[d.t.id as keyof typeof FUZYON_ANLATI]])),
  ozellikler: Object.fromEntries(DEFS.map((d) => [d.t.id, d.features.map((f) => ({ anahtar: featKey(d.t.id, f), ad: f[1], tur: f[0] }))])),
  cr: Object.fromEntries(DEFS.map((d) => [d.t.id, { etiket: d.s.crEtiket, tahmin: d.s.crTahmin.cr, savunma: d.s.crTahmin.defensive, saldiri: d.s.crTahmin.offensive }])),
};
fs.writeFileSync(P('data/canavarlar-fuzyon.json'), `${JSON.stringify(cikti, null, 1)}\n`);
aciklamaYaz(DEFS.map((d) => ({ id: d.t.id, features: d.features })), ours);

// Kimliğe bağlı ebeveyn özellikleri (motor canavar kimliğiyle okur): ebeveynin aynı değerleri füzyonun kimliğine yazılır, yeni mekanik yok.
// Bloodied Fury → canavar-yetenekleri `passive.bloodied`; Running Leap → `passive.jump` + ws92 `atlama`; Illumination → ws92 `illumination`.
// Diğerleri adıyla çalışır (`packTactics`, `unsupported` "Trait: …": Amphibious, Water Breathing, Spider Climb, Flyby) ya da yalnız metindir.
type Yetenek = Record<string, { passive?: Record<string, unknown> } & Record<string, unknown>>;
const YET = oku<Yetenek>('data/canavar-yetenekleri.json');
const WS = oku<{ illumination: Record<string, number[]>; atlama: Record<string, unknown> } & Record<string, unknown>>('data/ws92.json');
for (const t of [YET, WS.illumination, WS.atlama] as Array<Record<string, unknown>>) for (const id of Object.keys(t)) if (ours(id)) delete t[id];
const MOTOR_AD = new Set(['Pack Tactics', 'Amphibious', 'Water Breathing', 'Spider Climb', 'Flyby']);
const motorlu = new Map<string, string[]>();
const isle = (id: string, ad: string) => motorlu.set(id, [...(motorlu.get(id) ?? []), ad]);
for (const d of DEFS) {
  for (const o of d.s.secim.ozellikler) {
    const py = YET[o.ebeveyn]?.passive;
    const pas = (k: string, v: unknown) => { YET[d.t.id] = { ...(YET[d.t.id] ?? {}), passive: { ...(YET[d.t.id]?.passive ?? {}), [k]: v } }; };
    if (MOTOR_AD.has(o.ad)) isle(d.t.id, o.ad);
    else if (o.ad === 'Bloodied Fury' && py?.bloodied) { pas('bloodied', py.bloodied); isle(d.t.id, o.ad); }
    else if (o.ad === 'Running Leap' && (py?.jump || WS.atlama[o.ebeveyn])) {
      if (py?.jump) pas('jump', py.jump);
      if (WS.atlama[o.ebeveyn]) WS.atlama[d.t.id] = WS.atlama[o.ebeveyn];
      isle(d.t.id, o.ad);
    } else if (o.ad === 'Illumination' && WS.illumination[o.ebeveyn]) { WS.illumination[d.t.id] = WS.illumination[o.ebeveyn]!; isle(d.t.id, o.ad); }
  }
}
fs.writeFileSync(P('data/canavar-yetenekleri.json'), JSON.stringify(YET, null, 1));
fs.writeFileSync(P('data/ws92.json'), `${JSON.stringify(WS, null, 2)}\n`);
const metinOzellik = DEFS.flatMap((d) => d.s.secim.ozellikler.filter((o) => !(motorlu.get(d.t.id) ?? []).includes(o.ad)).map((o) => `${d.t.id}: ${o.ad}`));
belgeBolumu('harita/belgeler/YENI-CANAVARLAR-TASARIM.md', 'fuzyon-stat',
  `${BASLIK}\n${tablo.join('\n')}\n\nMotorda çalışmayan, yalnız metin olarak duran ebeveyn özellikleri (2. görev): ${metinOzellik.join('; ') || 'yok'}.`);
const uyari = DEFS.filter((d) => d.features.some((f) => !f[2] || !f[3])).map((d) => d.t.id);
console.log(`füzyon: ${DEFS.length} kayıt, ${DEFS.reduce((t, d) => t + d.features.length, 0)} özellik/eylem${uyari.length ? `; açıklaması eksik: ${uyari.join(', ')}` : ''}`);
