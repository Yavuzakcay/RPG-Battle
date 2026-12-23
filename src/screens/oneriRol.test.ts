/** Görev ONERI-ROL: oluşturucu önerileri (büyü rolleri, Invocation, Metamagic, silah ustalığı, donanım, beceri). */
import { describe, expect, it } from 'vitest';
import { armor, classes, spells, weapons, type Spell } from '../data';
import data from '../../data/onerilen-baslangic.json';
import roller from '../../data/buyu-rolleri.json';
import { characterIssues, classSkillRule, newCharacter, spellLimits, suggestedScores, switchClass, type SavedCharacter } from '../rules/builder';
import { classKit, gainedFeatures } from '../rules/classFeatures';
import { invocationProblems, invocationSlots, parseInvocation } from '../rules/invocations';
import { masteryOptions, masteryRight, sheetWeaponProficient, weaponMasteryId } from '../rules/mastery';
import { magicInitiateOf } from '../rules/backgrounds';
import { SKILL_IDS } from '../rules/skills';
import { finalScores, sheetArmorProficient, spellSlotsFor, type CharacterSheet } from '../rules/stats';
import { afterStep, applyReco, isAutoKit, isAutoSpells, recommendedKit, reSuggestAfterClassSwitch, reSuggestAfterLevel, reSuggestAfterSubclass, withSuggestions } from './builderDefaults';
import { cantripDamage, coreSpells, pickSpells, SPELL_ROLES, spellOffCombat, spellRole, spellTier } from './spellReco';

const LEVELS = [1, 5, 11, 17];
/** Oluşturucudaki yol: yeni karakter → sınıf seçimi → seviye. */
const setLevel = (c: SavedCharacter, level: number) => { const n = { ...c, sheet: { ...c.sheet, level } }; return afterStep(c, reSuggestAfterLevel(c, n), true); };
const setClass = (c: SavedCharacter, id: string) => afterStep(c, reSuggestAfterClassSwitch(c, switchClass(c, id, { baseScores: suggestedScores(id) })), true);
const mk = (classId: string, level: number): SavedCharacter => {
  const c = withSuggestions(newCharacter('oneri'));
  return setLevel(classId === c.sheet.classId ? c : setClass(c, classId), level);
};
/** Mage Armor işe yaramıyor: zırh giyili ya da sınıfın zırhsız AC'si daha iyi. */
const noMageArmor = (s: CharacterSheet, x: Spell) => x.id === 'mage-armor' && (s.armorName !== 'Zırhsız' || !!classKit(s.classId, s.level, s.subclassId).unarmoredDefense);
/** Bir alan elle değişir (puan, alt sınıf): dokunulmamış öneriler uyar. */
const change = (c: SavedCharacter, over: Partial<CharacterSheet>): SavedCharacter => {
  const n = { ...c, sheet: { ...c.sheet, ...over } as CharacterSheet };
  return afterStep(c, over.subclassId ? reSuggestAfterSubclass(c, n) : n, true);
};
const byName = new Map(spells.map((x) => [x.name, x]));
const spellsNamed = (names: readonly string[] | undefined): Spell[] => (names ?? []).map((n) => byName.get(n) as Spell);
const limits = (s: CharacterSheet) => spellLimits(s.classId, s.level, s.featureChoices, s.invocations, s.subclassId);
/** Sınıfın bu seviyede hazırlayabileceği, seçilmemiş savaş büyüleri. */
const others = (s: CharacterSheet, max: number, chosen: readonly Spell[]) => {
  const cls = classes.find((k) => k.id === s.classId)?.spellCode ?? '';
  const pool = s.spellbook ? spellsNamed(s.spellbook) : spells.filter((x) => x.classes.includes(cls) && x.level >= 1 && x.level <= max);
  const always = classKit(s.classId, s.level, s.subclassId, s.featureChoices).alwaysPrepared;
  return pool.filter((x) => !chosen.includes(x) && !x.mechanics.unsupported && !spellOffCombat(x) && !always.includes(x.name));
};

