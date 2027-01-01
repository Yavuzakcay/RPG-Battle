/**
 * Görev KESIM-VE-EKLEME B: füzyon hayvanlar (`data/canavarlar-fuzyon.json`, üretici `scripts/fuzyon-canavarlar.ts`, kural
 * `src/rules/fuzyon.ts`). Ortalama kuralının birim testi (yapay ebeveynlerle), üretilen dosyanın kurala uyması (gerçek ebeveynlerle
 * yeniden üretip karşılaştırma), kimlik/görsel/ortam, Game Master seçicisi, Dungeondex (etiket, ebeveyn adları) ve Wild Shape/Polymorph
 * havuzu (FUZYON-56'dan beri bütün Beast füzyonlar). Görseller yalnız dosya adıyla denetlenir.
 */
import { hexCount } from '../rules/footprint';
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { combatantFromMonster } from '../battle';
import { polymorphForms } from '../battle/polymorph';
import { a2Of } from '../battle/ridersA2';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { Combatant } from '../battle/types';
import { maps, V2_FILES } from '../map/maps';
import { setLang } from '../i18n';
import { buildDex, loadDexExtras, type DexEntry } from '../dungeondex/catalog';
import { crEtiketi, fuzyonUret, ilkOzellik, ortHiz, ortYukari, type FuzyonBoyut, type FuzyonEbeveyn, type FuzyonIstisna } from '../rules/fuzyon';
import { envProblems, fitsMap, monsterEnv, type MonsterEnv } from './monsterEnv';
import { fuzyonMonsters, getMonster, loadMonsters, monsters, selectableKatalogMonsters, type Monster } from './index';
import fuzyonJson from '../../data/canavarlar-fuzyon.json';
import srdJson from '../../data/srd/monsters.json';
import ridersJson from '../../data/attack-riders.json';
import a2Json from '../../data/canavar-ekleri-a2.json';

type Fz = {
  canavarlar: Monster[]; kaynak: Record<string, [string, string]>; vekil: Record<string, Record<string, { tr: string; en: string }>>;
  yer: Record<string, { tema: string; ortam: string[] }>; ebeveyn: Record<string, Array<{ tr: string; en: string }>>;
  adlar: Record<string, { tr: string; en: string }>; cr: Record<string, { etiket: string; tahmin: string }>;
  secenek: Record<string, { boyut?: FuzyonBoyut; ucmaYok?: string[]; yalnizStat?: string[]; istisna?: FuzyonIstisna; ortamEk?: string[] }>;
  anlati: Record<string, { tr: string; en: string }>; aile: Array<{ id: string; uyeler: string[] }>;
};
const F = fuzyonJson as unknown as Fz;
const SRD = (srdJson as unknown as { monsters: Record<string, { speed?: Record<string, number>; senses?: Record<string, number> }> }).monsters;
const RIDERS = (ridersJson as unknown as { attacks: Record<string, unknown> }).attacks;
const pub = (f: string) => fs.existsSync(new URL(`../../public/${f}`, import.meta.url));

