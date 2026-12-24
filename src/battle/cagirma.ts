/**
 * Görev MALEK-CAGIRMA (kural sürümü 184+): boss profilinin çağırması (`bossProfili.cagirma`; şema `bossProfil.ts` `BossCagirma`,
 * belge harita/belgeler/BOSS-PROFIL-SEMA.md). Kodda boss ya da birim adı yok.
 * - Dalga: çağıranın kendi turunun başında, eylemsiz: `ilkTur`, sonra her `aralik` turda bir (1, 5, 9…). Çağıran sıra dışıysa
 *   (Incapacitated, haritada yok, düşmüş) o dalga atlanır; sonrakini öne almaz. Faz satırı: o faza geçtiği anda bir kez.
 * - Aynı satırın sahadaki birimi `ustSinir`i aşmaz; yer ya da sınır yetmezse sığan kadarı gelir.
 * - Yer: haritanın belirme noktaları (`BattleMap.belirme`; nokta doluysa en çok `noktaUzakFt` yakını), yoksa çağıranın yürüyüşle
 *   en yakın boş yerleri (en çok `enUzakFt`; `data/cagirma.json`). Görünümü yazılı nokta yalnız o görünümün yuvasıdır; `yer: 'yakin'`
 *   satırı yalnız böyle bir noktayı kullanır (Yankı kendi renginin yuvasından), yoksa ya da yuva doluysa çağıranın yanı.
 * - Çağrılan sıradaki ayrı savaşçıdır (`summoned`, `lateSummonEvents`), çağıranın hemen ardına girer, belirdiği tur oynamaz
 *   (`summon.bekle`, `common.ts` `nextActor`), tarafı ayakta tutmaz (`tarafiTutar`) ve çağıran düşünce kaybolur (`summonCleanup`).
 */
import cagirmaVeri from '../../data/cagirma.json';
import { getMonster, type Monster } from '../data';
import { averageDamage } from '../rules/crEstimate';
import { isIncapacitated } from '../rules/conditions';
import { rollDie, rollTag, type Rng } from '../rules/dice';
import { distance, neighbors, type Offset } from '../rules/hex';
import { hexesWithin } from '../rules/hexScale';
import { zarCarp } from '../rules/zarCarp';
import { haritaOf } from '../map/maps';
import { homeSide } from './allegiance';
import { bodyAt } from './body';
import type { BossCagirma } from './bossProfil';
import { cagirOn } from './cagirSurum';
import { combatantFromMonster } from './create';
import { solidGround } from './maprules';
import { lateSummonEvents } from './monsterSetup';
import { occupantAt, terrainAt } from './movement';
import { applyEvents } from './reduce';
import { teslimOldu } from './teslimSurum';
import { registerTurnStart } from './turnHooks';
import type { BattleEvent, BattleState, Combatant } from './types';

const anahtar = (h: Offset) => `${h.col},${h.row}`;
const satirlar = (state: BattleState, c: Combatant): BossCagirma[] => (cagirOn(state) ? c.bossProfil?.cagirma ?? [] : []);
const etiket = (i: number) => `cagirma:${i}`;

/** `spec`in bu savaş turunda dalgası var mı. */
export const dalgaTuru = (spec: BossCagirma, round: number): boolean =>
  spec.ilkTur !== undefined && round >= spec.ilkTur && (round - spec.ilkTur) % (spec.aralik ?? Infinity) === 0;

/** Çağıran şu an çağırabilir mi: haritada, ayakta, kendinde (değilse o dalga atlanır). */
const sirada = (c: Combatant): boolean =>
  c.hp > 0 && c.life !== 'dead' && !!c.pos && !c.offFloor && !c.asleep && !c.unaware && !c.zihin?.konak && !isIncapacitated(c.conditions);

/** Çağıranın bu satırdan sahadaki birimleri. */
export const sahadakiler = (state: BattleState, ownerId: string, i: number): Combatant[] =>
  Object.values(state.combatants).filter((o) => o.summon?.by === ownerId && o.summon.spellId === etiket(i) && o.hp > 0 && !o.summon.gone);

/** Kayıt, seçilen görünümle ve ayar düğmeleriyle (jeton, hasar türü, bağışıklık, can, hasar çarpanı). */
export function birimKaydi(spec: BossCagirma, gorunum?: string): Monster {
  const m = getMonster(spec.birim);
  const g = gorunum ? m.gorunumler?.[gorunum] : undefined;
  const tur = g ? g.hasar.charAt(0).toUpperCase() + g.hasar.slice(1) : '';
  return {
    ...m, ...(g ? { avatar: g.avatar } : {}), ...(g?.bagisik ? { immunities: [...g.bagisik] } : {}), ...(spec.can !== undefined ? { hp: spec.can } : {}),
    attacks: m.attacks.map((a) => {
      if (!a.damageDice || (!g && spec.hasarCarpani === undefined)) return a;
      const dice = zarCarp(a.damageDice, spec.hasarCarpani ?? 1);
      return { ...a, damageDice: dice, ...(g ? { damageType: g.hasar, damage: `${Math.floor(averageDamage(dice))} (${dice.replace('+', ' + ')}) ${tur} damage.` } : {}) };
    }),
  };
}

