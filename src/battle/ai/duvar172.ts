/**
 * Görev YZ-DUVAR-ZAMAN (kural sürümü 172+; kapı `boss172`): boss profilli kâğıt düşmanın panelli duvar kararı (Wall of Force/Ice/Stone,
 * serbest yol `pathRules`). Mesafe koşulu büyünün kendi menzili; değer partiyi bölmesinden: hattı kesilen menzilli saldırgan, yolu
 * kapanan ya da uzayan yakın dövüşçü, dostlarından kopan düşman. Koşullar: boss en az bir düşmanı hedefleyebilir kalır, açık alanda kalır,
 * dostu ondan ayrılmaz; duvar hiçbir yaratığın altıgenine kurulmaz. Parametreler `data/yapay-zeka.json` `yz172.duvar`. Saf, yalnız karar.
 */
import type { Spell } from '../../data/types';
import aiData from '../../../data/yapay-zeka.json';
import { distance, hexKey, isInside, line, neighbors, ring, type Offset } from '../../rules/hex';
import { hexesWithin } from '../../rules/hexScale';
import { cmpCode } from '../../rules/order';
import { bodyOf } from '../body';
import { boss172 } from '../duvarIzi172';
import { pathProblem, wallPathOf } from '../freeShape';
import { speedHexes, terrainAt } from '../movement';
import { checkReach } from '../range';
import { mechanicsAt } from '../spellVersion';
import type { BattleState, Combatant, Command } from '../types';
import type { AiHelpers } from './actions';

export const Y172 = (aiData as unknown as { yz172: {
  duvar: { tehditKati: number; hatKesik: number; dolas: number; kapali: number; dostsuz: number; yakinDolas: number; halkaFt: number[]; yaricapEnCok: number; yayAdim: number; aday: number; sonuc: number; enAzAlanFt2: number; dayanim: Record<string, number> };
  takilma: number;
  zaman: { hazirlikEnCok: number; tur: number; cekil: number; cekilFt: number; uzakFt: number; etki: Record<string, number> };
} }).yz172;
const D = Y172.duvar;
type Yardim = Pick<AiHelpers, 'foes' | 'threat'>;

const sizeOf = (s: BattleState) => ({ cols: s.map?.tiles[0]?.length ?? 0, rows: s.map?.tiles.length ?? 0 });
const menzilli = (c: Combatant): boolean => (c.spellNames.length > 0 && c.spellSaveDc !== null) || c.weaponOptions.some((o) => o.ranged) || (c.attacks ?? []).some((a) => a.ranged);
/** Yaratık bu durumda ötekini hedefleyebilir mi (menzil dışında bırakmadan: hat, duvar, görünürlük). */
export const hedefler = (s: BattleState, a: Combatant, b: Combatant): boolean => checkReach(s, a, b, { kind: 'effect', rangeFt: 1000 }).ok;

/** Serbest yollu panelli duvar büyüsü mü. */
export const duvarBuyusu = (state: BattleState, s: Spell): boolean => {
  const m = mechanicsAt(state, s);
  return !!m.pathRules && !!wallPathOf(m, state) && !!m.zone?.solid;
};

/**
 * Konsantrasyonu daha değerli bir büyüye saklar: profilin öncelik listesinde (`yz.buyuOnceligi`, tur sınırı içinde) daha önde duran ve
 * şu an yapılabilen başka bir konsantrasyon büyüsü varken bu büyü konsantrasyonu almaz.
 */
export function konsSakli(state: BattleState, actor: Combatant, spells: Spell[], s: Spell): boolean {
  const p = actor.bossProfil?.yz?.buyuOnceligi;
  if (!s.concentration || !p || (p.turEnCok !== undefined && state.round > p.turEnCok)) return false;
  const kendi = p.buyuler.indexOf(s.name);
  return p.buyuler.some((n, i) => n !== s.name && (kendi < 0 || i < kendi) && spells.some((x) => x.name === n && x.concentration));
}

