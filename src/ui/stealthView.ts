/**
 * Gizlenmenin haritada görünmesi (Adım 10d). Tek cihazda "perde": sırası gelen kim ise ekran
 * onun gözünden çizilir. Oyuncu turunda ekran oyuncunundur (düşmanın gizli jetonu görünmez);
 * düşman ya da masum turunda ve kurulumda ekran GM'indir (oyuncunun gizli jetonu, GM
 * "gizli jetonları göster" anahtarını açmadıkça görünmez). Kendi tarafının gizli jetonu
 * zemine uygun örtü, kapalı göz ve "Gizli (DC n)" etiketiyle yarı saydam çizilir.
 */
import { shownTerrainName } from '../battle/hiddenObjects';
import { t } from '../i18n';
import { sameHex, type Offset } from '../rules/hex';
import { economyBlock, preferBonus } from '../battle/economy';
import { stuckInBog } from '../battle/maprules';
import { gizlenBaglami, HIDE_DC, hareketIfsasi, hareketYolu, hideCheck, hideRulesOf, hideSpot, hideSpotBonus, type HareketIfsasi } from '../battle/stealth';
import { siperGizlenOn } from '../battle/siperGizlenSurum';
import { lineOfFire } from '../battle/cover';
import { knowsWhere } from '../battle/sight';
import { dimLightOn, hasDarkness, isUnlit, lightLevelAt, nightStealth } from '../battle/maprules';
import { ceilingFt } from '../battle/altitude';
import { TERRAIN } from '../map/terrain';
import type { HideCover } from '../map/maps';
import { terrainAt } from '../battle/movement';
import type { BattleEvent, BattleState, Combatant, Command } from '../battle';

export type Viewer = 'party' | 'gm';
export type TokenView = 'normal' | 'hidden-own' | 'hidden-shown' | 'invisible';
export type { HideCover };

/** Ekranın kimin gözünden çizildiği: oyuncu karakterinin turunda oyuncu, yoksa GM. */
export function viewerOf(state: BattleState): Viewer {
  const id = state.order[state.turnIndex];
  const c = id ? state.combatants[id] : undefined;
  return state.status === 'active' && c && c.side === 'party' && !c.civilian ? 'party' : 'gm';
}

/** Jeton bu ekranda nasıl çizilir. */
export function tokenView(state: BattleState, c: Combatant, showHiddenToGm: boolean): TokenView {
  if (!c.hidden) return 'normal';
  const viewer = viewerOf(state);
  const own = viewer === 'party' ? c.side === 'party' : c.side === 'enemies' || c.civilian;
  if (own) return 'hidden-own';
  return viewer === 'gm' && showHiddenToGm ? 'hidden-shown' : 'invisible';
}

/** Gizlenen jetonun örtüsü (veri: `data/stealth.json` ve haritanın `hide.cover` alanı); bilinmiyorsa gölge. */
export function hideCover(state: BattleState, at: Offset): HideCover {
  const spot = hideSpot(state, at);
  const covers = hideRulesOf(state).cover;
  return (spot && covers[spot.char]) || covers[terrainAt(state, at).char] || 'shadow';
}

/** Sırası gelen savaşçının bu tur gizlenebileceği altıgenler: kendi altıgeni ve yürüyebildikleri. */
export function hideSpots(state: BattleState, actor: Combatant | undefined, reachable: Iterable<string>): Offset[] {
  return hideZones(state, actor, reachable, false).filter((z) => z.ok).map((z) => z.hex);
}

/**
 * Saklanma bölgeleri (Görev K): haritanın gizlenme yerleri, bu savaşçı için sınıflı. `ok`: bu tur ulaşılabilir ve
 * yanında onu gören düşman yok (vurgulu); öteki yerler (uzak ya da düşmanın gözü önünde) `all` ise soluk.
 * Görev SIPER-GIZLEN (188+): yer, onu gören her düşmana göre siperde ya da hiçbirinin görmediği altıgen (`hideCheck`).
 */
export function hideZones(state: BattleState, actor: Combatant | undefined, reachable: Iterable<string>, all: boolean): Array<{ hex: Offset; ok: boolean }> {
  if (!actor?.pos || actor.hidden || !state.map) return [];
  const near = new Set([`${actor.pos.col},${actor.pos.row}`, ...reachable]);
  const out: Array<{ hex: Offset; ok: boolean }> = [];
  const v188 = siperGizlenOn(state);
  const b = gizlenBaglami(state, actor, v188);
  state.map.tiles.forEach((line, row) => [...line].forEach((_, col) => {
    const hex = { col, row };
    const key = `${col},${row}`;
    if (!all && !near.has(key)) return;
    if (!v188 && hideSpot(state, hex) === null) return;
    const check = v188 || near.has(key) ? hideCheck(state, actor, hex, b) : null;
    if (v188 && !check?.spot) return;
    const ok = near.has(key) && !!check?.ok;
    if (ok || all) out.push({ hex, ok });
  }));
  return out;
}

