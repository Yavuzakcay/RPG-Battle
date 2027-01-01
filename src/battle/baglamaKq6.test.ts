/** KQ6 bağlama: Dragonborn bütün alt sınıf jetonlarında, Gariban (GR) seviye < 3, maskeler ve beyaz taban Dragonborn renkleri (pul deseni v2). */
import { describe, expect, it } from 'vitest';
import { blankCharacter } from '../rules/builder';
import { garibanTokenFile, lineageTint, sheetAvatar, subclassTokenFile } from './avatar';
import { CROWN_ON, crownSpec } from '../ui/haloCrown';
import { naturalLeft } from '../ui/tokenMirror';
import { maskedTint, maskUrlFor, scaleTinted, tintPixels } from '../ui/tint';
import { scaleLineages, scaleMaskless, scalePixels } from '../ui/scaleTint';
import alt from '../../data/soy-maske-alt-rapor.json';
import duzelt from '../../data/maske-duzelt.json';
import fighter from '../../data/fighter-jeton.json';

const MASKS = new Set(Object.keys(import.meta.glob('/public/characters/maske/*.png')).map((f) => f.split('/').pop()!.replace('.png', '')));
const PUL = new Set(Object.keys(import.meta.glob('/public/characters/maske-pul/*.png')).map((f) => f.split('/').pop()!.replace('.png', '')));
const FILES = new Set(Object.keys(import.meta.glob('/public/characters/*.webp')).map((f) => f.split('/').pop()!.replace('.webp', '')));
const sheet = (o: object) => ({ ...blankCharacter('t').sheet, ...o }) as ReturnType<typeof blankCharacter>['sheet'];
const COLORS = ['black', 'blue', 'brass', 'bronze', 'copper', 'gold', 'green', 'red', 'silver', 'white'];

