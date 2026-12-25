/**
 * Görev BINEK-GORSEL (yalnız görünüm): Find Steed ve Phantom Steed bineğinin jetonu çağıranın alt sınıfından, Asi'de karakter
 * seviyesinden ve yaratık türünden; gövde ölçüsü; havada kanat ışığı. Çağrılar gerçek motordan; görsellerin içi okunmaz.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import paladin from '../../icerik/ek-paladin.json';
import figur from '../../data/binek-figur.json';
import gorsel from '../../data/binek-gorsel.json';
import kesim from '../../data/binek-kesim.json';
import { applyPackSubclasses } from '../content/paket';
import { validatePack } from '../content/schema';
import { classData } from '../data';
import { execute } from '../battle/commands';
import { combatantFromSheet, startBattle } from '../battle/create';
import { mk, P1, scripted } from '../battle/fixtures';
import { blankCharacter, suggestedScores } from '../rules/builder';
import type { CharacterSheet } from '../rules/stats';
import type { BattleState, Combatant } from '../battle/types';
import { badgeChain } from './Avatar';
import { BinekIsigi } from './BinekIsigi';
import { binekIsigi, binekKimligi, binekliDurum } from './binekGorsel';
import { biniciYeri } from './binekFigur';
import { figureRect } from './figureRect';
import { tokenFilters } from './statusFx';
import { bossFigure, tokenScale } from './tokenSize';

const DOSYA = new Set(Object.keys(import.meta.glob('../../public/binek/**/*.webp')).map((k) => k.replace('../../public/', '')));
const PALADIN = ['oath-of-devotion', 'biat-yemini', 'antik-yemin', 'imza_hizir', 'zafer-yemini', 'fetih-yemini', 'kefaret-yemini', 'intikam-yemini', 'muhafiz-yemini'];
const ASI = 'asi-yemin-bozan', TUR = ['celestial', 'fey', 'fiend'];

beforeAll(() => {
  const r = validatePack({ ...paladin, subclasses: paladin.subclasses.filter((s) => s.id !== 'oath-of-devotion') }, { taken: classData.subclasses.map((s) => s.id), packs: [] });
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  applyPackSubclasses(r.pack.subclasses);
});
afterAll(() => applyPackSubclasses([]));

/** Paladin A bineğini gerçekten çağırır; düşman B uzakta. */
function cagir(level: number, subclassId: string | undefined, choice: string | null, ek: Partial<CharacterSheet> = {}, buyu = 'Find Steed'): { ham: BattleState; s: BattleState; binek: Combatant } {
  const sheet = { ...blankCharacter('g').sheet, name: 'A', raceId: 'human', classId: 'paladin', level, baseScores: suggestedScores('paladin'), ...(subclassId ? { subclassId } : {}), ...ek } as CharacterSheet;
  const a = { ...combatantFromSheet(sheet, { id: 'A', ownerId: 'p1' }), spellSlots: [4, 3, 3, 1, 1, 0, 0, 0, 0], spellNames: ['Find Steed', 'Phantom Steed'], initiative: 30 };
  const s0 = startBattle('s', 'd-z-zemin', [a, mk('B', { side: 'enemies' })], scripted(...Array.from({ length: 40 }, () => [20, 10] as [number, number])), { map: { id: 'col' } }).state;
  const yer = (id: string, col: number) => ({ ...(s0.combatants[id] as Combatant), pos: { col, row: 3 } });
  const s1: BattleState = { ...s0, status: choice === null ? 'setup' : 'active', turnIndex: s0.order.indexOf('A'), combatants: { ...s0.combatants, A: yer('A', 3), B: yer('B', 12) } };
  const r = execute(s1, { type: 'cast_spell', actorId: 'A', spellName: buyu, targetHex: { col: 4, row: 3 }, ...(choice ? { choice } : {}) }, P1, scripted());
  if (!r.ok) throw new Error(r.error);
  const s = binekliDurum(r.state);
  return { ham: r.state, s, binek: Object.values(s.combatants).find((c) => c.summon?.by === 'A') as Combatant };
}
const src = (level: number, sub: string | undefined, tur = 'celestial', ek: Partial<CharacterSheet> = {}) => cagir(level, sub, tur, ek).binek.avatar.src;

