/**
 * Görev BIYOM-BINEK (kural sürümü 224+): lava gelmenin olayları. Sonucu `lavCore.ts` `lavSonucu` söyler; ölüm eski olaydır
 * (`fell_into_lava`), kıyıya çıkış `map_effect` (`moveTo`; yeni olay türü yok). İtme, ada atlaması ve lav yükselmesi `lavaGeldi`yi hemen,
 * geri kalan yollar (uçuşun bitmesi, ışınlanma, düdük, biçim ve binek kaybı) komut sonunda `lavCleanup`tan geçer. Saf.
 */
import { distance, hexKey, neighbors, type Offset } from '../rules/hex';
import type { Rng } from '../rules/dice';
import { biyom224On } from './biyom224Surum';
import { bodyAt } from './body';
import { isIntangible, isTargetable } from './common';
import { ayniYer, lavda, lavKaydi, LAVDAN_CIKIS, lavSonucu, lavVar } from './lavCore';
import { damageEffect } from './maprules';
import { bodyFitProblem, occupantAt, placeProblem, terrainAt } from './movement';
import { applyEvents } from './reduce';
import { riderOnMount } from './riderCore';
import type { BattleEvent, BattleState, Combatant } from './types';

/**
 * En yakın boş kıyı: lav ve kara üzerinden (duvardan geçmeden) taranır, gövdenin sığdığı karalar arasında `from`a en yakını; tehlikesiz
 * olan önce. Ulaşılan yerde yoksa haritanın en yakın boş karası.
 */
export function lavKiyisi(state: BattleState, c: Combatant, from: Offset): Offset | null {
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  const kendi = { ...c, riding: undefined, monsterId: undefined, tabanId: undefined, shape: undefined, altitudeFt: 0 } as Combatant;
  const binici = c.rider ? [c.rider] : [];
  const bos = (h: Offset): boolean => bodyAt(state, kendi, h).every((x) => {
    if (placeProblem(state, x)) return false;
    const o = occupantAt(state, x, c.id);
    return !o || binici.includes(o.id);
  }) && !bodyFitProblem(state, kendi, h, binici);
  const sec = (list: Offset[]): Offset | null => {
    const uygun = list.filter(bos).map((h, i) => ({ h, i, d: distance(from, h), t: terrainAt(state, h).hazard ? 1 : 0 }));
    return uygun.sort((a, b) => a.t - b.t || a.d - b.d || a.i - b.i)[0]?.h ?? null;
  };
  const gorulen = new Set([hexKey(from)]);
  const sira = [from];
  for (let i = 0; i < sira.length; i++) {
    for (const n of neighbors(sira[i] as Offset, size)) {
      const t = terrainAt(state, n);
      if (gorulen.has(hexKey(n)) || t.outOfBounds || t.movement === 'blocked') continue;
      gorulen.add(hexKey(n));
      sira.push(n);
    }
  }
  return sec(sira) ?? sec(Array.from({ length: size.rows * size.cols }, (_, i) => ({ col: i % size.cols, row: Math.floor(i / size.cols) })));
}

/** Lava gelen (`at`ta duran) yaratığın olayları. `once`: komuttan önceki durum. Zarar görmüyorsa boş. */
export function lavaGeldi(state: BattleState, id: string, at: Offset, rng: Rng, once?: BattleState): BattleEvent[] {
  const c = state.combatants[id];
  if (!c || c.life === 'dead') return [];
  // Oturan binici bineğiyle birlikte değerlendirilir (dayanan bineğin olayında yanar).
  if (c.riding && riderOnMount(state, c) && lavKaydi(state, state.combatants[c.riding])) return [];
  const sonuc = lavSonucu(state, c, once);
  if (sonuc === 'guvende') return [];
  if (sonuc === 'olur') return [{ type: 'fell_into_lava', actorId: id, at }];
  const kiyi = lavKiyisi(state, c, at);
  const yan = (kim: Combatant, metin: string): BattleEvent => damageEffect(kim, 'lavdanCikis', metin, { dice: LAVDAN_CIKIS.zar, type: LAVDAN_CIKIS.tur }, rng);
  const cik = kiyi ? { moveTo: kiyi } : {};
  if (sonuc === 'yanar') return [{ ...yan(c, 'lava düştü, yanarak kıyıya çıktı'), ...cik } as BattleEvent];
  // Dayanan: hasarsız kıyıya; üstündeki binici lava değdiği için yanar, binekte kalır.
  const b = c.rider ? state.combatants[c.rider] : undefined;
  return [
    ...(b && b.life !== 'dead' && riderOnMount(state, b) && lavSonucu(state, b) === 'yanar' ? [yan(b, 'bineğiyle lava düştü, yandı')] : []),
    ...(kiyi ? [{ type: 'map_effect', rule: 'lavdanCikis', targetId: id, text: 'lava dayanır, yanmadan kıyıya çıktı', moveTo: kiyi } as BattleEvent] : []),
  ];
}

/**
 * Komut sonu: bu komutta lava gelen ya da lavda korumasını yitiren (bineği öldü/kayboldu, biçimi ya da uçuşu bitti) herkes tek
 * denetimden geçer. Komuttan önce de aynı yerde ve aynı durumda olan yaratığa dokunulmaz.
 */
export function lavCleanup(state: BattleState, before: BattleState, rng: Rng): BattleEvent[] {
  if (!biyom224On(state) || state.status !== 'active' || !lavVar(state)) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  for (const id of Object.keys(state.combatants)) {
    let c = cur.combatants[id] as Combatant;
    if (!c.pos || c.life === 'dead' || c.offFloor || c.summon?.gone || isIntangible(c) || (c.hp > 0 && !isTargetable(c)) || !lavda(cur, c)) continue;
    // Bineği bu komutta kaybolan binici (`riderCleanup`tan sonraki kayboluşlar): önce iner.
    const m = c.riding ? cur.combatants[c.riding] : undefined;
    if (c.riding && (!m || m.life === 'dead' || m.summon?.gone)) {
      push([{ type: 'dismounted', actorId: id, at: c.pos, cost: 0 }]);
      c = cur.combatants[id] as Combatant;
    }
    if (lavSonucu(cur, c, before) === 'guvende') continue;
    const o = before.combatants[id];
    if (o && ayniYer(o.pos, c.pos) && lavda(before, o) && lavSonucu(before, o) !== 'guvende') continue;
    push(lavaGeldi(cur, id, c.pos as Offset, rng, before));
  }
  return out;
}