/**
 * Belirme yerleri (en çok `sayi`; birbiriyle çakışmaz, birimin bütün gövdesi boş ve durulabilir zemine sığar). Arayüz aynı işlevle
 * yaklaşan dalganın yerlerini gösterir. `gorunum`: birimin görünümü (kendi yuvası).
 */
export function belirmeYerleri(state: BattleState, owner: Combatant, boy: Combatant['size'], sayi: number, yer: BossCagirma['yer'] = 'harita', gorunum?: string): Offset[] {
  if (!state.map || !owner.pos || sayi <= 0) return [];
  const size = { cols: state.map.tiles[0]?.length ?? 0, rows: state.map.tiles.length };
  const dolu = new Set<string>();
  const govde = (h: Offset) => bodyAt(state, { size: boy } as Combatant, h);
  const uygun = (h: Offset) => {
    if (h.col < 0 || h.row < 0 || h.col >= size.cols || h.row >= size.rows) return false;
    const t = terrainAt(state, h);
    return !t.outOfBounds && !t.hazard && t.rule !== 'deepWater' && t.rule !== 'pitFall' && solidGround(state, h) && !dolu.has(anahtar(h)) && !occupantAt(state, h);
  };
  const out: Offset[] = [];
  const koy = (h: Offset): boolean => {
    const g = govde(h);
    if (!g.every(uygun)) return false;
    out.push({ col: h.col, row: h.row });
    for (const b of g) dolu.add(anahtar(b));
    return true;
  };
  // Merkezden yürüyüşle (duvar keser; uçurum ve lav kesmez: çağıran süzülüyor olabilir) uzaklaşan altıgenler, yakından uzağa.
  const cevre = (merkez: Offset, enCok: number, kendisi: boolean): Offset[] => {
    const uz = new Map<string, number>([[anahtar(merkez), 0]]);
    let halka = [merkez];
    const hepsi: Array<{ h: Offset; d: number }> = kendisi ? [{ h: merkez, d: 0 }] : [];
    for (let d = 1; d <= enCok && halka.length; d++) {
      const yeni: Offset[] = [];
      for (const h of halka) for (const n of neighbors(h, size)) {
        const t = terrainAt(state, n);
        if (uz.has(anahtar(n)) || t.outOfBounds || (t.movement === 'blocked' && !t.flyersPass)) continue;
        uz.set(anahtar(n), d);
        yeni.push(n);
        hepsi.push({ h: n, d });
      }
      halka = yeni;
    }
    return hepsi.sort((a, b) => a.d - b.d || distance(merkez, a.h) - distance(merkez, b.h) || a.h.row - b.h.row || a.h.col - b.h.col).map((x) => x.h);
  };
  const pos = owner.pos;
  const noktalar = (haritaOf(state.map)?.belirme ?? []).filter((p) => (p.gorunum === undefined ? yer !== 'yakin' : p.gorunum === gorunum)).sort((a, b) => distance(pos, a) - distance(pos, b) || a.row - b.row || a.col - b.col);
  if (noktalar.length) {
    // Noktalara sırayla birer birim; noktalar dolunca ikinci tur (noktanın yakını).
    const adaylar = noktalar.map((p) => cevre(p, hexesWithin(cagirmaVeri.noktaUzakFt, state), true));
    for (let ilerledi = true; ilerledi && out.length < sayi;) {
      ilerledi = false;
      for (const l of adaylar) {
        if (out.length >= sayi) break;
        while (l.length) if (koy(l.shift() as Offset)) { ilerledi = true; break; }
      }
    }
    if (yer !== 'yakin') return out;
  }
  for (const h of cevre(pos, hexesWithin(cagirmaVeri.enUzakFt, state), false)) {
    if (out.length >= sayi) break;
    koy(h);
  }
  return out;
}