describe('ONERI-ROL verisi', () => {
  it('her savaş büyüsünün tek kademesi var; çekirdek büyüler kademe 2–3 ve sınıfın listesinde', () => {
    const all = Object.values(roller.kademe).flat();
    expect(new Set(all).size).toBe(all.length);
    expect(spells.filter((x) => !x.mechanics.unsupported && all.includes(x.id) === spellOffCombat(x)).map((x) => x.name)).toEqual([]);
    expect(all.filter((id) => !spells.some((x) => x.id === id))).toEqual([]);
    for (const [cls, ids] of Object.entries(roller.cekirdek)) for (const id of ids) {
      const x = spells.find((y) => y.id === id) as Spell;
      expect(spellTier(x), id).toBeGreaterThanOrEqual(2);
      expect(x.classes, `${cls} ${id}`).toContain(classes.find((k) => k.id === cls)?.spellCode);
    }
  });
  it('rol tablosu ve öncelik listeleri geçerli adlar taşır', () => {
    const roles = new Set<string>(SPELL_ROLES);
    for (const [cls, list] of Object.entries(roller.sira)) {
      expect(cls === 'genel' || classes.some((k) => k.id === cls), cls).toBe(true);
      expect(list.filter((r) => !roles.has(r)), cls).toEqual([]);
    }
    for (const [id, role] of Object.entries(roller.ezme)) {
      expect(spells.some((x) => x.srd === `spells:${id}` || x.name.toLowerCase().replace(/[^a-z]+/g, '-') === id), id).toBe(true);
      expect(roles.has(role as string), id).toBe(true);
    }
    for (const [cls, list] of Object.entries(data.buyuOnceligi)) expect((list as string[]).filter((n) => !byName.has(n)), cls).toEqual([]);
    for (const [cls, list] of Object.entries(data.beceriOnceligi).filter(([, x]) => Array.isArray(x))) expect((list as string[]).filter((k) => !(SKILL_IDS as string[]).includes(k)), cls).toEqual([]);
    for (const [cls, k] of Object.entries(data.siniflar) as Array<[string, { silahlar: string[]; setler?: Array<{ zirh: string; silahlar: string[] }> }]>) {
      for (const set of [k, ...(k.setler ?? [])]) expect(set.silahlar.filter((n) => !weapons.some((w) => w.name === n)), cls).toEqual([]);
    }
  });
  it('her savaş büyüsünün tek rolü var; örnekler', () => {
    const role = (n: string) => spellRole(byName.get(n) as Spell);
    expect(spells.filter((x) => !SPELL_ROLES.includes(spellRole(x))).map((x) => x.name)).toEqual([]);
    expect([role('Fireball'), role('Hold Person'), role('Shield'), role('Misty Step'), role('Cure Wounds'), role('Bless'), role('Guiding Bolt'), role('Counterspell')])
      .toEqual(['alanHasar', 'kontrol', 'tepki', 'hareket', 'iyilestirme', 'guclendirme', 'tekHedefHasar', 'tepki']);
  });
});

