/**
 * Görev YOLDAS-SIGMA: Gargantuan yoldaş dar haritada savaşa sessizce gelmiyordu. Size Shift'i olan yoldaş (Dragon of Hexonia) her Akın
 * haritasında sahada, sığdığı en büyük boyda; öbürleri (Gammawyrm) ya sahada ya adı "bekliyor" notunda. Yalnız v2 haritalar.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { distance } from '../rules/hex';
import { adjacentFt } from '../rules/hexScale';
import { bodyOf, gap } from '../battle/body';
import { resizeUsed, abilitiesOf } from '../battle/monsterAbilities';
import type { BattleState, Combatant } from '../battle/types';
import { bekliyorNotu, darGiren, yoldasGirisi, yoldasNotlari } from '../battle/yoldasYeri';
import { applyEvents, execute, replay } from '../battle';
import { monsters, katalogMonsters } from '../data';
import { AKIN_BUTUN_HARITALAR } from '../journey/akin';
import { executeJourney } from '../journey/engine';
import type { JourneyState } from '../journey/types';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import type { SavedCharacter } from '../rules/builder';
import { seededRng } from '../rules/dice';
import { yoldasEkle } from '../rules/yoldas';
import { demoCharacters } from '../screens/fixtures';
import { partyAt } from '../sim/balance';
import { GM_CONTEXT, dispatch, type Session } from '../ui/session';
import { akinBaslat, akinOturumu, yoldasYerleri } from './akinBattle';
import { createMapBattle, planParticipants } from './setup';
import { darHarita } from './yoldas';

beforeEach(() => setVarsayilanIzgara(2));
afterEach(() => setVarsayilanIzgara(1));

const HEX = 'dragon-of-hexonia-a', GAMMA = 'gammawyrm';
const TABAN = partyAt(9, 'a2-klasik');
const kadro = (n: number, canavar: string): SavedCharacter[] => Array.from({ length: n }, (_, i) => {
  const c = { ...(demoCharacters()[0] as SavedCharacter), id: `k${i}`, sheet: TABAN[i % TABAN.length]! };
  return i ? c : yoldasEkle(c, canavar, 'Yol');
});
const kosu = (n: number, canavar: string): JourneyState => {
  const r = executeJourney(null, akinBaslat(kadro(n, canavar), { tur: 'karisik', zorluk: 'normal', uzunluk: 5 }, 42), seededRng(42));
  if (!r.ok) throw new Error(r.error);
  return r.state;
};
/** İlk durağı bu haritada, aynı düşmanlarla. */
const durakta = (j: JourneyState, mapId: string, variantId: string): JourneyState =>
  ({ ...j, route: { ...j.route, stops: j.route.stops.map((x, i) => (i ? x : { ...x, harita: { mapId, variantId }, enemies: { ogre: 4 } })) } });
const yol = (s: BattleState): Combatant | undefined => Object.values(s.combatants).find((c) => c.yoldas);
const dusmanlar = (s: BattleState) => Object.values(s.combatants).filter((c) => c.side === 'enemies');