/** Karar başına bir kez: engeller, şimdiki hatlar ve bossa yürüme uzaklıkları. */
interface Zemin { kapali: Set<string>; dolu: Set<string>; uzak: Map<string, number>; hat: Set<string>; dostHat: Map<string, string[]>; dostlar: Combatant[] }
const zeminCache = new WeakMap<BattleState, Map<string, Zemin>>();
function zeminOf(state: BattleState, actor: Combatant, foes: Combatant[]): Zemin {
  let m = zeminCache.get(state);
  if (!m) { m = new Map(); zeminCache.set(state, m); }
  const k = `${actor.id}|${actor.pos?.col},${actor.pos?.row}|${foes.map((f) => f.id).join()}`;
  const hit = m.get(k);
  if (hit) return hit;
  const { cols, rows } = sizeOf(state);
  const kapali = new Set<string>();
  for (let col = 0; col < cols; col++) for (let row = 0; row < rows; row++) if (terrainAt(state, { col, row }).movement === 'blocked') kapali.add(hexKey({ col, row }));
  const canli = Object.values(state.combatants).filter((c) => c.pos && c.hp > 0 && c.life !== 'dead' && !c.summon?.gone);
  const z: Zemin = {
    kapali,
    // Yerde yatan (0 HP) yaratık da duvarın altında kalmasın.
    dolu: new Set(Object.values(state.combatants).filter((c) => c.pos && c.life !== 'dead' && !c.summon?.gone).flatMap((c) => bodyOf(state, c).map(hexKey))),
    uzak: yayil(state, actor.pos as Offset, kapali),
    hat: new Set(foes.filter((f) => hedefler(state, f, actor)).map((f) => f.id)),
    dostHat: new Map(foes.map((f) => [f.id, foes.filter((o) => o.id !== f.id && hedefler(state, o, f)).map((o) => o.id)])),
    dostlar: canli.filter((c) => c.side === actor.side && c.id !== actor.id),
  };
  m.set(k, z);
  return z;
}

/** Engelleri geçmeden yürüme uzaklığı (altıgen; zorlu arazi sayılmaz). */
function yayil(state: BattleState, from: Offset, kapali: Set<string>, duvar?: Set<string>): Map<string, number> {
  const size = sizeOf(state);
  const out = new Map<string, number>([[hexKey(from), 0]]);
  let kenar = [from];
  for (let d = 1; kenar.length; d++) {
    const next: Offset[] = [];
    for (const h of kenar) for (const n of neighbors(h, size)) {
      const k = hexKey(n);
      if (out.has(k) || kapali.has(k) || duvar?.has(k)) continue;
      out.set(k, d); next.push(n);
    }
    kenar = next;
  }
  return out;
}

const kesilir = (duvar: Set<string>, a: Offset, b: Offset): boolean => line(a, b).slice(1, -1).some((h) => duvar.has(hexKey(h))) || line(b, a).slice(1, -1).some((h) => duvar.has(hexKey(h)));

export interface DuvarSonucu { deger: number; ayrilan: string[]; kalan: string[] }
/** Yolun değeri (geometriyle) ya da null: kimseyi ayırmıyor, bossa hedef bırakmıyor, bossu/dostunu kapatıyor ya da yaratığa değiyor. */
export function duvarDegeri(state: BattleState, actor: Combatant, path: Offset[], h: Yardim): DuvarSonucu | null {
  if (!state.map || !actor.pos) return null;
  const foes = h.foes.filter((f) => f.pos && f.hp > 0);
  if (foes.length < 2) return null;
  const z = zeminOf(state, actor, foes);
  const duvar = new Set(path.map(hexKey));
  if (path.some((x) => z.dolu.has(hexKey(x)))) return null;
  const kesik = new Set(foes.filter((f) => kesilir(duvar, f.pos as Offset, actor.pos as Offset)).map((f) => f.id));
  const kalan = foes.filter((f) => z.hat.has(f.id) && !kesik.has(f.id)).map((f) => f.id);
  if (!kalan.length || !kesik.size) return null;
  const uzak = yayil(state, actor.pos, z.kapali, duvar);
  if (uzak.size < Math.min(z.uzak.size, D.enAzAlanFt2 / ((state.hexFeet ?? 5) ** 2 * 0.866))) return null;
  if (z.dostlar.some((c) => z.uzak.has(hexKey(c.pos as Offset)) && !uzak.has(hexKey(c.pos as Offset)))) return null;
  let deger = 0;
  const ayrilan: string[] = [];
  for (const f of foes) {
    if (!kesik.has(f.id)) continue;
    const k = hexKey(f.pos as Offset);
    const once = z.uzak.get(k), sonra = uzak.get(k);
    const kapandi = sonra === undefined;
    const dolas = kapandi || once === undefined || sonra - once >= speedHexes(f, state);
    let pay = 0;
    if (menzilli(f)) { if (z.hat.has(f.id)) pay = kapandi ? D.kapali : dolas ? D.dolas : D.hatKesik; }
    else if (once !== undefined) pay = kapandi ? D.kapali : dolas ? D.dolas : D.yakinDolas * Math.min(1, (sonra - once) / Math.max(1, speedHexes(f, state)));
    const dostlar = z.dostHat.get(f.id) ?? [];
    if (dostlar.length && dostlar.every((id) => kesilir(duvar, (state.combatants[id] as Combatant).pos as Offset, f.pos as Offset))) pay += D.dostsuz;
    if (pay > 0) { deger += pay * h.threat(f); ayrilan.push(f.id); }
  }
  return ayrilan.length ? { deger: deger * D.tehditKati, ayrilan, kalan } : null;
}

