/**
 * Görev KONS-YENIDEN (kural sürümü 178; SRD 5.2.1 s. 179 Concentration, "You lose Concentration on an effect the moment you start casting
 * a spell that requires Concentration"): aynı büyü yeniden yapılınca öncekinin alanı, süren etkileri ve çağrıları biter. Ölçü: araya
 * konsantrasyonun bitişi konmuş yapımla aynı sonuç. Sahne ve komut mekanik matrisin (`src/sim/matris/`); bütün konsantrasyon büyüleri denenir.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { combatantFromMonster, setDefaultRuleVersion } from './create';
import { execute } from './commands';
import { GM, P1 } from './fixtures';
import { applyEvents, replay } from './reduce';
import { CURRENT_RULES } from './ruleVersion';
import { S178_VERSION, s178On } from './s178Surum';
import { summonCleanup } from './summons';
import { FRESH_ECONOMY, type BattleEvent, type BattleState, type Combatant, type Command } from './types';
import { getMonster, spells } from '../data';
import type { Spell } from '../data/types';
import { zoneCmd, zoneGeo } from '../sim/matris/alanBuyu';
import { OZEL } from '../sim/matris/ozel';
import { srdSpell, type SrdSpell } from '../sim/matris/srd';
import { ally, caster, enemy, hex, scene } from '../sim/matris/kurulum';

afterEach(() => { setDefaultRuleVersion(CURRENT_RULES); });

/** Kurtarmalar tutmaz (etki yapışsın), bütün zarlar aynı. */
const zar = () => 0.05;
const BAD = { str: -30, dex: -30, con: -30, int: -30, wis: -30, cha: -30 };
/** Büyücü kendi alanında konsantrasyonunu yitirmesin (Storm of Vengeance). */
const IYI = { str: 60, dex: 60, con: 60, int: 60, wis: 60, cha: 60 };
type Kur = { st: BattleState; cmd: Command };

/** Sahne ve geçerli ilk komut (hedef düşman, dost, büyücü ya da nişan sırayla denenir); büyü bu sahnede yapılamıyorsa null. */
function sahne(v: number, sp: Spell): Kur | null {
  setDefaultRuleVersion(v);
  const s = srdSpell(sp.id) as SrdSpell;
  const geo = zoneGeo(sp, s);
  const st0 = scene([caster({ spellNames: [sp.name], saves: IYI, ...(OZEL[s.id]?.buyucuEk ?? {}) }),
    enemy('T', geo.t, { saves: BAD, ...(s.targetType ? { creatureType: s.targetType.toLowerCase() } : {}), ...(OZEL[s.id]?.hedefEk ?? {}) }),
    ally('B', hex(2, 16), { saves: BAD }), enemy('Z', hex(40, 2))]);
  const st = { ...st0, kuralSurumu: v };
  const { targetId: _t, targetHex: _h, ...ek } = zoneCmd(sp, geo, s);
  const temel = { type: 'cast_spell', actorId: 'A', spellName: sp.name, ...ek } as Command;
  for (const x of [zoneCmd(sp, geo, s), { targetId: 'T' }, { targetIds: ['T'] }, { targetId: 'B' }, { targetId: 'A' }, { targetHex: geo.t }, { targetHex: hex(5, 12) }, {}]) {
    const cmd = { ...temel, ...x } as Command;
    if (execute(st, cmd, P1, zar).ok) return { st, cmd };
  }
  return null;
}
const yenile = (st: BattleState): BattleState => ({ ...st, round: st.round + 1, combatants: { ...st.combatants, A: { ...(st.combatants.A as Combatant), economy: { ...FRESH_ECONOMY } } } });
const bitir = (st: BattleState, ad: string): BattleState => { const s = applyEvents(st, [{ type: 'concentration_ended', actorId: 'A', label: ad }]); return applyEvents(s, summonCleanup(s)); };
/** Büyücünün bu büyüye bağlı alanları, süren etkileri, süren çağrıları ve yaratıkların durumları (üretilen kimlik hariç). */
const bagli = (st: BattleState, ad: string) => ({
  alan: (st.map?.zones ?? []).filter((z) => z.casterId === 'A' && z.concentration === ad).map(({ id: _id, ...z }) => z),
  etki: Object.values(st.combatants).flatMap((c) => (c.effects ?? []).filter((e) => e.sourceId === 'A' && e.concentration === ad).map((e) => `${c.name}:${e.id}:${e.until ?? ''}`)),
  cagri: Object.values(st.combatants).filter((c) => c.summon?.by === 'A' && !c.summon.gone).map((c) => c.name),
  durum: Object.values(st.combatants).filter((c) => !c.summon).map((c) => `${c.name}:${[...c.conditions].sort().join()}`),
  kons: st.combatants.A?.concentration?.spell ?? null,
});

const KONS = spells.filter((sp) => sp.concentration && srdSpell(sp.id));
/** Büyüyü iki kez yapar (`ara`: araya konsantrasyonun bitişi girer). Hata metni: ikinci yapım geçersiz. */
function ikiKez(v: number, sp: Spell, ara: boolean) {
  const k = sahne(v, sp);
  if (!k) return null;
  const ilk = execute(k.st, k.cmd, P1, zar);
  if (!ilk.ok) return null;
  const orta = ara ? bitir(yenile(ilk.state), sp.name) : yenile(ilk.state);
  const son = execute(orta, k.cmd, P1, zar);
  if (!son.ok) return { ilk: bagli(ilk.state, sp.name), son: son.error };
  expect(replay([{ type: 'battle_started', state: orta }, ...son.events] as BattleEvent[]), sp.name).toEqual(son.state);
  return { ilk: bagli(ilk.state, sp.name), son: bagli(son.state, sp.name) };
}

