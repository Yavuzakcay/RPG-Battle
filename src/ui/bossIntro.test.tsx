/** Görev KESIM-VE-EKLEME D: boss giriş kartı (plan, ayar, çizim, görsel dosyası). Yalnız görünüm; savaşa girmez. */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import BossIntro from './BossIntro';
import { bossIntroPlan } from './bossIntroPlan';
import { storedBossIntro } from './bossIntroSetting';
import { bossGiris } from '../data';
import { mk } from '../battle/fixtures';
import type { BattleState } from '../battle/types';
import cfg from '../../data/boss-giris.json';

const files = new Set(Object.keys(import.meta.glob('/public/boss-giris/*')).map((f) => f.replace('/public/', '')));
const on = { enabled: true, reducedMotion: false };
const battle = (enemy: string | undefined, over: Partial<BattleState> = {}): Pick<BattleState, 'status' | 'round' | 'combatants'> => ({
  status: 'active', round: 1,
  combatants: { A: mk('A'), B: mk('B', { side: 'enemies', ...(enemy ? { monsterId: enemy } : {}) }) },
  ...over,
});

describe('boss giriş kartı', () => {
  it('ilk kullanıcı Gonca-i Bükrek; görsel dosyası var', () => {
    expect(bossGiris.get('gonca-i-bukrek')).toBe('boss-giris/gonca-i-bukrek.webp');
    for (const img of bossGiris.values()) expect(files.has(img), img).toBe(true);
  });
  it('yalnız giriş görseli olan düşman bossta, yeni savaşın başında', () => {
    const p = bossIntroPlan(battle('gonca-i-bukrek'), on);
    expect(p).toMatchObject({ img: 'boss-giris/gonca-i-bukrek.webp', name: 'Gonca-i Bükrek', holdMs: cfg.sureMs, fadeMs: cfg.gecisMs, still: false });
    expect(cfg.sureMs).toBeGreaterThanOrEqual(2000);
    expect(cfg.sureMs).toBeLessThanOrEqual(3000);
    expect(bossIntroPlan(battle('goblin'), on)).toBeNull();
    expect(bossIntroPlan(battle(undefined), on)).toBeNull();
    // Kayıttan açılan sürmekte ya da bitmiş savaşta yok.
    expect(bossIntroPlan(battle('gonca-i-bukrek', { round: 3 }), on)).toBeNull();
    expect(bossIntroPlan(battle('gonca-i-bukrek', { status: 'finished' }), on)).toBeNull();
    // Partinin tarafındaki (ör. taraf değiştirmiş) aynı canavar kart açmaz.
    expect(bossIntroPlan({ status: 'active', round: 1, combatants: { A: mk('A', { monsterId: 'gonca-i-bukrek' }) } }, on)).toBeNull();
  });
  it('ayar kapalıyken yok; varsayılan açık; hareketi azalt: kısa ve hareketsiz', () => {
    expect(storedBossIntro()).toBe(true);
    expect(bossIntroPlan(battle('gonca-i-bukrek'), { enabled: false, reducedMotion: false })).toBeNull();
    const p = bossIntroPlan(battle('gonca-i-bukrek'), { enabled: true, reducedMotion: true });
    expect(p).toMatchObject({ holdMs: cfg.azaltMs, fadeMs: 0, still: true });
    expect(cfg.azaltMs).toBeLessThan(cfg.sureMs);
  });
  it('çizim: tam ekran görsel, ad, dokun etiketi; hareketi azaltta still', () => {
    const p = bossIntroPlan(battle('gonca-i-bukrek'), on)!;
    const m = renderToStaticMarkup(<BossIntro plan={p} label="Haritaya geç (dokun)" onDone={() => {}} />);
    expect(m).toContain('data-testid="boss-intro"');
    expect(m).toContain('boss-giris/gonca-i-bukrek.webp');
    expect(m).toContain('Gonca-i Bükrek');
    expect(m).toContain('aria-label="Haritaya geç (dokun)"');
    expect(m).not.toContain('still');
    const s = renderToStaticMarkup(<BossIntro plan={{ ...p, still: true }} label="x" onDone={() => {}} />);
    expect(s).toContain('boss-intro still');
  });
});
