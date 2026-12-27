/**
 * Görev YOLDAS-DUDUK (215): savaşta yoldaş çağırma. SRD 5.2.1 Figurine of Wondrous Power kalıbı: Magic eylemi, 60 ft içinde görülen boş
 * yer. Çağrı altyapısı ortak: yaratık `summoned` ile sıraya sahibinin hemen ardına girer (`summon` bağı, `yoldas` işareti), yeri ve boyu
 * `yoldasYeri.ts` `yoldasGirisi` bulur; giremiyorsa komut reddedilir (eylem ve hak yanmaz).
 *
 * - Karakterin çağırma bilgisi savaşçıda `duduk` (kurulumda yazılır): düdükler, seviye, Game Master izni, yaratıkların hâli. Denetim
 *   `rules/dudukKural.ts` `cagriEngeli`: komutun işlendiği yerde yeniden sorulur (odada host'ta).
 * - Karakter başına savaşta bir çağrı. 0 HP'de (`summonCleanup`) ya da geri alınınca (`recall_companion`) kaybolur, yeniden çağrılmaz.
 * - Yoldaş dost tarafa zarar vermeyecek güçlerini kullanır: yarı can fazı yok, efsanevi eylemde dosta değen seçenek atlanır (`boss.ts`).
 */
import { allyOnlyMonster, gucKimligi, gucOf } from './katalog109Data';
import { soulBondEvents } from './katalog109Ozel';
import { fail, finish, type CommandResult } from './common';
import { combatantFromMonster } from './create';
import { economyBlock } from './economy';
import { reachToHex } from './body';
import { sightBlockedBetween } from './cover';
import { canSee, isRiskyHex } from './maprules';
import { lateSummonEvents } from './monsterSetup';
import { yerlesmeSorunu, placeProblem } from './movement';
import { bossEfsanevi } from './boss';
import { applyEvents } from './reduce';
import { mountRuleOf } from './riderCore';
import { creatureTypeAt } from './srdD1';
import { bosHaklar } from './yoldasHak';
import { yoldasCagriEvents } from './yoldas179';
import { girisBoylari, yoldasGirisi } from './yoldasYeri';
import { dudukOn } from './dudukSurum';
import { binek223On } from './binek223Surum';
import data from '../../data/duduk.json';
import { getMonster, isFusionMonster, gizliIkizler, katalogMonsters, monsters, type Monster } from '../data';
import { crNumber } from '../data/monsterEnv';
import { DUDUKLER, girisCani, izinNormal, ozelDuduk, YOLDAS_AD } from '../rules/duduk';
import { CAGRI_MENZIL_FT, cagriEngeli, ozelYaratiklar, type CagriEngeli, type YaratikBilgisi } from '../rules/dudukKural';
import { gemYoldasOf } from '../rules/gemYoldas';
import { hexToFt } from '../rules/hexScale';
import { distance, hexKey, type Offset } from '../rules/hex';
import { cmpCode } from '../rules/order';
import type { BattleEvent, BattleState, Combatant, Command, CommandContext, SummonInfo } from './types';
import { biyom224On } from './biyom224Surum';
import { lavaGirer, lavKaro } from './lavCore';

const EK_YARATIK = new Set<string>(data.ekYaratik);
export type YoldasTuru = 'hayvan' | 'fuzyon' | 'tas' | 'dost';
/** Canavarın yoldaş türü: taş ejderha, yalnız dost yaratık, füzyon hayvanı ya da hayvan (Beast); öbürlerinde null. */
export function yoldasTuru(m: Monster, state?: Pick<BattleState, 'kuralSurumu'>): YoldasTuru | null {
  if (gemYoldasOf(m.id)) return 'tas';
  if (allyOnlyMonster(m.id)) return 'dost';
  if (isFusionMonster(m)) return 'fuzyon';
  // Görev BINEK-DENIZ-HAVA (223+): Beast olmayan binek hayvanları (Hippogriff, Griffon, Pegasus) da genel düdüklerle.
  if (EK_YARATIK.has(m.id) && (!state || binek223On(state))) return 'hayvan';
  return (creatureTypeAt(m.id) ?? m.creatureType) === 'beast' ? 'hayvan' : null;
}
export const yaratikBilgisi = (m: Monster, state?: Pick<BattleState, 'kuralSurumu'>): YaratikBilgisi => { const t = yoldasTuru(m, state); return { id: m.id, cr: crNumber(m.cr), genel: t === 'hayvan' || t === 'fuzyon' ? t : null }; };
const canavar = (id: string): Monster | undefined => { try { return getMonster(id); } catch { return undefined; } };