/** Görev metnindeki tablo: kimlik → TR ad, iki ebeveyn (vekilde vekil kaydı). */
const TABLO: Record<string, [string, string, string]> = {
  tuskwolf: ['Azılı Kurt', 'wolf', 'boar'], finjaw: ['Yüzgeçli Timsah', 'crocodile', 'reef-shark'], 'sky-jackal': ['Kanatlı Çakal', 'jackal', 'blood-hawk'],
  stingbadger: ['Akrep Porsuk', 'giant-badger', 'scorpion'], hornbear: ['Boynuzlu Ayı', 'black-bear', 'giant-goat'], snapjaw: ['Kapan Çene', 'archelon', 'giant-crocodile'],
  'rat-hyena': ['Sıçan Sırtlan', 'hyena', 'giant-rat'], bogmaw: ['Batak Ağzı', 'hippopotamus', 'giant-frog'], reachhorse: ['Kollu Denizatı', 'giant-seahorse', 'octopus'],
  tuskbear: ['Mamut Ayı', 'mammoth', 'brown-bear'], owlwolf: ['Baykuş Kurt', 'dire-wolf', 'owl'], skyelk: ['Kanatlı Geyik', 'elk', 'eagle'],
  hornfang: ['Boynuzlu Kılıçdiş', 'saber-toothed-tiger', 'goat'], burrowboar: ['Kazıcı Domuz', 'giant-boar', 'badger'], chameleape: ['Bukalemun Maymun', 'ape', 'lizard'],
  'carrion-raptor': ['Leş Yırtıcısı', 'allosaurus', 'vulture'], ravenbaboon: ['Kuzgun Şebek', 'baboon', 'raven'], emberscorp: ['Kor Akrep', 'giant-scorpion', 'giant-fire-beetle'],
  silkbat: ['İp Yarasası', 'bat', 'spider'], 'horned-tyrant': ['Boynuzlu Tiran', 'tyrannosaurus-rex', 'triceratops'], lanternfin: ['Fener Yunusu', 'reef-shark', 'piranha'],
  'kiwi-camel': ['Deve Kuşu', 'camel', 'owl'], bearhound: ['Ayı Köpek', 'polar-bear', 'mastiff'], 'trunk-penguin': ['Hortumlu Penguen', 'elephant', 'crab'],
  'hornback-ape': ['Gergedan Maymun', 'giant-ape', 'rhinoceros'], 'dusk-panther': ['Yarasa Panter', 'panther', 'giant-bat'],
  // Görev FUZYON-50: 20 yeni füzyon (SRD'de olmayan hayvanın yerinde vekil kaydı; DECISIONS.md FUZYON-50).
  'ant-zebra': ['Karınca Zebra', 'giant-wasp', 'pony'],
  'web-tiger': ['Örümcek Kaplan', 'giant-spider', 'lion'],
  'platypus-croc': ['Zırhlı Ornitorenk', 'constrictor-snake', 'venomous-snake'],
  'whale-cow': ['İnek Balina', 'draft-horse', 'killer-whale'],
  'tentacle-cat': ['Ahtapot Kedi', 'cat', 'giant-octopus'],
  'flamingo-giraffe': ['Flamingo Zürafa', 'pteranodon', 'giant-elk'],
  'angora-budgie': ['Angora Muhabbet', 'rat', 'hawk'],
  'armor-ostrich': ['Zırhlı Deve Kuşu', 'giant-centipede', 'axe-beak'],
  'parrot-moray': ['Papağan Müren', 'hunter-shark', 'seahorse'],
  'walrus-yak': ['Mors Yak', 'plesiosaurus', 'mule'],
  'toucan-tapir': ['Tukan Tapir', 'giant-owl', 'pegasus'],
  'capy-snapper': ['Kapibara Kaplumbağa', 'giant-weasel', 'giant-crab'],
  'olm-moray': ['Olm Müren', 'frog', 'giant-venomous-snake'],
  'cheetah-secretary': ['Çita Kâtip', 'giant-hyena', 'giant-vulture'],
  'mole-cuttle': ['Köstebek Mürekkep', 'weasel', 'giant-constrictor-snake'],
  'eagle-horse': ['Kartal At', 'giant-eagle', 'warhorse'],
  'kanga-chimp': ['Kanguru Şempanze', 'hippogriff', 'blink-dog'],
  'wolf-sheep': ['Koyun Kurt', 'worg', 'deer'],
  'komodo-salamander': ['Komodo Semender', 'giant-lizard', 'flying-snake'],
  'giant-mosquito': ['Dev Sivrisinek', 'stirge', 'ankylosaurus'],
  // Görev FUZYON-56: 6 yeni füzyon (vekil yeniden kullanılabilir; DECISIONS.md FUZYON-56).
  'grizzly-panda': ['Panda Ayı', 'brown-bear', 'black-bear'],
  'squirrel-lynx': ['Vaşincap', 'saber-toothed-tiger', 'giant-weasel'],
  peaswan: ['Tavuskuğu', 'axe-beak', 'pteranodon'],
  butterlizard: ['Kertenkelebek', 'giant-lizard', 'giant-wasp'],
  'parrot-gull': ['Martağan', 'pteranodon', 'eagle'],
  'unlucky-wasp': ['Uğursuz Arı', 'giant-wasp', 'giant-centipede'],
  // Görev BINEK-DENIZ-HAVA: üç deniz bineği (Mercan Ejderi üç yaş evresi, bir hayvan).
  'manta-otter': ['Samur Vatoz', 'giant-weasel', 'giant-crab'],
  'coral-tortoise': ['Mercan Kaplumbağası', 'archelon', 'ankylosaurus'],
  'coral-seadragon-young': ['Genç Mercan Ejderi', 'plesiosaurus', 'archelon'],
  'coral-seadragon': ['Mercan Ejderi', 'plesiosaurus', 'archelon'],
  'coral-seadragon-elder': ['Ulu Mercan Ejderi', 'plesiosaurus', 'archelon'],
  // Görev BIYOM-BINEK: beş biyom bineği (vekiller DECISIONS.md BIYOM-BINEK).
  'polar-kangal': ['Kutup Kangalı', 'polar-bear', 'mastiff'],
  'crag-goat': ['Sarp Keçi', 'giant-goat', 'giant-lizard'],
  'scaled-ox': ['Pullu Öküz', 'mule', 'giant-badger'],
  'basalt-rhino': ['Bazalt Gergedan', 'rhinoceros', 'ankylosaurus'],
  'ember-oryx': ['Kor Oriks', 'elk', 'giant-lizard'],
};

