/**
 * Görev YZ-GIZLI (kural sürümü 191+; yalnız karar, saf). Dört parça; komutu `ai.ts` sırasına göre sorar:
 * - `aramaAdimi` (iki taraf, boss ve kâğıt dahil): vurulabilecek görünür düşman yokken gizleneni son görüldüğü yerde arar: orayı
 *   görebileceği (yakın dövüşçü: yanına) yere yürür, Ara eylemini yapar; yetişemiyorsa koşar. Bilinen yer yoksa gizlenmeye elverişli,
 *   henüz bakılmamış en yakın yere bakar. INT'i `zekaPuani` ve altında olan yalnız yürür. Gerçek konum okunmaz: bilinen yalnız
 *   `Combatant.gizliIz` (`gizliIz.ts`) ve yerini açık eden etkiler (`knowsWhere`).
 * - `gizlenAdimi` (iki taraf): bonus eylemle gizlenebilen, bu tur saldırmış yaratık kalan hareketiyle sipere çekilip gizlenir; tercihen
 *   oradan yeniden atış yapabileceği yere. Fırsat saldırısı doğuracaksa çekilmez.
 *   Düşman zorluğu Kolay ise düşman tarafı gizlenmez (kullanıcı kararı); arama ve siperli yer kalır.
 * - `siperYeri` (yalnız düşman tarafı): menzilli saldırıdan önce isabet olasılığı düşmeyen, siperi daha çok olan yere geçer.
 * Son ikisi boss ve kâğıt düşmanda yok (`bossMu`).
 */
import data from '../../../data/yapay-zeka.json';
import { hexKey, neighbors, type Offset } from '../../rules/hex';
import { adjacentFt, hexesWithin, hexToFt } from '../../rules/hexScale';
import { cmpCode } from '../../rules/order';
import { bossEfsanevi } from '../boss';
import { controlledMountOf } from '../binekMb2';
import { isTargetable } from '../common';
import { araziSiperi, lineOfFire, type LineOfFire } from '../cover';
import { sheetFoe } from '../create';
import { bonusOptionsOf } from '../economy';
import { isAirborne } from '../flight';
import { canSee } from '../maprules';
import { terrainAt } from '../movement';
import { speedHexes } from '../reduce';
import { hiddenFromTruesight, knowsWhere } from '../sight';
import { gizlenBaglami, hideCheck, hideSpot } from '../stealth';
import type { BattleEvent, BattleState, Combatant, Command } from '../types';
import { yzGizliOn } from '../yzGizliSurum';
import { yzKaranlikOn } from '../yzKaranlikSurum';
import { difficultyOf } from './evaluate';
import { attackClassP } from './preview';

const G = data.yz191;
type Yer = { to: Offset; cost: number; kind: 'move' | 'jump'; toFt?: number };
/** `ai.ts`'in ortak yardımcıları (döngüsel içe aktarma yok). */
export interface GizliAraclari {
  dene: (s: BattleState, a: Combatant, c: Command) => { ok: boolean; events?: BattleEvent[] };
  konumda: (s: BattleState, a: Combatant, to: Offset) => BattleState;
  yerler: (s: BattleState, a: Combatant) => Yer[];
  /** Sıradaki ilk geçerli yürüyüş. */
  yuru: (s: BattleState, a: Combatant, sira: Yer[]) => Command | null;
  /** Fırsat saldırısı doğuracaksa önce bonus eylemle Disengage. */
  koru: (s: BattleState, a: Combatant, c: Command | null) => Command | null;
  aralik: (s: BattleState, a: Combatant, at: Offset, f: Combatant) => number;
  risk: (s: BattleState, a: Combatant, at: Offset) => number;
  /** Yanına yürüyüş maliyeti alanı. */
  yol: (s: BattleState, a: Combatant, hedef: Combatant[]) => (h: Offset) => number;
  /** Zar ifadesinin ortalaması. */
  ort: (d: string | undefined) => number;
  menzilli: (c: Command, s: BattleState, a: Combatant) => boolean;
}
const GUVENLI = 50;

const bossMu = (s: BattleState, a: Combatant): boolean => sheetFoe(a) || !!a.bossProfil || !!bossEfsanevi(s, a);
const yurur = (s: BattleState, a: Combatant): boolean => a.movementUsed < speedHexes(a, s);
/** Menzilli ya da büyücü mü: en iyi atışı en iyi yakın vuruşundan kötü değil. */
export function uzakci(a: Combatant, x: Pick<GizliAraclari, 'ort'>): boolean {
  const hepsi = [...a.weaponOptions.map((o) => ({ r: !!o.ranged || !!o.spell, n: x.ort(o.damage) })), ...a.attacks.filter((t) => !t.area).map((t) => ({ r: t.ranged, n: x.ort(t.damageDice) }))];
  const en = (r: boolean) => Math.max(0, ...hepsi.filter((h) => h.r === r).map((h) => h.n));
  return en(true) > 0 && en(true) >= en(false);
}