describe('KONS-YENIDEN: aynı konsantrasyon büyüsü yeniden yapılınca önceki biter', () => {
  it('sürüm kapısı', () => { expect([s178On({ kuralSurumu: S178_VERSION }), s178On({ kuralSurumu: S178_VERSION - 1 })]).toEqual([true, false]); });
  const alanli: string[] = [];
  /** Sahnede yapılamayan ya da ikinci kez geçersiz olanlar: silah isabeti ister (smite), hedef eşyası düşer, yer değişir, biçimde büyü yok. */
  const DISARDA = ['Ensnaring Strike', 'Heat Metal', 'Shapechange', 'Shining Smite', 'Telekinesis', 'Tree Stride'];
  it('bütün konsantrasyon büyüleri: sonuç, arada konsantrasyonu bitirip yapmakla aynı; alan sayısı ilk yapımdaki kadar', () => {
    const disarda: string[] = [];
    for (const sp of KONS) {
      const r = ikiKez(S178_VERSION, sp, false); const olcu = ikiKez(S178_VERSION, sp, true);
      if (!r || !olcu || typeof r.son === 'string') { disarda.push(sp.name); continue; }
      expect(r.son, sp.name).toEqual(olcu.son);
      expect(r.son.alan.length, `${sp.name}: alan sayısı`).toBe(r.ilk.alan.length);
      if (r.ilk.alan.length) alanli.push(sp.name);
    }
    expect(disarda.sort()).toEqual(DISARDA);
    // Veride kalıcı alanı olan her konsantrasyon büyüsü denenmiş olmalı.
    expect(KONS.filter((sp) => sp.mechanics.zone && !alanli.includes(sp.name)).map((sp) => sp.name)).toEqual([]);
    expect(alanli.length).toBeGreaterThanOrEqual(34);
  }, 60_000);
  it('177 ve altı: eski alan yenisinin yanında kalır (ya da ikinci yapımı engeller)', () => {
    const kalan = (ad: string) => { const r = ikiKez(S178_VERSION - 1, KONS.find((s) => s.name === ad) as Spell, false); return !!r && (typeof r.son === 'string' || r.son.alan.length > r.ilk.alan.length); };
    for (const ad of ['Web', 'Fog Cloud', 'Moonbeam', 'Wall of Fire', 'Wall of Force', 'Flaming Sphere']) expect(kalan(ad), ad).toBe(true);
  });
  it('Eyebite aynı hedefe yeniden: uyku yenilenir; başka büyücünün aynı adlı alanı kalır', () => {
    const e = ikiKez(S178_VERSION, KONS.find((s) => s.name === 'Eyebite') as Spell, false);
    expect((e?.son as ReturnType<typeof bagli>).etki.length).toBe(1);
    const { st, cmd } = sahne(S178_VERSION, KONS.find((s) => s.name === 'Fog Cloud') as Spell) as Kur;
    const ilk = execute(st, cmd, P1, zar);
    if (!ilk.ok) throw new Error(ilk.error);
    const z = (ilk.state.map?.zones ?? [])[0]!;
    const B = { ...(ilk.state.combatants.B as Combatant), concentration: { spell: 'Fog Cloud', slotLevel: 1, turn: '1:0' } };
    const iki = yenile({ ...ilk.state, combatants: { ...ilk.state.combatants, B }, map: { ...ilk.state.map!, zones: [z, { ...z, id: 'fog-cloud:B:1', casterId: 'B' }] } });
    const son = execute(iki, cmd, P1, zar);
    if (!son.ok) throw new Error(son.error);
    expect((son.state.map?.zones ?? []).map((x) => x.casterId).sort()).toEqual(['A', 'B']);
  });
  it('canavar yeteneğiyle yeniden kurulan duvar (Ice Devil, Ice Wall): 178\'de tek duvar, 177\'de üst üste', () => {
    const kur = (v: number) => {
      setDefaultRuleVersion(v);
      const devil = combatantFromMonster(getMonster('ice-devil'), { id: 'D' });
      const st0 = scene([{ ...devil, pos: hex(2), saves: IYI }, ally('B', hex(12)), ally('C', hex(30, 2))]);
      let st: BattleState = { ...st0, kuralSurumu: v };
      for (const at of [hex(10), hex(6)]) {
        const r = execute(st, { type: 'monster_ability', actorId: 'D', abilityId: 'ice-wall', targetHex: at }, GM, zar);
        if (!r.ok) throw new Error(r.error);
        expect(replay([{ type: 'battle_started', state: st }, ...r.events] as BattleEvent[])).toEqual(r.state);
        st = { ...r.state, round: r.state.round + 1, combatants: { ...r.state.combatants, D: { ...(r.state.combatants.D as Combatant), economy: { ...FRESH_ECONOMY }, abilityRecharge: [] } as Combatant } };
      }
      return (st.map?.zones ?? []).filter((z) => z.casterId === 'D' && z.concentration === 'Wall of Ice').length;
    };
    expect([kur(S178_VERSION), kur(S178_VERSION - 1)]).toEqual([1, 2]);
  });
});