// ------------------------------------------------------------------ kural (yapay ebeveynler)
const atk = (name: string, bonus: number, dice: string, extra: Partial<Monster['attacks'][number]> = {}): Monster['attacks'][number] =>
  ({ name, bonus, damage: '', damageDice: dice, damageType: 'piercing', ranged: false, reachFt: 5, ...extra });
const mon = (o: Partial<Monster> & { id: string }): Monster => ({
  name: o.id, size: 'M', ac: 12, hp: 10, speed: 30, abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, cr: '1', attacks: [], traits: '', ...o,
} as Monster);
const eb = (m: Monster, hiz: FuzyonEbeveyn['hiz'] = { walk: m.speed }, duyu: FuzyonEbeveyn['duyu'] = {}, x: Partial<FuzyonEbeveyn> = {}): FuzyonEbeveyn =>
  ({ m, hiz, duyu, ad: m.name, ...x });

describe('KESIM-VE-EKLEME B: füzyon ortalama kuralı', () => {
  it('ortalama buçuk yukarı; hız 5 ft basamağında; CR etiketi en yakın basamak, eşitlikte büyük olan', () => {
    expect([ortYukari(11, 13), ortYukari(11, 12), ortYukari(3, 4)]).toEqual([12, 12, 4]);
    expect([ortHiz(20, 5), ortHiz(40, 40), ortHiz(50, 5), ortHiz(30, 40)]).toEqual([15, 40, 30, 35]);
    expect([crEtiketi('1/4', '1/4'), crEtiketi('0', '1/8'), crEtiketi('8', '5'), crEtiketi('6', '2')]).toEqual(['1/4', '1/8', '7', '4']);
  });

  it('ilk özellik: uçma satırı ve Multiattack özellik değil', () => {
    expect(ilkOzellik(mon({ id: 'a', traits: 'Uçma 60 ft. Flyby' }))).toBe('Flyby');
    expect(ilkOzellik(mon({ id: 'b', traits: 'Amphibious, Standing Leap' }))).toBe('Amphibious');
    expect(ilkOzellik(mon({ id: 'c', traits: 'Multiattack: The ape makes two Fist attacks.' }))).toBeUndefined();
    expect(ilkOzellik(mon({ id: 'd', traits: '' }))).toBeUndefined();
  });

  it('yetenek, AC, can, hız, duyu, boyut, özellik ve saldırı seçimi; bonus ve hasar değiştiricisi ortalama yeteneklerle', () => {
    const A = mon({ id: 'kurt', size: 'M', ac: 12, hp: 11, speed: 40, cr: '1/4', abilities: { str: 14, dex: 15, con: 12, int: 3, wis: 12, cha: 6 }, darkvision: 60,
      traits: 'Pack Tactics', attacks: [atk('Bite', 4, '1d6+2')] });
    const B = mon({ id: 'balik', size: 'L', ac: 13, hp: 30, speed: 5, cr: '1', abilities: { str: 17, dex: 10, con: 13, int: 2, wis: 10, cha: 4 },
      traits: 'Water Breathing', attacks: [atk('Bite', 5, '1d8+3'), atk('Rock', 5, '4d10+3', { recharge: 6, ranged: true, range: [30, 60], repeat: 0 }), atk('Tail', 5, '1d4+3')] });
    const s = fuzyonUret({ id: 'x', name: 'X' }, eb(A, { walk: 40, climb: 30 }, { darkvision: 60 }),
      eb(B, { walk: 5, swim: 40 }, { blindsight: 30 }, { ekler: { Tail: { extra: [{ dice: '4d6', type: 'poison' }] } } }));
    const r = s.rec;
    expect(r.abilities).toEqual({ str: 16, dex: 13, con: 13, int: 3, wis: 11, cha: 5 });
    expect([r.ac, r.hp, r.speed, r.swim, r.size, r.darkvision, r.creatureType, r.kaynak, r.cr]).toEqual([13, 21, 25, 40, 'L', 60, 'beast', 'fuzyon', '1/2']);
    expect(s.hiz).toEqual({ walk: 25, swim: 40, climb: 30 });
    expect(r.unsupported).toEqual(expect.arrayContaining(['Hız: Climb 30 ft (yalnızca yürüme/uçma kullanılır)', 'Duyu: Blindsight 30 ft', 'Trait: Water Breathing']));
    expect(r.packTactics).toBe(true);
    expect(r.traits).toBe('Pack Tactics, Water Breathing');
    // B'den Tail: ek zarıyla (4d6) ortalaması Bite'tan yüksek; Rock yeniden dolduğu için seçilmez. Ek etki Tail adıyla taşınır.
    expect(r.attacks.map((a) => [a.name, a.bonus, a.damageDice])).toEqual([['Bite', 2 + 3, '1d6+3'], ['Tail', 2 + 3, '1d4+3']]);
    expect(r.riders).toEqual({ Tail: { extra: [{ dice: '4d6', type: 'poison' }] } });
    expect(r.multiattack).toBeUndefined();
    expect(s.crTahmin.cr).toBeTruthy();
  });

  it('Multiattack ebeveynden; aynı adlı saldırılar ebeveyn adıyla ayrılır; sabit hasar sabit; uçamayan vekilde uçma ve Flyby yok', () => {
    const A = mon({ id: 'ayi', multiattack: true, traits: 'Multiattack: The bear makes two Rend attacks.', attacks: [atk('Bite', 4, '1d8+2', { repeat: 2 })] });
    const B = mon({ id: 'kus', name: 'Owl', size: 'T', speed: 5, fly: 60, traits: 'Uçma 60 ft. Flyby', abilities: { str: 3, dex: 13, con: 8, int: 2, wis: 12, cha: 7 },
      attacks: [atk('Bite', 3, '1')] });
    const s = fuzyonUret({ id: 'y', name: 'Y' }, eb(A), eb(B, { walk: 5, fly: 60 }, {}, { ad: 'Kiwi', ucmaYok: true }));
    expect(s.rec.multiattack).toBe(true);
    expect(s.rec.attacks.map((a) => [a.name, a.damageDice, a.repeat])).toEqual([['Bite (ayi)', '1d8-2', 1], ['Bite (Kiwi)', '1', 1]]);
    expect(s.rec.fly).toBeUndefined();
    expect(s.rec.traits).toBe('Multiattack: The Y makes one Bite (ayi) attack and one Bite (Kiwi) attack.');
    expect(s.rec.speed).toBe(20);
  });
});

