/**
 * Görev KUCUK-MOTOR 3 (kural sürümü 202+; yalnız yapay zekâ kararı, saf): paket düğmelerinin puanlamaya bırakılamayan seçimleri.
 * - `lanetAdimi`: Lanetle (Kargış Bağı): bonus eylemle, lanetli ayakta düşman yokken, henüz lanetlemediği ilk hedefe.
 * - `dugmeGereksiz`: bu tur işe yaramayacak düğme aday olmaz (karada su altı nefesi, sürerken yeniden lanet; kılıçlı keşişin ok bonusu).
 * - `bicakGereksiz`: paketin kendi silahı (Zihin Bıçağı) yalnız eldeki silahtan iyiyse: silah saldırısı Steady Aim ve Sneak Attack yeri de arar.
 * - `erteleCikis`: turu bitirmeden önce, ertelediği vuruşun geleceği altıgenden güvenle çıkar (Kader Saptırma).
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
import { erteleAltinda, ertelenenler } from '../paket/p202';
import type { Offset } from '../../rules/hex';
import type { AttackOption, BattleEvent, BattleState, Combatant, Command } from '../types';

const ortalama = (d: string): number => { const m = /^(\d+)d(\d+)([+-]\d+)?/.exec(d.replace(/\s/g, '')); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : Number(d) || 0; };
const lanetDugmesi = (d: Dugme): boolean => d.prims.some((x) => x.p.tur === 'isaret' && x.p.id === 'kargis');
const lanetSuruyor = (state: BattleState, a: Combatant): boolean =>
  Object.values(state.combatants).some((c) => c.hp > 0 && c.side !== a.side && !!c.effects?.some((e) => e.id === markId(a.id, 'kargis')));

/** Bonus eylemle bu turun ilk ok isabetine ek hasar (Usta Silahlar). */
const okBonusu = (d: Dugme): boolean => d.tetik === 'bonus' && d.prims.every((x) => x.p.tur === 'sonrakiIsabet' && x.p.saldiri === 'menzilli');
/** Ok bonusu: yalnız bu tur atılacak ok varken; yakın dövüşçü bir düşmana yetişebiliyorsa bonus eylemi vuruşa (tekme) kalır. */
function okBonusuDeger(state: BattleState, a: Combatant): boolean {
  if ((a.economy.action && a.economy.attacksLeft <= 0) || !a.weaponOptions.some((o) => o.ranged && !o.spell)) return false;
  if (!yakinci(a)) return true;
  const erim = Math.max(5, ...a.weaponOptions.filter((o) => !o.ranged && !o.spell).map((o) => o.reachFt ?? 5)) + Math.max(0, a.speed - hexToFt(a.movementUsed, state));
  return !!state.map && !!a.pos && !Object.values(state.combatants).some((f) => f.side !== a.side && !f.civilian && f.hp > 0 && f.pos && hexToFt(uzak166(state, a, f), state) <= erim);
}
/** En iyi yakın dövüş silahı menzillisinden aşağı kalmıyor mu. */
const yakinci = (a: Combatant): boolean => {
  const en = (menzilli: boolean) => Math.max(0, ...a.weaponOptions.filter((o) => !o.spell && o.ranged === menzilli).map((o) => ortalama(o.damage)));
  return en(false) > 0 && en(false) >= en(true);
};

/** Bu düğme şu an aday olmamalı mı (202+). */
export function dugmeGereksiz(state: BattleState, a: Combatant, d: Dugme): boolean {
  if (!kucukMotor3On(state)) return false;
  // Yerleri `lanetAdimi` ve `sisAdimi`: puan, etkinin sonraki turlara kazancını göremez.
  if (lanetDugmesi(d) || sisDugmesi(d)) return true;
  if (okBonusu(d)) return !okBonusuDeger(state, a);
  return d.prims.every((x) => x.p.suSolur === true) && !inWater(state, a);
}

