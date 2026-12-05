/**
 * ALT-SINIF-KAPI-1 (kullanıcı kararı 2026-12-05): alt sınıf zorunlu değil. Alt sınıf seviyesini geçmiş alt sınıfsız
 * karakter sorunsuz kaydedilir, savaşa girer, dinlenir ve Serüven'de seviye atlar; alt sınıfı kendiliğinden atanmaz.
 */
import { describe, expect, it } from 'vitest';
import { blankCharacter, characterProblems, suggestedScores, withSkills, type SavedCharacter } from './builder';
import { gainedFeatures } from './classFeatures';
import { longRestStatus, shortRestStatus, fullStatus } from './characterRest';
import { seededRng } from './dice';
import { combatantFromSheet } from '../battle';
import { executeSeruven } from '../journey/seruven';

const fighter = (level: number): SavedCharacter => {
  const c = blankCharacter('ask1');
  return withSkills({ ...c, classSkills: ['athletics', 'perception'],
    sheet: { ...c.sheet, name: 'Bor', classId: 'fighter', level, armorName: 'Chain Mail', baseScores: suggestedScores('fighter'),
      advancements: [{ level: 1, featId: 'defense' }], weaponMasteries: ['longsword', 'greatsword', 'shortbow'] } });
};

describe('ALT-SINIF-KAPI-1: alt sınıfsız karakter', () => {
  it('3+ seviyede alt sınıfsız karakter sorun sayılmaz (kayıt, Game Master ve oda listesi süzgeci aynı denetim)', () => {
    for (const lvl of [3, 5, 9]) {
      const c = fighter(lvl);
      expect(c.sheet.subclassId).toBeUndefined();
      expect(characterProblems(c).filter((x) => /alt sınıf/i.test(x))).toEqual([]);
    }
  });
  it('savaşçı kurulur, alt sınıf özelliği yok, sınıf özellikleri var', () => {
    const c = combatantFromSheet(fighter(5).sheet, { id: 'A', ownerId: 'p1' });
    expect(c.hp).toBeGreaterThan(0);
    expect(gainedFeatures('fighter', 5).some((f) => f.from === 'subclass')).toBe(false);
    expect(c.critOn ?? 20).toBe(20); // Champion'ın Improved Critical'ı yok
  });
  it('kısa ve uzun dinlenme alt sınıfsız çalışır', () => {
    const sh = fighter(5).sheet;
    const full = fullStatus(sh);
    const hurt = { ...full, hp: 5 };
    const sr = shortRestStatus(sh, hurt, 1, seededRng(3));
    expect(sr.status.hp).toBeGreaterThan(5);
    expect(longRestStatus(sh, hurt).hp).toBe(full.hp);
  });
  it('Serüven seviye atlaması alt sınıf atamaz; alt sınıfsız kalır', () => {
    const r0 = executeSeruven(null, { type: 'start', id: 's', seed: 1, party: [{ id: 'p1', name: 'Bor', sheet: fighter(3).sheet }], toggles: { irkBaslangic: false } });
    expect(r0.ok).toBe(true);
    if (!r0.ok) return;
    const r = executeSeruven({ ...r0.state, xp: 9999999, toggles: { ...r0.state.toggles, seviyeAtlama: true } }, { type: 'level_up' });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.party[0]!.sheet.level).toBe(4);
    expect(r.state.party[0]!.sheet.subclassId).toBeUndefined();
    expect(() => combatantFromSheet(r.state.party[0]!.sheet, { id: 'A', ownerId: 'p1' })).not.toThrow();
  });
});