// ------------------------------------------------------------------ üretilen veri
let dex: DexEntry[];
beforeAll(async () => {
  await loadMonsters();
  setLang('tr');
  dex = buildDex({ ...(await loadDexExtras()), mapNames: {} }).canavar;
});

const gercek = (id: string, vekil?: { tr: string; en: string }, ucmaYok = false, yalnizStat = false): FuzyonEbeveyn => {
  const m = monsters.find((x) => x.id === id) as Monster;
  const s = SRD[id];
  return {
    m, hiz: { walk: s?.speed?.walk ?? m.speed, ...Object.fromEntries(['swim', 'fly', 'climb', 'burrow'].filter((k) => s?.speed?.[k]).map((k) => [k, s!.speed![k]])) },
    duyu: { ...(m.darkvision ? { darkvision: m.darkvision } : {}), ...Object.fromEntries(['blindsight', 'tremorsense', 'truesight'].filter((k) => s?.senses?.[k]).map((k) => [k, s!.senses![k]])) },
    ekler: Object.fromEntries(m.attacks.filter((a) => RIDERS[`${id}:${a.name}`]).map((a) => [a.name, RIDERS[`${id}:${a.name}`]])),
    ad: vekil?.en ?? m.name, ...(ucmaYok ? { ucmaYok } : {}), ...(yalnizStat ? { yalnizStat } : {}),
  };
};

