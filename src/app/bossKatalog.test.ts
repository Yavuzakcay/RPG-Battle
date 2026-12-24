/**
 * Görev DUSMAN-KAGIT-2B: katalog güçleri kâğıt bossta. Kurgusal 20. seviye Fighter kâğıdı, profilinde `katalog` (kayıt veriden
 * seçilir: aura + efsanevi eklemesi olan, yalnız dost olmayan ilk kayıt; kodda ad yok). Canavar boss ile kâğıt boss aynı katalog
 * kurulumunu alır; profilsiz ve partideki kâğıt değişmez; çökmesiz savaş, replay ve kayıt/yükleme.
 */
import { describe, expect, it } from 'vitest';
import { chooseCommand } from '../battle/ai';
import { combatantFromSheet, currentActorId, replay, sheetFoe, type BattleState, type Combatant } from '../battle';
import { legendaryOf } from '../battle/boss';
import { bossProfilHatalari, type BossProfil } from '../battle/bossProfil';
import { allGuc, gucKimligi } from '../battle/katalog109Data';
import { getMonster } from '../data';
import { seededRng } from '../rules/dice';
import type { CharacterSheet } from '../rules/stats';
import { partyAt } from '../sim/balance';
import { dispatch, GM_CONTEXT, type Session } from '../ui/session';
import { restoreSession, serializeSession } from './battleSave';
import { createMapBattle, planParticipants, type BattlePlan } from './setup';

const G = allGuc();
const KID = Object.keys(G).find((k) => !G[k]!.yalnizDost && G[k]!.auralar?.length && G[k]!.pasif && G[k]!.efsanevi?.some((a) => a.add))!;
const L20 = partyAt(20, 'standart');
const fighter = L20.find((s) => s.classId === 'fighter')!;
const heroes = L20.filter((s) => s.classId !== 'fighter');
const PROFIL: BossProfil = { efsanevi: { uses: 3, actions: [{ id: 'k-darbe', tr: 'Darbe', en: 'Strike', kind: 'strike' }] }, lr: 3, katalog: KID };
const boss: CharacterSheet = { ...fighter, name: 'Katalog Kâğıt Boss', bossProfili: PROFIL };
const plan = (p: Partial<BattlePlan>): BattlePlan => ({ party: heroes.map((sheet, i) => ({ id: `k${i + 1}`, sheet })), enemies: [], mapId: 'col', variantId: 'gunduz', ...p });
/** Katalog kurulum etkisi (kimlik, ad ve kaynak savaşçıya göre: karşılaştırmada çıkarılır). */
const k109Fx = (c: Combatant) => {
  const e = c.effects?.find((x) => x.id === `k109:${c.id}`);
  if (!e) return undefined;
  const { id: _i, name: _n, sourceId: _s, ...rest } = e;
  return rest;
};

function play(session: Session, seed: number, maxRounds = 12): Session {
  const rng = seededRng(seed);
  let s = dispatch(session, { type: 'start_battle' }, rng, GM_CONTEXT);
  for (let guard = 0; guard < 3000 && s.state.status === 'active' && s.state.round <= maxRounds; guard++) {
    const actorId = currentActorId(s.state);
    for (let step = 0; step < 12; step++) {
      const next = dispatch(s, chooseCommand(s.state), rng);
      if (next.error) break;
      s = next;
      if (currentActorId(s.state) !== actorId || s.state.status !== 'active') break;
    }
    if (s.state.status === 'active' && currentActorId(s.state) === actorId) {
      const next = dispatch(s, { type: 'end_turn', actorId }, rng);
      if (next.error) break;
      s = next;
    }
  }
  return s;
}

