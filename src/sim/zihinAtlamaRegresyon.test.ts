/**
 * Görev ZIHIN-ATLAMA-1 (kural sürümü 116) hızlı regresyonu. Yapay zekâ zihin atlamayı kullanmaz (ZIHIN-ATLAMA-2): bu yüzden
 * 116'da hiçbir savaş değişmemeli. (1) Kâğıt boss kısa savaşları (Mora, Tarvok, Hex; 20. seviye standart parti, Çöl, 3 tur):
 * son durum imzası 114 ve 116'da değişiklikten önceki ağacın altınıyla aynı (profil verisi olaylara girer; imza son durumdan:
 * can, yaşam, konum). (2) Çöl/Kale/Mağara/Orman: 113 = MC3 altını (motorun eski sürüm yolu bozulmadı), 116 = 115 (3 tohum). Kâğıtlar veriden (kodda ad yok).
 */
import { afterEach, describe, expect, it } from 'vitest';
import registry from '../../data/kagit-dusmanlar.json';
import { chooseCommand } from '../battle/ai';
import { currentActorId, replay } from '../battle';
import { setDefaultRuleVersion } from '../battle/create';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { createMapBattle, planParticipants } from '../app/setup';
import { dispatch, GM_CONTEXT } from '../ui/session';
import { partyAt } from './balance';
import mc3 from './mc3-altin.json';
import { signature } from './mc3EskiYeni';
import { ZIHIN_ACILIS_VERSION, ZIHIN_VERSION } from '../battle/zihinSurum';
import { MORA_DENGE_VERSION } from '../battle/moraDengeSurum';

/** ZIHIN-ATLAMA-1 öncesi ağaç (birlesik 0cc23b87), kural sürümü 114, tohum 7. Mora ZIHIN-ATLAMA-2'de yeniden (kâğıtta DEX 14 → 13, AC 16); MORA-CUBBE-VE-DENGE'de yeniden aynı ağaçta (DEX 14, cübbe 12 + 2: AC 16); MORA-CUBBE-VE-DENGE 3'te bugünkü ağaçtan (kâğıtta eski
 * ağacın tanımadığı alanlar; bugünkü kod değişiklik öncesi veriyle eski altını aynen veriyor, fark yalnız veri: Faz 2 30d10 vb.). */
const ALTIN: Record<string, string> = { mora: '5a5fe2cc', tarvok: 'afa0fa02', hex: 'b578fe2e' };
// Görev KARA-MALEK-KAGIT: altın yalnız dondurulduğu ağaçtaki kâğıtları tutar; sonradan eklenen kâğıdın eski imzası yoktur. Altındaki kâğıt kayıttan silinirse test düşer.
const KAYITLAR = Object.keys(ALTIN).filter((id) => !id.startsWith('_')).map((id): [string, { sheet: CharacterSheet }] => [id, (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet }> }).kagitlar[id]!]);

function fnv(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

function bossEnd(sheet: CharacterSheet, seed: number, version: number): { sig: string; ok: boolean } {
  setDefaultRuleVersion(version);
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
  const cs = Object.values(s.state.combatants).map((c) => `${c.id}:${c.hp}:${c.life}:${c.pos ? `${c.pos.col},${c.pos.row}` : '-'}`).sort();
  return { sig: fnv(`${s.state.status}|${s.state.round}|${s.events.length}|${cs.join(';')}`), ok: JSON.stringify(replay(s.events)) === JSON.stringify(s.state) };
}

afterEach(() => setDefaultRuleVersion(CURRENT_RULES));

describe('ZIHIN-ATLAMA-1: kâğıt boss kısa savaşı 114 ve 116 = öncesi ağaç', () => {
  for (const [id, k] of KAYITLAR) {
    it(`${id} (tohum 7)`, () => {
      const v114 = bossEnd(k.sheet, 7, 114);
      expect(v114.ok).toBe(true);
      expect(v114.sig, `${id} 114`).toBe(ALTIN[id]);
      const v116 = bossEnd(k.sheet, 7, ZIHIN_VERSION);
      expect(v116.ok).toBe(true);
      // ZIHIN-ATLAMA-2: zihin atlayan boss 116'da yapay zekâyla atlar (savaş değişir); diğerleri 116 = 114.
      if (!k.sheet.bossProfili?.zihinAtlama) expect(v116.sig, `${id} 116`).toBe(ALTIN[id]);
    }, 600_000);
  }
});

describe('ZIHIN-ATLAMA-1: ortak motor', () => {
  // MC3 altını 113'e dek geçerli (114 YZ-DUZELT yapay zekâ kararlarını değiştirdi); 116 = 115 aynı ağaçta.
  it('Çöl/Kale/Mağara/Orman (3 tohum): 113 = MC3 altını, 116 = 115', () => {
    const gold = (mc3 as unknown as { imza: Record<string, Record<string, string>> }).imza['3'];
    for (const id of ['col', 'kale', 'magara', 'orman']) {
      expect(signature(id, 3, 113), `${id} 113`).toBe(gold![id]);
      expect(signature(id, 3, ZIHIN_VERSION), `${id} 116`).toBe(signature(id, 3, ZIHIN_VERSION - 1));
    }
  }, 3_600_000);
});

describe('MORA-CUBBE-VE-DENGE 2–3 (kural sürümü 117, 118): açılış hamlesi ve denge alanları yalnız onları taşıyan kâğıt/eşyada', () => {
  it('açılışsız kâğıt bosslar 117 ve 118 = 114 altını; Çöl/Kale/Mağara/Orman (3 tohum) 118 = 117 = 116', () => {
    for (const [id, k] of KAYITLAR) {
      if (k.sheet.bossProfili?.zihinAtlama) continue;
      for (const v of [ZIHIN_ACILIS_VERSION, MORA_DENGE_VERSION]) {
        const r = bossEnd(k.sheet, 7, v);
        expect(r.ok).toBe(true);
        expect(r.sig, `${id} ${v}`).toBe(ALTIN[id]);
      }
    }
    for (const id of ['col', 'kale', 'magara', 'orman']) {
      const v116 = signature(id, 3, ZIHIN_VERSION);
      expect(signature(id, 3, ZIHIN_ACILIS_VERSION), `${id} 117`).toBe(v116);
      expect(signature(id, 3, MORA_DENGE_VERSION), `${id} 118`).toBe(v116);
    }
  }, 3_600_000);
});
