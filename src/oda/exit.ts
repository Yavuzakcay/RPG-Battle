/** Görev OD1: odadan kurulan savaş ekranından çıkış (tembel): savaş bittiyse kilit açılır ve son savaş özeti yazılır. */
import type { BattleState } from '../battle/types';
import { loadRooms, saveRooms, unlockRoom, updateRoom } from './store';
import type { SonSavas } from './model';
import { kampanyaGuncelle } from './kampanyaStore';
import { savasEkle } from '../room/masa/kampanya';

export function roomBattleExit(roomId: string, final: BattleState | null | undefined): void {
  if (!final || final.status !== 'finished') return; // bitmedi: kayıtlı savaş için kilit sürer
  const sonuc: SonSavas['sonuc'] = final.winner === 'party' ? 'zafer' : 'yenilgi';
  const son: SonSavas = { zaman: new Date().toISOString(), harita: final.map?.id ?? '', sonuc };
  saveRooms(updateRoom(loadRooms(), roomId, (o) => unlockRoom(o, son)));
  // Görev ODA-8f: kampanyalı odada biten savaş açık oturuma yazılır.
  const kid = loadRooms().find((o) => o.id === roomId)?.kampanyaId;
  if (kid) kampanyaGuncelle(kid, (k) => savasEkle(k, { zaman: son.zaman, harita: son.harita, sonuc, tur: final.round ?? 0 }, son.zaman));
}
