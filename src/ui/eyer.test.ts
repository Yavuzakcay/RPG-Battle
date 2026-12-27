/** Görev BIYOM-BINEK (yalnız görünüm): binek varsayılan eyersiz, üstünde binici varken eyerli; çift aynı kutuyla çizilir. */
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import binek from '../../data/binek.json';
import yerler from '../../data/binici-yeri.json';
import { combatantFromMonster } from '../battle/create';
import type { BattleState, Combatant } from '../battle/types';
import { getMonster, katalogMonsters } from '../data';
import { binekliDurum } from './binekGorsel';
import { bossFigure } from './tokenSize';

const cift = katalogMonsters.filter((m) => m.eyerli);
const durum = (id: string, rider?: string): BattleState => {
  const H = { ...combatantFromMonster(getMonster(id), { id: 'H' }), ...(rider ? { rider } : {}) } as Combatant;
  return { combatants: { H } } as unknown as BattleState;
};
describe('eyer kuralı', () => {
  it('kayıtlar: 11 çift, dosyalar yerinde, oturma yeri eyerli görselin adıyla', () => {
    expect(cift.map((m) => m.id).sort()).toEqual(['basalt-rhino', 'crag-goat', 'ember-axolotl', 'ember-oryx', 'manta-otter', 'night-raven', 'polar-camel', 'polar-horse', 'polar-kangal', 'scaled-ox', 'white-eagle']);
    for (const m of cift) for (const f of [m.avatar!, m.eyerli!]) expect(fs.existsSync(new URL(`../../public/${f}`, import.meta.url)), f).toBe(true);
    for (const m of cift) expect(yerler.yer, m.id).toHaveProperty([m.eyerli!]);
    // Listedeki her yeni bineğin (evreler ortak çizim) oturma yeri var.
    for (const id of binek.egitimli224) { const m = getMonster(id), src = m.eyerli ?? m.avatar ?? `monsters/${id}.webp`; expect(yerler.yer, id).toHaveProperty([src]); }
  });
  it('binicisiz eyersiz, binicili eyerli; eyerli çizimi olmayanda değişmez', () => {
    for (const m of cift) {
      expect(binekliDurum(durum(m.id)).combatants.H!.avatar.src).toBe(m.avatar);
      expect(binekliDurum(durum(m.id, 'A')).combatants.H!.avatar.src).toBe(m.eyerli);
    }
    const s = durum('lava-seadragon', 'A');
    expect(binekliDurum(s)).toBe(s);
  });
  it('iki hâl aynı kutuyla çizilir (gövde aynı boyda, aynı yerde)', () => {
    for (const m of cift) expect(bossFigure(m.eyerli), m.id).toEqual(bossFigure(m.avatar));
  });
});
