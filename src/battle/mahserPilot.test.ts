/**
 * MAHSER-YOL-A pilot: Hodbin ve Yavuz kâğıtları (ayar katmanı, jeton, efsanevi vuruş) ve canavar tabanlı kâğıdın iki yapay zekâ kuralı
 * (dost güçlendirmesi yalnız saldıramıyorken; Abjure Foes yalnız yeni hedefe).
 */
import { describe, expect, it } from 'vitest';
import kayit from '../../data/kagit-dusmanlar.json';
import boss from '../../data/boss-gorsel.json';
import { createMapBattle, planParticipants } from '../app/setup';
import { kagitSheet, sheetFoeCombatant } from '../app/sheetFoe';
import { getMonster, spells } from '../data';
import { seededRng } from '../rules/dice';
import { partyAt } from '../sim/balance';
import { contextFor, dispatch, GM_CONTEXT, type Session } from '../ui/session';
import type { BattleEvent, BattleState, Combatant } from '.';
import { chooseCommand, scoredCandidates } from './ai';
import { legendaryLeft, legendaryOf } from './boss';
import { bossProfilHatalari } from './bossProfil';
import { bossGorsel } from './bossFazlar';

const TABANLI = Object.entries(kayit.kagitlar as unknown as Record<string, { sheet: { bossProfili?: { canavarTabani?: unknown } } }>)
  .filter(([, k]) => k.sheet.bossProfili?.canavarTabani).map(([k]) => k);
const kur = (k: string): Combatant => sheetFoeCombatant(kagitSheet(`kagit:${k}`)!, { id: 'b' });
function savas(k: string): Session {
  const s = createMapBattle(planParticipants({ party: partyAt(20, 'k18-fighter').map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [{ monster: getMonster('erinyes'), count: 1 }],
    sheetEnemies: [{ id: 'b', sheet: kagitSheet(`kagit:${k}`)! }], mapId: 'buzul-acik', variantId: 'gunduz' }), { mapId: 'buzul-acik', variantId: 'gunduz' }, seededRng(3));
  return dispatch(s, { type: 'start_battle' }, seededRng(3), GM_CONTEXT);
}
const bossOf = (s: BattleState): Combatant => Object.values(s.combatants).find((c) => c.bossProfil)!;
const sirada = (s: BattleState, ek: Partial<Combatant> = {}): BattleState => {
  const b = bossOf(s);
  return { ...s, turnIndex: s.order.indexOf(b.id), combatants: { ...s.combatants, [b.id]: { ...b, ...ek } } };
};
const parti = (s: BattleState) => Object.values(s.combatants).filter((c) => c.side === 'party');
/** Partiyi bossun `uzak` altıgen soluna dizer. */
const diz = (s: BattleState, uzak: number): BattleState => {
  const b = bossOf(s);
  const at = { col: 14, row: 5 };
  const yer = Object.fromEntries(parti(s).map((c, i) => [c.id, { ...c, pos: { col: at.col - uzak, row: 3 + i } }]));
  return { ...s, combatants: { ...s.combatants, ...yer, [b.id]: { ...s.combatants[b.id]!, pos: at } } };
};

describe('pilot kâğıtları', () => {
  it('jeton bağlı; efsanevi vuruşun saldırı adı kâğıdın saldırılarında', () => {
    expect(TABANLI).toEqual(expect.arrayContaining(['hodbin', 'yavuz']));
    for (const k of TABANLI) {
      const c = kur(k); const p = c.bossProfil!;
      expect(c.avatar.src, k).toBe(bossGorsel(p.gorsel!)!.dosya);
      expect(Object.keys(boss.mahser), k).toContain(p.gorsel);
      for (const a of p.efsanevi?.actions ?? []) if (a.kind === 'strike') expect(c.attacks.map((x) => x.name), `${k} ${a.id}`).toContain(a.attack);
    }
  });
  it('ayarlar kaydın kendisinde: Hodbin için can eki ve hakkı kâğıttan; Pit Fiend değişmez', () => {
    const pr = kur('hodbin').bossProfil!;
    expect(kur('hodbin').maxHp).toBe(getMonster('pit-fiend').hp + (pr.canEk ?? 0));
    expect(legendaryOf(savas('hodbin').state, bossOf(savas('hodbin').state))?.uses).toBe(pr.efsanevi!.uses);
    expect(kur('yavuz').attacksPerAction).toBe(3);
  });
  it('efsanevi vuruş yalnız silahın kendisi: sınıf eki (Radiant Strikes, Smite) işlemez', () => {
    let vurus = 0;
    for (let seed = 1; seed <= 12 && vurus < 3; seed++) {
      let s = savas('hodbin'); const st0 = diz(s.state, 1);
      const p0 = parti(st0)[0]!; s = { ...s, state: { ...st0, turnIndex: st0.order.indexOf(p0.id) } };
      const r = dispatch(s, { type: 'end_turn', actorId: p0.id }, seededRng(seed), contextFor(s.state, p0.id));
      const ev: BattleEvent[] = r.events.slice(s.events.length);
      const i = ev.findIndex((e) => e.type === 'legendary_used');
      expect(i).toBeGreaterThanOrEqual(0);
      for (const e of ev.slice(i)) {
        if (e.type !== 'attack_resolved' || !e.hit || e.actorId !== bossOf(s.state).id) continue;
        vurus++;
        expect((e.extra ?? []).map((x) => [x.type, x.rolls.length])).toEqual([['radiant', e.critical ? 12 : 6]]);
      }
      expect(ev.some((e) => e.type === 'spell_cast')).toBe(false);
    }
    expect(vurus).toBeGreaterThan(0);
  });
});

