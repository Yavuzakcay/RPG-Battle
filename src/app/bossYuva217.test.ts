/**
 * Görev TAS-VE-DORT-YER: boss ve canavar eşyaları oyuncunun elinde yuva alır, boss ve canavarların savaş değerleri değişmez: kayıtlarında
 * taş yok. Aynı savaşçılar eşyaların yuvasız olduğu eski listeyle (önce) ve şimdiki listeyle (sonra) kurulup karşılaştırılır.
 */
import { afterAll, describe, expect, it, vi } from 'vitest';

const ONCE = ['abandoned-phylactery-pendulum', 'robe-of-the-blindspot', 'mountain-crushers-chained-monolith', 'champions-crag-harness', 'kaltakkirans-maw-chain-greatsword',
  'khopesh', 'kanabo', 'samurai-armor', 'roped-harpoon', 'war-scythe', 'frost-giants-axe', 'ice-devils-spear', 'barding', 'salamander-spear'];

async function kur(yuvasiz?: string[]) {
  vi.resetModules();
  if (yuvasiz) vi.doMock('../../data/yuva-kademe.json', async (asil) => { const m = await asil<{ default: object }>(); return { ...m, yuvasiz, default: { ...m.default, yuvasiz } }; });
  else vi.doUnmock('../../data/yuva-kademe.json');
  await import('../test-setup');
  const [{ kagitBosslar, sheetFoeCombatant }, { combatantFromMonster }, { monsters, items }, { esyaYuvasi }] = await Promise.all([import('./sheetFoe'), import('../battle/create'), import('../data'), import('../rules/yuvaKademe')]);
  const kagit = kagitBosslar();
  return {
    kagit, boss: Object.fromEntries(kagit.map((b) => [b.id, sheetFoeCombatant(b.sheet, { id: b.id })])),
    canavar: Object.fromEntries(monsters.map((m) => [m.id, combatantFromMonster(m, { id: 'M' })])),
    yuvali: ONCE.filter((id) => esyaYuvasi(items.find((i) => i.id === id)!)),
  };
}
afterAll(() => { vi.doUnmock('../../data/yuva-kademe.json'); vi.resetModules(); });

describe('boss ve canavarların savaş değerleri yuva listesinden etkilenmez', () => {
  it('Mora, Tarvok, Malek ve ötekiler önce ve sonra aynı; yuvaları boş (Hex kendi zırhıyla)', async () => {
    const once = await kur(ONCE), sonra = await kur();
    // Liste gerçekten değişti.
    expect([once.yuvali, sonra.yuvali.length]).toEqual([[], ONCE.length - 2]);
    const adlar = Object.keys(sonra.boss);
    for (const ad of ['kagit:mora', 'kagit:tarvok']) expect(adlar).toContain(ad);
    expect(adlar.filter((a) => a.startsWith('kagit:malek-'))).toHaveLength(7);
    for (const ad of adlar) expect(sonra.boss[ad], ad).toEqual(once.boss[ad]);
    expect(sonra.canavar).toEqual(once.canavar);
    expect(sonra.kagit.filter((b) => b.sheet.yuvalar).map((b) => b.id)).toEqual(['kagit:hex']);
    for (const ad of adlar.filter((a) => a !== 'kagit:hex')) expect((sonra.boss[ad]!.effects ?? []).filter((e) => e.id.startsWith('yuva:')), ad).toEqual([]);
  }, 60000);
});
