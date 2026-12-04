/**
 * Görev KANCA-122 C: ateşli silahlar (Musket, Pistol) artık edinilemez: tek veri bayrağı (`data/weapons.json` `gizli`) ve tek
 * yardımcı (`obtainable`). Seçim listelerinde yok (oluşturucunun eklenebilir silahları, önerilen donanım, ustalık, eşya bağı,
 * Dungeondex); kayıt ve SRD kimliği kalır; eski karakter savaşta silahı kullanır. Ayrı bir "Firearm Bullets" eşyası yok
 * (cephane türü `bullet` Sling ile ortak, savaşta silah verisinden 20 adet).
 */
import { describe, expect, it } from 'vitest';
import { classes, obtainable, weapons } from '../data';
import { masteryOptions } from './mastery';
import { eligibleWeaponIds } from './itemBinding';
import { recommendedKit } from '../screens/builderDefaults';
import { blankCharacter } from './builder';
import { combatantFromSheet } from '../battle/create';
import { buildDex, loadDexExtras } from '../dungeondex/catalog';
import type { CharacterSheet } from './stats';

const FIREARMS = ['musket', 'pistol'];
const fighter = (p: Partial<CharacterSheet> = {}): CharacterSheet => ({
  ...blankCharacter('gs').sheet, name: 'Nişancı', raceId: 'human', classId: 'fighter', level: 3, ...p,
});

describe('KANCA-122 C: ateşli silahlar gizli', () => {
  it('veri: bayrak yalnız Musket ve Pistol; kimlik ve SRD kaydı yerinde', () => {
    expect(weapons.filter((w) => !obtainable(w)).map((w) => w.id).sort()).toEqual(FIREARMS);
    for (const id of FIREARMS) expect(weapons.find((w) => w.id === id)?.srd).toBe(`weapons:${id}`);
    expect(obtainable(weapons.find((w) => w.id === 'sling'))).toBe(true);
  });
  it('ustalık listesinde yok; eski kayıtta seçili olan kalır', () => {
    expect(masteryOptions(fighter()).some((w) => FIREARMS.includes(w.id))).toBe(false);
    expect(masteryOptions(fighter({ weaponMasteries: ['musket'] })).map((w) => w.id)).toContain('musket');
  });
  it('eşya bağı, önerilen donanım ve Dungeondex listelerinde yok', async () => {
    for (const c of classes) expect(recommendedKit(c.id).weapons.some((w) => ['Musket', 'Pistol'].includes(w.name)), c.id).toBe(false);
    const dex = buildDex({ ...(await loadDexExtras()), mapNames: {} });
    expect(dex.esya.some((e) => FIREARMS.includes(e.id))).toBe(false);
    expect(dex.esya.some((e) => e.id === 'sling')).toBe(true);
  });
  it('eski kayıt: Musket taşıyan karakter savaşta kullanır (20 bullet cephane)', () => {
    const c = combatantFromSheet(fighter({ weapons: [{ name: 'Musket' }] }), { id: 'A', ownerId: 'p1' });
    const opt = c.weaponOptions.find((o) => o.label.startsWith('Musket'));
    expect(opt?.ranged).toBe(true);
    expect(c.ammo?.bullet).toBe(20);
  });
});

describe('KANCA-122 C: eşya bağı "any"/"melee" kuralı', () => {
  it('ateşli silah bağ seçeneği değil', () => {
    const names = ['Flame Tongue', 'Sun Blade', 'Vicious Weapon', 'Weapon, +1', 'Weapon +1', 'Dragon Slayer', 'Giant Slayer'];
    let checked = 0;
    for (const n of names) {
      const ids = eligibleWeaponIds(n);
      if (!ids.length) continue;
      checked++;
      expect(ids.some((id) => FIREARMS.includes(id)), n).toBe(false);
    }
    expect(checked).toBeGreaterThan(0);
  });
});