describe('KESIM-VE-EKLEME B: füzyon kayıtları', () => {
  it('62 kayıt, 60 hayvan (26 + FUZYON-50 20 + FUZYON-56 6 + BINEK-DENIZ-HAVA 5, üç evre bir hayvan + BIYOM-BINEK 5), görev tablosundaki kimlik, ad ve ebeveynler; SRD listesi 330 kalır, hiçbir SRD hayvanı düşmez', () => {
    expect(F.canavarlar.map((m) => m.id).sort()).toEqual(Object.keys(TABLO).sort());
    expect(fuzyonMonsters().map((m) => m.id)).toEqual(F.canavarlar.map((m) => m.id));
    expect([F.canavarlar.length, F.canavarlar.length - F.aile.reduce((n, a) => n + a.uyeler.length - 1, 0)]).toEqual([62, 60]);
    expect(monsters).toHaveLength(330);
    for (const m of F.canavarlar) {
      const [tr, a, b] = TABLO[m.id]!;
      expect(F.adlar[m.id]!.tr, m.id).toBe(tr);
      expect(F.kaynak[m.id], m.id).toEqual([a, b]);
      expect(monsters.some((x) => x.id === a) && monsters.some((x) => x.id === b), m.id).toBe(true);
      expect([getMonster(m.id).kaynak, m.creatureType], m.id).toEqual(['fuzyon', 'beast']);
      expect(m.avatar && pub(m.avatar), m.id).toBe(true);
      // Vekil adı Dungeondex'te geçmez: vekilde gerçek hayvanın adı.
      const vek = F.vekil[m.id] ?? {};
      expect(F.ebeveyn[m.id], m.id).toEqual([a, b].map((id) => vek[id] ?? { tr: getMonster(id).name, en: getMonster(id).name }));
    }
    // KESIM-VE-EKLEME'nin dört vekilli kaydı + FUZYON-50'nin vekilli 19 kaydı + FUZYON-56'nın altısı + BINEK-DENIZ-HAVA'nın beşi + BIYOM-BINEK'in dördü (Ahtapot Kedi'nin ve Bazalt Gergedan'ın iki ebeveyni de SRD'de).
    expect(Object.keys(F.vekil).sort()).toEqual(['bearhound', 'kiwi-camel', 'lanternfin', 'trunk-penguin',
      ...Object.keys(TABLO).filter((id) => F.adlar[id] && F.canavarlar.findIndex((m) => m.id === id) >= 26 && !['tentacle-cat', 'basalt-rhino'].includes(id))].sort());
  });

  it('üretilen kayıtlar kurala uyar (gerçek ebeveynlerle yeniden üretim aynı sayıları verir)', () => {
    for (const m of F.canavarlar) {
      const [a, b] = F.kaynak[m.id]!;
      const vek = F.vekil[m.id] ?? {};
      const sc = F.secenek[m.id] ?? {};
      const g = (id: string) => gercek(id, vek[id], !!sc.ucmaYok?.includes(id), !!sc.yalnizStat?.includes(id));
      const s = fuzyonUret({ id: m.id, name: m.name, avatar: m.avatar, ...(sc.boyut ? { boyut: sc.boyut } : {}), ...(sc.istisna ? { istisna: sc.istisna } : {}) }, g(a), g(b));
      const ozet = (x: Monster) => ({ size: x.size, ac: x.ac, hp: x.hp, speed: x.speed, fly: x.fly, swim: x.swim, abilities: x.abilities, darkvision: x.darkvision,
        cr: x.cr, multiattack: x.multiattack, traits: x.traits, unsupported: x.unsupported,
        attacks: x.attacks.map((t) => [t.name, t.bonus, t.damageDice, t.damageType, t.reachFt, t.repeat]) });
      expect(ozet(m), m.id).toEqual(ozet(s.rec));
      expect(F.cr[m.id], m.id).toEqual(expect.objectContaining({ etiket: s.crEtiket, tahmin: s.crTahmin.cr }));
    }
  });

  it('grup "Füzyon", ortam iki ebeveynin birleşimi ve geçerli harita kimlikleri; Game Master seçicisinde', () => {
    const mapIds = new Set([...maps.map((x) => x.id), ...Object.values(V2_FILES).map((x) => x.id)]);
    const sec = new Set(selectableKatalogMonsters().map((m) => m.id));
    for (const m of F.canavarlar) {
      const e = monsterEnv(m.id) as MonsterEnv;
      expect(e.tema, m.id).toBe('Füzyon');
      expect(e.ortam.length, m.id).toBeGreaterThan(0);
      const [a, b] = F.kaynak[m.id]!;
      expect(new Set(e.ortam), m.id).toEqual(new Set([...(monsterEnv(a)?.ortam ?? []), ...(monsterEnv(b)?.ortam ?? []), ...(F.secenek[m.id]?.ortamEk ?? [])]));
      expect(sec.has(m.id), m.id).toBe(true);
      expect(fitsMap(m.id, e.ortam[0]!), m.id).toBe(true);
    }
    const envs = F.canavarlar.map((m) => monsterEnv(m.id) as MonsterEnv);
    expect(envProblems(envs, [...mapIds])).toEqual([]);
  });

  it('motor kaydı okur: yüzme, uçma ve tırmanma; özellik bağlantıları', () => {
    const c = (id: string) => combatantFromMonster(getMonster(id), { id });
    expect(c('finjaw').swimFt).toBe(30);
    expect(c('owlwolf').fly).toBe(60);
    expect(c('burrowboar').burrowFt).toBe(5);
    expect(c('tuskwolf').creatureType).toBe('beast');
    expect(getMonster('tuskwolf').packTactics).toBe(true);
    expect(getMonster('lanternfin').unsupported).toContain('Trait: Water Breathing');
    expect(getMonster('emberscorp').unsupported).toContain('Trait: Illumination');
  });

  // Görev ANLATI-BIRLESTIR (kural sürümü 123) ve FUZYON-56 eki 2 (kullanıcı kararı 2026-12-27): bütün Beast füzyonlar havuzda;
  // 122 ve altı havuz yalnız SRD. SRD listesi (monsters) füzyon içermez. Ayrıntı src/battle/fuzyonBicim.test.ts.
  it('Wild Shape ve Polymorph havuzu: 123+ bütün Beast füzyonlar, 122 ve altı hiç (SRD listesi füzyonsuz)', () => {
    const ids = new Set(F.canavarlar.map((m) => m.id));
    expect(monsters.some((m) => ids.has(m.id))).toBe(false);
    const forms = polymorphForms({ level: 30 } as Combatant, 123);
    expect(forms.length).toBeGreaterThan(50);
    expect(forms.filter((m) => ids.has(m.id)).map((m) => m.id).sort()).toEqual([...ids].sort());
    expect(polymorphForms({ level: 30 } as Combatant, 122).some((m) => ids.has(m.id))).toBe(false);
  });

  it('Dungeondex: "Füzyon" grubu, iki ebeveynin adı (vekilde gerçek hayvan), TR ad', () => {
    for (const m of F.canavarlar) {
      const e = dex.find((x) => x.id === m.id);
      expect(e, m.id).toBeTruthy();
      expect(e!.tags[0], m.id).toBe('Füzyon');
      const ebeveyn = e!.facts.find(([k]) => k === 'Ebeveynler')?.[1];
      expect(ebeveyn, m.id).toBe(F.ebeveyn[m.id]!.map((x) => x.tr).join(' + '));
    }
    expect(dex.find((x) => x.id === 'kiwi-camel')!.facts.find(([k]) => k === 'Ebeveynler')?.[1]).toBe('Camel + Kivi');
    expect(dex.find((x) => x.id === 'tuskwolf')!.alt).toBe('Azılı Kurt');
  });
});

