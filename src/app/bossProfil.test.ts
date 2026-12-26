/**
 * Görev DUSMAN-KAGIT-2 (A): kâğıt bossun profili. Şema, partide yok sayılma, profilsiz kâğıdın değişmemesi, 20. seviye Fighter
 * kâğıt boss (3 efsanevi eylem, Legendary Resistance 3, Faz 2) ile çökmesiz savaş + tur başına efsanevi sınırı + replay,
 * rakip parti (profilli + düz kâğıt), Serüven CR ezmesi, eşya görsel tetiği ve kodda boss adına koşul olmadığı.
 */
import { describe, expect, it } from 'vitest';
import gorsel from '../../data/boss-gorsel.json';
import registry from '../../data/kagit-dusmanlar.json';
import varyant from '../../data/esya-gorsel-varyant.json';
import katalogItems from '../../data/items-katalog.json';
import { chooseCommand } from '../battle/ai';
import { combatantFromSheet, currentActorId, replay, sheetFoe, type BattleEvent, type BattleState } from '../battle';
import { bossProfilHatalari, type BossProfil } from '../battle/bossProfil';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { partyAt } from '../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { restoreSession, serializeSession } from './battleSave';
import { bossDefeatsIn, currentVariant, itemVariants, variantKey } from './itemVariant';
import { combatantCr, kayitSheet, sheetFoeCombatant } from './sheetFoe';
import { createMapBattle, planParticipants, type BattlePlan } from './setup';

const L20 = partyAt(20, 'standart');
const fighter = L20.find((s) => s.classId === 'fighter')!;
const heroes = L20.filter((s) => s.classId !== 'fighter');
/** Görsel anahtarı veriden (kodda ad yok): `boss-gorsel.json` `ana` bölümünün ilki. */
const gorselKey = Object.keys((gorsel as unknown as { ana: Record<string, unknown> }).ana)[0]!;
/** Görsel varyantlı ilk eşya (veriden). */
const variantItem = (() => {
  for (const id of Object.keys((varyant as unknown as { esyalar: Record<string, unknown> }).esyalar)) {
    const d = itemVariants(id);
    const v = d && Object.keys(d.varyantlar).find((k) => k !== d.varsayilan);
    if (v) return { id, v };
  }
  return null;
})();

const PROFIL: BossProfil = {
  efsanevi: { uses: 3, actions: [
    { id: 'k-darbe', tr: 'Darbe', en: 'Strike', kind: 'strike' },
    { id: 'k-isin', tr: 'Işın', en: 'Ray', kind: 'rays', count: 1, dice: '2d6', damageType: 'fire', bonus: 11, rangeFt: 60, oncePerTurn: true },
    { id: 'k-buyruk', tr: 'Buyruk', en: 'Command', kind: 'command', count: 1, dc: 17, rangeFt: 60, word: 'halt', oncePerTurn: true },
  ] },
  lr: 3,
  faz2: { esik: 0.5, ac: 2, efsaneviEk: 1, not: { tr: 'Öfke', en: 'Wrath' } },
  yz: { ucus: true },
  gorsel: gorselKey,
  cr: '20',
  ...(variantItem ? { tetikler: [{ olay: 'yenildi' as const, etki: { esyaVaryant: { esya: variantItem.id, varyant: variantItem.v } } }] } : {}),
};
const boss: CharacterSheet = { ...fighter, name: 'Kâğıt Boss', bossProfili: PROFIL };

function play(session: Session, seed: number, onStep?: (s: Session, fresh: BattleEvent[]) => void, maxRounds = 15): Session {
  const rng = seededRng(seed);
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let guard = 0; guard < 3000 && s.state.status === 'active' && s.state.round <= maxRounds; guard++) {
    const actorId = currentActorId(s.state);
    for (let step = 0; step < 12; step++) {
      const next = dispatch(s, chooseCommand(s.state), rng);
      if (next.error) break;
      onStep?.(next, next.events.slice(s.events.length));
      s = next;
      if (currentActorId(s.state) !== actorId || s.state.status !== 'active') break;
    }
    if (s.state.status === 'active' && currentActorId(s.state) === actorId) {
      const next = dispatch(s, { type: 'end_turn', actorId }, rng);
      if (next.error) break;
      onStep?.(next, next.events.slice(s.events.length));
      s = next;
    }
  }
  return s;
}
const plan = (sheetEnemies: BattlePlan['sheetEnemies'], party = heroes): BattlePlan => ({
  party: party.map((sheet, i) => ({ id: `k${i + 1}`, sheet })), enemies: [], sheetEnemies, mapId: 'col', variantId: 'gunduz',
});

