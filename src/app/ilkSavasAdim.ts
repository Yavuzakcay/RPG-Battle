/**
 * Görev ILK-SAVAS: eğitimin saf adım mantığı. Adım olay günlüğünden bulunur (elle sayaç yok); oyuncu sırayı bozsa da (önce büyü,
 * sonra saldırı) takılmaz: yapılmış adım geçilir, bu tur yapılamayan adımda "Turu bitir" önerilir. İpucu yalnız metin anahtarı ve
 * parlayacak öğelerin CSS seçicisidir; komutu her zaman oyuncu verir.
 */
import { spells } from '../data';
import type { BattleEvent, BattleState, Combatant } from '../battle';
import { distance, type Offset } from '../rules/hex';

export type Adim = 'yuru' | 'saldir' | 'bitir' | 'buyu' | 'bonus' | 'bitir2' | 'serbest';
export const ADIMLAR: readonly Adim[] = ['yuru', 'saldir', 'bitir', 'buyu', 'bonus', 'bitir2', 'serbest'];

/** Eylemle yapılan büyü (`action_used.what` büyünün adı). */
const eylemBuyusu = (ad: string): boolean => spells.some((s) => s.name === ad && s.castingTime !== 'bonus');

/** Günlükten sıradaki adım: her adım bir öncekinin tamamlandığı olaydan sonra aranmaz (yalnız iki "turu bitir" sıraya bağlıdır). */
export function siradakiAdim(events: readonly BattleEvent[], id: string): Adim {
  const ilk = (f: (e: BattleEvent) => boolean, sonra = -1): number => events.findIndex((e, i) => i > sonra && f(e));
  const benim = (e: BattleEvent): boolean => 'actorId' in e && e.actorId === id;
  const bitti = (e: BattleEvent): boolean => e.type === 'turn_ended' && benim(e);
  const yuru = ilk((e) => e.type === 'moved' && benim(e));
  if (yuru < 0) return 'yuru';
  const saldir = ilk((e) => e.type === 'action_used' && benim(e) && (e.kind === 'attack' || (e.kind === 'action' && e.what === 'Attack')));
  if (saldir < 0) return 'saldir';
  const bitir = ilk(bitti, Math.max(yuru, saldir));
  if (bitir < 0) return 'bitir';
  const buyu = ilk((e) => e.type === 'action_used' && benim(e) && e.kind === 'action' && eylemBuyusu(e.what));
  if (buyu < 0) return 'buyu';
  const bonus = ilk((e) => e.type === 'action_used' && benim(e) && e.kind === 'bonus');
  if (bonus < 0) return 'bonus';
  return ilk(bitti, Math.max(bitir, buyu, bonus)) < 0 ? 'bitir2' : 'serbest';
}

/** Ekranın ipucuna yarayan hâli (MapBattle verir). */
export interface EgitimEkrani {
  mode: string; menuOpen: boolean; menuPage: string; portrait: boolean; sheetOpen: boolean;
  targetId: string | null; spellId: string | null;
  /** Yürünebilecek altıgenler (`hexKey`), yapılamama nedenleri (yoksa yapılabilir). */
  movable: ReadonlySet<string>; /** Şu anki kipte seçilebilen hedefler. */ secilebilir: ReadonlySet<string>; attackReason?: string; spellReason?: string;
}
export interface Ipucu {
  /** Metin anahtarı (`t().battle.egitim.ipucu`). */
  metin: 'yuru' | 'yaklas' | 'menu' | 'saldirDugme' | 'hedef' | 'vur' | 'bitir' | 'hakBitti' | 'buyuDugme' | 'buyuSec' | 'buyuHedef' | 'buyuYap'
    | 'bonusDugme' | 'bonusSec' | 'bonusHedef' | 'vazgec' | 'dusman' | 'serbest' | 'kazandin' | 'kaybettin';
  /** Parlayacak öğeler (CSS seçici; boşsa yok). */
  parla: string;
}

const parse = (k: string): Offset => { const [col, row] = k.split(',').map(Number); return { col: col ?? 0, row: row ?? 0 }; };
const ayakta = (c: Combatant): boolean => c.hp > 0 && !!c.pos;
export const enYakinDusman = (state: BattleState, ben: Combatant): Combatant | undefined => Object.values(state.combatants)
  .filter((c) => c.side !== ben.side && !c.civilian && ayakta(c))
  .sort((a, b) => distance(ben.pos as Offset, a.pos as Offset) - distance(ben.pos as Offset, b.pos as Offset))[0];

