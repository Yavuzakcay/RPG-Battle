/**
 * Görev KESIM-VE-EKLEME B: füzyon hayvanlar (`data/canavarlar-fuzyon.json`, üretici `scripts/fuzyon-canavarlar.ts`, kural
 * `src/rules/fuzyon.ts`). Ortalama kuralının birim testi (yapay ebeveynlerle), üretilen dosyanın kurala uyması (gerçek ebeveynlerle
 * yeniden üretip karşılaştırma), kimlik/görsel/ortam, Game Master seçicisi, Dungeondex (etiket, ebeveyn adları) ve Wild Shape/Polymorph
 * havuzlarının dışında kalma. Görseller yalnız dosya adıyla denetlenir.
 */
import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { combatantFromMonster } from '../battle';
import { polymorphForms } from '../battle/polymorph';
import type { Combatant } from '../battle/types';
import { maps, V2_FILES } from '../map/maps';
import { setLang } from '../i18n';
import { buildDex, loadDexExtras, type DexEntry } from '../dungeondex/catalog';
import { crEtiketi, fuzyonUret, ilkOzellik, ortHiz, ortYukari, type FuzyonEbeveyn } from '../rules/fuzyon';
import { envProblems, fitsMap, monsterEnv, type MonsterEnv } from './monsterEnv';
import { fuzyonMonsters, getMonster, loadMonsters, monsters, selectableKatalogMonsters, type Monster } from './index';
import fuzyonJson from '../../data/canavarlar-fuzyon.json';
import srdJson from '../../data/srd/monsters.json';
import ridersJson from '../../data/attack-riders.json';

type Fz = {
  canavarlar: Monster[]; kaynak: Record<string, [string, string]>; vekil: Record<string, Record<string, { tr: string; en: string }>>;
  yer: Record<string, { tema: string; ortam: string[] }>; ebeveyn: Record<string, Array<{ tr: string; en: string }>>;
  adlar: Record<string, { tr: string; en: string }>; cr: Record<string, { etiket: string; tahmin: string }>;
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

const gercek = (id: string, vekil?: { tr: string; en: string }, ucmaYok = false): FuzyonEbeveyn => {
  const m = monsters.find((x) => x.id === id) as Monster;
  const s = SRD[id];
  return {
    m, hiz: { walk: s?.speed?.walk ?? m.speed, ...Object.fromEntries(['swim', 'fly', 'climb', 'burrow'].filter((k) => s?.speed?.[k]).map((k) => [k, s!.speed![k]])) },
    duyu: { ...(m.darkvision ? { darkvision: m.darkvision } : {}), ...Object.fromEntries(['blindsight', 'tremorsense', 'truesight'].filter((k) => s?.senses?.[k]).map((k) => [k, s!.senses![k]])) },
    ekler: Object.fromEntries(m.attacks.filter((a) => RIDERS[`${id}:${a.name}`]).map((a) => [a.name, RIDERS[`${id}:${a.name}`]])),
    ad: vekil?.en ?? m.name, ...(ucmaYok ? { ucmaYok } : {}),
  };
};

describe('KESIM-VE-EKLEME B: füzyon kayıtları', () => {
  it('26 kayıt, görev tablosundaki kimlik, ad ve ebeveynler; SRD listesi 330 kalır, hiçbir SRD hayvanı düşmez', () => {
    expect(F.canavarlar.map((m) => m.id).sort()).toEqual(Object.keys(TABLO).sort());
    expect(fuzyonMonsters().map((m) => m.id)).toEqual(F.canavarlar.map((m) => m.id));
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
    expect(Object.keys(F.vekil).sort()).toEqual(['bearhound', 'kiwi-camel', 'lanternfin', 'trunk-penguin']);
  });

  it('üretilen kayıtlar kurala uyar (gerçek ebeveynlerle yeniden üretim aynı sayıları verir)', () => {
    for (const m of F.canavarlar) {
      const [a, b] = F.kaynak[m.id]!;
      const vek = F.vekil[m.id] ?? {};
      const s = fuzyonUret({ id: m.id, name: m.name, avatar: m.avatar }, gercek(a, vek[a]), gercek(b, vek[b], m.id === 'kiwi-camel'));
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
      expect(new Set(e.ortam), m.id).toEqual(new Set([...(monsterEnv(a)?.ortam ?? []), ...(monsterEnv(b)?.ortam ?? [])]));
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

  // Görev ANLATI-BIRLESTIR (kural sürümü 123; kullanıcı kararı 2026-12-05): altı füzyon havuza girer, diğer 20'si girmez;
  // 122 ve altı havuz yalnız SRD. SRD listesi (monsters) füzyon içermez. Ayrıntı src/battle/fuzyonBicim.test.ts.
  it('Wild Shape ve Polymorph havuzu: 123+ yalnız altı füzyon, 122 ve altı hiç (SRD listesi füzyonsuz)', () => {
    const ids = new Set(F.canavarlar.map((m) => m.id));
    const alti = ['chameleape', 'hornback-ape', 'hornfang', 'lanternfin', 'trunk-penguin', 'tuskbear'];
    expect(monsters.some((m) => ids.has(m.id))).toBe(false);
    const forms = polymorphForms({ level: 30 } as Combatant, 123);
    expect(forms.length).toBeGreaterThan(50);
    expect(forms.filter((m) => ids.has(m.id)).map((m) => m.id).sort()).toEqual(alti);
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
