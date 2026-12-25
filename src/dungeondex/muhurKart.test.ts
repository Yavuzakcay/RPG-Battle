import { beforeAll, describe, expect, it } from 'vitest';
import kartEk from '../../data/muhur-kart-ek.json';
import yetenekler from '../../data/canavar-yetenekleri.json';
import { loadMonsters, muhurMonsters, type Monster } from '../data';
import { gucOf } from '../battle/katalog109Data';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setLang } from '../i18n';
import { buildDex, loadDexBosses, loadDexExtras, type DexEntry, type DexExtras } from './catalog';

/**
 * Görev METIN-DUZELT PR B: Mühür Ruhu ve kâğıt boss kartında oyunda olan her güç yazar (METIN-DENETIM-2, ters yön tablosu).
 * Elle yazılan satırların (`data/muhur-kart-ek.json`) zarı ve DC'si güç kaydındakiyle aynı kalır.
 */
type Satir = { tur: string; ad: { tr: string; en: string }; metin: { tr: string; en: string } };
type Ek = { ozellik?: Satir[]; eylem?: Record<string, { tr: string; en: string }>; faz2?: Satir[] };
const EK = kartEk.canavarlar as unknown as Record<string, Ek>;
const YET = yetenekler as unknown as Record<string, { abilities?: Array<{ id: string }> }>;

let extras: DexExtras;
let muhur: Map<string, Monster>;
const kart = (id: string): DexEntry => buildDex(extras).canavar.find((e) => e.id === id)!;
const metin = (e: DexEntry, l: 'tr' | 'en'): string => e.sections.flatMap((s) => s.rows.map((r) => `${r.name}: ${r.text?.ui ?? r.text?.[l] ?? ''}`)).join('\n');

beforeAll(async () => {
  await loadMonsters();
  extras = { ...await loadDexExtras(), mapNames: {} as DexExtras['mapNames'], bosslar: await loadDexBosses() };
  muhur = new Map(muhurMonsters().map((m) => [m.id, m]));
});

describe('Mühür Ruhu kartının elle yazılan satırları', () => {
  it('her kayıt gerçek bir Mühür Ruhu, saldırı ya da yetenek; iki dilde de metin var', () => {
    for (const [id, ek] of Object.entries(EK)) {
      const m = muhur.get(id);
      expect(m, id).toBeDefined();
      const adlar = [...(m!.attacks ?? []).map((a) => a.name), ...(YET[id]?.abilities ?? []).map((a) => a.id)];
      for (const [ad, d] of Object.entries(ek.eylem ?? {})) { expect(adlar, id).toContain(ad); expect(d.tr && d.en, `${id} ${ad}`).toBeTruthy(); }
      for (const s of [...(ek.ozellik ?? []), ...(ek.faz2 ?? [])]) for (const x of [s.ad.tr, s.ad.en, s.metin.tr, s.metin.en]) expect(x, id).toBeTruthy();
      if (ek.faz2) expect((m as { faz2?: unknown }).faz2, id).toBeDefined();
    }
  });

  it('zar ve DC iki dilde aynı ve güç kaydındakiyle aynı', () => {
    const sayi = (x: string): string[] => [...x.matchAll(/\bDC \d+|\d+d\d+/g)].map((r) => r[0]).sort();
    for (const [id, ek] of Object.entries(EK)) {
      const m = muhur.get(id)!;
      const kaynak = JSON.stringify([gucOf({ kuralSurumu: CURRENT_RULES }, id), m.riders, YET[id]]);
      const metinler = [...Object.values(ek.eylem ?? {}), ...[...(ek.ozellik ?? []), ...(ek.faz2 ?? [])].map((s) => s.metin)];
      for (const d of metinler) {
        expect(sayi(d.tr), `${id}: ${d.tr}`).toEqual(sayi(d.en));
        for (const s of sayi(d.tr)) expect(s.startsWith('DC ') ? kaynak.includes(`"dc":${s.slice(3)}`) : kaynak.includes(`"${s}"`), `${id}: ${s}`).toBe(true);
      }
    }
  });
});

