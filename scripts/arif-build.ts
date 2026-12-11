/**
 * Görev ARIF-BUILD: Arif Hitabet (Gnome / Forest, Bard / Hatip Koleji, Rogue / Taktisyen) bölünmelerinin kâğıtları.
 * Altı bölünme × 11. ve 20. seviye; her kâğıt oluşturucu kurallarından (`characterIssues`) sorunsuz geçmeli.
 * Çıktı: tests/fixtures/arif.json (`adaylar`; seçilen bölünme `secilen` alanında, `node`'dan elle yazılır).
 *   npx vite-node scripts/arif-build.ts [-- --kuru]
 */
import { writeFileSync, readFileSync, existsSync, renameSync } from 'node:fs';
import { loadClassData, spells } from '../src/data';
import { loadSimContent } from '../src/sim/simIcerik';

await loadClassData();
await loadSimContent();
const { characterIssues, spellOptions, spellLimits } = await import('../src/rules/builder');
const { syncClassFields } = await import('../src/rules/multiclass');
type Sheet = import('../src/rules/stats').CharacterSheet;
type Ability = import('../src/rules/abilities').Ability;

declare const process: { argv: string[] };
const KURU = process.argv.includes('--kuru');

/** Bölünmeler: 20. seviye dağılımı görevden; 11. seviye aynı oranın yuvarlanmışı, alt sınıf eşiği (3) korunur. */
export const BOLUNMELER: Record<string, { ad: string; ilk: 'bard' | 'rogue'; s20: { bard: number; rogue: number }; s11: { bard: number; rogue: number } }> = {
  A: { ad: 'Bard 20 (Hatip)', ilk: 'bard', s20: { bard: 20, rogue: 0 }, s11: { bard: 11, rogue: 0 } },
  B: { ad: 'Bard 14 / Rogue 6', ilk: 'bard', s20: { bard: 14, rogue: 6 }, s11: { bard: 8, rogue: 3 } },
  C: { ad: 'Bard 11 / Rogue 9', ilk: 'bard', s20: { bard: 11, rogue: 9 }, s11: { bard: 6, rogue: 5 } },
  D: { ad: 'Rogue 14 / Bard 6', ilk: 'rogue', s20: { bard: 6, rogue: 14 }, s11: { bard: 3, rogue: 8 } },
  E: { ad: 'Rogue 17 / Bard 3', ilk: 'rogue', s20: { bard: 3, rogue: 17 }, s11: { bard: 2, rogue: 9 } },
  F: { ad: 'Rogue 20 (karşılaştırma)', ilk: 'rogue', s20: { bard: 0, rogue: 20 }, s11: { bard: 0, rogue: 11 } },
};

/** Manipülatör büyü önceliği (Bard listesi; 10+ Bard'da Magical Secrets ile başka listeler de). */
const BUYU_ONCELIK = [
  'Hypnotic Pattern', 'Command', 'Hold Person', 'Healing Word', 'Dominate Person', 'Hold Monster', 'Dominate Monster', 'Power Word Stun',
  'Mass Suggestion', 'Irresistible Dance', 'Confusion', 'Fear', 'Slow', 'Forcecage', 'Compulsion', 'Charm Monster', 'Phantasmal Killer',
  'Suggestion', 'Charm Person', 'Hideous Laughter', 'Dissonant Whispers', 'Counterspell', 'Banishment', 'Eyebite', 'Weird', 'Mass Cure Wounds',
  'Mass Healing Word', 'Greater Invisibility', 'Phantasmal Force', 'Sleep', 'Bane', 'Faerie Fire', 'Heroism', 'Flesh to Stone', 'Befuddlement',
  'Polymorph', 'Mind Spike', 'Calm Emotions', 'Shatter', 'Divine Word', 'Reverse Gravity', 'Foresight', 'Mass Heal', 'Time Stop',
  'Sunburst', 'Prismatic Spray', 'Cure Wounds', 'Mirror Image', 'Misty Step', 'Blindness/Deafness', 'Enthrall',
];
/** İlk sınıfın beceri seçimi (Soytarı'nın Performance ve Deception'ı geçmişten). */
const SINIF_BECERI = { bard: ['persuasion', 'intimidation', 'perception'], rogue: ['persuasion', 'stealth', 'perception', 'insight'] };
const CANTRIP_ONCELIK = ['Vicious Mockery', 'Starry Wisp', 'True Strike', 'Dancing Lights', 'Mage Hand', 'Light'];