/** Komut bir panelli duvarsa değeri (dayanımla), değilse null; kötü yer 0. */
export function duvarKomutDegeri(state: BattleState, actor: Combatant, spell: Spell | undefined, cmd: Command, h: Yardim): number | null {
  if (cmd.type !== 'cast_spell' || !spell || !duvarBuyusu(state, spell)) return null;
  return cmd.targetHexes?.length ? (duvarDegeri(state, actor, cmd.targetHexes, h)?.deger ?? 0) * (D.dayanim[spell.id] ?? 0.5) : 0;
}

/** Halkanın uygun altıgenlerinden kesintisiz parçalar (halka tamamsa tek parça, kapalı). */
function parcalar(loop: Offset[], ok: (h: Offset) => boolean): Offset[][] {
  const i0 = loop.findIndex((h) => !ok(h));
  if (i0 < 0) return loop.length ? [loop] : [];
  const out: Offset[][] = [];
  let cur: Offset[] = [];
  for (let i = 1; i <= loop.length; i++) {
    const h = loop[(i0 + i) % loop.length] as Offset;
    if (ok(h)) cur.push(h);
    else { if (cur.length) out.push(cur); cur = []; }
  }
  return out;
}

/** Aday yollar: düşmanların çevresinde halkalar (harita kenarı ve engel halkayı kapatır), bossun çevresinde kayan yaylar. */
export function duvarYollari(state: BattleState, actor: Combatant, max: number, rangeFt: number, foes: Combatant[]): Offset[][] {
  if (!state.map || !actor.pos) return [];
  const me = actor.pos;
  const size = sizeOf(state);
  const z = zeminOf(state, actor, foes);
  const menzil = hexesWithin(rangeFt, state);
  const ok = (h: Offset) => isInside(h, size) && !z.dolu.has(hexKey(h)) && distance(me, h) <= menzil;
  const out: Offset[][] = [];
  for (const f of foes) for (const ft of D.halkaFt) {
    const r = Math.max(1, Math.ceil(ft / (state.hexFeet ?? 5)));
    for (const p of parcalar(ring(f.pos as Offset, r), ok)) if (p.length <= max) out.push(p);
  }
  const uzaklik = [...new Set(foes.map((f) => distance(me, f.pos as Offset)))].sort((a, b) => a - b);
  const yaricap = new Set<number>();
  uzaklik.forEach((d, i) => { const n = uzaklik[i + 1]; if (n !== undefined && n - d >= 2) yaricap.add(Math.floor((d + n) / 2)); yaricap.add(d - 1); yaricap.add(d + 1); });
  const adim = Math.max(1, Math.floor(max / D.yayAdim));
  for (const r of [...yaricap].filter((x) => x >= 2 && x <= menzil).slice(0, D.yaricapEnCok)) {
    for (const p of parcalar(ring(me, r), ok)) {
      if (p.length <= max) { out.push(p); continue; }
      for (let i = 0; i + max <= p.length; i += adim) out.push(p.slice(i, i + max));
    }
  }
  return out.filter((p) => p.length >= 2);
}

