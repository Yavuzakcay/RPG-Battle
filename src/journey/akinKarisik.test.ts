/** Görev AKIN-BIYOM: Karışık koşunun biyomlardan önceki üreteçle aynı kalması. */
import { describe, expect, it } from 'vitest';
import data from '../../data/akin.json';
import { getMonster } from '../data';
import { monsterEnv } from '../data/monsterEnv';
import { encounterBudget } from '../rules/budget';
import { seededRng, type Rng } from '../rules/dice';
import { AKIN_HARITALAR, AKIN_UZUNLUKLAR, AKIN_ZORLUKLAR, akinCarpani, akinRotasi, akinSeviyeCarpani, uygunBosslar, type AkinSecim } from './akin';
import { crXp, regionEncounter, regionMonsters } from './encounter';

const secim = (lv: number, zorluk: AkinSecim['zorluk'], uzunluk: AkinSecim['uzunluk']): AkinSecim => ({ zorluk, uzunluk, levels: [lv, lv, lv, lv] });

/** AKIN-BIYOM'dan önceki üreteç (birlesik 6a3a5d1b), aynen: Karışık koşu bununla karşılaştırılır. */
function eskiRota(s: AkinSecim, seed: number) {
  const sec = <T>(list: readonly T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))] as T;
  const bolge = (mapId: string, variantId: string) => ({ id: mapId, ad: { tr: mapId, en: mapId }, harita: { mapId, variantId }, carpan: 1 });
  const yeterli = (mapId: string, butce: number, level: number) => regionMonsters(bolge(mapId, '')).filter((m) => m.crSayi <= level && crXp(m.cr) <= butce * 0.6 && crXp(m.cr) >= butce * 0.6 * 0.25).length >= 3;
  const rng = seededRng(seed);
  const levels = [...s.levels];
  const level = Math.max(1, Math.round(levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length)));
  const seviyeCarpani = akinSeviyeCarpani(level, s.zorluk);
  const moderate = encounterBudget(levels, 'moderate') * seviyeCarpani;
  const enCok = Math.min(data.enCokDusman.enCok, data.enCokDusman.taban + levels.length);
  const stops: unknown[] = [];
  const oynanan: string[] = [];
  for (let i = 0; i < s.uzunluk; i++) {
    const multiplier = akinCarpani(s.zorluk, s.uzunluk, i);
    const butce = moderate * multiplier;
    const boss = i === s.uzunluk - 1 ? sec(uygunBosslar(butce, level), rng) : undefined;
    const yeni = AKIN_HARITALAR.filter((h) => !oynanan.includes(h.mapId));
    const ortam = boss ? monsterEnv(boss)?.ortam : undefined;
    const uyan = boss ? yeni.filter((h) => !ortam || ortam.includes(h.mapId)) : yeni.filter((h) => yeterli(h.mapId, butce, level));
    const h = sec(uyan.length ? uyan : yeni, rng);
    const variantId = (rng() < data.geceOrani ? h.varyantlar[1] : undefined) ?? (h.varyantlar[0] as string);
    const { enemies } = regionEncounter(bolge(h.mapId, variantId), levels, rng, { difficulty: 'moderate', multiplier, seviyeCarpani, rules: { enCok }, ...(boss ? { lider: { id: boss, cr: getMonster(boss).cr } } : {}) });
    oynanan.push(h.mapId);
    stops.push({ id: `akin-${i + 1}`, kind: 'battle', name: { tr: h.mapId, en: h.mapId }, travelHours: i === 0 ? 0 : data.yolSaat, harita: { mapId: h.mapId, variantId }, enemies, ...(boss ? { boss } : {}) });
  }
  return { id: `akin:${s.zorluk}:${s.uzunluk}`, name: { tr: 'Akın', en: 'Onslaught' }, level, stops, kosu: { ...data.dinlenme } };
}

describe('Karışık', () => {
  it('biyomlardan önceki üreteçle aynı koşu; yalnız kendi 24 haritası, güzergâhta biyom yok', () => {
    expect(AKIN_HARITALAR.length).toBe(24);
    for (const z of AKIN_ZORLUKLAR) for (const uz of AKIN_UZUNLUKLAR) for (const lv of [1, 5, 9, 13, 20]) for (let seed = 1; seed <= 6; seed++) {
      expect(akinRotasi(secim(lv, z, uz), seed), `${z} ${uz} ${lv} #${seed}`).toEqual(eskiRota(secim(lv, z, uz), seed));
    }
  });
});
