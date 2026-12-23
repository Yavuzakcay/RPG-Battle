/**
 * Görev YZ-DONUK-HAVA (kural sürümü 173+; yalnız karar, iki taraf): kilit kırıcı. Yaratık art arda `k173.kilitTur` tur hiçbir düşmana
 * hasar verememiş ve yaklaşamamışsa (`Combatant.kilitTur`, `kilitSayaci.ts`) hayatta kalacağı en ucuz yolu arar: yol, iki tarafın da
 * kırılabilir duvar panellerinden (kendi duvarı dahil) geçebilir; panel kalan canı oranında `panelFt` ek maliyettir, girince hasar
 * veren alan beklenen hasarın cana oranıyla `hasarFt` ek maliyet. Yolun en kötü hasarı canını bitiren alanlara ve ölümcül/yasak
 * zemine (lav, yarık, bataklık…: `yasak`) girmez. Saf; komutu `ai.ts` kurar.
 */
import aiData from '../../../data/yapay-zeka.json';
import { parseDice } from '../../rules/dice';
import { adjustDamage } from '../../rules/damage';
import { autoFailsStrDexSave } from '../../rules/conditions';
import { costsFrom, findPath, hexKey, neighbors, sameHex, type Offset } from '../../rules/hex';
import { ftToHex } from '../../rules/hexScale';
import { bodyAt, bodyOf } from '../body';
import { saveDamage } from '../classTraits';
import { donukHavaOn } from '../donukHavaSurum';
import { saveMode } from '../durations';
import { turnKey } from '../economy';
import { govde169On, yakinCapalar169 } from '../govde169';
import { zoneKnownBy } from '../hiddenZones';
import { moveCostFn, occupantAt, terrainAt } from '../movement';
import type { BattleState, Combatant, SpellZone } from '../types';
import { panelId, panelOf, panelStats } from '../walls';
import { affects, bodyInZone, profileIn, zoneSpecOf } from '../zones';

export const K173 = (aiData as unknown as { k173: { kilitTur: number; panelFt: number; hasarFt: number; aramaFt: number } }).k173;

/** Yaratık kilitli mi (173+). */
export const kilitli = (s: BattleState, c: Combatant): boolean => donukHavaOn(s) && !!s.map && !!c.pos && (c.kilitTur ?? 0) >= K173.kilitTur;

export interface Hasar { ort: number; enCok: number }
interface Tehlike { zone: SpellZone; her: boolean; hasar: Hasar }

/** Alana girmenin bu yaratığa beklenen (kurtarma olasılığı, direnç) ve en çok hasarı; 0 ise null. */
function girisHasari(s: BattleState, c: Combatant, z: SpellZone): Tehlike | null {
  const spec = zoneSpecOf(z);
  const expr = z.damage ?? spec?.damage;
  if (!spec || !expr || spec.heal || z.anchorId || !(spec.on ?? []).some((t) => t === 'enter' || t === 'move')) return null;
  if (!zoneKnownBy(z, c) || !affects(s, z, spec, c) || (spec.once && z.hits?.[c.id] === turnKey(s))) return null;
  const d = parseDice(expr);
  const profil = profileIn(s, c, true, s.combatants[z.casterId]);
  const net = (ham: number, basari: boolean | null): number =>
    Math.max(0, adjustDamage(basari === null ? Math.round(ham) : saveDamage(c, spec.save as string, basari, Math.round(ham), !!spec.half), z.damageType ?? spec.damageType, profil).amount);
  const ort = d.count * (d.sides + 1) / 2 + d.bonus, enCok = d.count * d.sides + d.bonus;
  if (!spec.save) return net(enCok, null) > 0 ? { zone: z, her: spec.on!.includes('move'), hasar: { ort: net(ort, null), enCok: net(enCok, null) } } : null;
  const tek = Math.min(1, Math.max(0, (21 - (z.dc - c.saves[spec.save])) / 20));
  const kip = saveMode('normal', c, spec.save, s.combatants[z.casterId]);
  const p = (spec.save === 'str' || spec.save === 'dex') && autoFailsStrDexSave(c.conditions) ? 0
    : kip === 'advantage' ? 1 - (1 - tek) ** 2 : kip === 'disadvantage' ? tek ** 2 : tek;
  const kotu = net(enCok, false);
  return kotu > 0 ? { zone: z, her: spec.on!.includes('move'), hasar: { ort: p * net(ort, true) + (1 - p) * net(ort, false), enCok: kotu } } : null;
}

const TEHLIKE = new WeakMap<BattleState, Map<string, Tehlike[]>>();
function tehlikeler(s: BattleState, c: Combatant): Tehlike[] {
  let m = TEHLIKE.get(s);
  if (!m) { m = new Map(); TEHLIKE.set(s, m); }
  let v = m.get(c.id);
  if (!v) { v = (s.map?.zones ?? []).flatMap((z) => girisHasari(s, c, z) ?? []); m.set(c.id, v); }
  return v;
}

/** `prev` → `h` adımının alan hasarı (alana giriş; içinde her adımda vuran alanda her adım). */
function adimHasari(s: BattleState, c: Combatant, h: Offset, prev: Offset): Hasar {
  let ort = 0, enCok = 0;
  for (const t of tehlikeler(s, c)) {
    if (!bodyInZone(s, t.zone, c, h) || (!t.her && bodyInZone(s, t.zone, c, prev))) continue;
    ort += t.hasar.ort; enCok += t.hasar.enCok;
  }
  return { ort, enCok };
}