/** 188+ gizlenme satırı (yoksa null): gizli değilken yer şartı ve nedeni, gizliyken bu altıgende dursa ne olacağı. */
function siperGizlenSatiri(state: BattleState, actor: Combatant | undefined, at: Offset): string | null {
  const V = t().view;
  const zemin = (ch: string) => (TERRAIN[ch]?.name ?? ch).toLocaleLowerCase();
  if (!actor?.pos) {
    // Savaşçısı bilinmeyen soru (kurulum): siper kime göre olduğuna bağlı, yalnız üstünde durulan gizlenme zemini söylenir.
    const yer = hideSpot(state, at);
    return yer && !yer.adjacent ? V.hideYes(zemin(yer.char), yer.bonus) : null;
  }
  const b = gizlenBaglami(state, actor, true);
  const adi = (id: string | null) => state.combatants[id ?? '']?.name ?? '';
  if (actor.hidden) {
    const f = sameHex(actor.pos, at) ? null : hareketIfsasi(state, { ...actor, pos: at }, [at], b);
    return f ? V.revealHere(V.revealWhy[f.neden](adi(f.id))) : V.stayHidden;
  }
  const c = hideCheck(state, actor, at, b);
  if (c.reason === 'adjacentEnemy') return V.hideNo(V.hideAdjacent(adi(c.adjacentId)));
  if (c.reason === 'exposed') return V.hideNo(V.hideExposed(adi(c.exposedTo)));
  if (!c.spot) return V.hideNo(V.hideNoStand(shownTerrainName(state, at)));
  const what = c.spot.tur === 'zemin' ? zemin(c.spot.char) : V.hideWhat[c.spot.tur ?? 'siper'];
  return [V.hideYes(what, c.spot.bonus), c.advantage ? V.hideDark : '', c.watcher && c.dc > HIDE_DC ? V.hideWatch(c.dc, adi(c.watcher.id)) : ''].filter(Boolean).join(' · ');
}

/** Bilgi kutusundaki gizlenme satırı: "Saklanılabilir: evet (çalılık +2)" ya da "hayır (neden)"; gece ve gözcü notu. */
export function hideInfo(state: BattleState, actor: Combatant | undefined, at: Offset): string {
  const V = t().view;
  const spot = hideSpot(state, at);
  const parts: string[] = [];
  if (siperGizlenOn(state)) {
    const satir = siperGizlenSatiri(state, actor, at);
    if (satir) parts.push(satir);
  } else if (!spot) {
    parts.push(V.hideNo(V.hideNoCover(shownTerrainName(state, at))));
  } else {
    const what = spot.adjacent ? V.hideBehind(TERRAIN[spot.char]?.name ?? spot.char) : (TERRAIN[spot.char]?.name ?? spot.char);
    const check = actor?.pos && !actor.hidden ? hideCheck(state, actor, at) : null;
    if (check?.reason === 'adjacentEnemy') parts.push(V.hideNo(V.hideAdjacent(state.combatants[check.adjacentId ?? '']?.name ?? '')));
    else {
      parts.push(V.hideYes(what.toLocaleLowerCase(), spot.bonus));
      if (check?.advantage) parts.push(V.hideDark);
      if (check?.watcher && check.dc > HIDE_DC) parts.push(V.hideWatch(check.dc, state.combatants[check.watcher.id]?.name ?? ''));
    }
  }
  // Kuyruk K67a (sürüm 51): karanlık ya da gece haritasında altıgenin ışık seviyesi.
  if (dimLightOn(state) && hasDarkness(state)) parts.push(V.lightLevel[lightLevelAt(state, at)] ?? '');
  else if (nightStealth(state) && isUnlit(state, at)) parts.push(V.unlit);
  // Kuyruk K68b (sürüm 52): iç mekânın tavanı.
  // Kuyruk K71a (sürüm 56+): altıgenin kendi tavanı (altıgen başına tavan).
  const ceil = ceilingFt(state, at);
  if (ceil !== null) parts.push(V.ceiling(ceil));
  return parts.join(' · ');
}

