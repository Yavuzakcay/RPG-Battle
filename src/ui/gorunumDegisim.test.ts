/**
 * Görev UNUTULANLAR-1 PR 2: savaşta görünüm değişimi (yarı can, düşen maske, ilk hamleye dek masum) ve veriyle bağlı efektler (yüz nuru,
 * ele geçirme, harita portalı). Yalnız görünüm: motorun durumu değişmez.
 */
import { describe, expect, it } from 'vitest';
import veri from '../../data/gorunum-degisim.json';
import efekt from '../../data/efekt-baglama.json';
import paladin from '../../data/paladin-jeton.json';
import { getMonster } from '../data';
import { combatantFromMonster } from '../battle/create';
import { mk } from '../battle/fixtures';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from '../battle/types';
import { V2_FILES } from '../map/maps';
import { gorunumluDurum } from './gorunumDegisim';
import { FX, fxShots, groundFx } from './fx/fxPlan';
import { haritaSpritelari } from './fx/HaritaSprite';
import { nurOf } from './fx/JetonNuru';

const DOSYA = new Set(Object.keys(import.meta.glob('../../public/{boss,characters}/*.webp')).map((k) => k.replace('../../public/', '')));
const durum = (id: string, p: Partial<Combatant> = {}, s: Partial<BattleState> = {}): BattleState => {
  const d = { ...combatantFromMonster(getMonster(id), { id: 'D' }), pos: { col: 3, row: 3 }, ...p };
  const a = mk('A', { ownerId: 'p1', pos: { col: 6, row: 3 } });
  return { id: 'g', status: 'active', round: 1, order: ['A', 'D'], turnIndex: 0, combatants: { D: d, A: a }, ...s } as unknown as BattleState;
};
const src = (s: BattleState) => gorunumluDurum(s).combatants.D!.avatar.src;
const asil = (id: string) => combatantFromMonster(getMonster(id), { id: 'D' }).avatar.src;

describe('UNUTULANLAR-1: savaşta görünüm değişimi', () => {
  it('her kayıt gerçek canavar ve gerçek görsel; kaydın kendi görselinden farklı', () => {
    for (const [id, k] of Object.entries(veri.canavarlar)) {
      expect(DOSYA.has(k.gorsel), k.gorsel).toBe(true);
      expect(asil(id), id).not.toBe(k.gorsel);
    }
  });
  it('yarı can: Mora Bölüğü, Boğulmuş Tayfa ve Yosun Devi; yarının üstünde asıl çizim, faz 2 iyileşse de kalır', () => {
    for (const id of ['mora-company', 'drowned-crew', 'moss-giant'] as const) {
      const max = combatantFromMonster(getMonster(id), { id: 'D' }).maxHp;
      expect(src(durum(id, { hp: Math.floor(max / 2) + 1 })), id).toBe(asil(id));
      expect(src(durum(id, { hp: Math.floor(max / 2) })), id).toBe(veri.canavarlar[id].gorsel);
      expect(src(durum(id, { faz: 2 })), id).toBe(veri.canavarlar[id].gorsel);
    }
  });
  it('Yâr-ı Kadim: kurulumda ve kılık sürerken dost, maske düşünce düşman', () => {
    const kilik = { id: 'k', name: 'Old Friend', sourceId: 'A', sahteDost: true } as unknown as ActiveEffect;
    expect(src(durum('yar-i-kadim', {}, { status: 'setup' }))).toBe(asil('yar-i-kadim'));
    expect(src(durum('yar-i-kadim', { effects: [kilik] }))).toBe(asil('yar-i-kadim'));
    expect(src(durum('yar-i-kadim'))).toBe('boss/yar-i-kadim-dusman.webp');
  });
  it('Han-ı ve Taht-ı Yağma: sırası gelene ya da hasar alana dek masum', () => {
    for (const id of ['han-i-yagma', 'taht-i-yagma'] as const) {
      const masum = veri.canavarlar[id].gorsel, max = combatantFromMonster(getMonster(id), { id: 'D' }).maxHp;
      expect(src(durum(id, {}, { status: 'setup' }))).toBe(masum);
      expect(src(durum(id))).toBe(masum);
      expect(src(durum(id, { hp: max - 1 }))).toBe(asil(id));
      expect(src(durum(id, {}, { turnIndex: 1 }))).toBe(asil(id));
      expect(src(durum(id, {}, { round: 2 }))).toBe(asil(id));
    }
  });
  it('motorun durumu değişmez; değişen yoksa aynı nesne, aynı durum için aynı sonuç; biçim değiştirende biçim kalır', () => {
    const s = durum('moss-giant', { hp: 1 }), once = JSON.stringify(s);
    expect(gorunumluDurum(s)).toBe(gorunumluDurum(s));
    expect(JSON.stringify(s)).toBe(once);
    const n = durum('wolf'); expect(gorunumluDurum(n)).toBe(n);
    expect(src(durum('moss-giant', { hp: 1, shape: { name: 'Wolf' } as never }))).toBe(asil('moss-giant'));
  });
});

