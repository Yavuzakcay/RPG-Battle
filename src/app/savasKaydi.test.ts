/** Görev SAGLAMLIK: sayfa yenilenmeden önce savaşın yazıldığı yuva; dönünce aynı savaş açılır. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMapBattle } from './setup';
import { combatantFromSheet, combatantFromMonster } from '../battle';
import { getMonster } from '../data';
import { seeded } from '../sim/balance';
import { demoCharacters } from '../screens/fixtures';
import { dispatch } from '../ui/session';
import { AKIN_SAVAS_KEY } from './akinKayit';
import { loadBattle } from './battleSave';
import { DONUS_SAVAS_KEY } from './kurtarma';
import { SAVE_KEY } from './saveKey';
import { savasiYaz } from './savasKaydi';

let depo: Map<string, string>, dolu = false;
beforeEach(() => {
  depo = new Map(); dolu = false;
  vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => { if (dolu) throw new DOMException('dolu', 'QuotaExceededError'); depo.set(k, v); }, removeItem: (k: string) => { depo.delete(k); } });
});
afterEach(() => { vi.unstubAllGlobals(); });

const kurulum = () => createMapBattle([combatantFromSheet(demoCharacters()[0]!.sheet, { id: 'pc1', ownerId: 'k1' }), combatantFromMonster(getMonster('wolf'), { id: 'w' })], { mapId: 'col', variantId: 'gunduz', mirrored: false }, seeded(1));

it('kurulumdaki savaş geçici yuvaya (sıradan kaydı ezmez), başlayan savaş kayıt yuvasına, Akın kendi yuvasına', () => {
  const s = kurulum();
  depo.set(SAVE_KEY, 'önceki');
  expect(savasiYaz(s)).toEqual({ savas: DONUS_SAVAS_KEY });
  expect(depo.get(SAVE_KEY)).toBe('önceki');
  const b = dispatch(s, { type: 'start_battle' }, seeded(2));
  expect(b.error).toBeFalsy();
  expect(savasiYaz(b, true)).toEqual({ savas: AKIN_SAVAS_KEY });
  expect(savasiYaz(b)).toEqual({ savas: SAVE_KEY });
  const geri = loadBattle(localStorage, SAVE_KEY);
  expect(geri && 'session' in geri ? geri.session.state : geri).toEqual(b.state);
});

it('dolu depoda kaydedilmedi denir, eski kayıt durur', () => {
  depo.set(SAVE_KEY, 'önceki');
  dolu = true;
  expect(savasiYaz(dispatch(kurulum(), { type: 'start_battle' }, seeded(2)))).toEqual({ savas: SAVE_KEY, kayitsiz: true });
  expect(depo.get(SAVE_KEY)).toBe('önceki');
});