describe('kartta kendiliğinden yazılan güçler', () => {
  it('Seviye 3 Mühür Ruhunda Legendary Resistance, nefesin durumu ve hücum satırı var', async () => {
    setLang('tr');
    const on = [...muhur.values()].filter((m) => /Legendary Resistance/.test(m.traits ?? ''));
    expect(on).toHaveLength(10);
    for (const m of on) expect(metin(kart(m.id), 'tr'), m.id).toContain('Legendary Resistance (4/Day): Başarısız kurtarma zarını başarılı sayar (günde 4 kez).');
    expect(metin(kart('mothcoon'), 'tr')).toMatch(/Lesser Spore Storm:.*Poisoned/);
    expect(metin(kart('mothcoon'), 'tr')).toContain('Yalnız Poisoned hedefi çeker.');
    expect(metin(kart('gongi'), 'tr')).toMatch(/Lesser Bell Roar:.*Prone olur/);
    expect(metin(kart('stormer'), 'tr')).toContain('En az 20 ft düz koşup vurursa hedef STR kurtarma zarı (DC 25) atar; kaybeden Prone olur.');
    expect(metin(kart('cerbones'), 'tr')).toContain('Hedefin azami canı aldığı nekrotik hasar kadar düşer.');
    expect(metin(kart('lightaur'), 'tr')).toContain('Regeneration: Kendi turunun başında 10 can yeniler.');
  });

  it('Malek, Hex ve Tarvok: çağırma, süzülme, suretler, tepkiler ve faz kazancı', () => {
    setLang('tr');
    const azurit = metin(kart('malek-azurit'), 'tr'), kara = metin(kart('malek-kara'), 'tr'), altin = metin(kart('malek-altin'), 'tr');
    expect(azurit).toContain('1., 5., 9… turda 4 Çekirdek Kulu çağırır (aynı anda en çok 8).');
    expect(azurit).toContain('Yerden 5 ft yukarıda süzülür');
    expect(azurit).toContain('Savaşa 3 suretle başlar');
    expect(azurit).toContain('20d10 geçici can kazanır, turda 1 efsanevi eylem hakkı daha kazanır.');
    expect(kara).toContain('Canı yarıya inince yanında 2 Çekirdek Yankısı belirir.');
    expect(kara).toContain('Yakın dövüşte ona vuran 4d6 nekrotik hasar alır.');
    expect(metin(kart('malek-yesim'), 'tr')).toContain('Yakın dövüşte ona vuran 4d6 asit hasarı alır.');
    expect(altin).toContain('İndiği yerin 10 ft çevresindeki her düşman 2d6 yıldırım hasarı alır.');
    expect(altin).toContain("Kendi turunda 15 ft'e yükselir.");
    expect(metin(kart('hex'), 'tr')).toContain('vuruşlarına 1d8 nekrotik hasar eklenir');
    expect(metin(kart('tarvok'), 'tr')).toContain('vuruşlarına 1d6 hasar eklenir');
  });

  it('duyular, kazma ve süzülme olgu satırında; Anka\'nın Faz 2 başlığı "yarı can" demez', () => {
    setLang('tr');
    const olgu = (id: string) => kart(id).facts.map((f) => f.join(': ')).join(' | ');
    expect(olgu('gongi')).toContain('Duyular: Blindsight 60 ft');
    expect(olgu('dragon-of-hexonia-a')).toContain('kazma 80 ft · süzülür');
    expect(olgu('dragon-of-hexonia-a')).toContain('Duyular: Truesight 300 ft');
    expect(olgu('kongcuk')).toContain('tırmanma 30 ft');
    expect(kart('kozmik-anka').sections.map((s) => s.title)).toContain('Faz 2');
    expect(kart('titan-of-nightmare').sections.map((s) => s.title)).toContain('Faz 2 (yarı can)');
  });

  it('İngilizce arayüzde de yazılır', () => {
    setLang('en');
    expect(metin(kart('malek-azurit'), 'en')).toContain('Summons 4 Core Thralls on rounds 1, 5, 9… (up to 8 at once).');
    expect(metin(kart('mirage'), 'en')).toContain('Misty Step: It teleports up to 30 feet');
    expect(metin(kart('mothcoon'), 'en')).toContain('Only a target with the Poisoned condition.');
    setLang('tr');
  });
});