/** Yürünen yolun toplam alan hasarı. */
export function yolHasari(s: BattleState, c: Combatant, yol: readonly Offset[]): Hasar {
  let prev = c.pos as Offset, ort = 0, enCok = 0;
  for (const h of yol) { const a = adimHasari(s, c, h, prev); ort += a.ort; enCok += a.enCok; prev = h; }
  return { ort, enCok };
}

/** 173+: bu yolu yürümenin beklenen alan hasarı yaratığın canını bitiriyor (bile bile ölüm): yapay zekâ girmez. */
export const olumculYol = (s: BattleState, c: Combatant, yol: readonly Offset[]): boolean =>
  donukHavaOn(s) && !!s.map?.zones?.length && !!c.pos && tehlikeler(s, c).length > 0 && yolHasari(s, c, yol).ort >= c.hp + (c.tempHp ?? 0);

export interface KilitYolu { /** Paneller açıkmış gibi düşmanın yanına yol. */ yol: Offset[]; /** Yolun ilk panele kadarki kısmı (panelsizse hepsi). */ acik: Offset[]; /** Yolu kesen ilk panel(ler). */ paneller: string[] }
const YOL = new WeakMap<BattleState, Map<string, KilitYolu | null>>();

/** Kilitli yaratığın en ucuz sağ kalınan yolu; yoksa null. `yasak`: ölümcül ya da yapay zekânın girmediği altıgen. */
export function kilitYolu(s: BattleState, c: Combatant, foes: readonly Combatant[], yasak: (h: Offset) => boolean): KilitYolu | null {
  let m = YOL.get(s);
  if (!m) { m = new Map(); YOL.set(s, m); }
  const k = `${c.id}|${foes.map((f) => f.id).join(',')}`;
  let v = m.get(k);
  if (v === undefined) { v = ara(s, c, foes, yasak); m.set(k, v); }
  return v;
}

function ara(s: BattleState, c: Combatant, foes: readonly Combatant[], yasak0: (h: Offset) => boolean): KilitYolu | null {
  if (!s.map || !c.pos) return null;
  const size = { cols: s.map.tiles[0]?.length ?? 0, rows: s.map.tiles.length };
  // Kırılabilir paneller (iki tarafın da): altıgen → kimlikler ve kalan can oranı.
  const panel = new Map<string, { ids: string[]; oran: number }>();
  for (const z of s.map.zones ?? []) for (const h of z.hexes) {
    const id = panelId(z, h);
    if (!panelOf(s, id)) continue;
    const hp = panelStats(z).hp;
    const e = panel.get(hexKey(h)) ?? { ids: [], oran: 0 };
    panel.set(hexKey(h), { ids: [...e.ids, id], oran: e.oran + Math.max(0, hp - (z.panelDamage?.[hexKey(h)] ?? 0)) / hp });
  }
  const acik: BattleState = panel.size === 0 ? s
    : { ...s, map: { ...s.map, zones: (s.map.zones ?? []).map((z) => (z.hexes.some((h) => panelOf(s, panelId(z, h))) ? { ...z, hexes: [] } : z)) } };
  const temel = moveCostFn(acik, c);
  const can = c.hp + (c.tempHp ?? 0);
  const yasakMemo = new Map<string, boolean>();
  const yasak = (h: Offset): boolean => { const k = hexKey(h); let v = yasakMemo.get(k); if (v === undefined) { v = yasak0(h); yasakMemo.set(k, v); } return v; };
  const maliyet = (h: Offset, prev: Offset): number | null => {
    const n = temel(h, prev);
    if (n === null || yasak(h)) return null;
    const d = adimHasari(acik, c, h, prev);
    if (d.enCok >= can) return null;
    let ek = d.ort > 0 ? ftToHex(K173.hasarFt * d.ort / can, s) : 0;
    if (panel.size) for (const b of bodyAt(s, c, h)) ek += ftToHex(K173.panelFt * (panel.get(hexKey(b))?.oran ?? 0), s);
    return n + ek;
  };
  const uzak = costsFrom(c.pos, size, maliyet, ftToHex(K173.aramaFt, s));
  let hedef: Offset | null = null, enAz = Infinity;
  for (const f of foes) {
    if (!f.pos || f.hp <= 0) continue;
    for (const n of govde169On(s) ? yakinCapalar169(acik, c, f, size) : bodyOf(s, f).flatMap((h) => neighbors(h, size))) {
      const v = uzak.get(hexKey(n));
      // Durulabilen yer: gövdenin hiçbir altıgeni başka yaratıkta (dostun gövdesi geçitte olabilir) ya da engelde değil.
      if (v !== undefined && v < enAz && bodyAt(s, c, n).every((b) => terrainAt(acik, b).movement !== 'blocked' && !occupantAt(acik, b, c.id))) { enAz = v; hedef = n; }
    }
  }
  if (!hedef || sameHex(hedef, c.pos)) return null;
  const yol = findPath(c.pos, hedef, size, maliyet)?.path ?? [];
  // Bütün yolun en kötü hasarı canı bitiriyorsa girilmez.
  if (!yol.length || yolHasari(acik, c, yol).enCok >= can) return null;
  const ids = (h: Offset): string[] => bodyAt(s, c, h).flatMap((b) => panel.get(hexKey(b))?.ids ?? []);
  const i = yol.findIndex((h) => ids(h).length > 0);
  return { yol, acik: i < 0 ? yol : yol.slice(0, i), paneller: i < 0 ? [] : ids(yol[i] as Offset) };
}