describe('ONERI-ROL: 12 sınıf × 1/5/11/17', () => {
  for (const k of classes) for (const level of LEVELS) {
    it(`${k.id} ${level}: haklar dolu, geçersiz seçim yok, roller yığılmıyor`, () => {
      const c = mk(k.id, level);
      const s = c.sheet;
      expect(characterIssues(c)).toEqual([]);
      // Beceri
      const rule = classSkillRule(s);
      expect(c.classSkills.length).toBe(rule.count);
      expect(new Set(c.classSkills).size).toBe(c.classSkills.length);
      // Ustalık
      const right = masteryRight(s)?.count ?? 0;
      const m = s.weaponMasteries ?? [];
      expect(m.length).toBe(Math.min(right, masteryOptions(s).length));
      expect(new Set(m).size).toBe(m.length);
      // Invocation ve Metamagic
      const inv = invocationSlots(k.id, level);
      expect((s.invocations ?? []).length).toBe(inv?.count ?? 0);
      expect(invocationProblems(k.id, level, s.invocations, s.spellNames)).toEqual([]);
      const mm = classKit(k.id, level, s.subclassId).metamagic;
      expect((s.metamagic ?? []).length).toBe(mm?.count ?? 0);
      expect((s.metamagic ?? []).filter((x) => mm?.costs[x] === undefined)).toEqual([]);
      // Donanım
      const a = armor.find((x) => x.name === s.armorName);
      expect(!a || sheetArmorProficient(s, a.type)).toBe(true);
      expect(a?.strength ?? 0).toBeLessThanOrEqual(finalScores(s).str);
      expect((s.weapons ?? []).filter((w) => !sheetWeaponProficient(s, weapons.find((x) => x.name === w.name)!))).toEqual([]);
      expect(isAutoKit(c)).toBe(true);
      // Büyü
      const lim = limits(s);
      const mine = spellsNamed(s.spellNames);
      const cantrips = mine.filter((x) => x.level === 0);
      const leveled = mine.filter((x) => x.level > 0);
      expect([cantrips.length, leveled.length, (s.spellbook ?? []).length]).toEqual([lim.cantrips, lim.prepared, lim.spellbook ?? 0]);
      expect(new Set(s.spellNames).size).toBe(mine.length);
      expect(mine.filter((x) => x.mechanics.unsupported || x.level > lim.maxLevel).map((x) => x.name)).toEqual([]);
      expect(isAutoSpells(c)).toBe(true);
      if (!leveled.length) return;
      expect(leveled.some((x) => x.level === lim.maxLevel)).toBe(true);
      const slots = spellSlotsFor(k.id, level);
      for (let l = 1; l <= slots.length; l++) if ((slots[l - 1] ?? 0) > 0) expect(leveled.some((x) => x.level === l), `${l}. seviye`).toBe(true);
      const free = others(s, lim.maxLevel, leveled);
      const count = (r: string) => leveled.filter((x) => spellRole(x) === r).length;
      for (const r of SPELL_ROLES) {
        if (count(r) > Math.ceil(leveled.length / 2)) expect(free.filter((x) => spellRole(x) !== r).map((x) => x.name), r).toEqual([]);
        // Boş rol varken üçüncü kez aynı rol seçilmez (o rolde kademe 2–3 aday varken; yardımcı rolü zaten en sonda).
        if (count(r) >= 3) expect(free.filter((x) => spellTier(x) >= 2 && spellRole(x) !== 'yardimci' && count(spellRole(x)) === 0 && !x.concentration).map((x) => x.name), r).toEqual([]);
      }
      expect(leveled.filter((x) => x.concentration).length).toBeLessThanOrEqual(Math.floor(leveled.length / 2));
      // Kademe 2–3 aday varken kademe 1 (ve altı) yok; başka kaynaktan bilinen büyü aday sayılmaz.
      const known = new Set([...(magicInitiateOf(s)?.cantrips ?? []), magicInitiateOf(s)?.spell, ...Object.values(s.featureChoices ?? {})]);
      const weak = leveled.filter((x) => spellTier(x) < 2).map((x) => x.name);
      if (weak.length) expect(free.filter((x) => spellTier(x) >= 2 && !known.has(x.name) && !noMageArmor(s, x)).map((x) => x.name), weak.join()).toEqual([]);
      // Çekirdek: hak yettiği kadarı sırayla.
      const ready = new Set([...known, ...classKit(k.id, level, s.subclassId, s.featureChoices).alwaysPrepared]);
      const core = coreSpells(k.id).map((id) => spells.find((x) => x.id === id) as Spell).filter((x) => x.level > 0 && x.level <= lim.maxLevel && !ready.has(x.name) && !noMageArmor(s, x));
      expect(core.slice(0, lim.prepared).filter((x) => !leveled.includes(x)).map((x) => x.name)).toEqual([]);
      if (cantrips.length) {
        expect(cantrips.some((x) => coreSpells(k.id).includes(x.id)) || !coreSpells(k.id).some((id) => spells.find((x) => x.id === id)?.level === 0)).toBe(true);
        const types = cantrips.map(cantripDamage).filter((x) => x !== undefined);
        expect(types.length).toBeGreaterThan(0);
        expect(new Set(types).size).toBe(types.length);
      }
      for (const f of gainedFeatures(k.id, level, s.subclassId)) for (const p of f.mechanic?.spellPicks ?? []) {
        if (level >= (p.minClassLevel ?? 1)) expect(byName.get(s.featureChoices?.[`${f.key}/${p.slot}`] ?? '')?.level, `${f.key}/${p.slot}`).toBe(p.level);
      }
    });
  }
});