/**
 * Görev SIPER-GIZLEN: `actor` bu altıgende dursaydı hangi düşmana karşı siper alırdı (AC'ye giren siper, `lineOfFire`; araya giren
 * yaratık dahil): "siper: Goblin (yarım), Ork (3/4) · görmez: Kurt · açıkta: Dev". Yerini bilmediği gizli düşman yazılmaz.
 */
export function siperInfo(state: BattleState, actor: Combatant | undefined, at: Offset): string | null {
  if (!state.map || state.status !== 'active' || !actor?.pos || terrainAt(state, at).movement === 'blocked') return null;
  const V = t().view;
  const me = { ...actor, pos: at };
  const siper: string[] = [], gormez: string[] = [], acik: string[] = [];
  for (const w of Object.values(state.combatants)) {
    if (w.side === actor.side || w.civilian || w.hp <= 0 || !w.pos || w.offFloor || w.summon?.gone || (w.hidden && !knowsWhere(state, actor, w))) continue;
    const l = lineOfFire(state, w, me);
    if (l.blocked) gormez.push(w.name); else if (l.cover) siper.push(V.siperAdi(w.name, l.cover)); else acik.push(w.name);
  }
  const kisa = (xs: string[]) => xs.slice(0, 3).join(', ') + (xs.length > 3 ? ` +${xs.length - 3}` : '');
  if (!siper.length && !gormez.length) return acik.length ? V.siperYok : null;
  return [siper.length ? V.siperVar(kisa(siper)) : '', gormez.length ? V.siperGormez(kisa(gormez)) : '', acik.length ? V.siperAcik(kisa(acik)) : ''].filter(Boolean).join(' · ');
}

/**
 * Gizliyken yürüyüşün önizlemesi: bu yol bitince ortaya çıkar mı, kime (motorun denetimi `hareketIfsasi`). Yerini bilmediği gizli
 * düşman söylenmez. 187 ve altında (grupsuz haritada yürüyen hep ortaya çıkar) uyarı yok.
 */
export function yuruyusIfsasi(state: BattleState, cmd: Command, events: readonly BattleEvent[]): HareketIfsasi | null {
  const actor = cmd.type === 'move' ? state.combatants[cmd.actorId] : undefined;
  if (!actor?.hidden || !(siperGizlenOn(state) || state.groups?.length)) return null;
  const path = hareketYolu(actor, events);
  const son = path[path.length - 1];
  if (!son) return null;
  return hareketIfsasi(state, { ...actor, pos: son, ...(cmd.type === 'move' && cmd.toFt !== undefined ? { altitudeFt: cmd.toFt } : {}) }, path, gizlenBaglami(state, actor, true));
}

/** Gizlen düğmesi neden kapalı; açıksa null. */
export function hideBlockReason(state: BattleState, actor: Combatant): string | null {
  const V = t().view;
  if (!state.map || !actor.pos) return V.noHideMapless;
  if (actor.hidden) return V.alreadyHidden(actor.hidden.dc);
  if (stuckInBog(state, actor)) return V.stuck;
  if (siperGizlenOn(state)) {
    const c = hideCheck(state, actor, actor.pos, gizlenBaglami(state, actor, true));
    const adi = (id: string | null) => state.combatants[id ?? '']?.name ?? '';
    if (c.reason === 'adjacentEnemy') return V.hideNo(V.hideAdjacent(adi(c.adjacentId)));
    if (c.reason === 'exposed') return V.hideNo(V.hideExposed(adi(c.exposedTo)));
    // Yalnız yerini bilmediği gizli bir düşman engelliyorsa adı verilmez.
    if (!c.ok || !hideCheck(state, actor).ok) return V.hideNo(V.hideUnknown);
    return economyBlock(state, actor, { type: 'hide', actorId: actor.id, bonus: preferBonus(actor, 'hide') });
  }
  if (hideSpotBonus(state, actor.pos) === null) {
    return V.noHideHere(shownTerrainName(state, actor.pos));
  }
  const check = hideCheck(state, actor);
  if (check.reason === 'adjacentEnemy') return V.hideNo(V.hideAdjacent(state.combatants[check.adjacentId ?? '']?.name ?? ''));
  return economyBlock(state, actor, { type: 'hide', actorId: actor.id, bonus: preferBonus(actor, 'hide') });
}

/** Ortaya çıkma efektinin türü: yaprak (orman, çalılık) ya da toz. */
export function revealPuff(state: BattleState, at: Offset): 'leaves' | 'dust' {
  return hideCover(state, at) === 'leaves' ? 'leaves' : 'dust';
}