let genel: Monster[] = [];
/** Genel düdüklerin bütün yaratıkları: hayvanlar ve füzyonlar, CR ve ad sırasıyla (canavar verisi yüklüyken; yalnız çizimi farklı ikiz bir kez). */
export function genelYaratiklar(): Monster[] {
  if (!genel.length) genel = [...monsters, ...katalogMonsters].filter((m) => !gizliIkizler.has(m.id) && ['hayvan', 'fuzyon'].includes(yoldasTuru(m) ?? '')).sort((a, b) => crNumber(a.cr) - crNumber(b.cr) || cmpCode(a.name, b.name));
  return genel;
}
/** Düdüğün çağırabildiği yaratıklar (sınır ve seviye bakılmadan). */
export const dudukYaratiklari = (duduk: string): Monster[] => (DUDUKLER[duduk]?.tur === 'genel' ? genelYaratiklar() : ozelYaratiklar(duduk).flatMap((id) => canavar(id) ?? []));

// ---------------------------------------------------------------- yer

/** Çağrılacak yer olabilir mi: harita içi, 60 ft içinde, sahibi görüyor (gövdenin sığması ayrı: `yoldasGirisi`). */
export function cagriYeriSorunu(state: BattleState, actor: Combatant, at: Offset): string | null {
  if (!state.map || !actor.pos) return null;
  if (hexToFt(reachToHex(state, actor, at), state) > CAGRI_MENZIL_FT) return `Çağırma yeri menzil dışında (en çok ${CAGRI_MENZIL_FT} ft).`;
  const duvar = sightBlockedBetween(state, actor.pos, at, { from: actor });
  if (duvar) return `Çağırma yeri görülmüyor (${duvar}).`;
  if (actor.conditions.includes('Blinded') || !canSee(state, actor, { ...actor, pos: at })) return 'Çağırma yeri görülmüyor (karanlık).';
  return null;
}
const yerBellek = new WeakMap<BattleState, Map<string, Offset[]>>();
/** Menzildeki görülen yerler, sahibine en yakından. */
export function cagriYerleri(state: BattleState, actor: Combatant): Offset[] {
  let m = yerBellek.get(state);
  if (!m) { m = new Map(); yerBellek.set(state, m); }
  const var0 = m.get(actor.id);
  if (var0) return var0;
  const out: Offset[] = [];
  for (const [row, satir] of (state.map?.tiles ?? []).entries()) for (let col = 0; col < satir.length; col++) {
    const at = { col, row };
    // Ucuz denetim önce: engel altıgeninde ne durulur ne gövdenin çapası olur.
    // Görev BIYOM-BINEK (224+): lav canlısı lava da çağrılır; öbürleri `yerlesmeSorunu`nda elenir.
    if ((placeProblem(state, at, { swimFt: 1 }) === null || (biyom224On(state) && lavKaro(state, at))) && cagriYeriSorunu(state, actor, at) === null) out.push(at);
  }
  const from = actor.pos;
  if (from) out.sort((a, b) => distance(a, from) - distance(b, from) || a.row - b.row || a.col - b.col);
  m.set(actor.id, out);
  return out;
}
/** Yerleşmeyi etkileyen her şey (boylar, yüzme, irtifa): aynıysa aynı yerlere sığar. */
const govdeAnahtari = (state: BattleState, c: Combatant): string => `${girisBoylari(state, c).join('')}|${c.swimFt ?? 0}|${c.altitudeFt ?? 0}|${lavaGirer(state, c) ? 'lav' : ''}`;
const sigmaBellek = new WeakMap<BattleState, Map<string, { boy: Combatant['size']; yerler: Offset[] } | null>>();
/** Yoldaşın girebildiği en büyük boy ve o boyda sığdığı yerler; hiçbir yere sığmıyorsa null. */
export function cagriSigar(state: BattleState, actor: Combatant, canavarId: string): { boy: Combatant['size']; yerler: Offset[] } | null {
  const m = canavar(canavarId);
  if (!m) return null;
  const c = yoldasKur(state, actor, m, 'wooden-whistle').combatant;
  let bellek = sigmaBellek.get(state);
  if (!bellek) { bellek = new Map(); sigmaBellek.set(state, bellek); }
  const k = `${actor.id}|${govdeAnahtari(state, c)}`;
  const hit = bellek.get(k);
  if (hit !== undefined) return hit;
  let out: { boy: Combatant['size']; yerler: Offset[] } | null = null;
  for (const boy of girisBoylari(state, c)) {
    const yerler = cagriYerleri(state, actor).filter((h) => yerlesmeSorunu(state, { ...c, size: boy }, h) === null);
    if (yerler.length) { out = { boy, yerler }; break; }
  }
  bellek.set(k, out);
  return out;
}

