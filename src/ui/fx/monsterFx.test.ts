/**
 * Görev EFEKT-BAGLA-1 (yalnız görünüm): canavar efekt bağlamaları (data/canavar-efekt.json) gerçek motordan. Bütün bağlamaların
 * kaydı `npx vite-node scripts/canavar-efekt-dogrula.ts` → data/canavar-efekt-dogrulama.json; burada kapsam, aura kuralı ve örnekler.
 */
import { describe, expect, it } from 'vitest';
import baglama from '../../../data/efekt-baglama.json';
import ham from '../../../data/canavar-efekt.json';
import kayit from '../../../data/canavar-efekt-dogrulama.json';
import { planParticipants, createMapBattle } from '../../app/setup';
import { execute, startBattle } from '../../battle';
import { mk, P1, sword } from '../../battle/fixtures';
import { seededRng } from '../../rules/dice';
import type { CharacterSheet } from '../../rules/stats';
import { partyAt } from '../../sim/balance';
import { dispatch, GM_CONTEXT } from '../session';
import { abilityRun, attackRun, drawn, legendRun, monsterField, verifyMonsterFx } from './canavarDogrula';
import { FX, fxShots, groundFx } from './fxPlan';
import { auraNature, isMonster, M, zoneNature } from './monsterFx';

const RED = ['aura-kirmizi', 'aura-mor'];
const got = (id: string, run: ReturnType<typeof attackRun>, opts = {}) => { const s = monsterField(id, opts); return drawn(s, run(s, 11) ?? []); };
const far = { pos: { A: { col: 20, row: 10 }, B: { col: 21, row: 10 }, C: { col: 22, row: 10 } } };

describe('EFEKT-BAGLA-1: veri', () => {
  it('bağlanan bütün efektler kayıtlı', () => {
    const names = [...JSON.stringify(ham).matchAll(/"(?:sprite|sahip|zincir|iplik)":"([^"]+)"/g)].map((m) => m[1]!).filter((n) => /^[a-z]/.test(n));
    expect(names.length).toBeGreaterThan(80);
    expect([...new Set(names)].filter((n) => !FX[n])).toEqual([]);
  });
  it('düz ışınlar ejderha nefesi yelpazesini ödünç almaz (parça parça döşenince ok dizisi olur)', () => {
    const rows = [M.mermi, M.isin, M.cizgi, M.eylem].flatMap((t) => Object.values(t)).filter((r) => r.yol === 'isin');
    expect(rows.length).toBeGreaterThan(8);
    expect(rows.filter((r) => r.sprite!.includes('dragon')).map((r) => r.sprite)).toEqual([]);
  });
  it('her bağlama anahtarı gerçek motorda görülmüş (doğrulama kaydı güncel)', () => {
    const ok = new Set(Object.keys(kayit.dogrulanan));
    const need = [...Object.keys(M.eylem).map((k) => `eylem:${k}`), ...Object.keys(M.mermi).map((k) => `mermi:${k}`), ...Object.keys(M.isin).map((k) => `efsanevi-isin:${k}`),
      ...Object.keys(M.cizgi).map((k) => `cizgi:${k}`), ...Object.keys(M.kurtarma).map((k) => `kurtarma:${k}`), ...Object.keys(M.etkiAlani).map((k) => `etkiAlani:${k}`),
      ...Object.keys(M.etkiKimligi).map((k) => `etkiKimligi:${k}`), ...Object.keys(M.zemin).map((k) => `zemin:${k}`), ...Object.keys(M.etkiHalka).map((k) => `etkiHalka:${k}`),
      ...M.gunluk.map((r) => `gunluk:${r.ara}`), 'faz', 'kazma', 'dalis', 'yukselme', 'dalisVurus', 'yutma', 'cekim', 'zihin', 'yansima', 'ortu', 'diken', 'kilik', 'deprem'];
    expect(need.filter((k) => !ok.has(k))).toEqual([]);
    expect(kayit.basarisiz).toEqual([]);
  });
  it('özel sahneler (faz, tepki, tur başı, biçim) şimdi de çiziliyor', () => {
    const keys = ['faz', 'kazma', 'dalis', 'yukselme', 'yutma', 'cekim', 'zihin', 'yansima', 'ortu', 'diken', 'kilik', "eylem:Stone's Endurance", 'eylem:Kaya Yankısı', 'cagri:iskelet'];
    expect(verifyMonsterFx((k) => keys.includes(k)).filter((p) => !p.ok)).toEqual([]);
  }, 60_000);
});

