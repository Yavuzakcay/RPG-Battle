/**
 * Görev BIYOM-BINEK (kural sürümü 224+): lava gelmenin olayları. Sonucu `lavSonucu` söyler; ölüm eski olaydır
 * (`fell_into_lava`), kıyıya çıkış ve saplanma `map_effect` (`moveTo`, `mapStatus.sink`; yeni olay türü yok). İtme, ada atlaması ve lav yükselmesi `lavaGeldi`yi hemen,
 * geri kalan yollar (uçuşun bitmesi, ışınlanma, düdük, biçim ve binek kaybı) komut sonunda `lavCleanup`tan geçer. Saf.
 */
import { distance, hexKey, neighbors, type Offset } from '../rules/hex';
import { adjacentHexes } from '../rules/hexScale';
import type { Rng } from '../rules/dice';
import { isStandable } from '../map/terrain';
import { biyom224On } from './biyom224Surum';
import { bodyAt } from './body';
import { damageProfile, isIntangible, isTargetable } from './common';
import { groundBound } from './flight';
import { lavaGirer, lavda, LAV_SAPLANMA, LAVDAN_CIKIS, lavVar, oturduguBinek, stuckInLava } from './lavCore';
import { damageEffect } from './maprules';
import { bodyFitProblem, occupantAt, placeProblem, terrainAt } from './movement';
import { applyEvents } from './reduce';
import { leafBody } from './riderCore';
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

/** Lava gelenin sonucu: etkilenmez, hasarsız kıyıya çıkar, yanıp kıyıya çıkar, saplanır ya da ölür. */
export type LavSonucu = 'guvende' | 'kiyi' | 'yanar' | 'saplanir' | 'olur';

/** Kıyılı lav mı: gövdenin bir altıgeninden 5 ft içinde, arada duvar olmadan durulabilir kara var. */
export function kiyili(state: BattleState, c: Combatant): boolean {
  const size = { cols: state.map?.tiles[0]?.length ?? 0, rows: state.map?.tiles.length ?? 0 };
  let sinir = leafBody(state, c);
  const gorulen = new Set(sinir.map(hexKey));
  for (let adim = 0; ; adim++) {
    if (sinir.some((h) => isStandable(terrainAt(state, h)))) return true;
    if (adim >= adjacentHexes(state)) return false;
    sinir = sinir.flatMap((h) => neighbors(h, size)).filter((h) => {
      if (gorulen.has(hexKey(h)) || terrainAt(state, h).movement === 'blocked') return false;
      gorulen.add(hexKey(h));
      return true;
    });
  }
}

/** Ateşe bağışık mı (hasarla aynı profil; ateşi emen de). */
const atesBagisik = (c: Combatant): boolean => { const p = damageProfile(c); return p.immunities.includes('fire') || !!p.absorb?.includes('fire'); };

/**
 * Tek denetim (kullanıcı kararı): itme, düşme, atlama, ışınlanma, düdükle gelme, lav yükselmesi, binekten düşme ve biçim değişimi hepsi
 * bunu sorar. Lav canlısı ve onun sırtındaki binici etkilenmez. Başka herkes: kıyılı lavda 10d10 ateş ve kıyı, kıyısızda ölüm; ateşe
 * bağışık olan kıyılıda hasarsız çıkar, kıyısızda saplanır (bataklık kuralı). Oturan binici bineğinin yerinden değerlendirilir.
 */
export function lavSonucu(state: BattleState, c: Combatant): LavSonucu {
  if (!groundBound(c)) return 'guvende';
  if (!biyom224On(state)) return 'olur';
  const binek = oturduguBinek(state, c);
  if (lavaGirer(state, c) || lavaGirer(state, binek)) return 'guvende';
  const kiyi = kiyili(state, binek ?? c);
  return atesBagisik(c) ? (kiyi ? 'kiyi' : 'saplanir') : kiyi ? 'yanar' : 'olur';
}

/** İtilip `to`ya gelse ne olur: oturan binici bineğinden ayrılmış sayılır. */
export function lavaItilince(state: BattleState, c: Combatant, to: Offset): LavSonucu {
  const yaya = { ...c, pos: to, riding: undefined } as Combatant;
  return lavSonucu({ ...state, combatants: { ...state.combatants, [c.id]: yaya } }, yaya);
}