// ---------------------------------------------------------------- yaratık

/** Çağrılan yoldaş (kurulmuş savaşçı, henüz yerleşmemiş) ve `summoned` olayları. */
function yoldasKur(state: BattleState, actor: Combatant, m: Monster, duduk: string, ad?: string): { combatant: Combatant; events: BattleEvent[] } {
  let id = `${actor.id}-yoldas`;
  for (let n = 2; state.combatants[id]; n++) id = `${actor.id}-yoldas${n}`;
  // Yarı can fazı boss kuralıdır: yoldaşta yok.
  const { faz2: _f, ...base } = combatantFromMonster(m, { id, name: ad?.trim().slice(0, YOLDAS_AD) || m.name, kuralSurumu: state.kuralSurumu ?? 1 });
  const durum = ozelDuduk(duduk) ? actor.duduk?.durum?.[duduk] : undefined;
  const summon: SummonInfo = { by: actor.id, spellId: `duduk:${duduk}`, spell: DUDUKLER[duduk]?.ad ?? duduk, turn: 'after-owner', level: actor.duduk?.seviye ?? actor.level, mount: mountRuleOf({ kural: 'dost' }) };
  const dogus = (gucOf(state, gucKimligi(base as Combatant))?.ozel?.rebirth as { hp?: number } | undefined)?.hp;
  const c: Combatant = {
    ...(base as Combatant), side: actor.side, ownerId: actor.ownerId, initiative: actor.initiative, pos: null,
    // Durum görmeyen kuralların sürüm işaretleri (savaş başında herkese yazılır; `create.ts`).
    ...(actor.sinif97 ? { sinif97: true as const } : {}), ...(actor.k103 ? { k103: true as const } : {}), ...(actor.k104 ? { k104: true as const } : {}),
    ...(durum?.bitkinlik ? { exhaustion: durum.bitkinlik } : {}),
    summon, yoldas: { no: '', duduk, ...(durum?.kaynak && durum.canavar === m.id ? { kaynak: durum.kaynak } : {}), ...(dogus ? { dogus } : {}) },
  };
  let index = state.order.indexOf(actor.id) + 1;
  while (index < state.order.length && state.combatants[state.order[index] as string]?.summon?.by === actor.id && state.combatants[state.order[index] as string]?.summon?.turn === 'after-owner') index++;
  const [ilk, ...alanlar] = lateSummonEvents(state, { type: 'summoned', ownerId: actor.id, spell: summon.spell, combatant: c, index }, m);
  const kurulu = (ilk as Extract<BattleEvent, { type: 'summoned' }>).combatant;
  const combatant = bosHaklar({ ...kurulu, hp: girisCani(durum, m.id, kurulu.maxHp) });
  return { combatant, events: [{ ...(ilk as Extract<BattleEvent, { type: 'summoned' }>), combatant }, ...alanlar] };
}

