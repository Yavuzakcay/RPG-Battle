/**
 * Görev KOZMIK-BESLI (kural sürümü 232): beş bossun motor kancaları; sayılar veride (`YeniOzel` `kaldir`/`yagmur`/`fener`, üretici
 * `scripts/lib/yeni-imza.mjs`).
 * - Tur başı (sahibi): ölü kaldırma: `spawnMonsters`, aynı anda en çok `enCok`, sahibi düşünce dağılır.
 * - Tur başı (rakip): Fener Işığı: ilk biçimde, `radiusFt` içinde sahibini gören rakip kurtarma zarı atar; kaybeden ona doğru yürür
 *   (`compelEvents`, güvenli kip: lav, tuzak, uçurum kenarı ve hasar veren alan yok), sonra turuna devam eder.
 * - Komut sonu: Ay Yağmuru: sahibi ikinci faza geçtiği komutta `sayi` ayrı daire (`area_used` + kurtarmalar).
 * Öbür imzalar veriden: pasif/tur başı auralar (`auraCore.ts`), faz etkisi ve çağrısı (`katalog109Faz.ts`), yutma, tepki. Saf.
 */
import { distance, type Offset } from '../rules/hex';
import { ftToHex, hexToFt, hexesWithin } from '../rules/hexScale';
import { isIncapacitated } from '../rules/conditions';
import { areaSaveEvents, pickArea, type AreaPick, type AreaTargetSpec } from './areaAttack';
import { lineOfFire } from './cover';
import { spawnMonsters } from './katalog109Faz';
import { kozmik5On } from './kozmik5Surum';
import { canSee, magicDarkHexes, saveEffect } from './maprules';
import { compelEvents } from './mind';
import { applyEvents } from './reduce';
import { canSeeTarget } from './sight';
import { registerCommandEnd, registerTurnStart } from './turnHooks';
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from './types';
import { uzak166 } from './mesafe166';
import { yeniOzel, type YeniOzel } from './yeniImzaCore';
import { heavilyObscured } from './zones';

const ayakta = (c: Combatant): boolean => c.hp > 0 && c.life !== 'dead' && !c.summon?.gone;
const rakipler = (s: BattleState, c: Combatant) => Object.values(s.combatants).filter((o) => o.side !== c.side && ayakta(o) && !!o.pos && !o.civilian);

/** Fener Işığı: `v`, `boss`un ışığını görüyor mu (fener karanlıkta da parlar; büyülü karanlık ve yoğun örtü keser). */
export function fenerGorur(s: BattleState, v: Combatant, boss: Combatant): boolean {
  if (!v.pos || !boss.pos || isIncapacitated(v.conditions) || !canSeeTarget(s, v, boss)) return false;
  if (heavilyObscured(s, v.pos) || heavilyObscured(s, boss.pos)) return false;
  if (magicDarkHexes(s).has(`${boss.pos.col},${boss.pos.row}`) && !canSee(s, v, boss)) return false;
  return !lineOfFire(s, v, boss).blocked;
}

registerTurnStart((state, id, rng) => {
  const c = state.combatants[id];
  if (!kozmik5On(state) || !state.map || !c?.pos || !ayakta(c)) return [];
  const out: BattleEvent[] = [];
  const k = yeniOzel(state, c)?.kaldir;
  if (k) {
    const tag = `kaldir-${k.monster}`;
    const var_ = Object.values(state.combatants).filter((o) => o.summon?.by === c.id && o.summon.spellId === `k109:${tag}` && ayakta(o)).length;
    const ev = spawnMonsters(state, c, k.monster, Math.min(k.sayi, k.enCok - var_), tag, true);
    if (ev.length) out.push({ type: 'map_note', text: `${c.name}: Raise the Dead — kemikler ayağa kalkıyor.` }, ...ev);
  }
  if (c.civilian) return out;
  for (const boss of Object.values(state.combatants)) {
    const f = boss.side !== c.side && boss.pos && ayakta(boss) && (boss.faz ?? 1) < 2 && !isIncapacitated(boss.conditions) ? yeniOzel(state, boss)?.fener : undefined;
    if (!f || hexToFt(uzak166(state, c, boss), state) > f.radiusFt || !fenerGorur(state, c, boss)) continue;
    const sv = saveEffect(c, 'yakinda', 'Lantern Light', f.save, f.dc, rng);
    out.push(sv);
    if (sv.type !== 'map_effect' || !sv.roll || sv.roll.success) continue;
    out.push(...compelEvents(applyEvents(state, out), id, { id: `fener:${boss.id}`, name: 'Lantern Light', sourceId: boss.id } as ActiveEffect, 'approach', rng, true));
  }
  return out;
});

