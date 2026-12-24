/**
 * Görev MALEK-HARITA-V2: Kara Malek Krateri haritaları (yalnız v2, 35×18, 3 ft, tek aydınlık varyant). Seçicide kendi bölgesi;
 * her girişten her çıkışa Medium gövde (3 altıgen) geçer; köprüler ve merdiven ana yolun parçası; Malek kendi haritasında
 * yerleşir ve iki taraf yürüyerek birbirine ulaşır. Yeni mekanik yok: kurallar listesi boş, karanlık yok.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { V2_FILES, loadMap, pickerVisible, type RawMap } from './maps';
import { izgaraModeli } from './izgara';
import { IZGARALAR } from './izgara/veri';
import { gecitRaporu, ulasilan } from './izgara/gecit';
import { mapRegions } from '../screens/GmScreen';
import { STRINGS_TR } from '../i18n/strings';
import { en } from '../i18n/strings.en';
import { footprint } from '../rules/footprint';
import type { Offset } from '../rules/hex';
import { SCENARIOS, seeded, setPartyKind, setupBattle } from '../sim/balance';
import { setVarsayilanIzgara } from './maps';
import ses from '../../data/ses.json';

/** Harita kimliği (Malek'in kâğıt kimliğiyle aynı) → senaryo. */
const HARITALAR: Record<string, string> = { 'malek-kizil': 'krater-kizil', 'malek-kara': 'krater-kara' };
const IDS = Object.keys(HARITALAR);
const ham = (id: string): RawMap => Object.values(V2_FILES).find((m) => m.id === id)!;
const izgara = (id: string) => IZGARALAR.find((v) => v.id === id)!;
const key = (o: Offset): string => `${o.col},${o.row}`;

beforeAll(() => { setVarsayilanIzgara(2); setPartyKind('k18-fighter'); });
afterAll(() => { setVarsayilanIzgara(1); setPartyKind('standart'); });