function buyular(bardLevel: number): string[] {
  if (bardLevel <= 0) return [];
  const ok = new Set(spellOptions('bard', bardLevel, 'hatip-koleji'));
  const lim = spellLimits('bard', bardLevel);
  const lvl = (n: string) => spells.find((x) => x.name === n)?.level ?? -1;
  const can = CANTRIP_ONCELIK.filter((n) => ok.has(n) && lvl(n) === 0).slice(0, lim.cantrips);
  const prep = BUYU_ONCELIK.filter((n) => ok.has(n) && lvl(n) > 0).slice(0, lim.prepared);
  if (prep.length < lim.prepared) throw new Error(`Bard ${bardLevel}: öncelik listesi yetmiyor (${prep.length}/${lim.prepared})`);
  return [...can, ...prep];
}

/** ASI sırası: önce birincil 20'ye, sonra ikincil, sonra CON. Birincil 17, ikincil 15 başlar (geçmiş +2/+1). */
function asiSirasi(p: Ability, s: Ability, n: number): Array<Partial<Record<Ability, number>>> {
  const out: Array<Partial<Record<Ability, number>>> = [];
  const sc: Record<string, number> = { [p]: 17, [s]: 15, con: 13 };
  for (let i = 0; i < n; i++) {
    let left = 2;
    const pick: Partial<Record<Ability, number>> = {};
    for (const a of [p, s, 'con' as Ability]) {
      const room = Math.min(left, 20 - (sc[a] ?? 0));
      if (room > 0) { pick[a] = (pick[a] ?? 0) + room; sc[a] = (sc[a] ?? 0) + room; left -= room; }
      if (left === 0) break;
    }
    out.push(pick);
  }
  return out;
}