describe('bütün Akın haritaları × 1, 4 ve 6 kişi', () => {
  it.each([1, 4, 6])('%i kişi: ejderha hep sahada; Gammawyrm ya sahada ya notta; düşmanlar yoldaşsız kurulumla aynı yerde', (n) => {
    const H = kosu(n, HEX), G = kosu(n, GAMMA), Y = { ...H, party: H.party.map(({ yoldas: _y, ...m }) => m) };
    const bekleyen: string[] = [];
    for (const h of AKIN_BUTUN_HARITALAR) for (const v of h.varyantlar) {
      const yer = `${h.mapId}:${v}`;
      expect(getMap(h.mapId, { variantId: v }).izgara, yer).toBe(2);
      const h1 = akinOturumu(durakta(H, h.mapId, v))!.state, g1 = akinOturumu(durakta(G, h.mapId, v))!, y1 = akinOturumu(durakta(Y, h.mapId, v))!.state;
      for (const s of [h1, g1.state, y1]) expect([s.map!.id, s.status], yer).toEqual([h.mapId, 'active']);
      const d = yol(h1)!;
      expect([!!d?.pos, 'MLHG'.includes(d?.size)], yer).toEqual([true, true]);
      expect(d.size === 'G', yer).toBe(!darGiren(d));
      expect(d.traitTurns, yer).toBeUndefined();
      for (const s of [h1, g1.state]) {
        const c = yol(s);
        if (c) expect(new Set([...bodyOf(s, c), ...Object.values(s.combatants).filter((o) => o.id !== c.id).flatMap((o) => bodyOf(s, o))].map((x) => `${x.col},${x.row}`)).size, yer)
          .toBe(Object.values(s.combatants).reduce((t, o) => t + bodyOf(s, o).length, 0));
        expect(dusmanlar(s).map((c2) => [c2.name, c2.maxHp]).sort(), yer).toEqual(dusmanlar(y1).map((c2) => [c2.name, c2.maxHp]).sort());
      }
      const g = yol(g1.state);
      if (g) { expect([!!g.pos, g.size, g1.state.yoldasBekleyen], yer).toEqual([true, 'G', undefined]); continue; }
      bekleyen.push(h.mapId);
      expect(g1.state.yoldasBekleyen, yer).toEqual(['Yol']);
      expect(yoldasNotlari(g1.state), yer).toEqual([bekliyorNotu('Yol')]);
      expect(g1.lines.some((l) => l.includes(bekliyorNotu('Yol'))), yer).toBe(true);
      expect(g1.state.order.some((id) => id.startsWith('yol')), yer).toBe(false);
    }
    expect(bekleyen).toEqual(expect.arrayContaining(['kanyon-koprusu', 'orman-ork-kampi', 'buzul-tapinak']));
  }, 300_000);
});

describe('kurulum', () => {
  it('dar yere giren ejderha: can ve saldırılar aynı, iki Size Shift hakkı duruyor, not jetonda; replay aynı', () => {
    const j = durakta(kosu(4, HEX), 'kanyon-koprusu', 'varsayilan'), o = akinOturumu(j)!, d = yol(o.state)!;
    const ac = yol(akinOturumu(durakta(kosu(4, HEX), 'orman-aciklik', 'gunduz'))!.state)!;
    expect(d.size).not.toBe('G');
    expect([d.hp, d.maxHp, d.ac, d.attacks]).toEqual([ac.hp, ac.maxHp, ac.ac, ac.attacks]);
    expect(resizeUsed(o.state, d, abilitiesOf(o.state, d).find((a) => a.kind === 'resize')!)).toBe(0);
    expect(yoldasNotlari(o.state)[0]).toMatch(/^Yol: Dar yer: (Huge|Large|Medium) boyda girdi, Size Shift ile büyüyebilir\.$/);
    expect(replay(o.events)).toEqual(o.state);
    expect(yoldasNotlari({ ...o.state, round: 2 })).toEqual([]);
  });
  it('uyarı gerçek kurulumdan: bekleyen ve küçülen üyenin yanında; sığan yazılmaz, bitmiş durakta sıradaki harita', () => {
    expect(yoldasYerleri(durakta(kosu(4, GAMMA), 'sehir-meydani', 'gun'))).toEqual({ 'akin:k0': 'bekler' });
    expect(yoldasYerleri(durakta(kosu(1, GAMMA), 'sehir-meydani', 'gun'))).toEqual({});
    expect(yoldasYerleri(durakta(kosu(4, HEX), 'sehir-meydani', 'gun'))['akin:k0']).toMatch(/^[HLM]$/);
    const j = kosu(4, GAMMA);
    const iki = { ...j, stopDone: true, route: { ...j.route, stops: j.route.stops.map((x, i) => (i === 1 ? { ...x, harita: { mapId: 'orman-ork-kampi', variantId: 'gunduz' }, enemies: { ogre: 2 } } : x)) } };
    expect(yoldasYerleri(iki)).toEqual({ 'akin:k0': 'bekler' });
  });
  it('açık alana konan yoldaş düşmana bitişik değil; Game Master savaşı aynı yoldan', () => {
    const m = [...monsters, ...katalogMonsters].find((x) => x.id === 'ogre')!;
    const kur = (canavar: string, mapId: string, variantId: string): Session => createMapBattle(planParticipants({ party: kadro(4, canavar).map((c) => ({ id: c.id, sheet: c.sheet, yoldaslar: c.yoldaslar!, yoldasSecili: c.yoldasSecili! })), enemies: [{ monster: m, count: 4 }], mapId, variantId }), { mapId, variantId }, seededRng(3));
    const b = kur(GAMMA, 'kanyon-koprusu', 'varsayilan');
    expect([yol(b.state), b.state.yoldasBekleyen]).toEqual([undefined, ['Yol']]);
    expect(dispatch(b, { type: 'start_battle' }, seededRng(1), GM_CONTEXT).error).toBeNull();
    const h = kur(HEX, 'kanyon-koprusu', 'varsayilan');
    expect(dispatch(h, { type: 'start_battle' }, seededRng(1), GM_CONTEXT).state.status).toBe('active');
    for (const [s, id] of [[h, 'kanyon'], [kur(GAMMA, 'derinlikler-buyuk-magara', 'karanlik'), 'magara']] as const) {
      const c = yol(s.state)!;
      expect(dusmanlar(s.state).filter((e) => adjacentFt(gap(s.state, c, e), s.state)), id).toEqual([]);
    }
  });
  it('seçme penceresinin notu', () => {
    const m = (id: string) => [...monsters, ...katalogMonsters].find((x) => x.id === id)!;
    expect([darHarita(m(GAMMA)), darHarita(m(HEX)), darHarita(m('brown-bear'))]).toEqual(['sigmaz', 'kuculur', null]);
  });
});