describe('EFEKT-BAGLA-1: aura rengi etkisinden', () => {
  it('kural ada değil etkiye bakar', () => {
    expect(['damage', 'healMult', 'pull'].map((kind) => auraNature({ kind, mult: 0.5 }, 'enemies'))).toEqual(['zararli', 'zararli', 'cekim']);
    expect(auraNature({ kind: 'healMult', mult: 1.5 }, 'allies')).toBe('yararli');
    expect(zoneNature({ spec: { save: 'wis', conditions: ['Frightened'], targets: 'enemies' } as never })).toBe('zararli');
    expect(zoneNature({ spec: { targets: 'allies', save: 'wis' } as never })).toBe('yararli');
  });
  it.each(['cursed-oathbreaker', 'pit-fiend', 'gammatiny'])('%s: düşmana zarar veren aura kırmızı', (id) => {
    const real = id === 'gammatiny' ? 'gammyr' : id;
    const a = groundFx(monsterField(real)).auras.filter((x) => x.radius > 0 && !x.zemin);
    expect(a.length).toBeGreaterThan(0);
    for (const x of a) expect(RED, `${id} ${x.key}`).toContain(x.sprite.id);
  });
  it('Pit Fiend tabanlı kâğıt boss (Mahşer iblisi) aynı kuraldan kırmızı; oyuncu Paladin aurası altın', () => {
    const party = partyAt(20, 'standart');
    const sheet = { ...party.find((s) => s.classId === 'fighter')!, name: 'Tabanlı', bossProfili: { canavarTabani: { kimlik: 'pit-fiend' } } } as CharacterSheet;
    const s = dispatch(createMapBattle(planParticipants({ party: party.map((x, i) => ({ id: `k${i + 1}`, sheet: x })), enemies: [], sheetEnemies: [{ id: 'b', sheet }], mapId: 'col', variantId: 'gunduz' }),
      { mapId: 'col', variantId: 'gunduz' }, seededRng(3)), { type: 'start_battle' }, seededRng(3), GM_CONTEXT).state;
    const boss = Object.values(s.combatants).find((c) => c.name === 'Tabanlı')!;
    expect([boss.tabanId, boss.monsterId, isMonster(boss)]).toEqual(['pit-fiend', undefined, true]);
    const own = groundFx(s).auras.filter((x) => x.ownerId === boss.id && x.radius > 0);
    expect(own.length).toBeGreaterThan(0);
    for (const x of own) expect(RED).toContain(x.sprite.id);
    for (const x of groundFx(s).auras.filter((y) => s.combatants[y.ownerId]?.side === 'party' && y.radius > 0)) expect(RED).not.toContain(x.sprite.id);
  });
});

describe('EFEKT-BAGLA-1: örnekler', () => {
  it('efsanevi ışın, menzilli mermi, bakış, çekme', () => {
    expect(got('kongark', legendRun('Void Stone'), far)).toContain('isin-kuvvet');
    expect(got('wolfgang', legendRun('Ice Spear'), far)).toContain('isin-buz');
    expect(got('horned-devil', attackRun('Hurl Flame'), far)).toContain('mermi-kure');
    expect(got('scarecrow', abilityRun('Terrifying Glare'), far)).toContain('eyebite');
    expect(got('nazire', abilityRun('yok'))).toEqual([]);
  });
  it('EFEKT-KESIM-1d: 30 ft yarıçaptan büyük canavar alanı büyülerle aynı sınırda (buyukAlan); küçüğünde ve tek hedefte sınır yok', () => {
    const alpha = (id: string, run: ReturnType<typeof attackRun>) => { const s = monsterField(id); return fxShots(run(s, 11) ?? [], s).filter((x) => x.at).map((x) => x.alpha); };
    const max = baglama.buyukAlan.opaklik;
    expect(alpha('tutsak-dragon', attackRun('Crushing Presence'))).toEqual([max]);
    expect(alpha('adult-blue-dragon', legendRun('Wing Attack')).concat(alpha('vrock', attackRun('Spores')))).not.toContain(max);
  });
  it('yutma ok atmaz, ağız yerine girdap', () => {
    const x = got('titan-of-nightmare', attackRun('Abyssal Swallow'));
    expect(x).toContain('zemin-girdap');
    expect(x).not.toContain('mermi-ok');
  });
  it('ejderha nefesi tablosu ve oyuncu saldırısı aynı', () => {
    expect(got('adult-red-dragon', attackRun('Fire Breath')).some((x) => x.startsWith('red-dragon') || x.includes('dragon'))).toBe(true);
    const bow = { ...sword, label: 'Longbow', ranged: true, range: [150, 600], attackBonus: 40, damageType: 'fire' };
    const s = startBattle('t', 't', [mk('A', { ownerId: 'p1', weaponOptions: [bow] as never }), mk('B', { side: 'enemies', ac: 1, hp: 90, maxHp: 90 })], seededRng(1), { map: { id: 'col', variantId: 'gunduz' } } as never).state;
    const f = { ...s, status: 'active', order: ['A', 'B'], turnIndex: 0, round: 1, combatants: { ...s.combatants, A: { ...s.combatants.A!, pos: { col: 3, row: 6 } }, B: { ...s.combatants.B!, pos: { col: 7, row: 6 } } } } as typeof s;
    const r = execute(f, { type: 'attack', actorId: 'A', targetId: 'B', option: bow } as never, P1, seededRng(4));
    expect(r.ok).toBe(true);
    if (r.ok) expect(fxShots(r.events, f).filter((x) => x.from).map((x) => x.sprite.id)).toEqual([]);
  });
});
