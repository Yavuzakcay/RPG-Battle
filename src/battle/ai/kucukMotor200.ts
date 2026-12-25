/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 200+; yalnız yapay zekâ kararı, saf): paket düğmelerinin puanlamaya bırakılamayan seçimleri.
 * - `lanetAdimi`: Lanetle (Kargış Bağı) ve Sonsuz Lanet: bonus eylemle, lanetli ayakta düşman yokken, henüz lanetlemediği ilk hedefe.
 * - `dugmeGereksiz`: bu tur işe yaramayacak düğme aday olmaz (karada su altı nefesi, sürerken yeniden lanet).
 * - `bicakGereksiz`: paketin kendi silahı (Zihin Bıçağı) yalnız eldeki silahtan iyiyse: silah saldırısı Steady Aim ve Sneak Attack yeri de arar.
 * - `sisAdimi`: savaş boyu süren görünmezlik (Düşün Sisi): saldırısı zayıf kalacak turda, uzun savaşta ya da canı azalınca eylemini ona harcar.
 */
import yz from '../../../data/yapay-zeka.json';
import { adjustDamage } from '../../rules/damage';
import { hexToFt } from '../../rules/hexScale';
import { kucukMotor3On } from '../altSinifVeriSurum';
import { dugmeler, lanetledim, markId, type Dugme } from '../paket/core';
import { inWater } from '../underwaterCore';
import { damageProfile } from '../common';
import { paketWeapon, type PaketSilah } from '../paket/p122';
import { enemyAdjacent } from '../range';
import { uzak166 } from '../mesafe166';
import type { AttackOption, BattleState, Combatant, Command } from '../types';

const lanetDugmesi = (d: Dugme): boolean => d.prims.some((x) => x.p.tur === 'isaret' && x.p.id === 'kargis');
const lanetSuruyor = (state: BattleState, a: Combatant): boolean =>
  Object.values(state.combatants).some((c) => c.hp > 0 && c.side !== a.side && !!c.effects?.some((e) => e.id === markId(a.id, 'kargis')));

/** Bu düğme şu an aday olmamalı mı (200+). */
export function dugmeGereksiz(state: BattleState, a: Combatant, d: Dugme): boolean {
  if (!kucukMotor3On(state)) return false;
  // Yerleri `lanetAdimi` ve `sisAdimi`: puan, etkinin sonraki turlara kazancını göremez.
  if (lanetDugmesi(d) || sisDugmesi(d)) return true;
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

const ortalama = (d: string): number => { const m = /^(\d+)d(\d+)([+-]\d+)?/.exec(d.replace(/\s/g, '')); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : Number(d) || 0; };
/** Paketin kendi silahı bu hedefe eldeki bir silahtan iyi değil mi (200+): isabeti ve hasarı ondan düşük olmayan silah menzilinde, dezavantajsız. */
export function bicakGereksiz(state: BattleState, a: Combatant, d: Dugme, t: Combatant): boolean {
  if (!kucukMotor3On(state)) return false;
  const p = d.prims.find((x) => x.p.tur === 'ekSaldiri' && x.p.silah !== undefined)?.p;
  if (!p) return false;
  const deger = (o: AttackOption) => adjustDamage(Math.floor(ortalama(o.damage)), o.damageType ?? '', damageProfile(t)).amount;
  const b = paketWeapon(a, p.silah as PaketSilah, '');
  const ft = state.map && a.pos && t.pos ? hexToFt(uzak166(state, a, t), state) : 0;
  return a.weaponOptions.some((o) => !o.spell && o.attackBonus >= b.attackBonus && deger(o) >= deger(b)
    && (o.ranged ? ft <= (o.range?.[0] ?? 0) && !enemyAdjacent(state, a) : ft <= (o.reachFt ?? 5)));
}

const sisDugmesi = (d: Dugme): boolean => d.tetik === 'eylem' && d.prims.some((y) => y.p.tur === 'gorunmezlik' && y.p.sure === 'kalici' && y.p.saldirincaBiter === false);
/**
 * Savaş boyu görünmezlik (200+; Düşün Sisi): eylem, saldırı boşa gidecekse (`zayif`: bu tur vuramıyor ya da Sneak Attack tutmuyor), savaş
 * uzun sürecekse ya da canı azaldıysa harcanır. `tehdit`: bir turda beklenen hasar.
 */
export function sisAdimi(state: BattleState, a: Combatant, zayif: boolean, foes: () => Combatant[], tehdit: (c: Combatant) => number, ok: (c: Command) => boolean): Command | null {
  if (!kucukMotor3On(state) || !a.paket || a.economy.action || a.conditions.includes('Invisible')) return null;
  const d = dugmeler(a.paket).find(sisDugmesi);
  const list = d ? foes() : [];
  if (!d || !list.length) return null;
  const dostlar = Object.values(state.combatants).filter((c) => c.side === a.side && c.hp > 0 && !c.civilian);
  const kalanTur = list.reduce((n, f) => n + Math.max(0, f.hp) + (f.tempHp ?? 0), 0) / Math.max(1, dostlar.reduce((n, c) => n + tehdit(c), 0));
  if (!zayif && kalanTur < yz.yz200.sisTur && a.hp > a.maxHp * yz.yz200.sisCan) return null;
  const cmd: Command = { type: 'use_feature', actorId: a.id, feature: d.key };
  return ok(cmd) ? cmd : null;
}
