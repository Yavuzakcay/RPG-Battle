/**
 * Görev SIPER-GIZLEN (188+) arayüzü: gizlenme yerleri yeni şarta göre boyanır, gizliyken yürüyüş önizlemesi "burada ortaya çıkarsın"
 * der (motorun sonucuyla aynı), bilgi kutusu hangi düşmana karşı siper alınacağını yazar; yeri bilinmeyen gizli düşman ele verilmez.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { execute, startBattle } from '../battle';
import type { BattleState, Combatant, Command } from '../battle';
import { P1, mk, scripted, zero } from '../battle/fixtures';
import { DEFAULT_SETTINGS, emptyStore } from '../app/discovery';
import { setLang } from '../i18n';
import type { Offset } from '../rules/hex';
import { hideBlockReason, hideInfo, hideZones, siperInfo } from './stealthView';
import { movePreview, moveTap } from './preview/movePreview';
import { describeEvent } from './log';

const o = (col: number, row: number): Offset => ({ col, row });
/** 5 ft, 15×7: 4. ve 8. sütunda (2–4. satır) tezgâh, 11. sütunda (0–1. satır) duvar. */
const TILES = Array.from({ length: 7 }, (_, r) => Array.from({ length: 15 }, (_, c) => ((c === 4 || c === 8) && r >= 2 && r <= 4 ? 'x' : c === 11 && r <= 1 ? 's' : '.')).join(''));
function sahne(at: Record<string, Offset>, p: Record<string, Partial<Combatant>> = {}, surum?: number): BattleState {
  const parts = Object.keys(at).map((id) => mk(id, { ...(id === 'A' ? { ownerId: 'p1', modifiers: { ...zero, dex: 3 }, speed: 60 } : { side: 'enemies' as const }), ...p[id] }));
  const { state } = startBattle('s', 'd-z-zemin', parts, scripted(...parts.map((_, i) => [20, 20 - i] as [number, number])), { map: { id: 'volkan' } });
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, { ...(c as Combatant), pos: at[id] ?? null }]));
  return { ...state, status: 'active', combatants, map: { ...(state.map as NonNullable<BattleState['map']>), tiles: TILES, objects: [] }, ...(surum ? { kuralSurumu: surum } : {}) };
}
const goster = (s: BattleState, to: Offset) => movePreview(s, { type: 'move', actorId: 'A', to } as Command, P1, emptyStore(), DEFAULT_SETTINGS, false);
afterEach(() => setLang('tr'));

describe('gizlenme yerlerinin boyanması', () => {
  it('B\'ye göre siperli altıgenler boyanır, açıktakiler boyanmaz; ulaşılamayan yer soluk; gizliyken boya yok', () => {
    const s = sahne({ A: o(3, 3), B: o(13, 3) });
    const z = new Map(hideZones(s, s.combatants.A, ['7,3', '6,0'], true).map((x) => [`${x.hex.col},${x.hex.row}`, x.ok]));
    expect([z.get('3,3'), z.get('7,3'), z.get('6,3'), z.get('6,0'), z.get('10,3')]).toEqual([true, true, false, undefined, undefined]);
    const h = { ...(s.combatants.A as Combatant), hidden: { dc: 18 } };
    expect(hideZones(s, h, ['7,3'], true)).toEqual([]);
    // 187: Lav Gölü'nün gizlenme listesi boş, hiçbir yer boyanmaz.
    const eski = { ...s, kuralSurumu: 187 };
    expect(hideZones(eski, eski.combatants.A, ['7,3'], true).filter((x) => x.hex.col === 7)).toEqual([]);
  });
  it('bilgi satırı: evet/hayır ve nedeni, TR ve EN', () => {
    const s = sahne({ A: o(3, 3), B: o(13, 3) });
    const A = s.combatants.A;
    expect([hideInfo(s, A, o(7, 3)), hideInfo(s, A, o(6, 0)), hideInfo(s, A, o(12, 3))]).toEqual([
      'Saklanılabilir: evet (seni gören her düşmana göre siperdesin)', 'Saklanılabilir: hayır (B seni görüyor, arada siper yok)', 'Saklanılabilir: hayır (B hemen yanında, seni görüyor)']);
    setLang('en');
    expect([hideInfo(s, A, o(7, 3)), hideInfo(s, A, o(6, 0))]).toEqual(['Can hide: yes (you have cover from every enemy that sees you)', 'Can hide: no (B sees you with no cover between)']);
  });
});