/** Lava gelen (`at`ta duran) yaratığın olayları; üstündeki binici de aynı denetimden geçer. Etkilenmiyorsa boş. */
export function lavaGeldi(state: BattleState, id: string, at: Offset, rng: Rng): BattleEvent[] {
  const c = state.combatants[id];
  // Oturan binici bineğinin olayında değerlendirilir.
  if (!c || c.life === 'dead' || oturduguBinek(state, c)) return [];
  let sonuc = lavSonucu(state, c);
  if (sonuc === 'guvende') return [];
  const kiyi = sonuc === 'yanar' || sonuc === 'kiyi' ? lavKiyisi(state, c, at) : null;
  // Haritada boş kıyı kalmadıysa kıyısız gibi.
  if (!kiyi) sonuc = sonuc === 'yanar' ? 'olur' : sonuc === 'kiyi' ? 'saplanir' : sonuc;
  // Ölen bineğin binicisi komut sonunda bineğinden düşer ve kendi olayını alır (`lavCleanup`).
  if (sonuc === 'olur') return [{ type: 'fell_into_lava', actorId: id, at }];
  const yan = (kim: Combatant, metin: string): BattleEvent => damageEffect(kim, 'lavdanCikis', metin, { dice: LAVDAN_CIKIS.zar, type: LAVDAN_CIKIS.tur }, rng);
  const out: BattleEvent[] = [];
  const b = c.rider ? state.combatants[c.rider] : undefined;
  if (b && b.life !== 'dead' && oturduguBinek(state, b) && !atesBagisik(b)) {
    if (kiyi) out.push(yan(b, 'bineğiyle lava düştü, yandı'));
    else out.push({ type: 'dismounted', actorId: b.id, at, cost: 0 }, { type: 'fell_into_lava', actorId: b.id, at });
  }
  const sayac = c.mapStatus.sink > 0 ? { mapStatus: { sink: 0 } } : {};
  if (sonuc === 'yanar') out.push({ ...yan(c, 'lava düştü, yanarak kıyıya çıktı'), moveTo: kiyi as Offset, ...sayac } as BattleEvent);
  else if (sonuc === 'kiyi') out.push({ type: 'map_effect', rule: 'lavdanCikis', targetId: id, text: 'ateşe bağışık, yanmadan lavdan kıyıya çıktı', moveTo: kiyi as Offset, ...sayac });
  else if (!stuckInLava(state, c)) out.push({ type: 'map_effect', rule: 'lavSaplanma', targetId: id, text: 'lava saplandı', mapStatus: { sink: Math.max(c.mapStatus.sink, LAV_SAPLANMA.sinkCounter) }, stopMovement: true });
  return out;
}

/** Lava saplananın tur başı: sayaç artar, dolunca batıp ölür (bataktaki sayılar; hasar ve zehir yok). */
export function lavTurBasi(state: BattleState, c: Combatant): BattleEvent[] {
  if (!stuckInLava(state, c)) return [];
  const sink = c.mapStatus.sink + LAV_SAPLANMA.sinkCounterPlus;
  return [{ type: 'map_effect', rule: 'lavSaplanma', targetId: c.id, text: 'lavda batıyor', mapStatus: { sink } },
    ...(sink >= LAV_SAPLANMA.drownAtCounter ? [{ type: 'fell_into_lava', actorId: c.id, at: c.pos as Offset } as BattleEvent] : [])];
}

/**
 * Komut sonu: lava gelen ya da lavda korumasını yitiren (bineği öldü/kayboldu, biçimi, uçuşu ya da ateş bağışıklığı bitti) herkes tek
 * denetimden geçer; lavdan başka yolla çıkanın batma sayacı sıfırlanır. Önce binekler: ölen bineğin binicisi aynı komutta düşer.
 */
export function lavCleanup(state: BattleState, before: BattleState, rng: Rng): BattleEvent[] {
  if (!biyom224On(state) || state.status !== 'active' || !lavVar(state)) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  const push = (evs: BattleEvent[]) => { if (evs.length) { out.push(...evs); cur = applyEvents(cur, evs); } };
  const sira = Object.values(state.combatants).map((c) => ({ id: c.id, b: c.riding ? 1 : 0 })).sort((a, b) => a.b - b.b);
  for (const { id } of sira) {
    let c = cur.combatants[id] as Combatant;
    // Bineği bu denetimde ölen (kıyıda ya da lavda) binici önce iner.
    const m = c.riding ? cur.combatants[c.riding] : undefined;
    if (c.riding && c.pos && ((m?.life === 'dead' && state.combatants[m.id]?.life !== 'dead') || (lavda(cur, c) && (!m || m.life === 'dead' || m.summon?.gone)))) {
      push([{ type: 'dismounted', actorId: id, at: c.pos, cost: 0 }]);
      c = cur.combatants[id] as Combatant;
    }
    if (!c.pos || c.life === 'dead' || c.offFloor || c.summon?.gone || isIntangible(c) || (c.hp > 0 && !isTargetable(c))) continue;
    if (!lavda(cur, c)) {
      const o = before.combatants[id];
      if (c.mapStatus.sink > 0 && o && stuckInLava(before, o)) push([{ type: 'map_effect', rule: 'lavSaplanma', targetId: id, text: 'lavdan çıktı', mapStatus: { sink: 0 } }]);
      continue;
    }
    push(lavaGeldi(cur, id, c.pos as Offset, rng));
  }
  return out;
}
