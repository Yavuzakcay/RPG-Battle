/**
 * Görev OLUSTURUCU-YUVA-HATASI: oluşturucuda hiçbir adım dizisi "yuva yok" ya da öneri kaynaklı "bir kez alınabilir" sorunu
 * üretmez. Yuvasız seçim yok sayılır ve kayda yazılmaz (`fitAdvancements`, `settleAdvancements`), yeni yuvalar öneriyle dolar
 * (`afterStep`). Tam liste: 12 sınıf × bütün alt sınıflar (depodaki `icerik/` + oyunun kendi alt sınıfları) × 1–20. seviye.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { classData, classes } from '../data';
import { applyStoredContent, loadLocalFolder } from '../content/store';
import { findSubclass, setExternalSubclasses, subclassMissing } from '../rules/subclasses';
import { subclassLevel, subclassesOf } from '../rules/classFeatures';
import { ASI_FEAT, activeSheet, advSlotKey, featById, featOptions, featTaken, fitAdvancements, sheetAdvancementSlots, sheetFeatCtx, slottedSheet, type Advancement } from '../rules/advancement';
import { blankCharacter, characterIssues, newCharacter, savableCharacter, settleAdvancements, switchClass, suggestedScores, withSkills, type SavedCharacter } from '../rules/builder';
import { classesOf } from '../rules/mcHook';
import { fullStatus } from '../rules/characterRest';
import { setLang } from '../i18n';
import { deriveStats, finalScores, type CharacterSheet, type ClassEntry } from '../rules/stats';
import { backgrounds, originFeatOf, speciesFeatOf } from '../rules/backgrounds';
import { seededRng as seeded } from '../rules/dice';
import { afterStep, applyReco, clearReco, reSuggestAfterBackground, reSuggestAfterClassSwitch, reSuggestAfterLevel, reSuggestAfterRace, reSuggestAfterSubclass, withSuggestions } from './builderDefaults';
import { withClasses } from './builder/Multiclass';
import { Builder } from './Builder';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } }; };
const saved = [...classData.subclasses];
const loadIcerik = async () => { const store = mem(); await loadLocalFolder(store, FILES); applyStoredContent(store); };
beforeAll(async () => {
  classData.subclasses = saved.filter((s) => s.ev);
  await loadIcerik();
});
afterAll(async () => {
  classData.subclasses = saved;
  await loadLocalFolder(mem(), {});
  setExternalSubclasses([]);
});

// Oluşturucunun adımları: `Builder`'daki işleyicilerin çağırdığı işlevler (her biri `setC` → `afterStep`).
const step = (c: SavedCharacter, f: (x: SavedCharacter) => SavedCharacter, suggest = true) => afterStep(c, f(c), suggest);
const patch = (c: SavedCharacter, p: Partial<CharacterSheet>): SavedCharacter => ({ ...c, sheet: { ...c.sheet, ...p } });
const setClass = (c: SavedCharacter, id: string, sg = true) => step(c, (x) => { const n = switchClass(x, id, { baseScores: suggestedScores(id) }); return sg ? reSuggestAfterClassSwitch(x, n) : n; }, sg);
const setLevel = (c: SavedCharacter, level: number, sg = true) => step(c, (x) => (sg ? reSuggestAfterLevel(x, patch(x, { level })) : patch(x, { level })), sg);
const setSub = (c: SavedCharacter, subclassId: string | undefined, sg = true) => step(c, (x) => (sg ? reSuggestAfterSubclass(x, patch(x, { subclassId })) : patch(x, { subclassId })), sg);
const setList = (c: SavedCharacter, list: ClassEntry[], sg = true) => step(c, (x) => ({ ...x, sheet: withClasses(x.sheet, list) }), sg);
const setBg = (c: SavedCharacter, backgroundId: string, sg = true) => step(c, (x) => (sg ? reSuggestAfterBackground(x, patch(x, { backgroundId })) : patch(x, { backgroundId })), sg);
const setRace = (c: SavedCharacter, raceId: string, sg = true) => step(c, (x) => (sg ? reSuggestAfterRace(patch(x, { raceId, lineageId: undefined })) : patch(x, { raceId, lineageId: undefined })), sg);
/** İlerleme adımı: yuvaya feat (arayüzün sunduğu, alınmamış seçeneklerden). */
const pick = (c: SavedCharacter, key: string, next: Omit<Advancement, 'level'> | null, sg = true) => step(c, (x) => {
  const { slots, bySlot } = fitAdvancements(x.sheet);
  const slot = slots.find((s) => advSlotKey(x.sheet, s) === key)!;
  const rest = (x.sheet.advancements ?? []).filter((a) => a !== bySlot.get(key));
  return patch(x, { advancements: next ? [...rest, { level: slot.level, ...next, ...(slot.classId ? { classId: slot.classId } : {}) }] : rest });
}, sg);
const byLevel = (l: Advancement[] | undefined) => (l ?? []).map((a) => `${a.level}:${a.featId}`).sort();
const fresh = (id = 'yeni') => withSuggestions(newCharacter(id));
const issues = (c: SavedCharacter) => characterIssues(withSkills(c));
const at = (c: SavedCharacter, key: string) => fitAdvancements(c.sheet).bySlot.get(key)?.featId;
/** Sayfadaki her seçimin yuvası var, tekrar alınamayan hiçbir feat iki kez yok (eski iki sorunun tanımı). */
function slotErrors(c: SavedCharacter): string[] {
  const s = c.sheet;
  const { bySlot, loose } = fitAdvancements(s);
  const ids = [originFeatOf(s), speciesFeatOf(s), ...(s.advancements ?? []).map((a) => a.featId)].filter((x): x is string => !!x && !featById(x)?.repeatable);
  return [...loose.map((a) => `yuvasız ${a.level} ${a.featId}`), ...(bySlot.size !== (s.advancements ?? []).length ? ['eşlenmeyen seçim'] : []),
    ...(new Set(ids).size !== ids.length ? [`tekrar ${ids.join(',')}`] : []), ...issues(c).filter((x) => /yuva yok|bir kez alınabilir/.test(x.text)).map((x) => x.text)];
}

