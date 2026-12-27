/**
 * Görev EFEKT-BAGLA-1 (yalnızca görsel; motoru, kuralları, kural sürümünü ve kaydı değiştirmez): canavar ve kâğıt boss
 * eylemlerinin depodaki efektlere bağlanması. Saf: React/DOM yok. Veri data/canavar-efekt.json; büyü bağlaması ve ejderha nefesi
 * tablosu data/efekt-baglama.json'da kalır (burada okunmaz, ezilmez). `fxPlan.ts` içe aktarır; bu modül fxPlan'ı yalnız tür olarak
 * içe aktarır (döngü yok), çizim işlevleri `Kit` ile gelir.
 * - `monsterFx(...)`: `fxShots` döngüsünde olay başına; `true` dönerse olayın genel efekti çizilmez (kendi efekti onun yerine).
 * - `auraNature`: aura rengi yaratık adından değil etkisinden (düşmana zarar / dosta yarar / içeri çekme).
 */
import data from '../../../data/canavar-efekt.json';
import type { Offset } from '../../rules/hex';
import { adjacentFt, hexToFt } from '../../rules/hexScale';
import { gap } from '../../battle/body';
import { legendaryOf } from '../../battle/boss';
import { abilitiesOf } from '../../battle/monsterAbilities';
import { formMonsterId } from '../../battle/shapeMonsterCore';
import { yeniOzel } from '../../battle/yeniImzaCore';
import type { ActiveEffect, BattleEvent, BattleState, Combatant, SpellZone } from '../../battle/types';
import type { FxShot, FxSprite } from './fxPlan';

type Yol = 'alan' | 'koni' | 'isin' | 'mermi' | 'hedef' | 'kendi' | 'bag' | 'cekim' | 'cagir';
interface Look { sprite?: string; ton?: string; hue?: number; olcek?: number }
export interface MonsterRow extends Look { yol: Yol; sahip?: string; sahipOlcek?: number; /** Alan efekti hedeflere döner (süpürme yayı). */ don?: boolean }
interface NoteRow extends Look { ara: string; kim?: 'oteki' }
type Table<T> = Record<string, T>;
/** `not` satırları (açıklama) dışındaki tablo. */
const table = <T,>(o: unknown): Table<T> => Object.fromEntries(Object.entries(o as Table<unknown>).filter(([k]) => k !== 'not')) as Table<T>;

export const M = {
  aura: data.aura,
  mermi: table<MonsterRow>(data.mermi),
  isin: table<MonsterRow>(data.isin),
  cizgi: table<MonsterRow>(data.cizgi),
  kurtarma: table<MonsterRow>(data.kurtarma),
  durum: table<{ alan: Look; hedef: Look }>(data.durum),
  eylem: table<MonsterRow>(data.eylem),
  etkiAlani: table<Look>(data.etkiAlani),
  etkiKimligi: table<Look & { yerine?: boolean }>(data.etkiKimligi),
  gunluk: data.gunluk.satirlar as NoteRow[],
  zemin: table<Look & { sprite: string; /** ANKA-ZEMIN: alanı partinin tarafı yarattıysa çizilen doku. */ dost?: string }>(data.zemin),
  etkiHalka: table<{ sprite: string; olcek: number }>(data.etkiHalka),
};

/** Canavar ya da kâğıt boss mu (biçimdeki yaratık ve canavar tabanlı kâğıt dahil); oyuncu karakterinin eylemleri kapsam dışı. */
export const isMonster = (c: Combatant | undefined): c is Combatant => !!c && !!(formMonsterId(c) || c.bossProfil || c.katalogId);

// ------------------------------------------------------------------ aura rengi

export type AuraNature = 'zararli' | 'yararli' | 'cekim';
interface AuraLike { kind: string; mult?: number }
/**
 * Auranın niteliği etkisinden: zarar veren, korkutan, zayıflatan etki `zararli` (adı ve sahibi önemsiz); dosta yarayan `yararli`;
 * türü ikisine de girmeyen (süren etki, arındırma, moral) aura yöneldiği tarafa göre.
 */