function kagit(id: string, level: 11 | 20): { sheet: Sheet; classSkills: string[] } {
  const b = BOLUNMELER[id]!;
  const dag = level === 20 ? b.s20 : b.s11;
  const rogueAgir = b.ilk === 'rogue';
  const p: Ability = rogueAgir ? 'dex' : 'cha';
  const s: Ability = rogueAgir ? 'cha' : 'dex';
  // Standart dizi: birincil 15, ikincil 14, CON 13, WIS 12, INT 10, STR 8; geçmiş (Soytarı: DEX/INT/CHA) +2 birincil, +1 ikincil.
  const baseScores = { str: 8, dex: rogueAgir ? 15 : 14, con: 13, int: 10, wis: 12, cha: rogueAgir ? 14 : 15 };
  const backgroundBonuses = { [p]: 2, [s]: 1 };
  const sinif = (c: 'bard' | 'rogue', n: number) => (n <= 0 ? null : { classId: c, level: n, ...(n >= 3 ? { subclassId: c === 'bard' ? 'hatip-koleji' : 'taktisyen' } : {}) });
  const ilkS = sinif(b.ilk, dag[b.ilk]);
  const ikinci = b.ilk === 'bard' ? 'rogue' : 'bard';
  const ikS = sinif(ikinci, dag[ikinci]);
  const multi = !!ikS;
  // Beceriler: geçmiş (Soytarı) Performance + Deception kilitli; ilk sınıfın becerileri; ikinci sınıfın tek ek becerisi.
  const classSkills = SINIF_BECERI[b.ilk];
  const ek = ikinci === 'rogue' ? 'stealth' : 'intimidation';
  const skills = ['performance', 'deception', ...classSkills, ...(multi ? [ek] : [])];
  // Uzmanlık: Bard 2 → 2, Bard 9 → +2; Rogue 1 → 2, Rogue 6 → +2.
  const exp = (dag.bard >= 2 ? 2 : 0) + (dag.bard >= 9 ? 2 : 0) + (dag.rogue >= 1 ? 2 : 0) + (dag.rogue >= 6 ? 2 : 0);
  const expertise = ['persuasion', 'deception', 'perception', 'stealth', 'intimidation', 'performance', 'insight', 'acrobatics']
    .filter((x) => skills.includes(x)).slice(0, exp);
  // Seviye yuvaları: Bard 4/8/12/16, 19 Epic Boon; Rogue 4/8/10/12/16, 19 Epic Boon.
  const yuvalar: Array<{ classId: string; level: number }> = [];
  for (const [c, lv] of [['bard', [4, 8, 12, 16]], ['rogue', [4, 8, 10, 12, 16]]] as const) for (const l of lv) if (dag[c] >= l) yuvalar.push({ classId: c, level: l });
  // Asıl sınıfın yuvaları önce (birincil yetenek erken 20).
  yuvalar.sort((x, y) => (x.classId === b.ilk ? 0 : 1) - (y.classId === b.ilk ? 0 : 1) || x.level - y.level);
  const asi = asiSirasi(p, s, yuvalar.length);
  const advancements: NonNullable<Sheet['advancements']> = yuvalar.map((y, i) => ({ level: y.level, featId: 'ability-score-improvement', abilities: asi[i], ...(multi ? { classId: y.classId } : {}) }));
  const boon = dag.bard >= 19 ? 'bard' : dag.rogue >= 19 ? 'rogue' : null;
  if (boon) advancements.push({ level: 19, featId: 'boon-of-fate', abilities: { cha: 1 }, ...(multi ? { classId: boon } : {}) });
  // Silah: Bard önce gelirse Rogue çoklu sınıfı Martial silah vermez (Rapier yok): Dagger + Shortbow; Rogue önce: Rapier + Shortbow.
  const weapons = b.ilk === 'bard' ? [{ name: 'Dagger' }, { name: 'Shortbow' }] : [{ name: 'Rapier' }, { name: 'Shortbow' }];
  const weaponMasteries = dag.rogue >= 1 ? (b.ilk === 'bard' ? ['dagger', 'shortbow'] : ['rapier', 'shortbow']) : [];
  const sheet0: Sheet = {
    name: 'Arif Hitabet', raceId: 'gnome', lineageId: 'forest-gnome', gender: 'erkek',
    classId: b.ilk, level, ...(ilkS?.subclassId ? { subclassId: ilkS.subclassId } : {}),
    ...(multi ? { classes: [ilkS!, ikS!] } : {}),
    baseScores, backgroundId: 'gezgin-ozan', backgroundBonuses,
    // Magic Initiate (Wizard, CHA): Fire Bolt + Ray of Frost, Shield (konsantrasyonu korur).
    magicInitiate: { wizard: { cantrips: ['Fire Bolt', 'Ray of Frost'], spell: 'Shield', ability: 'cha' } },
    armorName: 'Studded Leather Armor', shield: false, itemNames: [], weapons, weaponMasteries,
    skills, expertise, advancements, spellNames: buyular(dag.bard),
  } as unknown as Sheet;
  if (multi) {
    const ek2 = { ...(ikS as Record<string, unknown>), ekBeceri: ek };
    (sheet0 as unknown as { classes: unknown[] }).classes = [ilkS, ek2];
  }
  return { sheet: multi ? syncClassFields(sheet0) : sheet0, classSkills };
}

const adaylar: Record<string, { ad: string; levels: Record<string, Sheet> }> = {};
let hata = 0;
for (const id of Object.keys(BOLUNMELER)) {
  adaylar[id] = { ad: BOLUNMELER[id]!.ad, levels: {} };
  for (const lv of [11, 20] as const) {
    const { sheet, classSkills } = kagit(id, lv);
    const issues = characterIssues({ id: `arif-${id}-${lv}`, method: 'standard', classSkills: classSkills as never, otherSkills: [], sheet });
    if (issues.length) { hata++; console.log(`${id} ${lv}:`, issues.map((i) => `[${i.step}] ${i.text}`)); }
    adaylar[id]!.levels[String(lv)] = sheet;
  }
}
console.log(hata ? `${hata} kâğıtta sorun var` : 'bütün kâğıtlar sorunsuz');
if (!KURU && !hata) {
  const yol = 'tests/fixtures/arif.json';
  const eski = existsSync(yol) ? JSON.parse(readFileSync(yol, 'utf8')) as Record<string, unknown> : {};
  // Oluşturucu kaydının sınıf becerileri (ilk sınıfa göre); `secilen` elle (ölçümden sonra) yazılır, korunur.
  const olusturucu = { bard: { classSkills: SINIF_BECERI.bard }, rogue: { classSkills: SINIF_BECERI.rogue } };
  writeFileSync(`${yol}.tmp`, `${JSON.stringify({ ...eski, olusturucu, adaylar }, null, 1)}\n`);
  renameSync(`${yol}.tmp`, yol);
  console.log(`yazıldı: ${yol}`);
}