/** İlk altıgen görüşte olacak sıra (ters ya da kapalı halkada döndürülmüş); yoksa null. */
function sirala(state: BattleState, actor: Combatant, spell: Spell, max: number, path: Offset[]): Offset[] | null {
  const rules = mechanicsAt(state, spell).pathRules;
  const kapali = path.length > 2 && distance(path[0] as Offset, path[path.length - 1] as Offset) === 1;
  const aday = [path, [...path].reverse()];
  if (kapali) for (let i = 1; i < path.length; i++) aday.push([...path.slice(i), ...path.slice(0, i)]);
  return aday.find((p) => pathProblem(state, actor, spell, p, max, rules) === null) ?? null;
}

const duvarCache = new WeakMap<BattleState, Map<string, Array<{ cmd: Command; deger: number }>>>();
/**
 * Duvar adayları (değer sırasıyla, en çok `sonuc`). `dene` motorun kuru çalıştırması; sonuç durumunda boss en az bir düşmanı gerçekten
 * hedefleyebilmeli ve kimse itilmemeli (Time Stop'u bozmaz).
 */
export function duvarAdaylari(state: BattleState, actor: Combatant, spells: Spell[], h: Yardim, dene: (cmd: Command) => { ok: boolean; state?: BattleState; events?: ReadonlyArray<{ type: string }> }): Array<{ cmd: Command; deger: number }> {
  if (!boss172(state, actor) || !state.map || !actor.pos || actor.concentration || actor.economy.action) return [];
  const walls = spells.filter((s) => duvarBuyusu(state, s) && !konsSakli(state, actor, spells, s));
  const foes = h.foes.filter((f) => f.pos && f.hp > 0);
  if (!walls.length || foes.length < 2) return [];
  let m = duvarCache.get(state);
  if (!m) { m = new Map(); duvarCache.set(state, m); }
  const key = `${actor.id}|${actor.pos.col},${actor.pos.row}|${walls.map((w) => w.id).join()}`;
  const hit = m.get(key);
  if (hit) return hit;
  const out: Array<{ cmd: Command; deger: number }> = [];
  const yollar = new Map<string, Array<{ p: Offset[]; v: number }>>();
  for (const s of walls) {
    const max = wallPathOf(mechanicsAt(state, s), state) as number;
    const yk = `${max}|${s.rangeFt}`;
    let list = yollar.get(yk);
    if (!list) {
      list = duvarYollari(state, actor, max, s.rangeFt, foes).map((p) => ({ p, v: duvarDegeri(state, actor, p, h)?.deger ?? 0 })).filter((x) => x.v > 0)
        .sort((a, b) => b.v - a.v || a.p.length - b.p.length || cmpCode(hexKey(a.p[0] as Offset), hexKey(b.p[0] as Offset)));
      yollar.set(yk, list);
    }
    let kaldi = D.aday;
    for (const { p, v } of list) {
      if (kaldi <= 0) break;
      const path = sirala(state, actor, s, max, p);
      if (!path) continue;
      kaldi--;
      const cmd: Command = { type: 'cast_spell', actorId: actor.id, spellName: s.name, targetHex: path[0] as Offset, targetHexes: path, choice: 'far' };
      const r = dene(cmd);
      if (!r.ok || !r.state || r.events?.some((e) => e.type === 'pushed' || e.type === 'save_resolved')) continue;
      const ben = r.state.combatants[actor.id];
      if (!ben || !foes.some((f) => { const t = r.state?.combatants[f.id]; return !!t && hedefler(r.state as BattleState, ben, t); })) continue;
      out.push({ cmd, deger: v * (D.dayanim[s.id] ?? 0.5) });
      break;
    }
  }
  out.sort((a, b) => b.deger - a.deger);
  const res = out.slice(0, D.sonuc);
  m.set(key, res);
  return res;
}

/** Duvarın ardında takılı mı: art arda `takilma` tur hasar veremedi ve şimdi de kimseyi hedefleyemiyor. */
export const takildi = (state: BattleState, actor: Combatant, foes: Combatant[]): boolean =>
  boss172(state, actor) && (actor.duvarBos?.n ?? 0) >= Y172.takilma && !foes.some((f) => f.pos && hedefler(state, actor, f));