/** Sahibin savaştaki yoldaşı (ayakta ya da yeniden doğmayı bekleyen). */
export const savastakiYoldas = (state: BattleState, sahip: string): Combatant | undefined =>
  Object.values(state.combatants).find((c) => c.yoldas?.duduk && c.summon?.by === sahip && !c.summon.gone);

/** Komut metinleri `ui/reasons.ts` tablosuyla çevrilir. */
export function engelMetni(e: CagriEngeli): string {
  if (e.kod === 'duduk') return 'Bu düdük karakterde yok.';
  if (e.kod === 'tur') return 'Bu düdük bu yaratığı çağıramaz.';
  if (e.kod === 'izin') return 'Game Master bu yaratığı vermedi.';
  if (e.kod === 'cr') return `Düdüğün gücü yetmiyor (en çok CR ${e.crEnCok}).`;
  if (e.kod === 'seviye') return `Sahibi en az ${e.seviye}. seviye olmalı.`;
  return 'Uzun dinlenme gerekir: düşen yaratık dinlenmeden çağrılamaz.';
}
/** Bu tur çağırabilir mi (yaratıktan bağımsız): neden ya da null. */
export function cagirmaSorunu(state: BattleState, actor: Combatant): string | null {
  if (!dudukOn(state)) return 'Bu kural sürümünde yok.';
  if (!actor.duduk?.dudukler.length) return 'Yoldaş düdüğü yok.';
  if (actor.duduk.cagrildi) return 'Bu savaşta yoldaş çağrıldı.';
  if (state.map && !actor.pos) return 'Önce haritaya yerleşmeli.';
  if (actor.allegiance) return 'Başkasının yönetimindeyken yoldaş çağrılamaz.';
  return economyBlock(state, actor, { type: 'recall_companion', actorId: actor.id });
}

/** `call_companion`. */
export function executeCallCompanion(state: BattleState, actor: Combatant, cmd: Extract<Command, { type: 'call_companion' }>): CommandResult {
  const why = cagirmaSorunu(state, actor);
  if (why) return fail(why);
  const m = canavar(cmd.canavar);
  if (!m) return fail('Bu düdük bu yaratığı çağıramaz.');
  const engel = cagriEngeli(actor.duduk!, cmd.duduk, yaratikBilgisi(m, state));
  if (engel) return fail(engelMetni(engel));
  const events: BattleEvent[] = [{ type: 'companion_called', actorId: actor.id, duduk: cmd.duduk, canavar: m.id }];
  const { combatant, events: giris } = yoldasKur(state, actor, m, cmd.duduk, cmd.ad);
  events.push(giris[0]!);
  let cur = applyEvents(state, events);
  if (state.map) {
    if (!cmd.targetHex) return fail('Çağırma yeri seçilmeli.');
    const yer = cagriYeriSorunu(state, actor, cmd.targetHex);
    if (yer) return fail(yer);
    const g = yoldasGirisi(cur, cur.combatants[combatant.id]!, [cmd.targetHex]);
    if (!g.at) return fail(cagriSigar(state, actor, m.id) ? `${combatant.name} buraya sığmıyor.` : `${combatant.name} ${CAGRI_MENZIL_FT} ft içinde hiçbir yere sığmıyor.`);
    events.push(...g.events);
    cur = applyEvents(cur, g.events);
  }
  // Auralar yaratık yerleştikten sonra; ardından taş ejderhanın gücü ve can bağı.
  const son = [...giris.slice(1), ...yoldasCagriEvents(cur, combatant.id), ...soulBondEvents(cur, combatant.id)];
  events.push(...son);
  return finish(state, events);
}

/** `recall_companion`: Magic eylemiyle düdüğe döner; kalan canı ve hakları kaydına yazılır, bu savaşta yeniden çağrılmaz. */
export function executeRecallCompanion(state: BattleState, actor: Combatant): CommandResult {
  const y = savastakiYoldas(state, actor.id);
  if (!y || y.hp <= 0) return fail('Geri alınacak yoldaş yok.');
  return finish(state, [{ type: 'summon_vanished', actorId: y.id, ownerId: actor.id, reason: 'recalled' }]);
}