/** Ay Yağmuru: birbirine değmeyen `sayi` daire; her biri henüz vurulmamış en çok rakibi kapsar (eşitlikte en yakına, sonra sütun/satır). */
function yagmurDaireleri(s: BattleState, boss: Combatant, y: NonNullable<YeniOzel['yagmur']>, spec: AreaTargetSpec): Array<{ at: Offset; pick: AreaPick }> {
  const foes = rakipler(s, boss), r = hexesWithin(y.radiusFt, s), pay = ftToHex(4 * y.radiusFt, s);
  const aday: Offset[] = [];
  for (let row = 0; row < (s.map?.tiles.length ?? 0); row++) for (let col = 0; col < (s.map?.tiles[0]?.length ?? 0); col++) {
    const h = { col, row };
    if (foes.some((f) => distance(f.pos as Offset, h) <= pay)) aday.push(h);
  }
  const out: Array<{ at: Offset; pick: AreaPick }> = [], vurulan = new Set<string>();
  while (out.length < y.sayi) {
    const puan = (h: Offset) => foes.filter((f) => !vurulan.has(f.id) && uzak166(s, h, f) <= r).length;
    const yakin = (h: Offset) => Math.min(...foes.map((f) => distance(f.pos as Offset, h)));
    const sirali = aday.filter((h) => out.every((o) => distance(o.at, h) > 2 * r)).map((h) => ({ h, p: puan(h), d: yakin(h) }))
      .sort((a, b) => b.p - a.p || a.d - b.d || a.h.col - b.h.col || a.h.row - b.h.row);
    let bulundu = false;
    for (const { h } of sirali) {
      const pick = pickArea(s, boss, spec, 600, h, 'Moonfall');
      if ('ok' in pick) continue;
      out.push({ at: h, pick });
      for (const x of pick.reached) vurulan.add(x.c.id);
      bulundu = true;
      break;
    }
    if (!bulundu) break;
  }
  return out;
}

registerCommandEnd((_before, next, events, _cmd, rng) => {
  if (!kozmik5On(next) || !next.map) return [];
  const out: BattleEvent[] = [];
  for (const e of events) {
    if (e.type !== 'phase_changed' || e.phase !== 2) continue;
    const boss = next.combatants[e.targetId], y = yeniOzel(next, boss)?.yagmur;
    if (!boss?.pos || !y || !ayakta(boss)) continue;
    const spec: AreaTargetSpec = { shape: 'sphere', sizeFt: y.radiusFt, origin: 'point', targets: 'enemies' };
    for (const { at } of yagmurDaireleri(next, boss, y, spec)) {
      const s = applyEvents(next, out), b = s.combatants[boss.id] as Combatant;
      const pick = pickArea(s, b, spec, 600, at, 'Moonfall');
      if ('ok' in pick) continue;
      out.push(...areaSaveEvents(s, b, pick, spec, { label: y.ad, ability: y.save, dc: y.dc, damageDice: y.dice, damageType: y.type, halfOnSave: true,
        monster: { attackName: y.ad, saveEk: y.ek } }, rng, at));
    }
  }
  return out;
}, true);
