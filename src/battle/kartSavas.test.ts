/**
 * HEX-TAKIM C: büyülü silah, zırh ve kalkanın kartı savaştakiyle aynı (zar, tür, bonus, erişim, menzil, geri dönme, AC). Savaş
 * gerçek kurulumla (`startBattle`): eşya kancaları, bağ ve fırlatma seçenekleri dahil.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import wizard from '../../icerik/ek-wizard.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { armor, classData, items, weapons, type Item } from '../data';
import { blankCharacter } from '../rules/builder';
import { kalkanAc, kusan, kusanmaTuru, tabanAdaylari, zirhKarti } from '../rules/kusanma';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { KART_SOZU, savastaki, silahKarti } from '../rules/silahKarti';
import { silahEsyasi } from '../rules/silahKimlik';
import { combatantFromSheet, startBattle } from './create';
import { mk } from './fixtures';
import { zar } from './metinKit';
import { CURRENT_RULES } from './ruleVersion';
import type { AttackOption, Combatant } from './types';

const SKOR = { str: 20, dex: 14, con: 10, int: 16, wis: 12, cha: 18 };
const ilk = classData.subclasses;
// Uçan Kılıç'ın yetkinliği ve kilidi alt sınıfından (Keskin Ezgi Öğretisi).
beforeAll(() => {
  const r = validatePack(wizard, { taken: [], packs: [] });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  const alt = r.pack.subclasses.filter((x) => x.id === 'kilic-sarkisi-ogretisi');
  classData.subclasses = [...ilk, ...alt];
  applyPackSubclasses(alt);
});
afterAll(() => { classData.subclasses = ilk; applyPackSubclasses([]); });
/** Eşyayı kullanabilen karakter: ailesinin sınıfı (Fighter'a açıksa o; alt sınıfa kilitliyse o alt sınıf), yoksa Fighter; pakt kılıcında Invocation'ı, Kaltakkıran'da zırhı. */
function sayfa(i: Item): CharacterSheet {
  const classId = i.uyumSinif?.includes('fighter') ? 'fighter' : i.uyumSinif?.[0] ?? (i.uyumKosul ? 'warlock' : 'fighter'), alt = i.uyumAltSinif?.[classId]?.[0];
  const s = { ...blankCharacter('k').sheet, raceId: 'human', classId, ...(alt ? { subclassId: alt } : {}), level: 9, baseScores: SKOR, itemNames: i.ikiForm ? ["Hex's Paladin Armor"] : [], weapons: [] } as CharacterSheet;
  return i.uyumKosul ? { ...s, invocations: ['pact-of-the-blade'], pactWeapon: i.name } as CharacterSheet : s;
}
const savasta = (s: CharacterSheet): Combatant => startBattle('kart', 'kart', [combatantFromSheet(s, { id: 'A', ownerId: 'p' }), mk('B', { side: 'enemies' })], zar(), { map: { id: 'col' }, kuralSurumu: CURRENT_RULES }).state.combatants.A as Combatant;
const zarOf = (o: AttackOption): string => /^\d+d\d+/.exec(o.damage)?.[0] ?? '';
const silahlar = items.filter((x) => kusanmaTuru(x) === 'silah');

describe('kart = savaş', () => {
  it('her büyülü silah: zar, tür, bonus, erişim, menzil, geri dönme', () => {
    const fark: string[] = [];
    for (const i of silahlar) for (const taban of tabanAdaylari(i).length > 3 ? tabanAdaylari(i).filter((n) => ['Longsword', 'Dagger', 'Longbow', 'Glaive', 'Handaxe'].includes(n)).slice(0, 2) : tabanAdaylari(i)) {
      const k = savastaki(i, taban)!, c = savasta(kusan(sayfa(i), i.name, { taban }));
      const os = c.weaponOptions.filter((o) => (i.silahsizVurus ? o.weaponId === 'unarmed-strike' : silahEsyasi(o.weaponId ?? '') === i.id)).map((o) => ({ ...(o.k104Alt ?? o.te99Alt ?? o), returns: o.returns }));
      const yaz = (ne: string, kart: unknown, savas: unknown) => { if (JSON.stringify(kart) !== JSON.stringify(savas)) fark.push(`${i.id} (${taban}) ${ne}: kart ${JSON.stringify(kart)}, savaş ${JSON.stringify(savas)}`); };
      if (!os.length) { fark.push(`${i.id}: savaşta seçenek yok`); continue; }
      const yakin = os.filter((o) => !o.ranged), uzak = os.filter((o) => o.ranged);
      yaz('erişim', k.erisimFt, [...new Set(yakin.map((o) => o.reachFt ?? 5))]);
      yaz('menzil', k.menzil, uzak[0]?.range ?? null);
      yaz('döner', k.doner, uzak.some((o) => !!(o.returns || o.bumerang)));
      for (const o of os) {
        const sabit = /^\d+$/.test(k.zar), monk = !!o.martialArts;
        if (!sabit && !monk && zarOf(o) !== k.zar && zarOf(o) !== k.ikiEl) yaz('zar', [k.zar, k.ikiEl], zarOf(o));
        if (o.damageType !== k.turler[0]) yaz('tür', k.turler, o.damageType);
        const prof = c.proficiency ?? 4, at = o.attackBonus - prof - (o.abilityMod ?? 0);
        if (at !== k.bonus) yaz('saldırı bonusu', k.bonus, at);
        const sayi = Number(/([+-]\d+)$/.exec(o.damage)?.[1] ?? 0) - (o.abilityMod ?? 0);
        if (!sabit && sayi !== k.bonus) yaz('hasar bonusu', k.bonus, sayi);
      }
    }
    expect(fark).toEqual([]);
  });

  it('kart savaştakini yazar; sözü oyundan ayrı tek silah KATALOG-TAM listesinde', () => {
    const ayri = silahlar.filter((i) => tabanAdaylari(i).some((n) => JSON.stringify(silahKarti(i, n)) !== JSON.stringify(savastaki(i, n)))).map((i) => i.id);
    expect(ayri).toEqual(Object.keys(KART_SOZU));
    expect(ayri).toEqual(['mountain-crushers-chained-monolith']);
    expect(silahKarti(items.find((i) => i.id === ayri[0])!, 'Maul')).toMatchObject({ zar: '2d8', erisimFt: [10], menzil: [20, 60], doner: true });
  });

  it('her büyülü zırh ve kalkan: AC', () => {
    const fark: string[] = [];
    for (const i of items) {
      const tur = kusanmaTuru(i);
      if (tur === 'kalkan') {
        const s = sayfa(i), once = deriveStats(s).ac, ac = deriveStats(kusan(s, i.name)).ac;
        if (ac - once !== kalkanAc(i)) fark.push(`${i.id}: kart +${kalkanAc(i)}, savaş +${ac - once}`);
      } else if (tur === 'zirh') for (const taban of tabanAdaylari(i).slice(0, 3)) {
        const a = zirhKarti(i, taban)!, ac = savasta(kusan(sayfa(i), i.name, { taban })).ac;
        const dex = a.type === 'light' ? 2 : a.type === 'medium' ? 2 : 0;
        if (ac !== a.baseAc + dex) fark.push(`${i.id} (${taban}): kart ${a.baseAc + dex}, savaş ${ac}`);
      }
    }
    expect(fark).toEqual([]);
    expect([armor.length, weapons.length].every((n) => n > 0)).toBe(true);
  });
});