/** Lanetle (202+). `foes` öncelik sırasında; `ok` komutu dener. */
export function lanetAdimi(state: BattleState, a: Combatant, foes: () => Combatant[], ok: (c: Command) => boolean): Command | null {
  if (!kucukMotor3On(state) || !a.paket || a.economy.bonus) return null;
  const d = dugmeler(a.paket).find(lanetDugmesi);
  if (!d || lanetSuruyor(state, a)) return null;
  for (const f of foes()) {
    if (lanetledim(a, f)) continue;
    const cmd: Command = { type: 'use_feature', actorId: a.id, feature: d.key, targetId: f.id };
    if (ok(cmd)) return cmd;
  }
  return null;
}

/** Paketin kendi silahı bu hedefe eldeki bir silahtan iyi değil mi (202+): isabeti ve hasarı ondan düşük olmayan silah menzilinde, dezavantajsız. */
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

/**
 * Kader Saptırma (202+): bu turun sonunda ertelenen vuruş gelecekse ve yaratık hâlâ o altıgendeyse kalan hareketiyle çıkar. Yalnız güvenli
 * yere: `guvenli` (tehlikesi şimdikinden çok değil, yeni düşmanın yanı değil) ve yolda saldırı ya da hasar almadan (`dene`). En kısa yol önce.
 */
export function erteleCikis(state: BattleState, a: Combatant, yerler: () => Array<{ to: Offset; cost: number }>, guvenli: (h: Offset) => boolean, dene: (c: Command) => BattleEvent[] | null): Command | null {
  if (!kucukMotor3On(state) || !a.pos) return null;
  const gelen = ertelenenler(a).filter((e) => e.turAtla !== state.round && e.ertelenen?.at && erteleAltinda(state, a, e));
  if (!gelen.length) return null;
  for (const y of yerler().filter((x) => !gelen.some((e) => erteleAltinda(state, a, e, x.to)) && guvenli(x.to)).sort((x, y2) => x.cost - y2.cost || x.to.row - y2.to.row || x.to.col - y2.to.col).slice(0, 8)) {
    const cmd: Command = { type: 'move', actorId: a.id, to: y.to };
    const evs = dene(cmd);
    if (evs && !evs.some((e) => e.type === 'attack_resolved' || e.type === 'save_resolved' || e.type === 'map_effect' || e.type === 'zone_triggered')) return cmd;
  }
  return null;
}

const sisDugmesi = (d: Dugme): boolean => d.tetik === 'eylem' && d.prims.some((y) => y.p.tur === 'gorunmezlik' && y.p.sure === 'kalici' && y.p.saldirincaBiter === false);
/**
 * Savaş boyu görünmezlik (202+; Düşün Sisi): eylem, saldırı boşa gidecekse (`zayif`: bu tur vuramıyor ya da Sneak Attack tutmuyor), savaş
 * uzun sürecekse ya da canı azaldıysa harcanır. `tehdit`: bir turda beklenen hasar.
 */
export function sisAdimi(state: BattleState, a: Combatant, zayif: boolean, foes: () => Combatant[], tehdit: (c: Combatant) => number, ok: (c: Command) => boolean): Command | null {
  if (!kucukMotor3On(state) || !a.paket || a.economy.action || a.conditions.includes('Invisible')) return null;
  const d = dugmeler(a.paket).find(sisDugmesi);
  const list = d ? foes() : [];
  if (!d || !list.length) return null;
  const dostlar = Object.values(state.combatants).filter((c) => c.side === a.side && c.hp > 0 && !c.civilian);
  const kalanTur = list.reduce((n, f) => n + Math.max(0, f.hp) + (f.tempHp ?? 0), 0) / Math.max(1, dostlar.reduce((n, c) => n + tehdit(c), 0));
  if (!zayif && kalanTur < yz.yz202.sisTur && a.hp > a.maxHp * yz.yz202.sisCan) return null;
  const cmd: Command = { type: 'use_feature', actorId: a.id, feature: d.key };
  return ok(cmd) ? cmd : null;
}