describe('Görev BINEK-GORSEL', () => {
  it('her paladin alt sınıfında kendi bineği; alt sınıf yoksa beyaz at', () => {
    for (const sub of PALADIN) for (const lvl of [5, 11]) expect(src(lvl, sub), `${sub}/${lvl}`).toBe(`binek/${sub}-celestial.webp`);
    expect(src(5, undefined)).toBe('binek/oath-of-devotion-celestial.webp');
    // Bütün paladin alt sınıfları eşlemede: yeni alt sınıf eklenince burada görülür.
    const hepsi = [...new Set([...classData.subclasses.filter((s) => s.class === 'paladin').map((s) => s.id), ...paladin.subclasses.map((s) => s.id)])].sort();
    expect(hepsi).toEqual([...Object.keys(gorsel['find-steed'].altSinif), ...Object.keys(gorsel['find-steed'].rutbe)].sort());
  });
  it('ayak kanadı yaratık türünün renginde (üç görsel); Find Steed yapan başka sınıf beyaz ata biner', () => {
    for (const tur of TUR) expect(src(7, 'biat-yemini', tur)).toBe(`binek/biat-yemini-${tur}.webp`);
    expect(src(9, undefined, 'fey', { classId: 'bard', baseScores: suggestedScores('bard') })).toBe('binek/oath-of-devotion-fey.webp');
  });
  it('Asi: rütbe karakter seviyesinden (8, 9, 15, 16), alev türden; çoklu sınıfta toplam seviye', () => {
    const beklenen: Array<[number, string]> = [[5, 'asi-ahid-bozan'], [8, 'asi-ahid-bozan'], [9, 'asi-infazci'], [15, 'asi-infazci'], [16, 'asi-kara-komutan'], [20, 'asi-kara-komutan']];
    for (const [lvl, ad] of beklenen) for (const tur of TUR) expect(src(lvl, ASI, tur), `${lvl}/${tur}`).toBe(`binek/${ad}-${tur}.webp`);
    const classes = [{ classId: 'fighter', level: 4 }, { classId: 'paladin', level: 5, subclassId: ASI }];
    expect(src(9, undefined, 'fiend', { classId: 'fighter', classes } as Partial<CharacterSheet>)).toBe('binek/asi-infazci-fiend.webp');
  });
  it('Phantom Steed gece atı; başka yaratık ve ham durum değişmez, aynı durum aynı nesne', () => {
    const f = cagir(9, ASI, null, {}, 'Phantom Steed');
    expect(f.binek.avatar.src).toBe('binek/phantom.webp');
    const { ham, s, binek } = cagir(9, ASI, 'fey');
    expect(ham.combatants[binek.id]!.avatar.src).toBe('monsters/draft-horse.webp');
    expect(binekliDurum(ham)).toBe(s);
    expect(s.combatants.A).toBe(ham.combatants.A);
    expect(binek.avatar.fallbacks?.[0]).toBe('monsters/draft-horse.webp');
    const bos = { ...ham, combatants: { A: ham.combatants.A!, B: ham.combatants.B! } };
    expect(binekliDurum(bos)).toBe(bos);
    expect(binekKimligi(ham, ham.combatants.A!)).toBeNull();
    // Bineğin sonraki hâli (aynı kimlik, yeni nesne) de değişir; ruh filtresi rengi bozmaz.
    expect(tokenFilters(binek)).not.toContain('spirit');
    expect(tokenFilters(ham.combatants[binek.id]!)).toContain('spirit');
  });
  it('bütün görseller, küçük kopyalar ve ölçüler yerinde', () => {
    const adlar = [...Object.values(gorsel['find-steed'].altSinif), ...gorsel['find-steed'].rutbe[ASI].map((r) => r.gorsel)];
    const dosyalar = [...adlar.flatMap((a) => TUR.map((t) => `${a}-${t}`)), 'phantom'];
    expect(dosyalar).toHaveLength(37);
    for (const d of dosyalar) {
      expect(DOSYA.has(`binek/${d}.webp`), d).toBe(true);
      expect(DOSYA.has(`binek/kucuk/${d}.webp`), d).toBe(true);
      expect(bossFigure(`binek/${d}.webp`)?.sigdir, d).toBeTruthy();
    }
    for (const t of TUR) expect(DOSYA.has(`binek/isik-${t}.webp`)).toBe(true);
    expect(DOSYA.size).toBe(37 * 2 + 3);
    expect(Object.keys(figur.figur).sort()).toEqual(Object.keys(kesim.binekler).sort());
    expect(badgeChain({ src: 'binek/phantom.webp', bg: '#000', label: 'P' }, 30)[0]).toBe('binek/kucuk/phantom.webp');
  });
  it('gövde her binekte aynı alanda, toynak aynı çizgide; boynuz, alev ve kanat ölçeği küçültmez', () => {
    const alan = Object.entries(figur.figur).map(([ad, f]) => {
      const b = bossFigure(`binek/${ad}.webp`)!, r = figureRect(b, 500, 400, 100)!, [x0, y0, x1, y1] = f.kutu as [number, number, number, number];
      expect(r.y + y1 * r.height, ad).toBeCloseTo(350 + 100 * b.alt, 5);
      expect(r.x + ((x0 + x1) / 2) * r.width, ad).toBeCloseTo(500, 5);
      return (x1 - x0) * r.width * (y1 - y0) * r.height;
    });
    for (const a of alan) expect(a / alan[0]!).toBeCloseTo(1, 2);
  });
  it('jeton boyu bineğin o anki boyutundan (parti tarafında da); binici sırt çizgisinde oturur', () => {
    const { binek } = cagir(5, 'biat-yemini', 'fey'), buyuk = cagir(7, 'biat-yemini', 'fey').binek;
    expect([binek.size, tokenScale(binek)]).toEqual(['L', 1.5]);
    // Görev BOYUT-ALT-SINIF: 7. seviyeden sonra binek bir kademe büyük.
    expect([buyuk.size, tokenScale(buyuk)]).toEqual(['H', 2]);
    const f = bossFigure(binek.avatar.src)!, y = biniciYeri(f, binek.avatar.src, 60, 30)!, sirt = 60 * (2 * f.ust - 1);
    expect(y).toBeLessThan(sirt);
    expect(y + 30).toBeGreaterThan(sirt);
    expect(biniciYeri(bossFigure('monsters/draft-horse.webp'), 'monsters/draft-horse.webp', 60, 30)).toBeNull();
  });
  it('kanat ışığı yalnız havadaki Find Steed bineğinde, türün renginde; Asi ve Phantom Steed’de hiç yok', () => {
    const ciz = (b: Combatant, sabit = false) => renderToStaticMarkup(<svg><BinekIsigi c={b} cx={100} cy={100} r={40} flip={false} sabit={sabit} /></svg>);
    for (const tur of TUR) {
      const { binek } = cagir(16, 'fetih-yemini', tur, {}, 'Find Steed');
      expect(binekIsigi(binek), 'yerde').toBeNull();
      const ucan = { ...binek, fly: 60, altitudeFt: 20 };
      expect(binekIsigi(ucan)?.src).toBe(`binek/isik-${tur}.webp`);
      expect(ciz(ucan)).toMatch(/class="binek-isik parlar"/);
      expect(ciz(ucan)).toContain('opacity:0.3');
      expect(ciz(ucan, true)).toMatch(/class="binek-isik"/);
      expect(ciz({ ...ucan, altitudeFt: 0 })).toBe('<svg></svg>');
      expect(binekIsigi({ ...ucan, hp: 0 })).toBeNull();
    }
    for (const lvl of [8, 9, 16]) expect(binekIsigi({ ...cagir(lvl, ASI, 'fiend').binek, fly: 60, altitudeFt: 20 })).toBeNull();
    expect(binekIsigi({ ...cagir(9, 'biat-yemini', null, {}, 'Phantom Steed').binek, fly: 60, altitudeFt: 20 })).toBeNull();
  });
});