describe('belirti: Fighter 17+, Gladyatör (kimlik `champion`) → Pehlivan, ASI yuvalarında dövüş stili (kullanıcının listesi)', () => {
  const pehlivan = () => setSub(setLevel(fresh(), 17), 'pehlivan');

  it('öneriler Gladyatör\'ün 7. seviye yuvasına Archery koyar; Pehlivan seçilince düşer, Gladyatör\'e dönünce geri gelir', () => {
    const champ = setLevel(fresh(), 17);
    expect([champ.sheet.subclassId, at(champ, 'fighter:7:style')]).toEqual(['champion', 'archery']);
    const p = setSub(champ, 'pehlivan');
    expect(p.sheet.advancements!.some((a) => a.level === 7)).toBe(false);
    expect(issues(p)).toEqual([]);
    expect(savableCharacter(p)).not.toHaveProperty('looseAdvancements');
    expect(at(setSub(p, 'champion'), 'fighter:7:style')).toBe('archery');
  });

  it('ASI yuvasında seçilen dövüş stili yuvada görünür, yinelenen seçim birikmez; seviye değişince üstüne ASI eklenmez', () => {
    let c = pehlivan();
    for (let i = 0; i < 3; i++) c = pick(c, 'fighter:4:asi', { featId: 'great-weapon-fighting' });
    expect(at(c, 'fighter:4:asi')).toBe('great-weapon-fighting');
    expect(c.sheet.advancements!.filter((a) => a.level === 4)).toHaveLength(1);
    c = setLevel(c, 20);
    expect(c.sheet.advancements!.filter((a) => a.level === 4).map((a) => a.featId)).toEqual(['great-weapon-fighting']);
    expect(issues(c)).toEqual([]);
    // Zaten alınmış stil (1. seviyenin önerisi) ikinci yuvaya sunulmaz.
    expect(featTaken(c.sheet, 'defense')).toBe(true);
  });

  /** Yayındaki oyunun ürettiği kayıt (gerçek tarayıcıda yeniden üretildi): yedi sorunun hepsi buradan. */
  const old = (): SavedCharacter => {
    const c = pehlivan();
    const asi = (level: number): Advancement => ({ level, featId: ASI_FEAT, abilities: { con: 1, dex: 1 } });
    const st = (level: number, featId: string): Advancement => ({ level, featId });
    return patch(c, { advancements: [st(1, 'defense'), st(4, 'defense'), st(4, 'defense'), st(4, 'defense'), st(6, 'great-weapon-fighting'), asi(6), st(7, 'archery'),
      asi(8), asi(12), asi(14), st(16, 'great-weapon-fighting'), asi(16)] });
  };

  it('eski kayıt: sorun yok, karakter bozulmaz; yuvasız seçim hesapta yok sayılır, kaydedince silinir', () => {
    const c = old();
    expect(issues(c)).toEqual([]);
    const clean = slottedSheet(c.sheet);
    expect(clean.advancements!.map((a) => `${a.level}:${a.featId}`)).toEqual(['1:defense', '6:great-weapon-fighting', `8:${ASI_FEAT}`, `12:${ASI_FEAT}`, `14:${ASI_FEAT}`, `16:${ASI_FEAT}`]);
    expect(slottedSheet(clean)).toBe(clean);
    expect(savableCharacter(c).sheet.advancements).toEqual(clean.advancements);
    expect({ ...clean, advancements: [] }).toEqual({ ...c.sheet, advancements: [] });
    // Kaydedilmeden de aynı değerler: savaşta ve kartta yuvasız seçim işlemez.
    expect(deriveStats(c.sheet)).toEqual(deriveStats(clean));
    expect(fullStatus(c.sheet)).toEqual(fullStatus(clean));
    expect(c.sheet.advancements).toHaveLength(12);
  });

  it('eski kayıt oluşturucuda açılır: "Eksik yok"; 4. seviye yuvası boş görünür', () => {
    const m = renderToStaticMarkup(<Builder initial={withSkills(old())} step="progress" onSave={() => {}} onCancel={() => {}} />);
    expect(m).toContain('Eksik yok');
    expect(m).toContain('data-slot="fighter:4:asi"');
  });

  it('içerik eksikken hiçbir seçim silinmez, yalnız yok sayılır; içerik gelince yerinde ve etkin', async () => {
    const c = setLevel(fresh(), 17);
    expect([c.sheet.subclassId, at(c, 'fighter:7:style')]).toEqual(['champion', 'archery']);
    // Yuvaya oturmayan bir yinelenen seçim de var: içerik eksikken o da silinmez.
    const dup = patch(c, { advancements: [...c.sheet.advancements!, { level: 4, featId: 'defense' }] });
    const full = deriveStats(c.sheet);
    let kept: SavedCharacter;
    await loadLocalFolder(mem(), {});
    setExternalSubclasses([]);
    try {
      expect(subclassMissing('fighter', 'champion')).toBe(true);
      expect(slottedSheet(dup.sheet)).toBe(dup.sheet);
      expect(issues(dup).filter((x) => x.slot || /yuva/.test(x.text))).toEqual([]);
      // Yok sayılır: 7. seviyenin yuvası yok, Archery işlemez.
      expect(activeSheet(dup.sheet).advancements!.some((a) => a.level === 7)).toBe(false);
      // Oluşturucuda açıp başka bir şey değiştirip kaydetmek: seçimlerin hepsi yerinde.
      const opened = settleAdvancements(dup);
      expect(opened.looseAdvancements).toBeUndefined();
      kept = savableCharacter(withSkills(step(opened, (x) => patch(x, { name: 'Yeni ad' }), false)));
      expect(byLevel(kept.sheet.advancements)).toEqual(byLevel(dup.sheet.advancements));
    } finally { await loadIcerik(); }
    expect(subclassMissing('fighter', 'champion')).toBe(false);
    expect(at(kept, 'fighter:7:style')).toBe('archery');
    expect(deriveStats(kept.sheet).scores).toEqual(full.scores);
    // İçerik yüklüyken oyuncu kaydedince yalnız yuvasız olan silinir.
    expect(byLevel(savableCharacter(kept).sheet.advancements)).toEqual(byLevel(c.sheet.advancements));
  });

  it('oyuncunun gördüğü ad Gladyatör / Gladiator; `champion` yalnız kimlik', () => {
    const c = withSkills(setLevel(fresh(), 17));
    const def = findSubclass('fighter', 'champion')!;
    expect([def.name.tr, def.name.en]).toEqual(['Gladyatör', 'Gladiator']);
    // Eksikli hâli de çizilir (eksik satırı ve "Düzelt").
    const bad = patch(c, { advancements: c.sheet.advancements!.map((a) => (a.featId === ASI_FEAT ? { ...a, abilities: { str: 1 } } : a)) });
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      try {
        const m = [c, bad].flatMap((x) => (['character', 'scores', 'skills', 'progress', 'equipment', 'spells', 'summary'] as const).map((s) => renderToStaticMarkup(<Builder initial={x} step={s} onSave={() => {}} onCancel={() => {}} />)))
          .concat(characterIssues(bad).map((x) => x.text)).join(' ').replace(/<[^>]*>/g, ' ');
        expect(m).toContain(lang === 'tr' ? 'Gladyatör' : 'Gladiator');
        // Eşya adları ("Champion's Crescent Halberd"…) alt sınıf adı değil.
        expect(m).not.toMatch(/Champion(?!&#x27;s C)/);
      } finally { setLang('tr'); }
    }
  });
});

describe('çoklu sınıf ve sınıf değişimi', () => {
  it('Barbarian + Fighter: yeni sınıfın yuvaları kendi sınıfıyla dolar; ilk sınıf çıkınca seçimleri yeni sınıfa kaymaz, dönünce gelir', () => {
    let c = setLevel(setClass(fresh(), 'barbarian'), 8);
    c = setList(c, [...classesOf(c.sheet), { classId: 'fighter', level: 6 }]);
    // ALT-SINIF-ESYA: Barbarian'ın elinde Greataxe var, dövüş stili önerisi silaha uyar.
    expect([at(c, 'fighter:1:style'), at(c, 'fighter:4:asi'), at(c, 'fighter:6:asi'), at(c, 'barbarian:8:asi')]).toEqual(['great-weapon-fighting', ASI_FEAT, ASI_FEAT, ASI_FEAT]);
    c = pick(c, 'barbarian:4:asi', { featId: 'archery' });
    const both = classesOf(c.sheet);
    const f = setList(c, [both[1]!]);
    expect(f.sheet.classId).toBe('fighter');
    expect(f.sheet.advancements!.every((a) => a.classId === 'fighter')).toBe(true);
    expect(slotErrors(f)).toEqual([]);
    expect(at(setList(f, [...classesOf(f.sheet), both[0]!]), 'barbarian:4:asi')).toBe('archery');
    // Fighter çıkınca Barbarian'ın ASI yuvasındaki dövüş stili de alınamaz: yok sayılır, sorun olmaz, yuva öneriyle dolar.
    const b = setList(c, [both[0]!]);
    expect(at(b, 'barbarian:4:asi')).toBe(ASI_FEAT);
    expect(issues(b).filter((x) => x.step === 'progress')).toEqual([]);
  });

  it('sınıf değiştirip dönünce ve seviye düşürüp çıkarınca seçim yerinde; oyuncunun boşalttığı yuva başka adımda dolmaz', () => {
    let c = pick(setLevel(fresh(), 12), 'fighter:12:asi', { featId: 'grappler', abilities: { str: 1 } });
    c = setLevel(setLevel(c, 5), 12);
    expect(at(c, 'fighter:12:asi')).toBe('grappler');
    c = setClass(setClass(c, 'wizard'), 'fighter');
    expect(at(c, 'fighter:12:asi')).toBe('grappler');
    c = setSub(pick(c, 'fighter:8:asi', null), c.sheet.subclassId, false);
    expect(at(c, 'fighter:8:asi')).toBeUndefined();
    expect(at(setBg(c, 'sage', false), 'fighter:8:asi')).toBeUndefined();
  });

  it('geçmişin köken feat\'i oyuncunun yuvadaki feat\'iyle aynı çıkarsa tekrar sorun olmaz', () => {
    const c = pick(setBg(setRace(setLevel(fresh(), 4), 'orc'), 'acolyte'), 'fighter:4:asi', { featId: 'alert' });
    expect(at(c, 'fighter:4:asi')).toBe('alert');
    const bg = backgrounds.find((b) => b.feat === 'alert')!;
    expect(slotErrors(setBg(c, bg.id))).toEqual([]);
    expect(slotErrors(setBg(c, bg.id, false))).toEqual([]);
  });

  it('gerçek sorun yuvasıyla gelir ("Düzelt"): ön koşulu tutmayan Grappler', () => {
    const b = blankCharacter('g');
    const c = withSkills({ ...b, classSkills: ['arcana', 'history'], sheet: { ...b.sheet, name: 'G', classId: 'wizard', level: 4, baseScores: { str: 8, dex: 12, con: 14, int: 15, wis: 13, cha: 10 },
      advancements: [{ level: 4, featId: 'grappler', abilities: { str: 1 } }] } });
    expect(characterIssues(c).filter((x) => x.step === 'progress').map((x) => x.slot)).toEqual(['wizard:4:asi']);
    const m = renderToStaticMarkup(<Builder initial={c} step="progress" slot="wizard:4:asi" onSave={() => {}} onCancel={() => {}} />);
    expect(m).toMatch(/<details[^>]*open=""[^>]*data-slot="wizard:4:asi"/);
    expect(m).toContain('class="wiz-fix">Düzelt');
  });
});

describe('önerilerle kurulan karakter: 12 sınıf × bütün alt sınıflar × 1–20. seviye', () => {
  it.each(classes.map((k) => k.id))('%s: Eksikler boş (önce seviye sonra alt sınıf; önce alt sınıf sonra seviye)', (id) => {
    const subs = subclassesOf(id);
    expect(subs.length).toBeGreaterThan(7);
    const bad: string[] = [];
    const base = setClass(fresh(), id);
    const check = (c: SavedCharacter, tag: string) => { for (const x of [...issues(c).map((y) => y.text), ...slotErrors(c)]) bad.push(`${tag}: ${x}`); };
    for (let level = 1; level <= 20; level++) {
      const lv = setLevel(base, level);
      check(lv, `${id} ${level}`);
      if (level < (subclassLevel(id) ?? 3)) continue;
      for (const s of subs) check(setSub(lv, s.id), `${id}/${s.id} ${level}`);
    }
    for (const s of subs) {
      let c = setSub(setLevel(base, 3), s.id);
      for (const level of [7, 20, 10, 17]) { c = setLevel(c, level); check(c, `${id}/${s.id} →${level}`); }
    }
    expect([...new Set(bad)]).toEqual([]);
  }, 60_000);
});

describe('rastgele adım dizileri', () => {
  it.each([true, false])('öneriler %s: yuvasız ya da yinelenen seçim hiç oluşmaz', (sg) => {
    const rng = seeded(20261222);
    const of = <T,>(xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)]!;
    const int = (n: number) => 1 + Math.floor(rng() * n);
    const bad: string[] = [];
    for (let run = 0; run < 120; run++) {
      let c = sg ? fresh(`r${run}`) : settleAdvancements(setLevel(fresh(`r${run}`), int(20)));
      const log: string[] = [];
      for (let i = 0; i < 14; i++) {
        const list = classesOf(c.sheet);
        const multi = list.length > 1;
        const kind = int(10);
        const j = Math.floor(rng() * list.length);
        const e = list[j]!;
        const room = 20 - list.reduce((n, x) => n + x.level, 0);
        if (kind <= 2 && !multi) { const id = of(classes).id; log.push(`sınıf ${id}`); c = setClass(c, id, sg); }
        else if (kind <= 4) { const n = multi ? int(e.level + room) : int(20); log.push(`seviye ${e.classId} ${n}`); c = multi ? setList(c, list.map((x, k) => (k === j ? { ...x, level: n } : x)), sg) : setLevel(c, n, sg); }
        else if (kind <= 6) { const id = rng() < 0.1 ? undefined : of(subclassesOf(e.classId)).id; log.push(`alt sınıf ${e.classId} ${id}`); c = multi ? setList(c, list.map((x, k) => (k === j ? { ...x, subclassId: id } : x)), sg) : setSub(c, id, sg); }
        else if (kind === 7 && list.length < 3 && room > 0) { const id = of(classes.filter((k) => !list.some((x) => x.classId === k.id))).id; log.push(`+${id}`); c = setList(c, [...list, { classId: id, level: int(room) }], sg); }
        else if (kind === 8 && multi) { log.push(`−${e.classId}`); c = setList(c, list.filter((_, k) => k !== j), sg); }
        else if (kind === 9) {
          const what = int(4);
          if (what === 1) { const id = of(backgrounds).id; log.push(`geçmiş ${id}`); c = setBg(c, id, sg); }
          else if (what === 2) { const id = of(['human', 'orc', 'elf']); log.push(`tür ${id}`); c = setRace(c, id, sg); }
          else { log.push(what === 3 ? 'öneri asi' : 'temizle asi'); c = step(c, (x) => (what === 3 ? applyReco(x, 'asi') : clearReco(x, 'asi')), sg); }
        } else {
          const slots = sheetAdvancementSlots(c.sheet);
          if (!slots.length) continue;
          const slot = of(slots);
          const own = at(c, advSlotKey(c.sheet, slot));
          const opts = featOptions(slot, sheetFeatCtx(c.sheet, finalScores({ ...c.sheet, advancements: [] }))).filter((f) => !featTaken(c.sheet, f.id, own));
          const f = rng() < 0.15 ? null : of(opts);
          log.push(`yuva ${advSlotKey(c.sheet, slot)} ${f?.id}`);
          c = pick(c, advSlotKey(c.sheet, slot), f ? { featId: f.id } : null, sg);
        }
        const errs = [...slotErrors(c), ...issues(savableCharacter(c)).filter((x) => x.slot?.includes(':')).map((x) => x.text)];
        if (errs.length) { bad.push(`${log.join(' → ')}: ${errs.join('; ')}`); break; }
      }
    }
    expect(bad).toEqual([]);
  }, 60_000);
});