describe('savaşta', () => {
  const sirada = (s: BattleState): BattleState => ({ ...s, turnIndex: s.order.indexOf(yol(s)!.id) });
  const dar = (): BattleState => sirada(akinOturumu(durakta(kosu(4, HEX), 'kanyon-koprusu', 'varsayilan'))!.state);
  const oyuncu = { playerId: 'akin:k0', isGm: false };
  const kaydir = (s: BattleState, option: string) => execute(s, { type: 'monster_ability', actorId: yol(s)!.id, abilityId: 'size-shift', option }, oyuncu, seededRng(1));
  it('oyuncu küçültür (not kalkar), sığmayan boyun nedeni yazar, üçüncü kullanım reddedilir', () => {
    const s = dar(), g = kaydir(s, 'G');
    expect(g.ok ? '' : g.error).toMatch(/^Gargantuan gövde buraya sığmıyor: sütun /);
    const bir = kaydir(s, 'M'); if (!bir.ok) throw new Error(bir.error);
    expect([yol(bir.state)!.size, darGiren(yol(bir.state)!)]).toEqual(['M', false]);
    const iki = kaydir(bir.state, 'S'); if (!iki.ok) throw new Error(iki.error);
    const uc = kaydir(iki.state, 'M');
    expect(uc.ok ? '' : uc.error).toMatch(/bu turdaki hakları bitti/);
  });
  it('ortak işlev savaş ortasında: durumda olmayan yoldaş çağıranın çevresine sığdığı boyda girer; yer yoksa nedeni', () => {
    const s0 = akinOturumu(durakta(kosu(4, HEX), 'kanyon-koprusu', 'varsayilan'))!.state, d0 = yol(s0)!;
    const { [d0.id]: _d, ...kalan } = s0.combatants;
    const s: BattleState = { ...s0, combatants: kalan, order: s0.order.filter((id) => id !== d0.id) };
    const d: Combatant = { ...d0, pos: null, size: 'G', effects: d0.effects!.filter((e) => !e.k109?.sizeTo) };
    const lider = Object.values(s.combatants).find((c) => c.side === 'party')!.pos!;
    const cevre = getMap('kanyon-koprusu').tiles.flatMap((r, row) => [...r].map((_, col) => ({ col, row }))).filter((h) => distance(h, lider) <= 8).sort((a, b) => distance(a, lider) - distance(b, lider));
    const g = yoldasGirisi(s, d, cevre);
    expect([!!g.at, g.boy === 'G']).toEqual([true, false]);
    const son = applyEvents(s, [{ type: 'summoned', ownerId: Object.keys(s.combatants)[0]!, combatant: d, index: s.order.length, spell: 'test' }, ...g.events]);
    expect([son.combatants[d.id]!.pos, son.combatants[d.id]!.size, darGiren(son.combatants[d.id]!), son.status]).toEqual([g.at, g.boy, true, 'active']);
    expect(yoldasGirisi(s, d, [])).toEqual({ at: null, boy: 'G', events: [{ type: 'map_note', text: bekliyorNotu('Yol') }] });
  });
});
