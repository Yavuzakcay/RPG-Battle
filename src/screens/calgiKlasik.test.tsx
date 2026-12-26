/** UNUTULANLAR-1 PR 3: 24 çalgı (kayıt, çizim, Bard donanımı, savaşa etkisizlik) ve Klasik görünüm (sınıf-genel jeton). */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { isMagicItem, items } from '../data';
import { odulHavuzu } from '../app/akinOdul';
import { combatantFromSheet } from '../battle/create';
import { sheetAvatar } from '../battle/avatar';
import { itemKind } from '../rules/itemCategory';
import { itemHasMechanic } from '../rules/itemWorks';
import type { CharacterSheet } from '../rules/stats';
import { CALGI_GORUNUM, CALGI_IDS, calgiGorsel, calgiSecimi } from '../ui/calgi';
import { Instruments } from './builder/Instruments';
import { demoCharacters } from './fixtures';

const DOSYA = new Set(Object.keys(import.meta.glob('/public/esya/calgi/**/*.webp')).map((f) => f.replace('/public/', '')));
const JETON = new Set(Object.keys(import.meta.glob('/public/characters/*.webp')).map((f) => f.replace('/public/', '')));
const taban = demoCharacters()[0]!.sheet;
const sayfa = (p: Partial<CharacterSheet>): CharacterSheet => ({ ...taban, avatar: undefined, itemNames: [], lineageId: undefined, ...p } as CharacterSheet);

describe('çalgılar', () => {
  const calgi = items.filter((i) => itemKind(i) === 'calgi');
  it('24 çalgı: 6 SRD türü SRD kaydına bağlı, 18 özgün; büyülü sayılmaz, savaşta etkisi yok, Akın ödülü olmaz', () => {
    expect(calgi.map((i) => i.id).sort()).toEqual([...CALGI_IDS].sort());
    expect(calgi).toHaveLength(24);
    expect(calgi.filter((i) => i.srd === 'tools:musical-instrument').map((i) => i.id).sort()).toEqual(['bagpipes', 'flute', 'horn', 'lute', 'lyre', 'pan-flute']);
    expect(calgi.filter((i) => i.kaynak === 'katalog-1')).toHaveLength(18);
    const havuz = new Set(odulHavuzu().map((i) => i.id));
    for (const i of calgi) { expect(isMagicItem(i), i.id).toBe(false); expect(itemHasMechanic(i), i.id).toBe(false); expect(i.offCombat, i.id).toBeTruthy(); expect(havuz.has(i.id), i.id).toBe(false); }
  });
  it('72 çizimin hepsi bağlı (256 ve 96 px); geçersiz seçim 1. çizim', () => {
    const yol = CALGI_IDS.flatMap((id) => CALGI_GORUNUM.flatMap((n) => [calgiGorsel(id, n), calgiGorsel(id, n, true)]));
    expect([...DOSYA].sort()).toEqual([...yol].sort());
    expect(calgiSecimi({ calgiGorunum: { lute: 9 } }, 'lute')).toBe(1);
  });
  it('taşınan çalgı savaşçının değerlerini değiştirmez (yalnız taşınan eşya ve ağırlık)', () => {
    const s = sayfa({});
    const a = combatantFromSheet(s, { id: 'A', ownerId: 'p1' }), b = combatantFromSheet({ ...s, itemNames: ['Lute', 'Violin'] }, { id: 'A', ownerId: 'p1' });
    const { carried, ...kalan } = b;
    expect(carried).toEqual(['violin']);
    expect(kalan).toEqual({ ...a, carryUsedLb: (a.carryUsedLb ?? 0) + 3 });
  });
  it('donanım adımı: Bard\'da bölüm hep var, öbür sınıfta yalnız çalgı seçiliyken; seçimde üç çizim', () => {
    const ciz = (s: CharacterSheet) => renderToStaticMarkup(<Instruments s={s} set={vi.fn()} />);
    const bard = ciz(sayfa({ classId: 'bard', classes: undefined }));
    expect(bard.match(/calgi-kart/g)).toHaveLength(24);
    expect(ciz(sayfa({ classId: 'fighter', classes: undefined }))).toBe('');
    const secili = ciz(sayfa({ classId: 'fighter', classes: undefined, itemNames: ['Violin'], calgiGorunum: { violin: 2 } }));
    expect(secili).toContain('Keman');
    expect(secili.match(/role="radio"/g)).toHaveLength(3);
    expect(secili).toMatch(/aria-checked="true"[^>]*2\. görünüm/);
  });
});

describe('Klasik görünüm', () => {
  const s = sayfa({ raceId: 'human', gender: 'kadin', classId: 'wizard', subclassId: 'evoker', level: 5, classes: undefined });
  it('3+ seviyede sınıfın genel jetonu; kapalıyken ve 1–2. seviyede aynen; haritada da aynı', () => {
    const acik = sheetAvatar({ ...s, klasikGorunum: true });
    expect(acik.src).toBe('characters/human-female-wizard.webp');
    expect(JETON.has(acik.src)).toBe(true);
    expect(sheetAvatar(s).src).toMatch(/human-kadin-wizard-/);
    expect(sheetAvatar({ ...s, klasikGorunum: false })).toEqual(sheetAvatar(s));
    expect(sheetAvatar({ ...s, level: 2, klasikGorunum: true }).src).toBe(sheetAvatar({ ...s, level: 2 }).src);
    expect(combatantFromSheet({ ...s, klasikGorunum: true }, { id: 'A', ownerId: 'p1' }).avatar).toMatchObject(acik);
  });
  it('genel jetonu olmayan Dragonborn\'da etkisiz; çoklu sınıfta görünüm sınıfının jetonu', () => {
    const d = { ...s, raceId: 'dragonborn' };
    expect(sheetAvatar({ ...d, klasikGorunum: true })).toEqual(sheetAvatar(d));
    const mc = { ...s, level: 7, classes: [{ classId: 'fighter', level: 2 }, { classId: 'wizard', level: 5, subclassId: 'evoker' }], klasikGorunum: true } as CharacterSheet;
    expect(sheetAvatar(mc).src).toBe('characters/human-female-wizard.webp');
  });
});
