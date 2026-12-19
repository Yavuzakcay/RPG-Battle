/** Görev ODA-8a: masa özeti satırları (kopya ve süren savaştaki savaşçı). */
import { describe, it, expect } from 'vitest';
import { demoCharacters } from '../../screens/fixtures';
import { deriveStats } from '../../rules/stats';
import { fullStatus } from '../../rules/characterRest';
import { masaOzeti, ozetDikkat, ozetSatiri, karakterSavascisi } from './ozet';
import { masaSavasi } from './masaSavas';

describe('masa özeti: kopyadan', () => {
  it('dinlenmiş kopya: tam HP, kâğıdın AC ve yuvaları', () => {
    const [mira, bor] = demoCharacters();
    const satirlar = masaOzeti([{ istemciId: 'A', ad: 'Ada', bagli: true, kopyalar: [mira!] }, { istemciId: 'B', ad: 'Bora', bagli: false, kopyalar: [bor!] }]);
    expect(satirlar.map((r) => r.karakterId)).toEqual([mira!.id, bor!.id]);
    const r = satirlar[0]!;
    const d = deriveStats(mira!.sheet);
    expect(r).toMatchObject({ savasta: false, yasam: 'ayakta', hp: d.maxHp, hpMax: d.maxHp, ac: d.ac, sahip: { istemciId: 'A', ad: 'Ada', bagli: true } });
    expect(r.yuvalar.map((y) => y.enCok)).toEqual(d.spellSlots.filter((n) => n > 0));
    expect(satirlar[1]!.sahip?.bagli).toBe(false);
    expect(ozetDikkat(r)).toBe(false);
  });

  it('kayıtlı durum: kalan HP, harcanan yuva, Exhaustion, ölü', () => {
    const [mira] = demoCharacters();
    const full = fullStatus(mira!.sheet);
    const slots = [...full.slots]; slots[0] = Math.max(0, (slots[0] ?? 0) - 1);
    const r = ozetSatiri({ ...mira!, status: { ...full, hp: 3, slots, exhaustion: 2 } }, null);
    expect(r.hp).toBe(3);
    expect(r.yuvalar[0]).toMatchObject({ seviye: 1, kalan: slots[0], enCok: full.slots[0] });
    expect(r.exhaustion).toBe(2);
    expect(ozetDikkat(r)).toBe(true);
    expect(ozetSatiri({ ...mira!, status: { ...full, hp: 0, dead: true } }, null).yasam).toBe('olu');
  });

  it('okunamayan kâğıt satırı atlanır', () => {
    const [mira] = demoCharacters();
    const bozuk = { ...mira!, id: 'x', sheet: { ...mira!.sheet, classId: 'yok-sinif' } };
    expect(masaOzeti([{ istemciId: 'A', ad: 'Ada', bagli: true, kopyalar: [bozuk, mira!] }]).map((r) => r.karakterId)).toEqual([mira!.id]);
  });
});

describe('masa özeti: süren savaşta', () => {
  it('değerler savaşçıdan (HP, AC, yuvalar, durumlar); bitince kopyaya döner', () => {
    const kopyalar = demoCharacters();
    let goruldu = false;
    const son = masaSavasi(kopyalar, (s) => {
      for (const ch of kopyalar) {
        const c = karakterSavascisi(s.state, ch.id);
        const r = ozetSatiri(ch, null, s.state);
        if (!c) { expect(r.savasta).toBe(false); continue; }
        goruldu = true;
        expect(r.savasta).toBe(true);
        expect(r.hp).toBe(Math.max(0, c.hp));
        expect(r.hpMax).toBe(c.maxHp);
        expect(r.durumlar).toEqual(c.conditions);
        expect(r.yuvalar.map((y) => y.kalan)).toEqual(r.yuvalar.map((y) => c.spellSlots[y.seviye - 1] ?? 0));
      }
    }, 40);
    expect(goruldu).toBe(true);
    if (son.state.status === 'finished') expect(ozetSatiri(kopyalar[0]!, null, son.state).savasta).toBe(false);
  });
});
