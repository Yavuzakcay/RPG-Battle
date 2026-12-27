/** Görev KARADUL-BICIM (yalnız görünüm): jeton biçimin boyunda ve yumuşak çizim, dosyalar yerinde, dört biçim listesi TR/EN. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { setLang } from '../i18n';
import { mk } from '../battle/fixtures';
import { combatantFromSheet, startBattle } from '../battle/create';
import { KARADUL_ID, bicimStats, spiderStats } from '../battle/karadul';
import { KARADUL_BICIMLERI } from '../battle/karadulBicim';
import { applyEvents } from '../battle/reduce';
import { getMonster } from '../data';
import { blankCharacter } from '../rules/builder';
import { KaradulBicimleri } from './KaradulBicimleri';
import figurVeri from '../../data/karadul-figur.json';
import { figureRect } from './figureRect';
import { bossFigure, tokenScale } from './tokenSize';
import { isSoftToken } from './yumusakJeton';
import type { Combatant } from '../battle/types';

const DOSYALAR = Object.keys(import.meta.glob('../../public/karadul/*.webp')).map((p) => p.replace(/^.*public\//, ''));
const druid = () => combatantFromSheet({ ...blankCharacter('kd').sheet, raceId: 'halfling', classId: 'druid', subclassId: KARADUL_ID, gender: 'kadin', level: 14 }, { id: 'A', ownerId: 'p1' });
const bicimde = (stats: ReturnType<typeof bicimStats>): Combatant => {
  const s = startBattle('k', 'k', [druid(), mk('B', { side: 'enemies' })], () => 0.5, { map: { id: 'col' } }).state;
  return applyEvents(s, [{ type: 'shape_changed', actorId: 'A', stats }]).combatants.A as Combatant;
};
afterEach(() => setLang('tr'));

describe('Karadul biçimlerinin görünümü', () => {
  it('jeton dosyaları var ve yumuşak çizim', () => {
    expect(DOSYALAR.sort()).toEqual(KARADUL_BICIMLERI.map((b) => b.jeton).sort());
    for (const b of KARADUL_BICIMLERI) expect(isSoftToken(b.jeton)).toBe(true);
    expect(isSoftToken('characters/karadul.webp')).toBe(false);
  });
  it('jeton biçimin boyunda çizilir (ırk ölçeği değil); 220 ve altındaki eski biçim ırk ölçeğinde kalır', () => {
    const boy = (size: 'M' | 'L' | 'H') => tokenScale({ side: 'enemies', size });
    expect(KARADUL_BICIMLERI.map((b) => tokenScale(bicimde(bicimStats(b, druid()))))).toEqual([boy('M'), boy('L'), boy('L'), boy('H')]);
    expect(boy('H')).toBeGreaterThan(boy('L'));
    expect(tokenScale(bicimde(spiderStats(getMonster('giant-spider'), druid())))).toBe(tokenScale(druid()));
  });
  it('haritada görünen genişlik Vesh = 1 iken 1,4 / 2,0 / 3,3; oyun boyu ve jeton ölçeği aynı', () => {
    const en = KARADUL_BICIMLERI.map((b) => tokenScale(bicimde(bicimStats(b, druid()))) * bossFigure(b.jeton)!.sigdir!.en);
    expect(en.map((x) => Math.round((x / en[0]!) * 100) / 100)).toEqual([1, 1.4, 2, 3.3]);
    expect(KARADUL_BICIMLERI.map((b) => b.boyut)).toEqual(['M', 'L', 'L', 'H']);
  });
  it('gövde altıgenin ortasında ve orantılı; sınırları (çubuk ve rozetin yeri) çizimin alfa kutusuyla aynı', () => {
    for (const b of KARADUL_BICIMLERI) {
      const f = bossFigure(b.jeton)!, r = figureRect(f, 0, 0, 100)!, [x0, y0, x1, y1] = f.sigdir!.kutu;
      expect(f.ayakta).toBe(true);
      expect(r.width / r.height).toBeCloseTo(1, 2);
      const g = (figurVeri.govde as Record<string, number[]>)[b.id] ?? [(x0 + x1) / 2, (y0 + y1) / 2];
      expect(r.x + g[0]! * r.width).toBeCloseTo(0, 1);
      expect(r.y + g[1]! * r.height).toBeCloseTo(0, 1);
      expect(r.y + y0 * r.height).toBeCloseTo(f.ust * 100 - 50, 1);
      expect(r.y + y1 * r.height).toBeCloseTo(f.alt * 100 - 50, 1);
    }
    expect(bossFigure('monsters/giant-spider.webp')).toBeNull();
  });
  it('dört biçim resmi, seviyesi ve değerleriyle; Spider Climb yazar (TR ve EN); başka alt sınıfta yok', async () => {
    const tr = renderToStaticMarkup(<KaradulBicimleri subclassId={KARADUL_ID} />);
    for (const b of KARADUL_BICIMLERI) { expect(tr).toContain(b.jeton); expect(tr).toContain(b.tr); expect(tr).toContain(`${b.seviye}. seviye`); expect(tr).toContain(`AC ${b.ac} · hız ${b.hiz} ft · ısırık ${b.isirik}`); }
    expect(tr).toContain('biçim canı 110, 17: 150, 20: 200');
    expect(tr).toMatch(/Dört biçimde de Spider Climb \(duvar ve tavan\) ve 60 ft Darkvision/);
    await setLang('en');
    const en = renderToStaticMarkup(<KaradulBicimleri subclassId={KARADUL_ID} kompakt />);
    for (const b of KARADUL_BICIMLERI) { expect(en).toContain(b.en); expect(en).toContain(b.unvan.en); expect(en).not.toContain(b.unvan.tr); expect(tr).toContain(`<b>${b.tr}</b> <span class="karadul-unvan">${b.unvan.tr}</span>`); }
    expect(en).toMatch(/Spider Climb \(walls and ceilings\)/);
    expect(renderToStaticMarkup(<KaradulBicimleri subclassId="circle-of-the-moon" />)).toBe('');
  });
});