// ------------------------------------------------------------------ Görev FUZYON-50
describe('FUZYON-50: 20 yeni füzyon', () => {
  const yeni = Object.keys(TABLO).slice(26, 46);
  const tum = Object.keys(TABLO).slice(0, 46);

  it('20 kayıt, hepsi Wild Shape/Polymorph havuzunda', () => {
    expect(yeni).toHaveLength(20);
    const forms = polymorphForms({ level: 30 } as Combatant, 123).map((m) => m.id);
    expect(yeni.filter((id) => !forms.includes(id))).toEqual([]);
  });

  it('her SRD ebeveyni en çok bir füzyonda (eski iki çifte kullanım hariç: Owl, Reef Shark; FUZYON-56 kural dışı)', () => {
    const say = new Map<string, string[]>();
    for (const id of tum) for (const e of F.kaynak[id]!) say.set(e, [...(say.get(e) ?? []), id]);
    // FUZYON-EK-4'ün SRD ebeveynleri (data/canavarlar-yeni.json `ebeveyn`).
    for (const e of ['tiger', 'riding-horse', 'giant-toad']) say.set(e, [...(say.get(e) ?? []), 'fuzyon-ek-4']);
    const cift = [...say].filter(([, v]) => v.length > 1).map(([k]) => k).sort();
    expect(cift).toEqual(['owl', 'reef-shark']);
    for (const id of yeni) for (const e of F.kaynak[id]!) expect(say.get(e), `${id}: ${e}`).toEqual([id]);
  });

  it('boyut iki ebeveynin ortalaması; Dev Sivrisinek Huge, uçar, Stirge kalıbıyla yapışır', () => {
    for (const id of yeni) expect(F.secenek[id]?.boyut, id).toBe(id === 'giant-mosquito' ? 'H' : 'ortalama');
    // İstisnalar yalnız bu altı kayıtta (DECISIONS.md FUZYON-50); Flamingo Zürafa vekilde uçmasız.
    expect(yeni.filter((id) => F.secenek[id]?.istisna).sort()).toEqual(['armor-ostrich', 'cheetah-secretary', 'giant-mosquito', 'kanga-chimp', 'whale-cow', 'wolf-sheep']);
    // Boyut dağılımı (FUZYON-50-BOYUT: İnek Balina H → L, Zırhlı Deve Kuşu M → L; statlar ortalama kalır).
    const dagilim: Record<string, number> = {};
    for (const id of yeni) { const b = getMonster(id).size ?? '?'; dagilim[b] = (dagilim[b] ?? 0) + 1; }
    expect(dagilim).toEqual({ T: 1, S: 1, M: 10, L: 7, H: 1 });
    expect([getMonster('whale-cow').size, getMonster('armor-ostrich').size, getMonster('toucan-tapir').size]).toEqual(['L', 'L', 'L']);
    expect([getMonster('whale-cow').hp, getMonster('whale-cow').ac, getMonster('armor-ostrich').hp, getMonster('armor-ostrich').ac]).toEqual([53, 11, 14, 13]);
    const s = getMonster('giant-mosquito');
    expect([s.size, s.fly]).toEqual(['H', 40]);
    expect(s.attacks.map((a) => a.name)).toEqual(['Proboscis']);
    // FUZYON-50 ek (kullanıcı kararı): ortalama kuralının bilinçli istisnası (ortalama: CR 2, HP 37, +4, 1d6+2).
    expect([s.cr, s.hp, s.ac, s.attacks[0]!.bonus, s.attacks[0]!.damageDice]).toEqual(['3', 59, 14, 6, '1d8+2']);
    const a2 = (a2Json as unknown as { ekler: Record<string, { yapisma?: unknown }> }).ekler;
    expect(a2['giant-mosquito:Proboscis']?.yapisma).toEqual(a2['stirge:Proboscis']?.yapisma);
    // Motor aynı kalıbı füzyonun kimliğiyle okur (KARAR104 yapışma; yeni mekanik yok).
    expect((a2Of({ kuralSurumu: CURRENT_RULES }, 'giant-mosquito', 'Proboscis') as { yapisma?: unknown } | undefined)?.yapisma).toBeTruthy();
  });

  it('Kanguru Şempanze güçlendirildi: Medium, yumruk + tekme (ortalama istisnası)', () => {
    const k = getMonster('kanga-chimp');
    expect([k.size, k.cr, k.hp, k.ac, k.multiattack]).toEqual(['M', '1', 38, 13, true]);
    expect(k.attacks.map((a) => [a.name, a.damageDice, a.damageType])).toEqual([['Kick', '1d8+2', 'bludgeoning'], ['Fist', '1d4+2', 'bludgeoning']]);
  });

  it('boyut düzeltmeleri yalnız boyut etiketi: Koyun Kurt ve Çita Kâtip Medium, statlar ortalama', () => {
    for (const id of ['wolf-sheep', 'cheetah-secretary']) {
      expect(getMonster(id).size, id).toBe('M');
      expect(F.secenek[id]!.istisna, id).toEqual({ size: 'M' });
    }
    // İstisnası yalnız boyut olanlarda ortalama boyut farklı (L): yalnız etiket değişti, HP/AC/CR ortalamadan (önceki test yeniden üretir).
    expect([getMonster('wolf-sheep').hp, getMonster('cheetah-secretary').hp]).toEqual([15, 35]);
  });

  it('Kartal At ve Flamingo Zürafa uçmaz (çizimde kanat yok); Komodo Semender ateşsiz; Ahtapot Kedi dokunaçla yakalar', () => {
    expect(getMonster('eagle-horse').fly).toBeUndefined();
    expect(getMonster('flamingo-giraffe').fly).toBeUndefined();
    expect(getMonster('flamingo-giraffe').traits).not.toMatch(/Flyby/);
    const k = getMonster('komodo-salamander');
    const metin = JSON.stringify(k).toLowerCase();
    expect(metin).not.toMatch(/fire|ateş|ember|kor/);
    expect(k.attacks.some((a) => a.damageType === 'fire')).toBe(false);
    expect(getMonster('tentacle-cat').attacks.map((a) => a.name)).toContain('Tentacles');
  });

  it('TR/EN ad, anlatı (Kara Malek notuyla) ve görsel', () => {
    for (const id of yeni) {
      expect(F.adlar[id]!.en, id).toBeTruthy();
      expect(F.anlati[id]!.tr, id).toMatch(/Kara Malek'in deneylerinden\.$/);
      expect(F.anlati[id]!.en, id).toMatch(/Kara Malek's experiments\.$/);
      expect(pub(`boss/${id}.webp`), id).toBe(true);
    }
  });
});

// ------------------------------------------------------------------ Görev FUZYON-56
describe('FUZYON-56: 6 yeni füzyon', () => {
  it('ek hasar zarı saldırının kısa metninde de motordaki zarla aynı (Uğursuz Arı Sting: 1d6)', () => {
    const wasp = getMonster('unlucky-wasp').attacks[0]!;
    expect([wasp.name, wasp.rider]).toEqual(['Sting', '+ 1d6 poison']);
    for (const m of fuzyonMonsters()) for (const a of m.attacks) for (const x of (m.riders as Record<string, { extra?: Array<{ dice: string; type: string }> }> | undefined)?.[a.name]?.extra ?? []) {
      if (/^\+ \d+d\d+ \w+/.test(a.rider ?? '')) expect(a.rider, `${m.id}: ${a.name}`).toContain(`${x.dice} ${x.type}`);
    }
  });

  /** Kullanıcı kararı: kimlik → EN ad, ebeveynler (gerçek hayvan, TR), boy, CR. */
  const ALTI: Record<string, [string, string, string, string]> = {
    'grizzly-panda': ['Grizzly Panda', 'Boz ayı + Panda', 'L', '4'], 'squirrel-lynx': ['Squirrel Lynx', 'Vaşak + Sincap', 'S', '2'],
    peaswan: ['Peaswan', 'Tavus kuşu + Kuğu', 'M', '1'], butterlizard: ['Butterlizard', 'Kertenkele + Kelebek', 'M', '1/2'],
    'parrot-gull': ['Parrot Gull', 'Martı + Papağan', 'M', '1/4'], 'unlucky-wasp': ['Unlucky Wasp', 'Eşek arısı + Uğur böceği', 'S', '1/8'],
  };
  const ids = Object.keys(ALTI);

  it('boy ve CR kullanıcı kararı; CR tahmini etiketle aynı; ebeveyn gerçek hayvan; anlatı Kara Malek notuyla; görsel var', () => {
    expect(Object.keys(TABLO).slice(46, 52)).toEqual(ids);
    for (const id of ids) {
      const m = getMonster(id), [en, ebeveyn, boy, cr] = ALTI[id]!;
      expect([m.name, F.ebeveyn[id]!.map((x) => x.tr).join(' + '), m.size, m.cr, F.cr[id]!.etiket, F.cr[id]!.tahmin], id).toEqual([en, ebeveyn, boy, cr, cr, cr]);
      expect(F.anlati[id]!.tr, id).toMatch(/Kara Malek'in deneylerinden\.$/);
      expect(F.anlati[id]!.en, id).toMatch(/Kara Malek's experiments\.$/);
      expect(pub(`boss/${id}.webp`), id).toBe(true);
    }
  });

  it('Vaşincap 230+ Small ve tek altıgen; 229 ve altındaki savaşta Large; öbür sayıları aynı', () => {
    const yeni = combatantFromMonster(getMonster('squirrel-lynx'), { id: 'v', kuralSurumu: 230 });
    const eski = combatantFromMonster(getMonster('squirrel-lynx'), { id: 'v', kuralSurumu: 229 });
    expect([yeni.size, hexCount('S'), eski.size]).toEqual(['S', 1, 'L']);
    expect({ ...yeni, size: 'L' }).toEqual(eski);
    expect([yeni.ac, yeni.maxHp, yeni.speed]).toEqual([13, 68, 40]);
  });

  it('hareket çizimdeki hayvana göre: uçan, yüzen ve tırmanan', () => {
    const c = Object.fromEntries(ids.map((id) => [id, combatantFromMonster(getMonster(id), { id })]));
    const tirmanir = (id: string) => (getMonster(id).unsupported ?? []).some((x) => /Climb \d+ ft/.test(x));
    expect(ids.filter((id) => c[id]!.fly > 0).sort()).toEqual(['butterlizard', 'parrot-gull', 'peaswan', 'unlucky-wasp']);
    expect(ids.filter((id) => (c[id]!.swimFt ?? 0) > 0).sort()).toEqual(['parrot-gull', 'peaswan']);
    expect(ids.filter(tirmanir).sort()).toEqual(['butterlizard', 'grizzly-panda', 'squirrel-lynx']);
  });

  it('saldırılar: Panda Ayı ve Vaşincap Multiattack; Uğursuz Arı zehirli Sting, Martağan Beak', () => {
    expect(ids.filter((id) => getMonster(id).multiattack)).toEqual(['grizzly-panda', 'squirrel-lynx']);
    expect(Object.fromEntries(ids.map((id) => [id, getMonster(id).attacks.map((a) => a.name)]))).toEqual({
      'grizzly-panda': ['Bite', 'Claws'], 'squirrel-lynx': ['Claws', 'Bite'], peaswan: ['Beak', 'Wing Buffet'], butterlizard: ['Bite'],
      'parrot-gull': ['Beak', 'Talons'], 'unlucky-wasp': ['Sting'] });
    expect(getMonster('unlucky-wasp').riders?.Sting).toMatchObject({ extra: [{ dice: '1d6', type: 'poison' }] });
  });

  it('Martağan ve Tavuskuğu kıyı, gemi ve ada haritalarında da çıkar', () => {
    for (const id of ['parrot-gull', 'peaswan']) for (const h of ['gemi', 'ada', 'orman-heykel-golu', 'hapishane-iskele']) expect(fitsMap(id, h), `${id} ${h}`).toBe(true);
  });
});
