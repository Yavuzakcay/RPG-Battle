/**
 * Görev ODA-8f (8f-1): kampanya arayüzü. Kampanyasız odada "Kampanya başlat"; bağlı odada oyuncular (engel), oturumlar ve
 * dışa aktarma; oyuncunun cihaz kimliği katı kurtarma kodunu yalnız istenince gösterir. Depo ve oda kaydına ilişkin
 * birleşim `src/oda/kampanyaStore.ts` (localStorage).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { CihazKimligi, KampanyaPaneli } from './KampanyaPaneli';
import { newRoom } from '../../oda/model';
import { cihazSirri, cihazSirriYaz, kampanyaKaydet, kampanyaOku, kampanyalariOku, kampanyaGuncelle } from '../../oda/kampanyaStore';
import { kampanyaSirri, oyuncuKimligi } from '../../room/masa/cihaz';
import { oturumBaslat, oyuncuEngelle, oyuncuGordu, savasEkle, yeniKampanya } from '../../room/masa/kampanya';
import { roomBattleExit } from '../../oda/exit';
import { loadRooms, saveRooms } from '../../oda/store';
import type { BattleState } from '../../battle/types';

const T = '2026-12-19T10:00:00.000Z';
const KID = 'c'.repeat(32);

/** Bellek içi localStorage (Node test ortamında yok). */
const mem = new Map<string, string>();
const depo = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } };
const g = globalThis as { localStorage?: unknown };
const eski = g.localStorage;

describe('ODA-8f: kampanya arayüzü ve deposu', () => {
  beforeEach(() => { mem.clear(); g.localStorage = depo; });
  afterEach(() => { g.localStorage = eski; });

  it('kampanyasız oda: açıklama ve "Kampanya başlat"', () => {
    const h = renderToStaticMarkup(<KampanyaPaneli room={newRoom('o1', 'Masa', T)} onChange={() => {}} />);
    expect(h).toContain('kampanya-baslat');
    expect(h).not.toContain('kampanya-oyuncular');
  });

  it('bağlı oda: oyuncular (engelli işaretli), oturum ve dışa aktarma', () => {
    const x = oyuncuKimligi(kampanyaSirri('1'.repeat(32), KID)), y = oyuncuKimligi(kampanyaSirri('2'.repeat(32), KID));
    let k = yeniKampanya(KID, 'Ejder Yolu', 'o1', { cihazId: '', ad: 'Usta' }, T);
    k = oyuncuEngelle(oyuncuGordu(oyuncuGordu(k, x, 'Ada', T), y, 'Bora', T), y, true, T);
    k = savasEkle(oturumBaslat(k, 's1', '123456', T), { zaman: T, harita: 'volkan', sonuc: 'zafer', tur: 4 }, T);
    kampanyaKaydet(k);
    const h = renderToStaticMarkup(<KampanyaPaneli room={{ ...newRoom('o1', 'Masa', T), kampanyaId: KID }} onChange={() => {}} />);
    expect(h).toContain('Ejder Yolu');
    expect(h.match(/data-testid="kampanya-oyuncu"/g)).toHaveLength(2);
    expect(h).toContain('kampanya-engelli');
    expect(h).toContain('1 savaş, 1 zafer');
    expect(h).toContain('kampanya-disa');
  });

  it('cihaz sırrı bir kez üretilir, kurtarma koduyla değişir; kod yalnız istenince görünür', () => {
    const a = cihazSirri();
    expect(cihazSirri()).toBe(a);
    expect(cihazSirriYaz('kotu')).toBe(false);
    expect(cihazSirriYaz('f'.repeat(32))).toBe(true);
    expect(cihazSirri()).toBe('f'.repeat(32));
    expect(renderToStaticMarkup(<CihazKimligi />)).not.toContain('kampanya-kurtarma');
  });

  it('depo: güncelle ve oku; biten oda savaşı açık oturuma yazılır', () => {
    kampanyaKaydet(oturumBaslat(yeniKampanya(KID, 'K', 'o1', { cihazId: '', ad: '' }, T), 's1', '123456', T));
    expect(kampanyaGuncelle('yok', (k) => k)).toBeNull();
    saveRooms([{ ...newRoom('o1', 'Masa', T), kampanyaId: KID }]);
    expect(loadRooms()[0]?.kampanyaId).toBe(KID);
    roomBattleExit('o1', { status: 'finished', winner: 'party', round: 6, map: { id: 'volkan' } } as unknown as BattleState);
    expect(kampanyaOku(KID)?.oturumlar[0]?.savaslar).toEqual([expect.objectContaining({ harita: 'volkan', sonuc: 'zafer', tur: 6 })]);
    expect(kampanyalariOku()).toHaveLength(1);
  });
});