/** Silahlarının ve saldırılarının en uzun normal menzili (ft; yoksa 0). */
export const menzilOf = (a: Combatant): number => Math.max(0, ...a.weaponOptions.filter((o) => o.ranged).map((o) => o.range?.[0] ?? 0), ...a.attacks.filter((t) => t.ranged).map((t) => t.range?.[0] ?? 0));

/** `actor`'ın göremediği, gizlenmiş karşı taraf. */
export function gizliler(s: BattleState, actor: Combatant): Combatant[] {
  const other = actor.side === 'enemies' ? 'party' : 'enemies';
  return Object.values(s.combatants).filter((c) => c.side === other && !!c.hidden && c.hp > 0 && !!c.pos && !c.asleep && !c.unaware && !c.civilian && isTargetable(c)
    && !c.summon?.intangible && hiddenFromTruesight(s, actor, c));
}

/** Arama turunun sıradaki adımı (yoksa null). `foes`: gördüğü ama bu tur vuramadığı düşmanlar; onlardan biri daha yakınsa aranmaz. */
export function aramaAdimi(s: BattleState, actor: Combatant, foes: Combatant[], x: GizliAraclari): Command | null {
  if (!yzGizliOn(s) || !s.map || !actor.pos || actor.civilian) return null;
  const gizli = gizliler(s, actor);
  if (!gizli.length) return null;
  const pos = actor.pos, actorId = actor.id;
  // Bilinen yer: hedefin kendisi değil, orada duran bir gölgesi (kimliği ayrı: gerçek konumla önbellek karışmaz).
  const golge = (c: Combatant, h: Offset): Combatant => ({ ...c, id: `iz:${c.id}`, pos: h, hidden: null, altitudeFt: 0, riding: undefined });
  const hedef = gizli.flatMap((c) => { const h = knowsWhere(s, actor, c) ? c.pos : c.gizliIz?.yer; return h ? [golge(c, h)] : []; })
    .sort((a, b) => x.aralik(s, actor, pos, a) - x.aralik(s, actor, pos, b) || cmpCode(a.id, b.id))[0];
  if (foes.length && (!hedef || foes.some((f) => x.aralik(s, actor, pos, f) <= x.aralik(s, actor, pos, hedef)))) return null;
  const zeki = actor.modifiers.int > Math.floor((G.zekaPuani - 10) / 2);
  const ara: Command = { type: 'search', actorId };
  const arar = zeki && !actor.economy.action && x.dene(s, actor, ara).ok;
  const bakilan = gizli.flatMap((c) => c.gizliIz?.bakilan ?? []);
  const kesik = (from: Offset, h: Combatant): boolean => lineOfFire(s, { ...actor, pos: from }, h).blocked;
  const yerler = yurur(s, actor) ? x.yerler(s, actor).sort((a, b) => a.cost - b.cost) : [];
  const git = (l: Yer[]): Command | null => x.koru(s, actor, x.yuru(s, actor, l));
  /** `uygun` ilk `n` güvenli yerden motorun kabul ettiği ilki. */
  const ilk = (l: Yer[], uygun: (h: Offset) => boolean, n = 6): Command | null => {
    const secilen: Yer[] = [];
    for (const y of l) { if (uygun(y.to) && x.risk(s, actor, y.to) < GUVENLI) secilen.push(y); if (secilen.length >= n) break; }
    return git(secilen);
  };

  // Binici yürümez: kontrollü bineği daha yürüyebiliyorsa önce o yaklaştırır (`ai.ts` `controlledMountStep`).
  const binek = controlledMountOf(s, actor);
  if (binek && hedef && yurur(s, binek) && kesik(pos, hedef)) return null;
  if (hedef) {
    // Menzilli yaratığa oraya bir açı yeter; o açıdan bir tur bakıp bulamadıysa o da yanına gider.
    const bakis = uzakci(actor, x) ? new Set(bakilan.map(hexKey)) : null;
    const yeter = (h: Offset): boolean => ((bakis && !bakis.has(hexKey(h))) || adjacentFt(x.aralik(s, actor, h, hedef), s)) && !kesik(h, hedef);
    const vardi = yeter(pos);
    if (!vardi && yerler.length) {
      const orada = ilk(yerler, yeter);
      if (orada) return orada;
      const alan = x.yol(s, actor, [hedef]);
      const olcu = Number.isFinite(alan(pos)) ? alan : (h: Offset) => x.aralik(s, actor, h, hedef);
      const simdi = olcu(pos);
      const ileri = ilk(yerler.map((y) => ({ y, n: olcu(y.to) })).filter((o) => o.n < simdi).sort((a, b) => a.n - b.n || a.y.cost - b.y.cost).map((o) => o.y), () => true);
      if (ileri) return ileri;
    }
    if (arar && !kesik(pos, hedef)) return ara;
    // Yürüyüşü bitti, orası daha görünmüyor: eylemiyle koşar.
    const kos: Command = { type: 'dash', actorId };
    if (!vardi && !actor.economy.action && actor.movementUsed > 0 && !yurur(s, actor) && x.dene(s, actor, kos).ok) return kos;
    if (vardi && actor.movementUsed > 0) return null;
  }
  if (foes.length || actor.economy.action) return null;
  if (actor.movementUsed === 0 && yerler.length) {
    const uzak = hexesWithin(G.bakilanFt, s);
    const yakinlik = (h: Offset): number => bakilan.reduce((n, b) => Math.min(n, x.aralik(s, actor, h, { ...actor, id: 'iz:', pos: b, size: 'M' })), Infinity);
    const [ornek] = gizli as [Combatant];
    const elverisli = (h: Offset): boolean => yakinlik(h) > uzak && (hideSpot(s, h) !== null || kesik(pos, golge(ornek, h)));
    const git1 = ilk(yerler, elverisli) ?? ilk(yerler.map((y) => ({ y, n: yakinlik(y.to) })).sort((a, b) => (a.n === b.n ? b.y.cost - a.y.cost : b.n - a.n)).map((o) => o.y), () => true);
    if (git1) return git1;
  }
  if (arar) return ara;
  const kacin: Command = { type: 'dodge', actorId };
  return actor.movementUsed === 0 && x.dene(s, actor, kacin).ok ? kacin : null;
}

