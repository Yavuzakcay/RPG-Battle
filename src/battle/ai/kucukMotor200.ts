/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 200+; yalnız yapay zekâ kararı, saf): paket düğmelerinin puanlamaya bırakılamayan seçimleri.
 * - `lanetAdimi`: Lanetle (Kargış Bağı) ve Sonsuz Lanet: bonus eylemle, lanetli ayakta düşman yokken, henüz lanetlemediği ilk hedefe.
 * - `dugmeGereksiz`: bu tur işe yaramayacak düğme aday olmaz (karada su altı nefesi, sürerken yeniden lanet).
 */
import { kucukMotor3On } from '../altSinifVeriSurum';
import { dugmeler, lanetledim, markId, type Dugme } from '../paket/core';
import { inWater } from '../underwaterCore';
import type { BattleState, Combatant, Command } from '../types';

const lanetDugmesi = (d: Dugme): boolean => d.prims.some((x) => x.p.tur === 'isaret' && x.p.id === 'kargis');
const lanetSuruyor = (state: BattleState, a: Combatant): boolean =>
  Object.values(state.combatants).some((c) => c.hp > 0 && c.side !== a.side && !!c.effects?.some((e) => e.id === markId(a.id, 'kargis')));

/** Bu düğme şu an aday olmamalı mı (200+). */
export function dugmeGereksiz(state: BattleState, a: Combatant, d: Dugme): boolean {
  if (!kucukMotor3On(state)) return false;
  // Lanetin yeri `lanetAdimi`: puan lanetin sonraki isabetlere etkisini göremez.
  if (lanetDugmesi(d)) return true;
  return d.prims.every((x) => x.p.suSolur === true) && !inWater(state, a);
}

/** Lanetleme (200+): önce bedelsiz düğme (Sonsuz Lanet), sonra hakkı olan. `foes` öncelik sırasında; `ok` komutu dener. */
export function lanetAdimi(state: BattleState, a: Combatant, foes: () => Combatant[], ok: (c: Command) => boolean): Command | null {
  if (!kucukMotor3On(state) || !a.paket || a.economy.bonus) return null;
  const ds = dugmeler(a.paket).filter(lanetDugmesi);
  if (!ds.length || lanetSuruyor(state, a)) return null;
  const bedelli = (d: Dugme) => Number(d.prims.some((x) => x.p.kaynak !== undefined));
  for (const f of foes()) {
    if (lanetledim(a, f)) continue;
    for (const d of [...ds].sort((x, y) => bedelli(x) - bedelli(y))) {
      const cmd: Command = { type: 'use_feature', actorId: a.id, feature: d.key, targetId: f.id };
      if (ok(cmd)) return cmd;
    }
  }
  return null;
}