describe('katalog güçleri kâğıt bossta', () => {
  it('profil geçerli; bilinmeyen katalog kaydı reddedilir; katalog kimliği yalnız düşman tarafında', () => {
    expect(KID).toBeTruthy();
    expect(bossProfilHatalari(PROFIL)).toEqual([]);
    expect(bossProfilHatalari({ katalog: 'boyle-kayit-yok' })).toHaveLength(1);
    const foe = combatantFromSheet(boss, { id: 'b', ownerId: '', side: 'enemies' });
    expect(foe.katalogId).toBe(KID);
    expect(gucKimligi(foe)).toBe(KID);
    const pc = combatantFromSheet(boss, { id: 'b', ownerId: 'p' });
    expect(pc.katalogId).toBeUndefined();
    expect(JSON.stringify(pc)).toBe(JSON.stringify({ ...combatantFromSheet(fighter, { id: 'b', ownerId: 'p' }), name: boss.name }));
  });

  it('canavar boss ile kâğıt boss aynı katalog kurulumunu alır (aura/pasif etkisi, bağlı alanlar, efsanevi eklemeleri)', () => {
    const s = createMapBattle(planParticipants(plan({ enemies: [{ monster: getMonster(KID), count: 1 }], sheetEnemies: [{ id: 'b', sheet: boss }] })),
      { mapId: 'col', variantId: 'gunduz' }, seededRng(7)).state;
    const mon = Object.values(s.combatants).find((c) => c.monsterId === KID)!;
    const sheet = Object.values(s.combatants).find(sheetFoe)!;
    expect(k109Fx(sheet)).toBeDefined();
    expect(JSON.stringify(k109Fx(sheet))).toBe(JSON.stringify(k109Fx(mon)));
    const zonesOf = (c: Combatant) => (s.map?.zones ?? []).filter((z) => z.casterId === c.id && z.id.startsWith(`k109:${c.id}:`)).map((z) => z.spellId);
    expect(zonesOf(sheet)).toEqual(zonesOf(mon));
    const added = G[KID]!.efsanevi!.filter((a) => a.add).map((a) => a.id);
    expect(legendaryOf(s, sheet)!.actions.map((a) => a.id)).toEqual(['k-darbe', ...added]);
  });

  it('profilsiz düşman kâğıdı katalog kurulumu almaz', () => {
    const s = createMapBattle(planParticipants(plan({ sheetEnemies: [{ id: 'f', sheet: fighter }] })), { mapId: 'col', variantId: 'gunduz' }, seededRng(7)).state;
    const c = Object.values(s.combatants).find(sheetFoe)!;
    expect(c.katalogId).toBeUndefined();
    expect(c.effects?.some((e) => e.id.startsWith('k109:'))).toBeFalsy();
  });

  it('çökmesiz savaş, katalog gücü kullanılır; replay ve kayıt/yükleme aynı (3 tohum)', () => {
    const added = new Set(G[KID]!.efsanevi!.filter((a) => a.add).map((a) => a.id));
    let added_ = 0, reborn = 0;
    // Tohumlar katalog eylemine sıra gelenlerden (189: partinin Rogue'u gizlenince savaşların akışı değişti; 1, 2, 3'te hiç gelmiyor).
    for (const seed of [1, 7, 10]) {
      const session = createMapBattle(planParticipants(plan({ sheetEnemies: [{ id: 'b', sheet: boss }] })), { mapId: 'col', variantId: 'gunduz' }, seededRng(400 + seed));
      const id = Object.values(session.state.combatants).find(sheetFoe)!.id;
      const end = play(session, seed);
      expect(end.state.round).toBeGreaterThan(0);
      // Katalogdan eklenen efsanevi eylem ve katalog özel gücü (Rebirth: boss düşünce çağrı).
      added_ += end.events.filter((e) => e.type === 'legendary_used' && e.actorId === id && added.has(e.actionId)).length;
      reborn += end.events.filter((e) => e.type === 'summoned' && (e.ownerId === id || e.combatant.summon?.by === id)).length;
      expect(JSON.stringify(replay(end.events))).toBe(JSON.stringify(end.state));
      const restored = restoreSession(serializeSession(end));
      expect(restored.ok && JSON.stringify(restored.session.state)).toBe(JSON.stringify(end.state));
    }
    expect(added_).toBeGreaterThan(0);
    if (G[KID]!.ozel?.rebirth) expect(reborn).toBeGreaterThan(0);
  }, 900_000);

  it('B öncesi kurulan (katalogId olmayan) savaşçıda katalog alanı okunmaz: eski kayıt aynı çözülür', () => {
    const c = combatantFromSheet(boss, { id: 'b', ownerId: '', side: 'enemies' });
    const { katalogId: _k, ...old } = c;
    expect(gucKimligi(old as Combatant)).toBeUndefined();
    const st = { kuralSurumu: 110 } as BattleState;
    expect(legendaryOf({ ...st, combatants: {}, map: undefined } as unknown as BattleState, old as Combatant)?.actions.map((a) => a.id)).toEqual(['k-darbe']);
  });
});