describe('ONERI-ROL: büyü seçici', () => {
  it('tur tur: her rolden en yüksek seviyeli; okul kotası Wizard kitabında korunur', () => {
    const w = mk('wizard', 5).sheet;
    expect(w.spellNames).toContain('Fireball');
    const evo = (w.spellbook ?? []).filter((n) => byName.get(n)?.school === 'Evocation');
    expect(evo.length).toBeGreaterThanOrEqual(2);
    expect((w.spellNames ?? []).filter((n) => (byName.get(n)?.level ?? 0) > 0 && !(w.spellbook ?? []).includes(n))).toEqual([]);
  });
  it('Mage Armor yalnız zırhsızken; zırh giyilince dokunulmamış öneri yenilenir, dokunulan liste kalır', () => {
    const w = mk('wizard', 5);
    expect(w.sheet.spellNames).toContain('Mage Armor');
    const worn = change(w, { armorName: 'Leather Armor' });
    expect(worn.sheet.spellNames).not.toContain('Mage Armor');
    expect(worn.sheet.spellNames?.length).toBe(w.sheet.spellNames?.length);
    const own = { ...w, sheet: { ...w.sheet, spellNames: ['Fire Bolt', 'Mage Armor', 'Sleep'] } };
    expect(change(own, { armorName: 'Leather Armor' }).sheet.spellNames).toEqual(own.sheet.spellNames);
    expect(mk('sorcerer', 5).sheet.spellNames).not.toContain('Mage Armor'); // Draconic Resilience daha iyi
  });
  it('kademe rol sırasından önce: iyi aday varken boş roldeki durumsal büyü alınmaz', () => {
    const pool = ['Fireball', 'Lightning Bolt', 'Continual Flame', 'Magic Weapon', 'Alarm'].map((n) => byName.get(n) as Spell);
    const names = (count: number) => pickSpells(pool, { count, classId: 'paladin', rank: () => 0 }).map((x) => x.name);
    expect(names(2).sort()).toEqual(['Fireball', 'Lightning Bolt']);
    expect(names(5).slice(2)).toEqual(['Magic Weapon', 'Continual Flame', 'Alarm']);
  });
  it('savaş dışı büyü yalnız savaş büyüsü kalmayınca', () => {
    const off = spells.filter((x) => x.level === 1 && spellOffCombat(x)).slice(0, 3);
    const on = spells.filter((x) => x.level === 1 && !spellOffCombat(x)).slice(0, 2);
    const out = pickSpells([...off, ...on], { count: 3, classId: 'wizard', rank: () => 0 });
    expect(out.slice(0, 2).every((x) => on.includes(x))).toBe(true);
    expect(off).toContain(out[2]);
  });
});