/** Ara eylemiyle bulduğu düşmana kalan hareketiyle yanaşır (yakın dövüşçü; bonus eylemi ve sonraki tur için). */
export function bulduYaklas(s: BattleState, actor: Combatant, foes: Combatant[], x: GizliAraclari): Command | null {
  if (!yzGizliOn(s) || !actor.economy.aradi || !actor.pos || !yurur(s, actor) || uzakci(actor, x)) return null;
  const yaninda = (h: Offset): boolean => foes.some((f) => f.pos && adjacentFt(x.aralik(s, actor, h, f), s));
  if (yaninda(actor.pos)) return null;
  return x.koru(s, actor, x.yuru(s, actor, x.yerler(s, actor).filter((y) => yaninda(y.to) && x.risk(s, actor, y.to) < GUVENLI).sort((a, b) => a.cost - b.cost).slice(0, 6)));
}

const firsatli = (r: { events?: BattleEvent[] }): boolean => !!r.events?.some((e) => e.type === 'attack_resolved' && e.opportunity);

/**
 * Bonus eylemle gizlenebilen yaratığın çekilip gizlenmesi. `yarali`: eylemi dururken, vuramayacağı turda (`ai.ts` sorar) ve canı
 * `yaraliCan` oranının altındaysa; bonus eylemi gitmişse yalnız o zaman eylemiyle gizlenir.
 */
export function gizlenAdimi(s: BattleState, actor: Combatant, foes: Combatant[], x: GizliAraclari, yarali = false): Command | null {
  if (!yzGizliOn(s) || !s.map || !actor.pos || actor.hidden || actor.civilian || !foes.length || !bonusOptionsOf(actor).includes('hide') || bossMu(s, actor)
    || (actor.side === 'enemies' && difficultyOf(s, 'enemies') === 'kolay')) return null;
  if (yarali ? actor.economy.action || actor.hp > actor.maxHp * G.yaraliCan : !actor.economy.action || !actor.economy.lastTargetId) return null;
  const bonus = !actor.economy.bonus;
  if (!bonus && !yarali) return null;
  const hide: Command = { type: 'hide', actorId: actor.id, ...(bonus ? { bonus: true } : {}) };
  const b = gizlenBaglami(s, actor, true);
  if (hideCheck(s, actor, actor.pos, b).ok) return x.dene(s, actor, hide).ok ? hide : null;
  if (!yurur(s, actor)) return null;
  const menzil = menzilOf(actor);
  const atis = (h: Offset): boolean => menzil > 0 && foes.some((f) => f.pos && hexToFt(x.aralik(s, actor, h, f), s) <= menzil && !lineOfFire(s, { ...actor, pos: h }, f).blocked);
  const sira: Yer[] = [];
  let n = 0;
  for (const y of x.yerler(s, actor).sort((p, q) => p.cost - q.cost)) {
    if (y.kind !== 'move' || x.risk(s, actor, y.to) >= GUVENLI) continue;
    if (++n > G.gizlenAday) break;
    if (!hideCheck(s, actor, y.to, b).ok) continue;
    if (!menzil || atis(y.to)) { sira.unshift(y); break; }
    if (!sira.length) sira.push(y);
  }
  const git = x.yuru(s, actor, sira);
  return git && !firsatli(x.dene(s, actor, git)) ? git : null;
}