describe('efsanevi hak 0', () => {
  const eylem = { id: 'x', tr: 'X', en: 'X', kind: 'strike', attack: 'X' };
  it('yalnız canavar tabanlı kâğıtta geçerli', () => {
    const p = (uses: number, ek: object = {}) => bossProfilHatalari({ ...ek, efsanevi: { uses, actions: [eylem] } }, 'k');
    expect(p(0, { canavarTabani: { kimlik: 'solar', silah: 'hand-of-mercy' } }).filter((h) => h.includes('uses'))).toEqual([]);
    expect(p(0).some((h) => h.includes('uses'))).toBe(true);
  });
  it('hakkı 0 olan boss hiç efsanevi eylem yapmaz', () => {
    // Kayda bağlı değil (Rafet'in hakkı ayarla değişir): aynı kâğıt, hak 0.
    const s = savas('rafet').state; const b0 = bossOf(s);
    const b: Combatant = { ...b0, bossProfil: { ...b0.bossProfil!, efsanevi: { ...b0.bossProfil!.efsanevi!, uses: 0 } } };
    expect(legendaryOf(s, b0)!.uses).toBe(1);
    expect(legendaryOf(s, b)!.uses).toBe(0);
    expect(legendaryLeft(b, legendaryOf(s, b)!)).toBe(0);
  });
});