describe('ONERI-ROL: Invocation, ustalık, donanım', () => {
  it('Agonizing ve Repelling Blast seçili cantrip ile; pakt silahı zinciri birlikte', () => {
    const s = mk('warlock', 5).sheet;
    expect((s.invocations ?? []).map((x) => parseInvocation(x)[0])).toContain('agonizing-blast');
    const k = change(mk('warlock', 5), { subclassId: 'kargisci' });
    const ids = (k.sheet.invocations ?? []).map((x) => parseInvocation(x)[0]);
    expect(ids).toEqual(expect.arrayContaining(['pact-of-the-blade', 'thirsting-blade']));
    expect(k.sheet.pactWeapon).toBeTruthy();
    expect((k.sheet.weapons ?? []).map((w) => w.name)).toContain(k.sheet.pactWeapon);
  });
  it('Fighter: taşınan silahlardan sonra kalan ustalık hakları farklı özelliklerle dolar', () => {
    const s = mk('fighter', 11).sheet;
    const kinds = (s.weaponMasteries ?? []).map(weaponMasteryId);
    expect(new Set(kinds).size).toBe(kinds.length);
  });
  it('STR/DEX: DEX ağırlıklı Fighter hafif/orta set, STR ağırlıklı Ranger yakın dövüş seti alır; zırhın STR şartı tutar', () => {
    const dex = change(mk('fighter', 1), { baseScores: { str: 8, dex: 15, con: 14, int: 10, wis: 13, cha: 12 }, backgroundBonuses: { dex: 2, con: 1 } });
    const a = armor.find((x) => x.name === dex.sheet.armorName)!;
    expect(a.type).not.toBe('heavy');
    expect((dex.sheet.weapons ?? []).every((w) => { const d = weapons.find((x) => x.name === w.name)!; return d.finesse || d.ranged; })).toBe(true);
    expect(recommendedKit('ranger', mk('ranger', 1).sheet)).toEqual(recommendedKit('ranger'));
    const str = change(mk('ranger', 1), { baseScores: { str: 15, dex: 10, con: 14, int: 8, wis: 13, cha: 12 }, backgroundBonuses: { str: 2, con: 1 } });
    expect((str.sheet.weapons ?? []).map((w) => w.name)).not.toEqual(recommendedKit('ranger').weapons.map((w) => w.name));
  });
});

describe('ONERI-ROL: oyuncunun seçimi korunur', () => {
  it('seviye atlayınca seçilen büyüler, Metamagic, Invocation ve ustalık kalır, yalnız yeni hak dolar', () => {
    const w0 = mk('sorcerer', 5);
    const names = (w0.sheet.spellNames ?? []).map((n) => (n === 'Fireball' ? 'Sleet Storm' : n));
    const own = { ...w0, sheet: { ...w0.sheet, spellNames: names, metamagic: ['subtle', 'distant'] } };
    const up = setLevel(own, 11);
    expect(up.sheet.spellNames).toEqual(expect.arrayContaining(names));
    expect(up.sheet.metamagic).toEqual(expect.arrayContaining(['subtle', 'distant']));
    const lim = limits(up.sheet);
    expect((up.sheet.spellNames ?? []).length).toBe(lim.cantrips + lim.prepared);
    expect(characterIssues(up)).toEqual([]);
    const f0 = mk('fighter', 5);
    const mine = ['greataxe', 'maul', 'halberd', 'whip'].slice(0, masteryRight(f0.sheet)?.count);
    const f = setLevel({ ...f0, sheet: { ...f0.sheet, weaponMasteries: mine } }, 17);
    expect(f.sheet.weaponMasteries).toEqual(expect.arrayContaining(mine));
    expect(f.sheet.weaponMasteries?.length).toBe(masteryRight(f.sheet)?.count);
  });
  it('dokunulmamış öneri seviyeyle yenilenir, aynı öneriye varır; seviye düşünce fazlalık kalmaz', () => {
    for (const id of ['wizard', 'fighter', 'warlock', 'sorcerer']) {
      const down = setLevel(setLevel(mk(id, 5), 17), 5);
      expect(characterIssues(down), id).toEqual([]);
      expect([...(down.sheet.spellNames ?? [])].sort(), id).toEqual([...(mk(id, 5).sheet.spellNames ?? [])].sort());
    }
  });
  it('sınıf değişince dokunulmamış öneri yeni sınıfa göre; "Öneriyi uygula" yeni önerinin aynısını yazar', () => {
    const c = mk('fighter', 5);
    const next = setClass(c, 'cleric');
    expect(characterIssues(next)).toEqual([]);
    expect(isAutoSpells(next)).toBe(true);
    const mix = { ...next, sheet: { ...next.sheet, spellNames: ['Light'] } };
    expect(isAutoSpells(applyReco(mix, 'spells'))).toBe(true);
  });
});
