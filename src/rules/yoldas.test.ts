/** Görev YOLDAS-SAVAS: yoldaş kaydı (saf): ekleme, seçim, dinlenme, geri getirme, oda kilidi, doğrulama, Delta'nın dinlenme gücü. */
import { describe, expect, it } from 'vitest';
import { demoCharacters } from '../screens/fixtures';
import type { SavedCharacter } from './builder';
import { fullStatus } from './characterRest';
import { savasYoldasi, yoldasAdla, yoldasCikar, yoldasDinlen, yoldasDurumYaz, yoldasEkle, yoldasGetir, yoldasGoc, yoldasKilidi, yoldaslarOf, yoldasSec, yoldasYorgun, type Yoldas } from './yoldas';
import { yoldasDinlenmesi } from './yoldasDinlenme';

const CH = demoCharacters()[0] as SavedCharacter;
const OLUM = { zaman: '2026-12-24T10:00:00.000Z', neden: 'savas' as const, harita: 'col' };
const kurt = () => yoldasEkle(CH, 'wolf');

describe('YOLDAS-SAVAS kayıt', () => {
  it('ilk yoldaş kendiliğinden seçilir, numara tekrar kullanılmaz, sayı sınırı yok', () => {
    let c = yoldasEkle(kurt(), 'owlbear', '  Boz  ');
    expect(yoldaslarOf(c)).toEqual([{ no: 'y1', canavar: 'wolf' }, { no: 'y2', canavar: 'owlbear', ad: 'Boz' }]);
    expect(savasYoldasi(c)?.no).toBe('y1');
    c = yoldasCikar(c, 'y1');
    expect(savasYoldasi(c)).toBeUndefined();
    c = yoldasEkle(c, 'wolf');
    expect(yoldaslarOf(c).map((y) => y.no)).toEqual(['y2', 'y3']);
    for (let i = 0; i < 40; i++) c = yoldasEkle(c, 'wolf');
    expect(yoldaslarOf(c)).toHaveLength(42);
    // Yoldaşı kalmayan kayıtta alan da kalmaz (eski kayıtla aynı).
    expect(yoldasCikar(kurt(), 'y1')).toEqual(CH);
  });

  it('seçim: yoldaş götürmeme; ölü ve 0 HP yoldaş savaşa gitmez; geri getirilen 1 HP ile döner', () => {
    const c = kurt();
    expect(savasYoldasi(yoldasSec(c, null))).toBeUndefined();
    expect(savasYoldasi(yoldasDurumYaz(c, 'y1', { hp: 0 }))).toBeUndefined();
    const olu = yoldasDurumYaz(c, 'y1', { hp: 0, olu: true, olum: OLUM });
    expect(savasYoldasi(olu)).toBeUndefined();
    expect(yoldaslarOf(yoldasGetir(olu, 'y1'))).toEqual([{ no: 'y1', canavar: 'wolf', hp: 1 }]);
    expect(yoldasGetir(c, 'y1')).toEqual(c);
  });

  it('dinlenme: uzun can ve hakları doldurur, Exhaustion 1 azalır; kısa can vermez; ölü ve 0 HP', () => {
    const y: Yoldas = { no: 'y1', canavar: 'wolf', hp: 4, bitkinlik: 2, kaynak: { x: 0 } };
    expect(yoldasDinlen(y, 'uzun')).toEqual({ no: 'y1', canavar: 'wolf', bitkinlik: 1 });
    expect(yoldasDinlen(y, 'kisa')).toEqual(y);
    expect(yoldasDinlen({ ...y, hp: 0 }, 'uzun')).toEqual({ ...y, hp: 1 });
    const olu: Yoldas = { ...y, olu: true, olum: OLUM };
    expect(yoldasDinlen(olu, 'uzun')).toBe(olu);
    expect([yoldasYorgun(y), yoldasYorgun(olu), yoldasYorgun({ no: 'y1', canavar: 'wolf' })]).toEqual([true, false, false]);
  });

  it('Delta Serene Presence: dinlenen partinin Exhaustion\'ı bir fazla azalır; Yavru yalnız uzun dinlenmede; götürülmeyen Delta\'da yok', () => {
    const yorgun: SavedCharacter = { ...CH, status: { ...fullStatus(CH.sheet), exhaustion: 3 } };
    const delta = (id: string) => yoldasEkle(yorgun, id);
    expect(yoldasDinlenmesi(delta('deltawyrm'), 'kisa').status?.exhaustion).toBe(2);
    expect(yoldasDinlenmesi(delta('deltlet'), 'kisa').status?.exhaustion).toBe(3);
    expect(yoldasDinlenmesi(delta('deltlet'), 'uzun').status?.exhaustion).toBe(2);
    expect(yoldasDinlenmesi(yoldasSec(delta('deltawyrm'), null), 'uzun').status?.exhaustion).toBe(3);
    expect(yoldasDinlenmesi(yorgun, 'uzun', [yorgun, delta('deltyr')]).status?.exhaustion).toBe(2);
    // Yoldaşı olmayan karakter ve başka hat aynen.
    expect(yoldasDinlenmesi(yorgun, 'uzun')).toBe(yorgun);
    expect(yoldasDinlenmesi(delta('gammyr'), 'uzun').status?.exhaustion).toBe(3);
  });

  it('oda kilidi: üye yoldaş ekleyemez, çıkaramaz, geri getiremez; ad, seçim ve dinlenme geçer', () => {
    const oda = yoldasEkle(kurt(), 'owlbear');
    expect(yoldasKilidi(oda, yoldasEkle(oda, 'gammawyrm'))).toEqual(oda);
    expect(yoldasKilidi(oda, yoldasCikar(oda, 'y2'))).toEqual(oda);
    const c = yoldasKilidi(oda, yoldasSec(yoldasAdla(yoldasDurumYaz(oda, 'y1', { hp: 3 }), 'y1', 'Boz'), 'y2'));
    expect(c).toMatchObject({ yoldasSecili: 'y2', yoldaslar: [{ no: 'y1', ad: 'Boz', hp: 3 }, { no: 'y2' }] });
    const olu = yoldasDurumYaz(oda, 'y1', { hp: 0, olu: true, olum: OLUM });
    expect(yoldasKilidi(olu, yoldasGetir(olu, 'y1'))).toEqual(olu);
    // Aynı numarayla başka canavar geçmez.
    expect(yoldaslarOf(yoldasKilidi(kurt(), yoldasEkle(CH, 'gammawyrm')))).toEqual([{ no: 'y1', canavar: 'wolf' }]);
  });

  it('dosyadan gelen bozuk satırlar atlanır, değerler kırpılır', () => {
    const c = yoldasGoc({ ...CH, yoldasSecili: 'y9', yoldaslar: [{ no: 'y1', canavar: 'wolf', hp: -3, bitkinlik: 9, ad: 'x'.repeat(90) }, { no: 'y1', canavar: 'wolf' }, { no: '1', canavar: 'wolf' }, null, { no: 'y2' }] as unknown as Yoldas[] });
    expect(c.yoldaslar).toEqual([{ no: 'y1', canavar: 'wolf', ad: 'x'.repeat(40), bitkinlik: 5 }]);
    expect(c.yoldasSecili).toBeUndefined();
    expect(yoldasGoc(CH)).toBe(CH);
  });
});