describe('KQ6 bağlama', () => {
  it('Dragonborn alt sınıf jetonu bağlı (12 sınıf): Karakter seviye 3+ alt sınıf jetonu, dosya var', () => {
    expect(subclassTokenFile('fighter', 'dragonborn', 'erkek', 'pehlivan')).toBe('dragonborn-erkek-fighter-ID4.webp');
    const a = sheetAvatar(sheet({ raceId: 'dragonborn', classId: 'rogue', gender: 'kadin', level: 3, subclassId: 'thief' }));
    expect(a.src).toBe('characters/dragonborn-kadin-rogue-ID1.webp');
    expect(FILES.has('dragonborn-kadin-rogue-ID1')).toBe(true);
  });
  it('Gariban: seviye < 3 GR jetonu (Celestial dahil); seviye 3+ alt sınıfsız genel jeton', () => {
    expect(garibanTokenFile('fighter', 'elf', 'kadin', 2)).toBe('elf-kadin-fighter-GR.webp');
    // 2026-11-19: Celestial GR bağlandı (hale işi bitti; 24 jeton halesiz, taç konumu hale-konum.json `-gr` grubundan).
    expect(garibanTokenFile('fighter', 'celestial', 'kadin', 1)).toBe('celestial-kadin-fighter-GR.webp');
    for (const c of ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'])
      for (const g of ['erkek', 'kadin'] as const) {
        const f = garibanTokenFile(c, 'celestial', g, 1)!;
        expect(FILES.has(f.replace('.webp', '')), f).toBe(true);
        expect(sheetAvatar(sheet({ raceId: 'celestial', classId: c, gender: g, level: 2 })).src).toBe(`characters/${f}`);
        // CELESTIAL-TAC-KALDIR: taç bayrakla kapalıyken hiç çizilmez (`hale-konum.json` `tac.acik`).
        expect(crownSpec(`characters/${f}`, { raceId: 'celestial', level: 1 } as never) !== null, f).toBe(CROWN_ON);
      }
    expect(garibanTokenFile('fighter', 'elf', 'kadin', 3)).toBeUndefined();
    expect(sheetAvatar(sheet({ raceId: 'dragonborn', classId: 'monk', gender: 'erkek', level: 1 })).src).toBe('characters/dragonborn-erkek-monk-GR.webp');
    expect(sheetAvatar(sheet({ raceId: 'dragonborn', classId: 'monk', gender: 'erkek', level: 3 })).src).toBe('characters/dragonborn-erkek-monk-GR.webp'); // Dragonborn: eski insansı genel jeton yerine beyaz taban
    expect(sheetAvatar(sheet({ raceId: 'elf', classId: 'monk', gender: 'erkek', level: 3 })).src).toBe('characters/elf-male-monk.webp');
    for (const race of ['dragonborn', 'dwarf', 'elf', 'gnome', 'goliath', 'halfling', 'human', 'orc', 'tiefling'])
      for (const cls of ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard'])
        for (const g of ['erkek', 'kadin'] as const) expect(FILES.has(`${race}-${g}-${cls}-GR`), `${race}-${g}-${cls}-GR`).toBe(true);
  });
  it('Pehlivan seviye 10: Dragonborn dev hali (ID5); Gulyabani (WL-8) Dragonborn dahil aynalı', () => {
    expect(sheetAvatar(sheet({ raceId: 'dragonborn', classId: 'fighter', gender: 'erkek', level: 10, subclassId: 'pehlivan' })).src).toBe('characters/dragonborn-erkek-fighter-ID5.webp');
    expect(sheetAvatar(sheet({ raceId: 'dragonborn', classId: 'fighter', gender: 'erkek', level: 9, subclassId: 'pehlivan' })).src).toBe('characters/dragonborn-erkek-fighter-ID4.webp');
    expect(fighter.formlar.pehlivan.ikinci).toBe('ID5');
    expect(naturalLeft('characters/dragonborn-kadin-warlock-WL-8.webp')).toBe(true);
  });
  it('maskeler: bağlı her alt sınıf/Gariban jetonunun ten maskesi var ya da (kabuk/odun yüzü, tam örtülü) raporda "maskesiz"', () => {
    const rep = alt.jetonlar as Record<string, number>;
    expect(Object.keys(rep).length).toBe(6 * 264 + 10); // + 10 Gladyatör (CC 2026-11-19, fighter ID12; boyalı 5 ırk × 2 cinsiyet, Celestial/Dragonborn hariç)
    // KJ2: Dragonborn beyaz taban jetonlarının ten maskesi pul maskesidir (`maske-pul/`, 266 jetonun hepsinde var; kapsam aşağıdaki testte);
    // oyunun hiç istemediği eski `maske/dragonborn-<erkek|kadin>-*` yedek maskeleri silindi. Diğer ırklar: `maske/` + rapor piksel sayısı.
    // TEN-MASKE-4-IRK: `irkTum` ırklarının (Gnome, Goliath; Orc/Dwarf raporda yok) maskesi maske-duzelt.py'den: her jetonda dosya var
    // (çıplak teni olmayan çizimde bilerek boş maske, boyanmaz); rapordaki eski piksel sayısı bunlar için geçerli değil.
    // MASKE-EK: maske-duzelt.py'nin `jetonlar` listesindekilerde de dosya var (bilerek boşta tümü 0; eskiden 12 Elf/Tiefling jetonunda dosya
    // yoktu, soyun yedek filtresi bütün jetonu boyuyordu); rapordaki eski piksel sayısı bunlar için de geçerli değil.
    const tum = new Set<string>(duzelt.irkTum);
    const liste = new Set(Object.keys(duzelt.jetonlar));
    for (const [name, n] of Object.entries(rep)) expect(name.startsWith('dragonborn-') ? PUL.has(name) : MASKS.has(name), name).toBe(name.startsWith('dragonborn-') || tum.has(name.split('-')[0]!) || liste.has(name) ? true : n >= 30);
    expect(Object.values(rep).filter((n) => n < 30).length).toBeLessThan(60);
  });
  it('Dragonborn beyaz taban: 10 renk pul deseni v2 (pul maskesi; eski çarpma filtresi ve eski maske yedeği yok), birbirinden ayrı', () => {
    const seen = new Set<string>();
    for (const c of COLORS) {
      const t = lineageTint('dragonborn', c, 'kadin', true)!;
      expect(t.to, c).toEqual({ pul: { soy: c } });
      expect(maskedTint(t) && scaleTinted(t), c).toBe(true);
      seen.add(JSON.stringify(t.to));
    }
    expect(seen.size).toBe(10);
    expect(new Set(scaleLineages())).toEqual(new Set(COLORS));
    // pul maskesi: üretilen her jeton dosyası var, maskesiz liste ile birlikte 264 beyaz taban jetonun hepsini kapsar
    const dragon = [...FILES].filter((f) => /^dragonborn-(erkek|kadin)-/.test(f));
    expect(dragon.length).toBe(274); // UC-ALT-GORSEL: + 6 (Dans, Binbir Suret, Glargin); 268 = 264 + 2 Dragonborn Gladyatör (CC 2026-11-19, fighter ID12) + 2 Dragonborn Dalgıç (JETON-3-ALT-SINIF, ranger ID10)
    const less = scaleMaskless();
    for (const f of dragon) expect(PUL.has(f) !== (f in less), f).toBe(true);
    expect(Object.keys(less).length).toBeLessThan(30);
    expect(maskUrlFor('characters/kucuk/dragonborn-erkek-fighter-ID4.webp', lineageTint('dragonborn', 'red', 'erkek', true))).toBe('characters/maske-pul/dragonborn-erkek-fighter-ID4.png');
    // boyama: maskedeki lavanta-beyaz ten soyun tonuna gider (gölge farkı korunur), maske dışı (kumaş) değişmez; senkron tintPixels dokunmaz
    const px = new Uint8ClampedArray([230, 230, 245, 255, 200, 200, 215, 255, 150, 90, 40, 255]);
    const raw = Uint8ClampedArray.from(px);
    expect(tintPixels(raw, lineageTint('dragonborn', 'red', 'erkek', true)!)).toBe(0);
    expect(scalePixels(px, 'red', new Uint8Array([1, 1, 0]), 3, 1)).toBe(2);
    expect(px[0]).toBeGreaterThan(px[1]! + 60); expect(px[0]).toBeGreaterThan(px[2]! + 60);
    expect(px[0]! + px[1]! + px[2]!).toBeGreaterThan(px[4]! + px[5]! + px[6]!);
    expect(Array.from(px.slice(8))).toEqual([150, 90, 40, 255]);
    const a = sheetAvatar(sheet({ raceId: 'dragonborn', lineageId: 'red', classId: 'rogue', gender: 'kadin', level: 3, subclassId: 'thief' }));
    expect(a.tint).toEqual(lineageTint('dragonborn', 'red', 'kadin', true));
    const g = sheetAvatar(sheet({ raceId: 'dragonborn', lineageId: 'red', classId: 'rogue', gender: 'kadin', level: 3 }));
    expect(g.tint).toEqual(lineageTint('dragonborn', 'red', 'kadin', true));
  });
});