/** `companion_permission`: Game Master savaş sürerken izni değiştirir; savaştaki yoldaş savaşın sonuna dek kalır. */
export function executeCompanionPermission(state: BattleState, cmd: Extract<Command, { type: 'companion_permission' }>, ctx: CommandContext): CommandResult {
  if (!ctx.isGm) return fail('Yoldaş iznini yalnız Game Master verir.');
  const c = state.combatants[cmd.targetId];
  if (!dudukOn(state) || !c?.duduk) return fail('Yoldaş düdüğü yok.');
  if (!c.duduk.izin) return fail('Bu savaşta izin aranmıyor.');
  return finish(state, [{ type: 'companion_permission', targetId: c.id, izin: izinNormal(cmd.izin) ?? {} }]);
}

// ---------------------------------------------------------------- yapay zekâ

const YZ = data.yz;
/**
 * Yapay zekânın çağırması (basit kural): ciddi savaşın ilk turlarında, çağrılabilen en güçlü yaratıklardan sığan ve duruma en uyanı,
 * düşmana en yakın güvenli yere. Adaylar tek tek denenmez: CR (havadaki düşmana uçan, sudakine yüzen öne geçer) sırasında ilk birkaçı.
 */
export function yoldasCagirKarari(state: BattleState, actor: Combatant, dusmanlar: readonly Combatant[]): Command | null {
  if (!dudukOn(state) || !actor.duduk || !state.map || !actor.pos || state.round > YZ.turEnCok || !dusmanlar.length || cagirmaSorunu(state, actor)) return null;
  const parti = Object.values(state.combatants).filter((c) => c.side === actor.side && !c.civilian && !c.summon && c.hp > 0);
  const can = (l: readonly Combatant[]) => l.reduce((t, c) => t + c.maxHp, 0);
  const hepsi = Object.values(state.combatants).filter((c) => c.side !== actor.side && !c.civilian && !c.asleep && c.hp > 0);
  if (can(hepsi) < can(parti) * YZ.ciddiCanOrani && !hepsi.some((c) => bossEfsanevi(state, c))) return null;
  const havada = dusmanlar.some((f) => (f.altitudeFt ?? 0) > 0), suda = dusmanlar.some((f) => (f.altitudeFt ?? 0) < 0);
  const adaylar = actor.duduk.dudukler.flatMap((d) => dudukYaratiklari(d).flatMap((m) => {
    const y = yaratikBilgisi(m, state);
    // Yalnız yüzen (karada sürünen) yaratık ancak sudaki düşmana.
    return cagriEngeli(actor.duduk!, d, y) || (!suda && m.speed <= 10 && !m.fly) ? [] : [{ d, m, puan: y.cr + ((havada && (m.fly ?? 0) > 0) || (suda && (m.swim ?? 0) > 0) ? YZ.uyumPuani : 0) }];
  })).sort((a, b) => b.puan - a.puan || cmpCode(a.m.id, b.m.id));
  // Sıradaki ilk birkaçından haritaya sığan ilki.
  const sec = adaylar.slice(0, YZ.aday).flatMap((a) => { const s = cagriSigar(state, actor, a.m.id); return s ? [{ ...a, yerler: s.yerler }] : []; })[0];
  if (!sec) return null;
  const c = yoldasKur(state, actor, sec.m, sec.d).combatant;
  const uzak = (h: Offset) => Math.min(...dusmanlar.map((f) => (f.pos ? distance(f.pos, h) : 99)));
  const sira = sec.yerler.filter((h) => !isRiskyHex(state, h)).map((h) => ({ h, u: uzak(h) })).sort((a, b) => a.u - b.u || cmpCode(hexKey(a.h), hexKey(b.h))).map((x) => x.h);
  const at = yoldasGirisi(state, c, sira).at;
  return at ? { type: 'call_companion', actorId: actor.id, duduk: sec.d, canavar: sec.m.id, targetHex: at } : null;
}