/** Komutun bu durumdaki saldırı zarlarının toplam isabet olasılığı; saldırı zarı yoksa null. */
function isabet(events: readonly BattleEvent[] | undefined, actorId: string): number | null {
  let p: number | null = null;
  for (const e of events ?? []) if (e.type === 'attack_resolved' && e.actorId === actorId) p = (p ?? 0) + 1 - attackClassP(e.total - e.natural, e.targetAc, e.mode, 20, !!e.autoMiss).miss;
  return p;
}

/** Menzilli düşmanın `now` saldırısından önce geçeceği, isabeti düşürmeyen daha siperli yer. */
export function siperYeri(s: BattleState, actor: Combatant, now: Command, gorunen: () => Combatant[], x: GizliAraclari): Command | null {
  if (!yzGizliOn(s) || !s.map || !actor.pos || actor.side !== 'enemies' || actor.civilian || actor.hidden || actor.economy.action || (actor.turIzi?.length ?? 0) >= 2
    || !yurur(s, actor) || isAirborne(actor) || !x.menzilli(now, s, actor) || bossMu(s, actor)) return null;
  const karsi = gorunen().filter((f) => f.pos);
  const yakin = (h: Offset): number => Math.min(...karsi.map((f) => x.aralik(s, actor, h, f)));
  const d0 = yakin(actor.pos);
  if (!karsi.length || adjacentFt(d0, s)) return null;
  const hat = new Map<string, LineOfFire>();
  const siper = (h: Offset): number => karsi.reduce((n, f) => { const l = araziSiperi(s, f, { ...actor, pos: h }, hat); return n + (l.blocked ? 5 : l.cover); }, 0);
  const s0 = siper(actor.pos);
  if (s0 >= 5 * karsi.length) return null;
  const vurus = x.dene(s, actor, now).events, p0 = isabet(vurus, actor.id);
  if (p0 === null) return null;
  // YZ-KARANLIK (194+): karanlıkta hedefini göremeyeceği yere geçmez (orada kendi kararı artık o hedefe atmaz, atışı yanıyordu).
  const hedefler = yzKaranlikOn(s) ? karsi.filter((f) => vurus?.some((e) => e.type === 'attack_resolved' && e.actorId === actor.id && e.targetId === f.id)) : [];
  const size = { cols: s.map.tiles[0]?.length ?? 0, rows: s.map.tiles.length };
  const verir = (h: Offset): boolean => { const t = terrainAt(s, h); return t.cover > 0 || !!t.blocksSight; };
  const enYakin = Math.min(d0, hexesWithin(G.siperYakinFt, s));
  const aday = x.yerler(s, actor).filter((y) => y.kind === 'move' && (verir(y.to) || neighbors(y.to, size).some(verir)) && yakin(y.to) >= enYakin)
    .sort((a, b) => a.cost - b.cost).slice(0, G.siperAday)
    .map((y) => ({ y, n: siper(y.to) })).filter((o) => o.n > s0).sort((a, b) => b.n - a.n || a.y.cost - b.y.cost).slice(0, G.siperDene);
  for (const { y } of aday) {
    if (x.risk(s, actor, y.to) >= GUVENLI) continue;
    const orada = x.konumda(s, actor, y.to);
    if (hedefler.some((f) => !canSee(orada, orada.combatants[actor.id] as Combatant, f))) continue;
    const p = isabet(x.dene(orada, orada.combatants[actor.id] as Combatant, now).events, actor.id);
    if (p === null || p < p0 - 1e-9) continue;
    const git = x.yuru(s, actor, [y]);
    if (git && !firsatli(x.dene(s, actor, git))) return git;
  }
  return null;
}
