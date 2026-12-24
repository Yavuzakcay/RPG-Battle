/** Görev OD1: odadan kurulan savaş ekranından çıkış (tembel): savaş bittiyse kilit açılır ve son savaş özeti yazılır. */
import type { BattleState } from '../battle/types';
import { loadRooms, saveRooms, unlockRoom, updateRoom } from './store';
import type { SonSavas } from './model';
import { kampanyaGuncelle } from './kampanyaStore';
import { savasEkle } from '../room/masa/kampanya';

/** Görev TESLIM: çevrimiçi oyuncuların odadaki kopyalarına Game Master'ın teslim kararı (hizalanmayı oyuncu değil Game Master yazar). */
async function teslimKopyalari(roomId: string, final: BattleState): Promise<void> {
  const oda = loadRooms().find((o) => o.id === roomId);
  if (!final.teslimKarari || !oda?.cevrimici.length) return;
  const [{ teslimHizalanma }, { kopyaSihirbazdan }] = await Promise.all([import('../app/teslimSonuc'), import('../screens/odaCanli')]);
  const kopyalar = oda.cevrimici.map((g) => g.kopya);
  teslimHizalanma(kopyalar, final).forEach((k, i) => { if (k !== kopyalar[i]) kopyaSihirbazdan(roomId, k); });
}

export function roomBattleExit(roomId: string, final: BattleState | null | undefined): void {
  if (!final || final.status !== 'finished') return; // bitmedi: kayıtlı savaş için kilit sürer
  const sonuc: SonSavas['sonuc'] = final.winner === 'party' ? 'zafer' : 'yenilgi';
  const son: SonSavas = { zaman: new Date().toISOString(), harita: final.map?.id ?? '', sonuc };
  saveRooms(updateRoom(loadRooms(), roomId, (o) => unlockRoom(o, son)));
  void teslimKopyalari(roomId, final);
  // Görev ODA-8f: kampanyalı odada biten savaş açık oturuma yazılır.
  const kid = loadRooms().find((o) => o.id === roomId)?.kampanyaId;
  // Görev ODA-8f-2: savaş sonunda 0 HP'de ya da ölü parti üyeleri (oturum özeti; çağrılan yaratıklar sayılmaz).
  const dusenler = Object.values(final.combatants ?? {}).filter((c) => c.side === 'party' && !c.summon && (c.life !== 'alive' || c.hp <= 0)).map((c) => c.name).slice(0, 12);
  if (kid) kampanyaGuncelle(kid, (k) => savasEkle(k, { zaman: son.zaman, harita: son.harita, sonuc, tur: final.round ?? 0, ...(dusenler.length ? { dusenler } : {}) }, son.zaman));
}
