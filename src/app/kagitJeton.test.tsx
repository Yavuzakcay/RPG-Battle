/** Kâğıt düşmanın jetonu her yerde aynı: savaş, Akın / Hazır savaş kartı ve Dungeondex portresi `data/boss-gorsel.json`'daki tek kayıttan. */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { sheetAvatar } from '../battle/avatar';
import { loadDexBossStubs } from '../dungeondex/catalog';
import { AKINLAR } from '../journey/akinTablo';
import { AkinKarti, yaratik } from '../screens/akin/AkinKarti';
import { isKagitKey, kagitBosslar, sheetFoeAvatar, sheetFoeCombatant } from './sheetFoe';

const BOSSLAR = kagitBosslar();

describe('kâğıt boss jetonu', () => {
  it.each(BOSSLAR.map((b) => [b.id, b.sheet] as const))('%s: karttaki jeton savaştakiyle aynı ve boss çizimi', (id, sheet) => {
    const savas = sheetFoeCombatant(sheet, { id: 'e1' }).avatar;
    expect(savas.src).toMatch(/^boss\//);
    expect(yaratik(id).avatar).toEqual(savas);
  });
  it('tablodaki kâğıt boss finalleri kartta kendi çizimiyle', () => {
    const l = AKINLAR.filter((a) => isKagitKey(a.final[0]!));
    expect(l.length).toBeGreaterThan(0);
    for (const a of l) {
      const h = renderToStaticMarkup(<AkinKarti akin={a} secili={false} onPick={() => {}} />);
      expect(h, a.ad.tr).toContain(yaratik(a.final[0]!).avatar!.src);
      expect(h, a.ad.tr).not.toContain('characters/');
    }
  });
  it('Dungeondex portresi aynı dosya', async () => {
    const stubs = await loadDexBossStubs();
    expect(stubs.length).toBeGreaterThan(0);
    for (const s of stubs) expect(s.img, s.id).toBe(yaratik(`kagit:${s.id}`).avatar?.src);
  });
  it('boss görseli olmayan kâğıt (kayıtlı karakter) kendi jetonuyla', () => {
    const { bossProfili: _p, ...sheet } = BOSSLAR[0]!.sheet;
    expect(sheetFoeAvatar(sheet)).toEqual(sheetAvatar(sheet));
    expect(sheetFoeCombatant(sheet, { id: 'e1' }).avatar).toEqual(sheetAvatar(sheet));
  });
});