/** Bir satırın çağırması (sınır ve yer kadar). */
function cagir(state: BattleState, owner: Combatant, spec: BossCagirma, i: number, rng: Rng): BattleEvent[] {
  // Aynı turda ikinci kez olmaz (Time Stop'un ek turları, yeniden başlayan tur).
  const on = `${owner.id}-cagri${i}-${state.round}-`;
  if (Object.keys(state.combatants).some((id) => id.startsWith(on))) return [];
  const m0 = getMonster(spec.birim);
  const adet = Math.min(spec.sayi, (spec.ustSinir ?? Infinity) - sahadakiler(state, owner.id, i).length);
  const havuz = Array.isArray(spec.gorunum) ? [...spec.gorunum] : [];
  const sabit = typeof spec.gorunum === 'string' ? spec.gorunum : undefined;
  // Görünüm havuzdan çekiliyorsa yer birim birim (her biri kendi yuvası), değilse dalga birlikte yerleşir.
  const yerler = havuz.length ? [] : belirmeYerleri(state, owner, m0.size ?? 'M', adet, spec.yer, sabit);
  const once = Object.values(state.combatants).filter((o) => o.summon?.by === owner.id && o.summon.spellId === etiket(i)).length;
  let idx = state.order.indexOf(owner.id) + 1;
  while (state.combatants[state.order[idx] ?? '']?.summon?.by === owner.id) idx++;
  const out: BattleEvent[] = [];
  let cur = state;
  const ceker = havuz.length > 0;
  for (let k = 0; k < (ceker ? adet : yerler.length); k++) {
    const g = havuz.length ? havuz.splice(havuz.length === 1 ? 0 : rollDie(havuz.length, rollTag(rng, { by: owner.id, kind: 'percent' })) - 1, 1)[0] : sabit;
    const pos = ceker ? belirmeYerleri(cur, owner, m0.size ?? 'M', 1, spec.yer, g)[0] : yerler[k];
    if (!pos) break;
    const m = birimKaydi(spec, g);
    const gr = g ? m.gorunumler?.[g] : undefined;
    const base = combatantFromMonster(m, { id: `${on}${k}`, name: gr?.adla ? gr.ad.en : `${m.name} ${once + k + 1}`, kuralSurumu: state.kuralSurumu ?? 1 });
    const c: Combatant = {
      ...base, side: homeSide(owner), pos, initiative: owner.initiative, ...(gr?.opaklik && base.avatar ? { avatar: { ...base.avatar, opacity: gr.opaklik } } : {}),
      summon: { by: owner.id, spellId: etiket(i), spell: m.name, level: 0, turn: 'after-owner', endsOnOwnerDeath: true, bekle: state.round, ...(m0.basitYz ? { basit: true as const } : {}) },
    };
    const evs = lateSummonEvents(cur, { type: 'summoned', ownerId: owner.id, spell: m.name, combatant: c, index: idx + k }, m);
    out.push(...evs);
    cur = applyEvents(cur, evs);
  }
  return out;
}

/** Çağıranın tur başı dalgaları (`commands.ts` `turnStartChain` kancası; savaşın ilk turunda `start_battle`). */
export function cagirmaTurBasi(state: BattleState, id: string, rng: Rng): BattleEvent[] {
  const c = state.combatants[id];
  if (!c || !satirlar(state, c).length || !sirada(c)) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const [i, spec] of satirlar(state, c).entries()) {
    if (!dalgaTuru(spec, state.round)) continue;
    const evs = cagir(cur, cur.combatants[id] as Combatant, spec, i, rng);
    out.push(...evs);
    cur = applyEvents(cur, evs);
  }
  return out;
}
registerTurnStart((s, id, rng) => cagirmaTurBasi(s, id, rng));

/** Faz geçişinin çağırmaları (`faz2.ts`). */
export function cagirmaFaz(state: BattleState, id: string, faz: number, rng: Rng): BattleEvent[] {
  const c = state.combatants[id];
  if (!c?.pos) return [];
  const out: BattleEvent[] = [];
  let cur = state;
  for (const [i, spec] of satirlar(state, c).entries()) {
    if (spec.faz !== faz) continue;
    const evs = cagir(cur, cur.combatants[id] as Combatant, spec, i, rng);
    out.push(...evs);
    cur = applyEvents(cur, evs);
  }
  return out;
}

/** Yaklaşan dalga (arayüz): kaç tur sonra (0: bu tur, çağıran henüz oynamadı), sahadaki birim sayısı ve belirme yerleri. */
export interface CagriSayaci { ownerId: string; birim: string; kalan: number; sahada: number; ustSinir?: number; yerler: Offset[] }
export function cagriSayaclari(state: BattleState): CagriSayaci[] {
  if (state.status !== 'active' || !cagirOn(state)) return [];
  const out: CagriSayaci[] = [];
  for (const c of Object.values(state.combatants)) {
    if (c.hp <= 0 || c.life === 'dead' || c.knockedOut || teslimOldu(c)) continue;
    const oynadi = state.order.indexOf(c.id) <= state.turnIndex;
    for (const [i, spec] of satirlar(state, c).entries()) {
      if (spec.ilkTur === undefined || !spec.aralik) continue;
      let r = Math.max(state.round + (oynadi ? 1 : 0), spec.ilkTur);
      while (!dalgaTuru(spec, r)) r++;
      const kalan = r - state.round;
      const sahada = sahadakiler(state, c.id, i).length;
      const adet = Math.min(spec.sayi, (spec.ustSinir ?? Infinity) - sahada);
      out.push({ ownerId: c.id, birim: spec.birim, kalan, sahada, ...(spec.ustSinir ? { ustSinir: spec.ustSinir } : {}),
        yerler: kalan <= cagirmaVeri.uyariTur ? belirmeYerleri(state, c, getMonster(spec.birim).size ?? 'M', adet, spec.yer, typeof spec.gorunum === 'string' ? spec.gorunum : undefined) : [] });
    }
  }
  return out;
}