describe('kime karşı siper', () => {
  it('siper, görmeyen ve açıkta kalan düşman tek satırda, TR ve EN', () => {
    const s = sahne({ A: o(3, 3), B: o(13, 3), C: o(6, 0), D: o(13, 0) });
    expect(siperInfo(s, s.combatants.A, o(7, 3))).toMatch(/^siper: B \(yarım\).* · açıkta: C$/);
    expect(siperInfo(s, s.combatants.A, o(9, 0))).toBe('görmez: B, D · açıkta: C');
    expect(siperInfo(sahne({ A: o(3, 3), B: o(13, 3) }), s.combatants.A, o(10, 5))).toBe('hiçbir düşmana karşı siper yok');
    setLang('en');
    expect(siperInfo(s, s.combatants.A, o(9, 0))).toBe('unseen by: B, D · exposed to: C');
  });
  it('yeri bilinmeyen gizli düşman hiçbir metinde geçmez', () => {
    const s = sahne({ A: o(3, 3), B: o(13, 3), Sinsi: o(1, 3) }, { Sinsi: { hidden: { dc: 25 } } });
    const metin = [hideInfo(s, s.combatants.A, o(3, 3)), siperInfo(s, s.combatants.A, o(3, 3)), hideBlockReason(s, s.combatants.A as Combatant)].join(' | ');
    expect(metin).not.toContain('Sinsi');
    expect(hideBlockReason(s, s.combatants.A as Combatant)).toBe('Saklanılabilir: hayır (görmediğin bir düşman seni görüyor)');
    const r = execute(s, { type: 'hide', actorId: 'A' }, P1, scripted([20, 18]));
    expect(r.ok ? '' : r.error).toBe('Gizlenilemez: görmediğin bir düşman seni görüyor, arada siper yok.');
  });
});

describe('gizliyken yürüyüş önizlemesi', () => {
  const s = (dc = 18, p: Partial<Combatant> = {}) => sahne({ A: o(3, 3), B: o(13, 3) }, { A: { hidden: { dc } }, B: p });
  it('önizleme motorla aynı: siperde uyarı yok, açıkta ve pasif Algıda var; uyarılı yürüyüş ikinci dokunuş ister', () => {
    for (const [b, to, neden] of [[s(), o(7, 3), null], [s(), o(6, 0), 'acikta'], [s(15, { skills: { perception: 5 } }), o(7, 3), 'algi']] as const) {
      const pv = goster(b, to);
      expect([to, pv.ifsa?.neden ?? null]).toEqual([to, neden]);
      const r = execute(b, { type: 'move', actorId: 'A', to }, P1, scripted());
      expect(r.ok && r.events.some((e) => e.type === 'revealed')).toBe(neden !== null);
      expect(moveTap(null, to, true, () => pv).kind).toBe(neden ? 'aim' : 'run');
      expect(moveTap({ to }, to, true, () => pv).kind).toBe('run');
    }
  });
  it('bilgi kutusu: "Burada ortaya çıkarsın" ya da "Gizli kalırsın"; gizli olmayanda uyarı yok, 187\'de de', () => {
    const b = s();
    expect([hideInfo(b, b.combatants.A, o(6, 0)), hideInfo(b, b.combatants.A, o(7, 3))]).toEqual(['Burada ortaya çıkarsın (B görüyor, siper yok)', 'Gizli kalırsın']);
    expect(goster(sahne({ A: o(3, 3), B: o(13, 3) }), o(6, 0)).ifsa).toBeUndefined();
    expect(goster({ ...b, kuralSurumu: 187 }, o(6, 0)).ifsa).toBeUndefined();
  });
  it('günlük nedeni iki dilde', () => {
    const b = s();
    const e = { type: 'revealed', actorId: 'A', reason: 'B görüyor, siper yok' } as const;
    expect(describeEvent(e, b)).toContain('B görüyor, siper yok');
    setLang('en');
    expect(describeEvent(e, b)).toContain('seen by B, no cover');
  });
});
