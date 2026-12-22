/**
 * Görev MESAFE-GOVDE-3FT (kural sürümü 165+, yalnız ince ızgara; kapı `mesafe165On` çağıranda): yaratığın çağırdığı yaratığın
 * yeri. Eskiden boş yer çağıranın çapa altıgeninin çevresinde aranıyordu: 3 ft'te Huge gövde o halkayı kendisi kapladığı için
 * çağırma hiç çalışmıyor (Raise the Bones, Release the Brood…) ya da çağrılan bir gövdenin içine konuyordu. Burada yer
 * çağıranın gövdesinin DIŞINDA aranır ve çağrılanın bütün gövdesi boş, geçilebilir altıgenlere sığar.
 */
import { distance, type Offset } from '../rules/hex';
import { footprintDistance } from '../rules/footprint';
import { hexesWithin } from '../rules/hexScale';
import { nearestSolid, solidGround } from './maprules';
import { around165, govde165, mesafe165On } from './mesafe165';
import { occupantAt } from './movement';
import type { BattleState, Combatant } from './types';

type Boy = Combatant['size'];

/** Çağrılanın `at` çapasındaki gövdesi: harita içi, `ok` zemin, boş ve `dolu` ile çakışmıyor mu. */
function sigar(state: BattleState, size: Boy, at: Offset, ok: (h: Offset) => boolean, dolu: ReadonlySet<string>): boolean {
  return govde165(state, { size }, at).every((h) => !dolu.has(`${h.col},${h.row}`) && ok(h) && !occupantAt(state, h));
}

/**
 * `sayi` çağrının yerleri (birbiriyle çakışmaz; yakından uzağa, eşitlikte çapaya yakın, satır, sütun: deterministik).
 * `merkez` çağıranın (ya da cesedin) gövdesi ve çapası; `enUzak` gövdeler arası en çok uzaklık (altıgen; 1 = bitişik).
 * `yakin` verilirse sıra önce ona uzaklıkla (oyuncunun seçtiği altıgen).
 */
export function cagriYerleri165(state: BattleState, merkez: { size: Boy; pos: Offset }, size: Boy, sayi: number, enUzak: number, ok: (h: Offset) => boolean, yakin?: Offset): Offset[] {
  const grid = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  if (!grid.cols || sayi <= 0) return [];
  const icinde = (h: Offset) => h.col >= 0 && h.row >= 0 && h.col < grid.cols && h.row < grid.rows;
  const govde = govde165(state, merkez, merkez.pos);
  const dolu = new Set(govde.map((h) => `${h.col},${h.row}`));
  // Aday çapalar: çağrılanın gövdesi en çok 3 altıgen taşar (Gargantuan, 3 ft).
  const adaylar = around165(state, merkez, merkez.pos, enUzak + 3, grid)
    .map((h) => ({ h, d: footprintDistance(govde, govde165(state, { size }, h)), c: distance(merkez.pos, h), y: yakin ? distance(yakin, h) : 0 }))
    .filter((x) => x.d >= 1 && x.d <= enUzak)
    .sort((a, b) => a.y - b.y || a.d - b.d || a.c - b.c || a.h.row - b.h.row || a.h.col - b.h.col);
  const out: Offset[] = [];
  for (const { h } of adaylar) {
    if (out.length >= sayi) break;
    if (!sigar(state, size, h, (x) => icinde(x) && ok(x), dolu)) continue;
    out.push(h);
    for (const b of govde165(state, { size }, h)) dolu.add(`${b.col},${b.row}`);
  }
  return out;
}

/**
 * Haritanın kendi çağrılarında (kum pususu, takviye, kemik yığını, buz mühür) yer: `merkez`in (yaratık ya da nesne; boyut `T`)
 * yanında, 20 ft içinde, çağrılanın bütün gövdesine boş sağlam zemin. Kapı kapalıyken `nearestSolid` (164 ve altı, 5 ft).
 */
export function haritaCagriYeri(state: BattleState, merkez: { size?: Boy; pos: Offset }, size: Boy | undefined, haric = '', ok: (h: Offset) => boolean = () => true): Offset | null {
  if (!mesafe165On(state)) return nearestSolid(state, merkez.pos, haric);
  return cagriYerleri165(state, { size: merkez.size ?? 'T', pos: merkez.pos }, size ?? 'M', 1, hexesWithin(20, state), (h) => solidGround(state, h) && ok(h))[0] ?? null;
}