export function auraNature(effect: AuraLike, filter: string | undefined): AuraNature {
  if (effect.kind === 'pull') return 'cekim';
  if (effect.kind === 'healMult') return (effect.mult ?? 1) < 1 ? 'zararli' : 'yararli';
  if (M.aura.zararliTurler.includes(effect.kind)) return 'zararli';
  if (M.aura.yararliTurler.includes(effect.kind)) return 'yararli';
  return filter === 'enemies' || filter === 'others' ? 'zararli' : 'yararli';
}
/** Yaratığa bağlı alanın niteliği (Fear Aura, Stench): içindekine hasar, durum ya da kurtarma zarı dayatıyorsa zararlı. */
export function zoneNature(z: Pick<SpellZone, 'spec'>): AuraNature {
  const s = z.spec;
  return s && s.targets !== 'allies' && (s.damage || s.damageType || s.conditions?.length || s.save) ? 'zararli' : 'yararli';
}

// ------------------------------------------------------------------ faz geçişi

export const FAZ_SPRITE = data.faz.sprite;
/** #rrggbb renginin tonu (derece, 0–359). */
export function hexHue(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255, max = Math.max(r, g, b), d = max - Math.min(r, g, b);
  const h = !d ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return Math.round((h * 60 + 360) % 360);
}
/**
 * Bossun faz rengi: kendi satırı (`renk`, jeton dosyasının adıyla), yoksa fazın getirdiği hasar türü, o da yoksa yaratığın nefesi.
 * `hue`: kızıl patlama sprite'ının ton dönüşü (satırı olmayan türde kendi rengi).
 */
export function fazGorunumu(e: Extract<BattleEvent, { type: 'phase_changed' }>, c: Combatant): { renk?: string; type?: string; hue?: number } {
  const renk = (data.faz.renk as Record<string, string>)[c.avatar.src?.replace(/^.*\/|\.\w+$/g, '') ?? ''];
  if (renk) return { renk, hue: hexHue(renk) };
  const fx = e.effect as (ActiveEffect & { hitType?: string }) | undefined;
  const type = fx?.hitType ?? fx?.auras?.map((a) => (a.effect.kind === 'damage' ? a.effect.type : undefined)).find(Boolean) ?? c.attacks?.find((a) => a.area && a.damageType)?.damageType;
  return type ? { type, hue: (data.faz.hue as Record<string, number>)[type] } : {};
}

// ------------------------------------------------------------------ olaylar

type Extra = Omit<FxShot, 'sprite' | 'delay' | 'scale'> & { scale?: number; delay?: number };
/** `fxShots`'un çizim işlevleri. */
export interface Kit {
  sp: (id: string | undefined) => FxSprite | null;
  push: (s: FxSprite | null, x: Extra) => void;
  pushOnce: (key: string, s: FxSprite | null, x: Extra) => void;
  /** Sonraki efektleri bu kadar geciktir (mermi varmadan darbe çizilmesin). */
  wait: (ms: number) => void;
  angle: (a: Offset, b: Offset) => number;
  farthest: (from: Offset, hexes: Offset[]) => Offset;
  centroid: (hexes: Offset[]) => Offset;
  radius: (hexCount: number) => number;
  coneLen: (from: Offset, hexes: Offset[]) => number;
  /** Büyük alanın opaklık sınırı; büyülerle ortak kural (`fxPlan` `bigArea`, veri `buyukAlan`). */
  limit: (at: Offset, hexes: Offset[]) => { alpha?: number };
  /** Etiket bağlı bir büyü (kendi yolundan çizilir) ya da nefes tablosunda. */
  bound: (label: string | undefined, c: Combatant | undefined) => boolean;
  /** Hasar türünün genel ışını (çizgi alan) var mı; darbe sprite'ı ve tonu. */
  hasBeam: (type: string) => boolean;
  impact: (type: string) => { sprite: FxSprite | null; ton?: string };
}