describe('tabanlı kâğıdın yapay zekâ kuralları', () => {
  it('saldırabilecekken eylemini Bless\'e harcamaz; tabansız aynı kâğıt eski kuralla atar', () => {
    const s = sirada(diz(savas('hodbin').state, 4));
    const ilkEylem = (st: BattleState) => { const c = chooseCommand(st); return c.type === 'cast_spell' ? c.spellName : c.type; };
    expect(ilkEylem(s)).not.toBe('Bless');
    const b = bossOf(s);
    const eski = sirada(s, { tabanId: undefined, concentration: undefined, features: [], economy: { ...b.economy, bonus: true } });
    expect(ilkEylem(eski)).toBe('Bless');
  });
  it('saldırabilecekken dostuna Lay On Hands ya da şifa yok; kendini iyileştirmek serbest', () => {
    const s0 = sirada(diz(savas('hodbin').state, 1)); const b = bossOf(s0);
    const e = Object.values(s0.combatants).find((c) => c.side === 'enemies' && c.id !== b.id)!;
    const dusmus = (st: BattleState): BattleState => ({ ...st, combatants: { ...st.combatants, [e.id]: { ...st.combatants[e.id]!, hp: 5, pos: { col: 15, row: 5 } } } });
    const dosta = (c: ReturnType<typeof chooseCommand>) => 'targetId' in c && c.targetId === e.id;
    const adaylar = (st: BattleState) => scoredCandidates(st, bossOf(st)).scored.map((x) => x.cmd).filter(dosta);
    const s = dusmus(s0);
    expect(adaylar(s)).toEqual([]);
    expect(dosta(chooseCommand(s))).toBe(false);
    // Kendisi: canı üçte birin altındayken havuz yine kendine.
    const yarali = sirada(s, { hp: 60 });
    const kendine = scoredCandidates(yarali, bossOf(yarali)).scored.some((x) => x.cmd.type === 'use_feature' && 'targetId' in x.cmd && x.cmd.targetId === b.id) || (() => { const c = chooseCommand(yarali); return c.type === 'use_feature' && c.targetId === b.id; })();
    expect(kendine).toBe(true);
  });
  it('bütün saldırıları bağışık hedefe boşa giden boss dostuna destek olabilir; tek hedef bile hasar alıyorsa olmaz (170 süzgeci)', () => {
    const s0 = sirada(diz(savas('gazab').state, 2)); const b = bossOf(s0);
    const e = Object.values(s0.combatants).find((c) => c.side === 'enemies' && c.id !== b.id)!;
    const TUM = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'];
    // Rage sürerken tabanın Hellfire'ı kapalı; etkisiz düz bir silah (imza silahının isabet etkisi bağışık hedefte de işe yarar, 170 onu elemez).
    const kur2 = (bagisik: (i: number) => boolean): BattleState => ({ ...s0, combatants: { ...s0.combatants,
      ...Object.fromEntries(parti(s0).map((c, i) => [c.id, bagisik(i) ? { ...c, immunities: TUM } : c])),
      [b.id]: { ...bossOf(s0), rage: { refreshed: true, added: [] }, multiattack: false, attacks: [], weaponOptions: [{ label: 'Kılıç', attackBonus: 14, damage: '2d8+8', damageType: 'slashing', ranged: false, spell: false, reachFt: 5, tag: 'kılıç' }] }, [e.id]: { ...e, hp: 5, pos: { col: 15, row: 5 } } } });
    const dosta = (st: BattleState) => { const l = scoredCandidates(st, bossOf(st)).scored.map((x) => x.cmd); return [chooseCommand(st), ...l].filter((c) => 'targetId' in c && c.targetId === e.id); };
    const hepsi = kur2(() => true);
    expect(dosta(hepsi).length).toBeGreaterThan(0);
    expect(chooseCommand(hepsi).type).not.toBe('end_turn');
    expect(dosta(kur2((i) => i > 0))).toEqual([]);
  });
  it('yolu ve görüşü kesen duvarda hasarsız zayıflatmayı tekrarlamaz: yer değiştirir, eylemini boşa harcamaz; duvar yokken aday listesi süzülmez', () => {
    const s0 = sirada(diz(savas('atalet').state, 3)); const b = bossOf(s0);
    const satir = s0.map!.tiles.length;
    const duvar = { id: 'z-duvar', name: 'Wall of Ice', spellId: 'wall-of-ice', casterId: b.id, side: 'enemies', dc: 21, slotLevel: 6, hexes: Array.from({ length: satir }, (_, row) => [{ col: 12, row }, { col: 13, row }]).flat(),
      spec: spells.find((x) => x.id === 'wall-of-ice')?.mechanics.k62?.zone };
    const s: BattleState = { ...s0, map: { ...s0.map!, zones: [...(s0.map!.zones ?? []), duvar as never] } };
    const hasarli = (st: BattleState, suzgecsiz = false) => scoredCandidates(st, bossOf(st), suzgecsiz).scored;
    const ham = hasarli(s, true);
    expect(ham.length).toBeGreaterThan(0);
    expect(ham.some((x) => (x.parts.hasar ?? 0) > 0)).toBe(false);
    expect(hasarli(s).filter((x) => x.desc.id !== 'y1:duvar')).toEqual([]);
    expect(chooseCommand(s).type).not.toBe('end_turn');
    expect(JSON.stringify(hasarli(s0).map((x) => x.cmd))).toBe(JSON.stringify(hasarli(s0, true).map((x) => x.cmd)));
  });
  it('Abjure Foes: etkisi sürerken, hedefler korkmuşken ya da menzilde kimse yokken aday değil', () => {
    const s = sirada(diz(savas('hodbin').state, 4)); const b = bossOf(s);
    const key = b.features!.find((f) => f.effect.kind === 'abjure')!.key;
    const aday = (st: BattleState) => scoredCandidates(st, bossOf(st)).scored.some((x) => x.cmd.type === 'use_feature' && x.cmd.feature === key);
    const partiye = (p: (c: Combatant, i: number) => Partial<Combatant>): BattleState => ({ ...s, combatants: { ...s.combatants, ...Object.fromEntries(parti(s).map((c, i) => [c.id, { ...c, ...p(c, i) }])) } });
    expect(aday(s)).toBe(true);
    expect(aday(partiye((_, i) => (i ? {} : { effects: [{ id: `${key}-${b.id}`, name: 'Abjure Foes', sourceId: b.id, until: 99 }] })))).toBe(false);
    expect(aday(partiye(() => ({ conditions: ['Frightened'] })))).toBe(false);
    expect(aday(diz(s, 13))).toBe(false);
  });
});