describe('boss profili: şema ve kurulum', () => {
  it('fikstür profil geçerli; hatalı alanlar reddedilir; kayıt defterindeki profiller geçerli', () => {
    expect(bossProfilHatalari(PROFIL)).toEqual([]);
    expect(bossProfilHatalari({ efsanevi: { uses: 0, actions: [{ id: 'x', tr: 'x', en: 'x', kind: 'uc' }] }, lr: 11, yz: { kos: true }, cr: '7.5', gorsel: 'yok-boyle', bilinmez: 1 }))
      .toHaveLength(7);
    expect(bossProfilHatalari({ tetikler: [{ olay: 'yenildi', kosul: { can: 1 }, etki: {} }] })).toHaveLength(2);
    const kayitlar = (registry as unknown as { kagitlar: Record<string, { sheet: CharacterSheet; cr?: string }> }).kagitlar;
    for (const [id, k] of Object.entries(kayitlar)) if (k.sheet.bossProfili) expect(bossProfilHatalari(k.sheet.bossProfili, id)).toEqual([]);
  });

  it('partide profil yok sayılır; profilsiz düşman kâğıdı DUSMAN-KAGIT-1 ile aynı', () => {
    const plain = combatantFromSheet(fighter, { id: 'a', ownerId: 'p' });
    expect(JSON.stringify(combatantFromSheet(boss, { id: 'a', ownerId: 'p' }))).toBe(JSON.stringify({ ...plain, name: 'Kâğıt Boss' }));
    const foe = combatantFromSheet(fighter, { id: 'a', ownerId: 'p', side: 'enemies' });
    expect(JSON.stringify(foe)).toBe(JSON.stringify({ ...plain, avatar: { ...plain.avatar, esya: undefined }, side: 'enemies', ownerId: null })); // ALT-SINIF-ESYA: eşya görünümü yalnız partide
    expect(foe.bossProfil).toBeUndefined();
  });

  it('düşman tarafında profil: efsanevi, LR 3, Faz 2, görsel, elle CR', () => {
    const c = combatantFromSheet(boss, { id: 'b', ownerId: '', side: 'enemies' });
    expect(c.bossProfil?.efsanevi?.uses).toBe(3);
    expect(c.resources.legendaryResistance).toBe(3);
    expect(c.faz2).toMatchObject({ esik: 0.5, efsaneviEk: 1 });
    expect(c.avatar.src).toMatch(/^boss\//);
    expect(combatantCr(c).cr).toBe('20');
    expect(sheetFoe(c)).toBe(true);
  });

  it('kayıttaki cr profildekini ezer; profilsiz kâğıtta yalnız cr (efsanevi/LR yok)', () => {
    expect(combatantCr(sheetFoeCombatant(kayitSheet({ sheet: boss, cr: '17' }), { id: 'b' })).cr).toBe('17');
    const only = sheetFoeCombatant(kayitSheet({ sheet: fighter, cr: '5' }), { id: 'f' });
    expect(combatantCr(only).cr).toBe('5');
    expect(only.bossProfil?.efsanevi).toBeUndefined();
    expect(only.resources.legendaryResistance).toBeUndefined();
    expect(combatantCr(sheetFoeCombatant(kayitSheet({ sheet: boss }), { id: 'b' })).cr).toBe('20');
  });
});

describe('katalog eşya kancaları kâğıt düşmanda', () => {
  it('eşya torbası (paket, s110 kancası), isabet ekleri ve süren etkiler düşman tarafında partidekiyle aynı', () => {
    const items = (katalogItems as unknown as { esyalar: Array<{ name: string; kaynak?: string; paket?: Record<string, unknown> }> }).esyalar
      .filter((i) => i.kaynak === 'katalog-1' && i.paket && 's110' in i.paket).slice(0, 2).map((i) => i.name);
    expect(items.length).toBeGreaterThan(0);
    const armed: CharacterSheet = { ...fighter, itemNames: [...fighter.itemNames, ...items] };
    const pc = combatantFromSheet(armed, { id: 'a', ownerId: 'p' });
    const foe = combatantFromSheet(armed, { id: 'a', ownerId: 'p', side: 'enemies' });
    expect(pc.paket).toBeDefined();
    expect(JSON.stringify(pc.paket)).not.toBe(JSON.stringify(combatantFromSheet(fighter, { id: 'a', ownerId: 'p' }).paket));
    expect(JSON.stringify(foe)).toBe(JSON.stringify({ ...pc, avatar: { ...pc.avatar, esya: undefined }, side: 'enemies', ownerId: null }));
  });
});

describe('boss profili: savaş', () => {
  it('20. seviye Fighter kâğıt boss: tur başına efsanevi sınırı, LR ve Faz 2 kullanılır, replay aynı (3 tohum)', () => {
    let lr = 0, phase = 0, legendary = 0;
    for (const seed of [1, 2, 3]) {
      const session = createMapBattle(planParticipants(plan([{ id: 'b', sheet: boss }])), { mapId: 'col', variantId: 'gunduz' }, seededRng(200 + seed));
      const id = Object.values(session.state.combatants).find(sheetFoe)!.id;
      // Bossun sırası başlayınca hak yenilenir: iki tur başı arasında en çok `uses` (+ Faz 2 eki).
      let since = 0, max = 0, inPhase = false;
      const end = play(session, seed, (s, fresh) => {
        for (const e of fresh) {
          if (e.type === 'legendary_refresh' && e.actorId === id) since = 0;
          if (e.type === 'turn_ended' && e.nextActorId === id) since = 0;
          if (e.type === 'legendary_used' && e.actorId === id) { since++; legendary++; max = Math.max(max, since - (inPhase ? 1 : 0)); }
          if (e.type === 'phase_changed' && e.targetId === id) { inPhase = true; phase++; }
        }
        void s;
      });
      expect(max, `tohum ${seed}`).toBeLessThanOrEqual(3);
      const c = end.state.combatants[id]!;
      lr += 3 - (c.resources.legendaryResistance ?? 3);
      expect(c.resources.legendaryResistance ?? 0).toBeGreaterThanOrEqual(0);
      expect(JSON.stringify(replay(end.events))).toBe(JSON.stringify(end.state));
      const restored = restoreSession(serializeSession(end));
      expect(restored.ok && JSON.stringify(restored.session.state)).toBe(JSON.stringify(end.state));
    }
    expect(legendary).toBeGreaterThan(0);
    expect(lr).toBeGreaterThan(0);
    expect(phase).toBeGreaterThan(0);
  }, 900_000);

  it('rakip parti: profilli ve düz iki kâğıt düşman; yalnız profilli efsanevi kullanır', () => {
    const wizard = L20.find((s) => s.classId === 'wizard')!;
    const session = createMapBattle(planParticipants(plan([{ id: 'b', sheet: boss }, { id: 'w', sheet: { ...wizard, name: 'Rakip Büyücü' } }], heroes.slice(0, 3))),
      { mapId: 'col', variantId: 'gunduz' }, seededRng(301));
    const foes = Object.values(session.state.combatants).filter(sheetFoe);
    expect(foes).toHaveLength(2);
    const plainId = foes.find((c) => !c.bossProfil)!.id;
    const end = play(session, 4);
    expect(end.state.round).toBeGreaterThan(0);
    expect(end.events.some((e) => e.type === 'legendary_used' && e.actorId === plainId)).toBe(false);
    expect(JSON.stringify(replay(end.events))).toBe(JSON.stringify(end.state));
  }, 600_000);

  it('genel tetik: yenilen profilli boss eşya varyantını açar (kimlik gerekmez)', () => {
    if (!variantItem) return;
    const c = combatantFromSheet(boss, { id: 'b', ownerId: '', side: 'enemies' });
    const state = { status: 'finished', combatants: { b: { ...c, hp: 0 } } } as unknown as BattleState;
    const keys = bossDefeatsIn(state);
    expect(keys).toEqual([variantKey(variantItem.id, variantItem.v)]);
    expect(currentVariant(variantItem.id, keys)).toBe(variantItem.v);
    expect(bossDefeatsIn({ ...state, combatants: { b: c } } as unknown as BattleState)).toEqual([]);
  });
});

describe('kodda boss adına koşul yok', () => {
  // Boss adları veriden: ana boss görselleri ve kâğıt düşman kayıtları (kodda liste yok). "hex" aynı zamanda altıgen hedef türü
  // ve SRD Hex büyüsünün kimliği: tarama boss kimliği taşıyan alanlarla (canavar kimliği, profil, boss, kâğıt kaydı, ad)
  // karşılaştırmayı ve `case`/`includes` biçimlerini o alanlarda arar.
  const names = [...Object.keys((gorsel as unknown as { ana: Record<string, unknown> }).ana),
    ...Object.keys((registry as unknown as { kagitlar: Record<string, unknown> }).kagitlar)];
  const sources = import.meta.glob(['../**/*.ts', '../**/*.tsx', '!../**/*.test.ts', '!../**/*.test.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  const FIELD = String.raw`(?:monsterId|formMonsterId\([^)]*\)|bossProfil[\w?.]*|boss\w*(?:\??\.\w+)*|kagit\w*(?:\??\.\w+)*|\.name|sheet\??\.name)`;
  it('boss kimliği alanlarında boss adıyla koşul yok', () => {
    expect(names.length).toBeGreaterThan(0);
    const bad: string[] = [];
    for (const [path, src] of Object.entries(sources)) {
      for (const n of names) {
        const q = String.raw`['"\x60]${n}['"\x60]`;
        const re = new RegExp(String.raw`${FIELD}\s*[!=]==?\s*${q}|${q}\s*[!=]==?\s*${FIELD}|\[\s*${q}[^\]]*\]\.includes\(\s*${FIELD}`, 'i');
        if (re.test(src)) bad.push(`${path}: ${n}`);
      }
    }
    expect(bad).toEqual([]);
  });
  it('tarama kendi örneğini yakalar (kendini sınama)', () => {
    const n = names[0]!;
    const re = new RegExp(String.raw`${FIELD}\s*[!=]==?\s*['"\x60]${n}['"\x60]`, 'i');
    expect(re.test(`if (c.monsterId === '${n}') {}`)).toBe(true);
    expect(re.test(`if (c.bossProfil?.gorsel === "${n}") {}`)).toBe(true);
    expect(re.test(`if (kind === '${n}') {}`)).toBe(false);
  });
});