describe('UNUTULANLAR-1: var olan çizimlerle efektler', () => {
  it('yüz nuru yalnız Hızır paladininin jetonunda (bütün ırklar)', () => {
    const son = (paladin as unknown as { altSiniflar: Record<string, string> }).altSiniflar.imza_hizir;
    const hizir = [...DOSYA].filter((f) => f.endsWith(`-paladin-${son}.webp`));
    expect(hizir).toHaveLength(20);
    for (const f of hizir) expect(FX[nurOf(f)!.sprite], f).toBeTruthy();
    expect([...DOSYA].filter((f) => nurOf(f)).length).toBe(20);
  });
  it('ele geçirme: sis uçar, bedende el belirir, sürdükçe halka; bastırılmışken yok; bitince sis', () => {
    const E = efekt.eleGecirme;
    const s = durum('ghost');
    const gir = { type: 'possessed', possessorId: 'D', hostId: 'A', label: 'Possession', incap: true, until: 9 } as BattleEvent;
    const shots = fxShots([gir], s);
    expect(shots.map((x) => x.sprite.id)).toEqual([E.gecis, E.varis]);
    expect(shots[0]).toMatchObject({ travel: true, from: { col: 3, row: 3 }, to: { col: 6, row: 3 } });
    const cik = { type: 'possession_ended', possessorId: 'D', hostId: 'A', reason: 'leave', to: null, label: 'Possession' } as BattleEvent;
    expect(fxShots([cik], s).map((x) => [x.sprite.id, x.targetId])).toEqual([[E.gecis, 'A']]);
    const beden = (dormant?: boolean): BattleState => ({ ...s, combatants: { ...s.combatants, A: { ...s.combatants.A!, effects: [{ id: 'possessed:D', name: 'Possession', sourceId: 'D', possessed: true, ...(dormant ? { dormant } : {}) } as unknown as ActiveEffect] } } });
    expect(groundFx(beden()).auras.map((a) => a.sprite.id)).toEqual([E.halka]);
    expect(groundFx(beden(true)).auras).toEqual([]);
  });
  it('harita portalı: anahtar gerçek varyant görseli, sprite ve kare var', () => {
    const gorseller = new Set(Object.values(V2_FILES).flatMap((m) => m.variants.map((v) => v.image)));
    for (const [k, l] of Object.entries(efekt.haritaSprite)) {
      if (k === '_not') continue;
      expect(gorseller.has(k), k).toBe(true);
      for (const x of haritaSpritelari(k)) { expect(FX[x.sprite], x.sprite).toBeTruthy(); expect(x.kare).toBeLessThan(FX[x.sprite]!.frames); }
      expect(l.length).toBeGreaterThan(0);
    }
    expect(haritaSpritelari('maps/col/col-sutun-harabesi-v2.webp')).toEqual([]);
  });
});