/** Önerilen varış: en yakın düşmana bitişik (yoksa ona en çok yaklaşan) yürünebilir altıgen; eşitlikte kahramana yakın olan. */
export function onerilenHex(state: BattleState, ben: Combatant, movable: ReadonlySet<string>): string | null {
  const foe = enYakinDusman(state, ben);
  if (!foe?.pos || !ben.pos) return null;
  const at = foe.pos, from = ben.pos;
  const simdi = distance(from, at);
  return [...movable].map((k) => ({ k, d: distance(parse(k), at), y: distance(from, parse(k)) })).filter((x) => x.d < simdi)
    .sort((a, b) => a.d - b.d || a.y - b.y || (a.k < b.k ? -1 : 1))[0]?.k ?? null;
}

const HEDEF_DUGMESI = '.bubble .choice:not(:has(button:disabled)) > button';
const jeton = (state: BattleState, ben: Combatant, secilebilir: ReadonlySet<string>): string => Object.values(state.combatants)
  .filter((c) => c.side !== ben.side && ayakta(c) && secilebilir.has(c.id)).map((c) => `circle.hit[data-id="${c.id}"]`).join(', ');

/** Şu anki adımda ne yapılacağı ve neyin parlayacağı. */
export function ipucuOf(state: BattleState, adim: Adim, id: string, ui: EgitimEkrani, onerilen: { buyu: string; bonus: string }): Ipucu {
  const ben = state.combatants[id];
  if (state.status === 'finished') return { metin: state.winner === 'party' ? 'kazandin' : 'kaybettin', parla: '' };
  if (!ben || state.order[state.turnIndex] !== id || ben.hp <= 0) return { metin: 'dusman', parla: '' };
  if (adim === 'serbest') return { metin: 'serbest', parla: '' };
  /** Menü kapalıysa önce o açılır (telefonda çekmece, masaüstünde kahramanın jetonu); alt sayfadaysa geri dönülür. */
  const dugme = (key: string, metin: Ipucu['metin']): Ipucu => {
    if (ui.mode !== 'idle') return { metin: 'vazgec', parla: ui.portrait ? '.pt-cancel' : '.bubble-cancel, .hud-hint > .hud-btn.small' };
    if (ui.portrait ? !ui.sheetOpen : !ui.menuOpen) return { metin: 'menu', parla: ui.portrait ? '.pt-handle' : `circle.hit[data-id="${id}"]` };
    return { metin, parla: ui.menuPage === 'top' ? `.radial-btn[data-eylem="${key}"]` : '[data-eylem="back"]' };
  };
  const hex = onerilenHex(state, ben, ui.movable);
  const altigen = `polygon[data-hex="${hex}"]`;
  const yer = (metin: 'yuru' | 'yaklas'): Ipucu | null => (hex === null ? null : ui.mode === 'idle' ? { metin, parla: altigen } : dugme('', metin));
  const bitir = (metin: 'bitir' | 'hakBitti'): Ipucu => dugme('end', metin);
  /** Büyü menüsünden bir büyü: düğme → sekme/büyü → hedef → yap. */
  const buyu = (key: string, m: { dugme: Ipucu['metin']; sec: Ipucu['metin']; hedef: Ipucu['metin'] }, hedef: string): Ipucu => {
    // Büyünün sekmesi kapalıysa sekme, açıksa (ya da tek sekme varken) büyünün satırı parlar; ikisi aynı anda görünmez.
    if (ui.mode === 'spells') return { metin: m.sec, parla: `.bubble [data-buyu="${key}"], .menu-tabs [data-seviye="${spells.find((s) => s.id === key)?.level ?? 0}"]:not(.on)` };
    if (ui.mode === 'spell' && ui.spellId) return ui.targetId ? { metin: 'buyuYap', parla: HEDEF_DUGMESI } : { metin: m.hedef, parla: hedef };
    return dugme('spell', m.dugme);
  };
  switch (adim) {
    case 'yuru': return yer('yuru') ?? bitir('hakBitti');
    case 'saldir':
      if (ui.mode === 'attack') return ui.targetId ? { metin: 'vur', parla: HEDEF_DUGMESI } : { metin: 'hedef', parla: jeton(state, ben, ui.secilebilir) };
      if (!ui.attackReason) return dugme('attack', 'saldirDugme');
      return (ben.economy.action ? null : yer('yaklas')) ?? bitir('hakBitti');
    case 'buyu':
      if (ui.mode !== 'spell' && ui.mode !== 'spells' && (ben.economy.action || ui.spellReason)) return bitir('hakBitti');
      return buyu(onerilen.buyu, { dugme: 'buyuDugme', sec: 'buyuSec', hedef: 'buyuHedef' }, jeton(state, ben, ui.secilebilir));
    case 'bonus':
      if (!(ben.spellSlots[0] ?? 0)) return { metin: 'serbest', parla: '' };
      if (ui.mode !== 'spell' && ui.mode !== 'spells' && (ben.economy.bonus || ui.spellReason)) return bitir('hakBitti');
      return buyu(onerilen.bonus, { dugme: 'bonusDugme', sec: 'bonusSec', hedef: 'bonusHedef' }, `circle.hit[data-id="${id}"]`);
    default: return bitir('bitir');
  }
}

