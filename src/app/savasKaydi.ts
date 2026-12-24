/**
 * Savaş kaydını yazma (motorsuz: ana parçada da çağrılabilir; Görev SAGLAMLIK: savaş ekranı inmeden sayfa yenilenirse yeni kurulan
 * savaş da saklanır). Okuma ve sürüm notları `battleSave.ts`'te.
 */
import type { BattleEvent } from '../battle/types';
import type { Session } from '../ui/session';
import { externalSubclasses } from '../rules/subclasses';
import { SAVE_KEY, SAVE_VERSION } from './saveKey';
import { AKIN_SAVAS_KEY } from './akinKayit';
import { yaz, yerelDepo, type Depo } from './depo';
import { DONUS_SAVAS_KEY } from './kurtarma';
import { savedHpVis, type HpVis } from '../oda/active';

/** `hp`: düşman HP görünürlüğü (Görev OD1B; yalnız görünüm, olay biçimi aynı: sürüm artmaz; yoksa Tam). */
export interface SaveFile { version: number; savedAt: string; events: BattleEvent[]; content?: string[]; hp?: HpVis }

export function serializeSession(session: Session, now = new Date()): string {
  const content = [...new Set(externalSubclasses().map((s) => s.pack).filter((x): x is string => !!x))];
  const file: SaveFile = { version: SAVE_VERSION, savedAt: now.toISOString(), events: session.events, hp: savedHpVis(), ...(content.length ? { content } : {}) };
  return JSON.stringify(file);
}

/** Kaydeder; depolama yoksa ya da doluysa false (metin bellekte tutulur ve bildirilir, `depo.ts`). `key`: Görev AKIN koşusunun savaşı kendi yuvasında (sıradan kaydı ezmez). */
export function saveBattle(session: Session, s: Depo | null = yerelDepo(), key: string = SAVE_KEY): boolean {
  return yaz(key, serializeSession(session), s);
}

/**
 * Görev SAGLAMLIK: sayfa yenilenmeden önce savaşı yazar; `savas`: dönünce açılacak yuva. Kurulumu bitmemiş savaş geçici yuvaya
 * (sıradan kaydı ezmez), Akın savaşı koşunun yuvasına. Yazılamazsa `kayitsiz` ve yuvadaki son kayıt.
 */
export function savasiYaz(session: Session, akin = false): { savas: string; kayitsiz?: true } {
  const savas = akin ? AKIN_SAVAS_KEY : session.state.status === 'setup' ? DONUS_SAVAS_KEY : SAVE_KEY;
  return saveBattle(session, undefined, savas) ? { savas } : { savas, kayitsiz: true };
}