const PUSH_WAIT = 200;
/** Etkinin/eylemin yalın adı: "X: Frozen Dread" → Frozen Dread, "Swallow (Omegashard)" → Swallow. */
const bare = (label: string): string[] => {
  const a = label.split(' (')[0]!.trim();
  return [label, a, ...(a.includes(': ') ? [a.split(': ')[0]!, a.slice(a.lastIndexOf(': ') + 2)] : [])];
};
const look = (r: Look) => ({ ...(r.ton ? { ton: r.ton } : {}), ...(r.hue ? { hue: r.hue } : {}) });
const effectGrants = (e: ActiveEffect): string[] => (e.grants ?? []) as string[];

/** Olay kümesindeki canavar efektleri; dönen işlev olay başına çağrılır (true: genel efekt çizilmez). */
export function monsterFx(events: BattleEvent[], before: BattleState, kit: Kit): (e: BattleEvent, i: number) => boolean {
  const who = (id: string | undefined): Combatant | undefined => (id ? before.combatants[id] : undefined);
  if (!Object.values(before.combatants).some(isMonster)) return () => false;
  const names = new Map<string, Map<string, string>>();
  /** Türkçe yetenek/efsanevi adı → İngilizce adı (tablo anahtarı). */
  const namesOf = (c: Combatant): Map<string, string> => {
    let m = names.get(c.id);
    if (!m) names.set(c.id, m = new Map([...abilitiesOf(before, c), ...(legendaryOf(before, c)?.actions ?? [])].map((a) => [a.tr, a.en])));
    return m;
  };
  const english = (c: Combatant, label: string): string => namesOf(c).get(label) ?? label;
  const ownLabel = (c: Combatant, label: string): boolean => namesOf(c).has(label);
  const rowOf = (c: Combatant | undefined, label: string | undefined): MonsterRow | undefined => {
    if (!c || !label) return undefined;
    for (const n of bare(label)) { const r = M.eylem[english(c, n)]; if (r) return r; }
    return undefined;
  };
  const areaLabels = new Set(events.flatMap((e) => (e.type === 'area_used' ? [`${e.actorId}|${e.label}`] : [])));
  /** Bu olaylarda hedefe binen durumlar (hasarsız alan/bakış efekti bundan seçilir). */
  const gained = new Map<string, string[]>();
  for (const e of events) {
    const add = e.type === 'condition_changed' && e.present ? [e.condition as string] : e.type === 'effect_added' ? effectGrants(e.effect) : [];
    const id = (e as { targetId?: string }).targetId;
    if (id && add.length) gained.set(id, [...(gained.get(id) ?? []), ...add]);
  }
  const leapt = new Set(events.flatMap((e) => (e.type === 'teleported' || e.type === 'jumped' ? [e.actorId] : [])));
  const statusLook = (ids: string[]) => {
    const has = new Set(ids.flatMap((id) => gained.get(id) ?? []));
    return Object.entries(M.durum).find(([k]) => has.has(k))?.[1];
  };
  // Süren bağlam: efsanevi eylem ya da yetenek satırının ardından gelen, etiketsiz olayların sahibi.
  let ctx: { c: Combatant; en: string; kind?: string; type?: string } | null = null;

  const on = (r: Look, targetId: string, key?: string) => kit.pushOnce(`m:${key ?? r.sprite}:${targetId}`, kit.sp(r.sprite), { targetId, ...(r.olcek ? { scale: r.olcek } : {}), ...look(r) });
  const fly = (r: MonsterRow | undefined, from: Combatant, to: Combatant): boolean => {
    const s = r && kit.sp(r.sprite);
    if (!r || !s || !from.pos || !to.pos) return false;
    kit.push(s, { from: from.pos, to: to.pos, scale: r.olcek ?? 1, ...(r.yol === 'mermi' ? { travel: true } : {}), ...look(r) });
    kit.wait(PUSH_WAIT);
    return true;
  };
  /** Zincir (EFEKT-KESIM-2: tek uzun zincir şeridi); `iz` verilirse yalnız kesik çizgi (zincirsiz çekme). */
  const chain = (from: Combatant, to: Combatant, r: Look = {}, iz?: string) => {
    if (from.pos && to.pos) kit.pushOnce(`m:bag:${from.id}:${to.id}`, kit.sp(iz ? data.cekim.sprite : data.cekim.zincir), { from: from.pos, to: to.pos, scale: 1, ...(iz ? { link: true, ton: iz } : look(r)) });
  };
  /** Çekme: çekene bağ çizgisi (zincirli saldırıda zaten çizilmiş zincir) ve hedeften çekene akan iz (itme tozunun yerine; hedef başına bir kez). */
  const pull = (from: Combatant, to: Combatant) => {
    if (!from.pos || !to.pos) return;
    chain(from, to, {}, data.cekim.iz);
    kit.pushOnce(`m:cekim:${to.id}`, kit.sp(data.cekim.sprite), { targetId: to.id, scale: data.cekim.olcek, rotate: kit.angle(from.pos, to.pos) });
  };
  const rowOn = (r: MonsterRow, a: Combatant, t: Combatant | undefined): boolean => {
    switch (r.yol) {
      case 'kendi': on(r, a.id); return true;
      case 'hedef': if (t) on(r, t.id); return !!t;
      case 'mermi': case 'isin': return !!t && fly(r, a, t);
      case 'bag': if (t) chain(a, t, r); return !!t;
      case 'cekim': if (t) pull(a, t); return !!t;
      default: return false;
    }
  };
  const areaAt = (r: Look & { don?: boolean }, at: Offset, hexes: Offset[], key: string, ids: string[] = []) => {
    const s = kit.sp(r.sprite);
    const near = r.don ? ids.flatMap((id) => who(id)?.pos ?? []).find((h) => h.col !== at.col || h.row !== at.row) : undefined;
    // Halka sprite'ı alan patlamasından küçük çizilir (FxLayer 0,55 / 0,75): alanın kenarına otursun.
    const k = s?.kind === 'aura' ? 0.75 / 0.55 : 1;
    kit.pushOnce(`m:alan:${key}`, s, { at, scale: r.olcek ?? k * (2 * kit.radius(hexes.length) + 1.2), ...(near ? { rotate: kit.angle(at, near) } : {}), ...kit.limit(at, hexes), ...look(r) });
  };
  const far = (a: Combatant, t: Combatant): boolean => !adjacentFt(gap(before, a, t), before);

  /** Hasarı tepkiyle azaltan canavar (Stone's Endurance): olay hasar etkilerinin içinde. */
  const endured = (e: BattleEvent) => {
    const t = who((e as { targetId?: string }).targetId); const r = M.eylem["Stone's Endurance"];
    if (r && isMonster(t) && (e as { effects?: Array<{ kind: string }> }).effects?.some((x) => x.kind === 'stone_endurance')) on(r, t.id);
  };
  return (e) => {
    endured(e);
    switch (e.type) {
      case 'turn_ended':
        ctx = null;
        return false;
      case 'legendary_used': {
        const c = who(e.actorId);
        const a = c && legendaryOf(before, c)?.actions.find((x) => x.id === e.actionId);
        ctx = c && a ? { c, en: a.en, kind: a.kind, ...(a.damageType ? { type: a.damageType } : {}) } : null;
        const r = ctx && M.eylem[ctx.en];
        if (r?.yol === 'kendi') on(r, e.actorId);
        return false;
      }
      case 'attack_resolved': {
        const a = who(e.actorId); const t = who(e.targetId);
        // Storm Veil (Delta): örtünün saptırdığı menzilli saldırı.
        if (!e.hit && t && isMonster(t) && e.reasons?.includes('Storm Veil')) on(data.ortu, t.id);
        if (!isMonster(a) || !t || kit.bound(e.label, a)) return false;
        const r = rowOf(a, e.label);
        if (r) { rowOn(r, a, t); return false; }
        const m = a.attacks?.find((x) => x.name === e.label);
        const w = m ? undefined : a.weaponOptions?.find((x) => x.label === e.label);
        const reach = (m ?? w)?.reachFt ?? 5;
        const shot = !!(m ?? w) && ((m ?? w)!.range || (m ?? w)!.ranged) && ((m ?? w)!.ranged && (m ?? w)!.reachFt === undefined || hexToFt(gap(before, a, t), before) > reach);
        if (shot) fly(M.mermi[e.damageType], a, t);
        return false;
      }
      case 'area_used': {
        const a = who(e.actorId);
        if (!isMonster(a) || !a.pos || !e.hexes.length || kit.bound(e.label, a)) return false;
        const r = rowOf(a, e.label);
        const key = `${e.actorId}:${e.label}`;
        if (r) {
          const s = kit.sp(r.sprite);
          if (r.yol === 'koni' && s) { kit.pushOnce(`m:alan:${key}`, s, { from: a.pos, to: e.aim ?? kit.centroid(e.hexes), cone: true, scale: kit.coneLen(a.pos, e.hexes), ...look(r) }); return true; }
          if (r.yol === 'bag') { const f = kit.farthest(a.pos, e.hexes); kit.pushOnce(`m:bag:${key}`, kit.sp(data.cekim.zincir), { from: a.pos, to: f, scale: 1, ...look(r) }); return false; }
          if (r.yol === 'alan') { areaAt(r, e.shape === 'emanation' ? a.pos : e.aim ?? kit.centroid(e.hexes), e.hexes, key, e.targetIds); return true; }
          for (const id of e.targetIds) rowOn(r, a, who(id));
          return true;
        }
        if (!e.damageType) {
          // Hasarsız alan (kükreme, heybet, gaz): binen durumdan.
          const l = statusLook(e.targetIds);
          if (l) areaAt(l.alan, e.shape === 'emanation' ? a.pos : e.aim ?? kit.centroid(e.hexes), e.hexes, key);
          return false;
        }
        if (e.shape === 'line' && !kit.hasBeam(e.damageType)) {
          const b = M.cizgi[e.damageType];
          const s = b && kit.sp(b.sprite);
          if (b && s) { kit.push(s, { from: a.pos, to: kit.farthest(a.pos, e.hexes), scale: 1, ...look(b) }); return true; }
        }
        return false;
      }
      case 'save_resolved': {
        const a = who(e.actorId); const t = who(e.targetId);
        if (!isMonster(a) || !t || kit.bound(e.label, a) || areaLabels.has(`${e.actorId}|${e.label}`)) return false;
        const r = rowOf(a, e.label);
        if (r) { rowOn(r, a, t); return false; }
        // Yalnız yaratığın kendi saldırısı, yeteneği ya da efsanevi eylemi (sınıf özelliği ve büyünün kurtarması kapsam dışı).
        const own = a.attacks?.find((x) => x.name === e.label);
        if (!own && !ownLabel(a, e.label)) return false;
        if (!e.damageType) { const l = statusLook([t.id]); if (l) on(l.hedef, t.id); return false; }
        const k = M.kurtarma[e.damageType];
        if (k) { on(k, t.id); return false; }
        // Yakın dövüş erişimli kurtarmalı saldırı (Swallow, pençe), tutulan hedef ve üstüne sıçrayan yaratık mermi atmaz.
        if ((!own || own.ranged || own.range) && t.grapple?.by !== a.id && !own?.rider?.includes('swallowed') && !leapt.has(a.id) && far(a, t)) fly(M.mermi[e.damageType], a, t);
        const hit = kit.impact(e.damageType);
        kit.push(hit.sprite, { targetId: t.id, ...(hit.ton ? { ton: hit.ton } : {}) });
        return false;
      }
      case 'condition_save': {
        const t = who(e.targetId);
        const src = t && events.find((x) => x.type === 'effect_added' && x.targetId === t.id && x.effect.name.includes('Frozen Dread'));
        const g = src?.type === 'effect_added' ? who(src.effect.sourceId) : undefined;
        const r = M.eylem['Frozen Dread'];
        if (g?.pos && r && !e.success) areaAt({ ...r, olcek: 5 }, g.pos, [], `${g.id}:Frozen Dread`);
        return false;
      }
      case 'effect_added': {
        const fx = e.effect as ActiveEffect & Record<string, unknown>;
        if (fx.swallowedBy && who(e.targetId)) { on(data.yutma, e.targetId, 'yutma'); return false; }
        for (const [id, l] of Object.entries(M.etkiKimligi)) if (fx.id.startsWith(`${id}:`)) { on(l, e.targetId); return !!l.yerine; }
        const k109 = (fx.k109 ?? {}) as Record<string, unknown>;
        for (const [k, l] of Object.entries(M.etkiAlani)) if (fx[k] || k109[k]) { on(l, e.targetId); return false; }
        // Etiketi yalnız etkide kalan yetenek (Ethereal Stride, eşya bonus eylemleri).
        const a = who(fx.sourceId); const t = who(e.targetId);
        const r = isMonster(a) && !kit.bound(fx.name, a) ? rowOf(a, fx.name) : undefined;
        if (r && a && t && r.yol !== 'alan' && r.yol !== 'koni' && !areaLabels.has(`${a.id}|${fx.name}`)) rowOn(r, a, t);
        return false;
      }
      case 'reaction_used': {
        const a = who(e.actorId);
        const r = isMonster(a) && !kit.bound(e.name, a) ? rowOf(a, e.name) : undefined;
        if (r && a) rowOn(r, a, who(e.sourceId));
        return false;
      }
      case 'summoned': {
        const o = who(e.ownerId); const at = e.combatant.pos;
        // Faz ve tur başı çağrılarının adı yok (`faz2t-skeleton`): iskelet kendi satırından.
        const r = isMonster(o) ? rowOf(o, e.spell) ?? (/^faz2.*skeleton/.test(e.spell) ? M.eylem['Raise the Bones'] : undefined) : undefined;
        if (!r || r.yol !== 'cagir' || !at) return false;
        if (r.sahip && o) kit.pushOnce(`m:sahip:${o.id}`, kit.sp(r.sahip), { targetId: o.id, scale: r.sahipOlcek ?? 3 });
        kit.push(kit.sp(r.sprite), { at, ...(r.olcek ? { scale: r.olcek } : {}), ...look(r) });
        return true;
      }
      case 'pushed': {
        // Çekme: hedef kaynağa yaklaşıyor (itme tozu ters okunur).
        const a = who(e.by) ?? ctx?.c; const t = who(e.targetId);
        if (!isMonster(a) || !a.pos || !t || a.id === t.id) return false;
        const d = (h: Offset) => gap(before, a, { size: 'M', pos: h });
        if (d(e.to) >= d(e.from)) return false;
        pull(a, t);
        return true;
      }
      case 'moved': {
        // Yer altında yürüyüş (Earth Bending, kazma hızı): vardığı yerde kabaran toprak.
        const c = who(e.actorId); const to = e.path[e.path.length - 1];
        if (!isMonster(c) || !to || !(c.burrowed || c.effects?.some((x) => x.id.startsWith('gem130:sig')))) return false;
        kit.pushOnce(`m:kazma:${c.id}`, kit.sp(data.kazma.sprite), { at: to, scale: data.kazma.olcek });
        return false;
      }
      case 'altitude_changed': {
        const c = who(e.targetId);
        if (!isMonster(c)) return false;
        const was = c.altitudeFt ?? 0;
        if (e.burrow || c.burrowed) on(data.kazma, c.id, 'kazma');
        else if (e.altitudeFt < 0 && was >= 0) on(data.dalis, c.id, 'dalis');
        else if (ctx?.c.id === c.id && e.altitudeFt > was) kit.pushOnce(`m:yuksel:${c.id}`, kit.sp(data.yukselme.sprite), { targetId: c.id, scale: data.yukselme.olcek, anchor: 0.86 });
        return false;
      }
      case 'grappled': {
        const g = M.gunluk.find((x) => e.label.includes(x.ara));
        if (g && isMonster(who(e.by))) on(g, e.targetId, g.ara);
        return false;
      }
      case 'phase_changed': {
        const c = who(e.targetId);
        if (!isMonster(c)) return false;
        const { hue } = fazGorunumu(e, c);
        kit.pushOnce(`m:faz:${c.id}`, kit.sp(FAZ_SPRITE), { targetId: c.id, scale: data.faz.olcek, ...(hue ? { hue } : {}) });
        return false;
      }
      case 'mind_jump': {
        const a = 'jumperId' in e ? who(e.fromId ?? e.jumperId) ?? who(e.jumperId) : undefined;
        const t = 'jumperId' in e ? who(e.targetId) : undefined;
        if (!('jumperId' in e) || !a?.pos || !t?.pos) return false;
        kit.push(kit.sp(data.zihin.akis), { from: t.pos, to: a.pos, scale: 1, travel: false, ton: data.zihin.ton });
        if (e.success) kit.push(kit.sp(data.zihin.flas), { targetId: t.id, scale: 2.4, ton: data.zihin.ton, delay: PUSH_WAIT });
        return false;
      }
      case 'revealed': {
        const c = who(e.actorId);
        const y = c?.hidden ? yeniOzel(before, c) : undefined;
        if (!c || !y?.kilik) return false;
        if (/Under the Ice/.test(e.reason)) { on(data.dalis, c.id, 'dalis'); on({ ...data.yansima, olcek: 2.6 }, c.id, 'buz'); } else on(data.kilik, c.id, 'kilik');
        return false;
      }
      case 'map_note': case 'map_effect': {
        const text = e.text;
        const first = Object.values(before.combatants).filter((c) => text.startsWith(`${c.name}:`) || text.startsWith(`${c.name} `)).sort((a, b) => b.name.length - a.name.length)[0];
        if (e.type === 'map_note' && isMonster(first)) {
          // Yetenek satırı: "Yaratık: TR ad (EN Name)." → sonraki etiketsiz olayların bağlamı.
          const ab = abilitiesOf(before, first).find((x) => text === `${first.name}: ${x.tr} (${x.en}).`);
          if (ab) { ctx = { c: first, en: ab.en, kind: ab.kind }; const r = M.eylem[ab.en]; if (r?.yol === 'kendi') on(r, first.id); return false; }
        }
        const g = M.gunluk.find((x) => text.includes(x.ara));
        const target = e.type === 'map_effect' ? e.targetId : g?.kim === 'oteki'
          ? Object.values(before.combatants).find((c) => c.id !== first?.id && c.pos && text.slice(first?.name.length ?? 0).includes(c.name))?.id : first?.id;
        if (g && target && who(target)?.pos) { on(g, target, g.ara); return false; }
        if (e.type !== 'map_effect') return false;
        const t = who(e.targetId);
        if (!t?.pos) return false;
        if (e.swallowLog === 'swallowed') { on(data.yutma, t.id, 'yutma'); return false; }
        if (e.rule === 'gemDalis') { on(data.dalisVurus, t.id); return false; }
        if (e.rule === 'gemImza' && /Prism Ward|Kristal Yansıma/.test(text) && first) { on(data.yansima, first.id, 'yansima'); return false; }
        if (/: dokunana /.test(text) && first) { on(data.diken, first.id, 'diken'); const h = kit.impact(e.damage?.type ?? 'piercing'); kit.push(h.sprite, { targetId: t.id, ...(h.ton ? { ton: h.ton } : {}) }); return false; }
        const echo = e.rule === 'p113' ? M.eylem[bare(text)[1]!] : undefined;
        if (echo?.yol === 'hedef') { on(echo, t.id); return false; }
        if (!ctx || ctx.c.id === t.id || e.rule === 'carpmaHasari') return false;
        if (ctx.kind === 'rays' && ctx.type) {
          fly(M.isin[ctx.type] ?? M.mermi[ctx.type], ctx.c, t);
          if (e.damage) { const h = kit.impact(ctx.type); kit.push(h.sprite, { targetId: t.id, ...(h.ton ? { ton: h.ton } : {}) }); }
          return false;
        }
        const r = M.eylem[ctx.en];
        if (r?.yol === 'alan' && ctx.c.pos) areaAt({ olcek: data.deprem.olcek, ...r }, ctx.c.pos, [], `${ctx.c.id}:${ctx.en}`);
        else if (r && r.yol !== 'kendi') rowOn(r, ctx.c, t);
        else if (ctx.kind === 'quake' && ctx.c.pos) areaAt(data.deprem, ctx.c.pos, [], `${ctx.c.id}:${ctx.en}`);
        return false;
      }
      default:
        return false;
    }
  };
}
