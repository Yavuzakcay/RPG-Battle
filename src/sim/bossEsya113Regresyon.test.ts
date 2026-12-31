/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113) regresyonu: 112 sürümünde kâğıt boss kısa savaşlarının olay akışı imzası kancalardan
 * önceki ağaçla aynı (altın `bossEsya113-altin.json`, BOSS-KARAKTER-VERI ağacından). Kâğıtlar `data/kagit-dusmanlar.json`'dan (kodda ad yok).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import altin from './bossEsya113-altin.json';
import { chooseCommand } from '../battle/ai';
import { currentActorId, replay } from '../battle';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { createMapBattle, planParticipants } from '../app/setup';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { partyAt } from './balance';
import mc3 from './mc3-altin.json';
import { esyasizJeton, signature } from './mc3EskiYeni';
import { BOSS_ESYA113_VERSION } from '../battle/bossEsya113Surum';

// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const KAYITLAR = Object.keys(altin).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);
const GOLD = altin as unknown as Record<string, string>;

function fnv(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

/** METIN-DUZELT PR D: üç boss eşyasının yük kaynağına sonradan yazılan dinlenme bilgisi (`yenilenme`, `uzunZar`). Yalnız ilk olaydaki
 * savaşçı kopyasında durur, savaşta okunmaz (veri farkı; zar ve karar aynı). Altın imzalar bu bilgi yokken alındı. */
const BOSS_YUKU = new Set(['korku', 'yanki', 'golge', 'perde', 'savurus']);
export const yukBilgisi = (o: unknown, k: string): boolean =>
  (k === 'yenilenme' || k === 'uzunZar') && (o as { tur?: string }).tur === 'kaynak' && BOSS_YUKU.has((o as { id: string }).id);

/** Kâğıt bossun kısa savaşı (20. seviye standart parti, Çöl, 3 tur): olay akışının imzası. */
export function bossSignature(sheet: CharacterSheet, seed: number, version: number): { sig: string; session: Session } {
  setDefaultRuleVersion(version);
  // Görev DENGE-DUZELT-2: Mora'nın veriye yazılan can eki (`bossProfili.canEk`, 118+ okunur) motor regresyonu değil, veri farkı;
  // altın imzalar can ekisiz kâğıtla alındı, karşılaştırma da onunla.
  if (sheet.bossProfili?.canEk) { const { canEk: _c, ...bp } = sheet.bossProfili; sheet = { ...sheet, bossProfili: bp }; }
  // Görev BECERI-SRD: kâğıda sonradan yazılan uzmanlık (Mora'nın Wizard Scholar `arcana`ı) veri düzeltmesi; olay akışında tek fark
  // savaşçı kopyasındaki beceri bonusu (`skills.arcana` 11 → 17), zar/karar aynı. Altın imzalar uzmanlıksız kâğıtla alındı.
  if (sheet.expertise) { const { expertise: _x, ...rest } = sheet; sheet = rest; }
  const heroes = partyAt(20, 'standart');
  const session = createMapBattle(planParticipants({ party: heroes.map((s, i) => ({ id: `k${i + 1}`, sheet: s })), enemies: [],
    sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }), { mapId: 'col', variantId: 'gunduz' }, seededRng(seed));
  const rng = seededRng(seed);
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let g = 0; g < 1500 && s.state.status === 'active' && s.state.round <= 3; g++) {
    const a = currentActorId(s.state);
    for (let st = 0; st < 12; st++) { const nx = dispatch(s, chooseCommand(s.state), rng); if (nx.error) break; s = nx; if (currentActorId(s.state) !== a || s.state.status !== 'active') break; }
    if (s.state.status === 'active' && currentActorId(s.state) === a) { const nx = dispatch(s, { type: 'end_turn', actorId: a }, rng); if (nx.error) break; s = nx; }
  }
  // Profile 113'te eklenen YZ alanları (`rol`, `kaynak`, `esyaOnceligi`) 112'de okunmaz; olaylardaki savaşçı kopyasından süzülür
  // (veri farkı, davranış farkı değil). `ucus` kalır.
  const strip = function (this: unknown, k: string, v: unknown) {
    if (yukBilgisi(this, k)) return undefined;
    if (k === 'avatar') return esyasizJeton(v);
    // Görev ZIHIN-ATLAMA-1: profilin `zihinAtlama` alanı 115 ve altında okunmaz (veri farkı).
    if (k === 'zihinAtlama') return undefined;
    if (k !== 'yz' || !v || typeof v !== 'object') return v;
    const { rol: _r, kaynak: _k, esyaOnceligi: _e, ...rest } = v as Record<string, unknown>;
    return Object.keys(rest).length ? rest : undefined;
  };
  return { sig: fnv(JSON.stringify(s.events, strip)), session: s };
}

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('kâğıt boss kısa savaşı: 112 imzası kancalardan önceki ağaçla aynı', () => {
  for (const [id, k] of KAYITLAR) {
    it(`${id} (112, tohum 7)`, () => {
      const { sig, session } = bossSignature(k.sheet, 7, 112);
      expect(JSON.stringify(replay(session.events))).toBe(JSON.stringify(session.state));
      expect(sig, `${id}: ${sig}`).toBe(GOLD[id]);
    }, 600_000);
  }
});

describe('ortak motor (113): Çöl/Kale/Mağara/Orman imzası 113 = MC3 altını (3 tohum)', () => {
  it('113 = altın', () => {
    const gold = (mc3 as unknown as { imza: Record<string, Record<string, string>> }).imza['3'];
    for (const id of ['col', 'kale', 'magara', 'orman']) expect(signature(id, 3, BOSS_ESYA113_VERSION), id).toBe(gold![id]);
  }, 3_600_000);
});