describe('Kara Malek Krateri', () => {
  it('kendi bölgesinde, seçicide görünür; ad ve açıklama TR + EN; ses eşlemesi var', () => {
    const list = IDS.map((id) => loadMap(ham(id)));
    expect(mapRegions(list).map((g) => [g.id, g.list.map((m) => m.id).sort()])).toEqual([['malek', [...IDS].sort()]]);
    expect(STRINGS_TR.gm.regions.malek).toBe('Kara Malek Krateri');
    expect(en.gm.regions.malek).toBeTruthy();
    for (const m of list) {
      expect(pickerVisible(m), m.id).toBe(true);
      expect(STRINGS_TR.gm.mapInfo[m.id]?.name, m.id).toBe(m.name);
      expect(STRINGS_TR.gm.mapInfo[m.id]?.desc && en.gm.mapInfo[m.id]?.name && en.gm.mapInfo[m.id]?.desc, m.id).toBeTruthy();
      expect((ses.maps as Record<string, Record<string, unknown>>)[m.id]?.[m.variants[0]!.id], m.id).toBeTruthy();
    }
  });

  it.each(IDS)('%s: v2, 35×18, 3 ft; tek aydınlık varyant, harita kuralı yok', (id) => {
    const m = ham(id);
    expect([m.izgara, m.hexFeet, m.size.cols, m.size.rows, izgara(id).v1]).toEqual([2, 3, 35, 18, null]);
    expect(m.variants.map((v) => [v.id, v.rules])).toEqual([['gunduz', []]]);
  });

  it.each(IDS)('%s: her girişten her çıkışa ve düşman başlangıcına Medium gövde geçer', (id) => {
    const m = ham(id), v = izgara(id), model = izgaraModeli(v);
    const cikislar = (v.cikis ?? []).map((c) => ({ ad: c.ad, hexler: model.hepsi().filter((b) => b.cikis === c.ad && !b.engel).map((b) => b.hex) }));
    expect(cikislar.length).toBeGreaterThan(0);
    const dusman = m.startZones.enemies.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    for (const g of cikislar) {
      // Girişe basan (gövdesinin bir altıgeni girişte) bütün çapalar; sığmayanı `ulasilan` eler.
      const giris = new Set(g.hexler.map(key));
      const s = ulasilan(m, 'M', model.hepsi().map((b) => b.hex).filter((h) => footprint(h, 'M', 3).some((o) => giris.has(key(o)))));
      expect(g.hexler.filter((h) => s.has(key(h))).length, `${id} ${g.ad}`).toBeGreaterThanOrEqual(2);
      for (const c of cikislar) expect(c.hexler.some((h) => s.has(key(h))), `${id}: ${g.ad} → ${c.ad}`).toBe(true);
      expect(dusman.every((h) => s.has(key(h))), `${id}: ${g.ad} → düşman başlangıcı`).toBe(true);
    }
    expect(gecitRaporu(m).medium).toBeGreaterThanOrEqual(95);
  });

  it('Savaş Dökümhanesi: üç köprünün üçünden de Medium geçer; üçü de kapanınca yakalar kopar', () => {
    const m = ham('malek-kizil'), v = izgara('malek-kizil'), kopruler = ['kopru-kuzey', 'kopru-orta', 'kopru-guney'];
    const kapat = (kapali: string[]): RawMap => {
      const model = izgaraModeli({ ...v, zemin: v.zemin!.map((z) => (kapali.includes(z.ad) ? { ...z, harf: '~' } : z)) });
      return { ...m, tiles: model.zeminSatirlari() };
    };
    const bati = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const dogu = m.startZones.enemies.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const gecer = (k: string[]): boolean => { const s = ulasilan(kapat(k), 'M', bati); return dogu.some((h) => s.has(key(h))); };
    for (const acik of kopruler) expect(gecer(kopruler.filter((k) => k !== acik)), acik).toBe(true);
    expect(gecer(kopruler)).toBe(false);
  });

  it('Çekirdek Taht: taht platformu 1 seviye, yalnız merdivenden çıkılır; platformun çevresi uçurum', () => {
    const m = ham('malek-kara'), g = m.startZones.players.hexes!.map(([c, r]) => ({ col: c! - 1, row: r! - 1 }));
    const yuksek = m.tiles.flatMap((s, row) => [...s].flatMap((ch, col) => (ch === '.' && m.heights![row]![col] === 1 && !m.ramps!.some(([c, r]) => c === col + 1 && r === row + 1) ? [{ col, row }] : [])));
    expect(yuksek.length).toBeGreaterThanOrEqual(4);
    const s = ulasilan(m, 'M', g);
    for (const h of yuksek) expect(s.has(key(h)), key(h)).toBe(true);
    expect(m.ramps!.length).toBeGreaterThanOrEqual(6);
    // Açık zeminin oyun dışına değen kenarı yalnız iskelede (haritanın alt sırası).
    expect(m.tiles.flatMap((r) => [...r]).filter((ch) => ch === 'u').length).toBeGreaterThan(60);
  });

  it.each(IDS)('%s: Malek kendi haritasında yerleşir; iki taraf aynı yürünür alanda', (id) => {
    const base = SCENARIOS.find((s) => s.id === HARITALAR[id])!;
    expect(base.map?.mapId).toBe(id);
    const s = setupBattle({ ...base, byLevel: { ...base.byLevel, 20: { [`kagit:${id}`]: 1 } } }, seeded(1), 20);
    const hepsi = Object.values(s.combatants);
    for (const c of hepsi) expect(c.pos, c.name).toBeTruthy();
    const dusman = hepsi.filter((c) => c.side !== 'party' && !c.summon), parti = hepsi.filter((c) => c.side === 'party');
    expect(dusman).toHaveLength(1);
    // Boss ortada (tahtın önünde) başlar: orta sütundan (17) en çok 4 altıgen sapar.
    expect(Math.abs(dusman[0]!.pos!.col - 17), dusman[0]!.name).toBeLessThanOrEqual(4);
    const alan = ulasilan(ham(id), 'M', [dusman[0]!.pos!]);
    for (const c of parti) expect(alan.has(key(c.pos!)), c.name).toBe(true);
  });
});
