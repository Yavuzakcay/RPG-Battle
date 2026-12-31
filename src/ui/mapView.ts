/**
 * Harita ekranının saf yardımcıları: altıgen çizim geometrisi, yürünebilir ve atlanabilir
 * altıgenler, saldırı önizlemesi, alan önizlemesi ve zemin bilgisi. Kuralları kopyalamaz:
 * yürüme ve atlama komutları zar atmadığı için motor üzerinde denenerek bulunur, saldırı
 * önizlemesi motorun menzil/siper/görüş denetimini kullanır.
 */
import { tuzakHexleri } from '../battle/ornekTuzak';
import { sarjBekler } from '../battle/nefesKip';
import { needsWilling } from '../battle/crossSide';
import { hedefIster, nisanIster, sozHedefProblem } from '../battle/hedefSor';
import { unseenTargetProblem } from '../battle/seenTargets';
import { nesneOn } from '../battle/nesneSurum';
import { objectWeightLb, weightClassOf } from '../battle/nesneAgirlik';
import { climbOn, surfaceAt } from '../battle/climbing';
import { heightAt, isRamp, levelFeet } from '../battle/heights';
import { OBJECTS, objectAt } from '../battle/objectData';
import { concealed } from '../battle/hiddenObjects';
import { zeminAdi } from './zeminAdi';
import { dikRampada, kucukEsya } from '../battle/zemin226';
import { nesneDurumMetni } from './mapObjectLook';
import { bodyOf, isMultiHex } from '../battle/body';
import { spells, type Spell } from '../data';
import { execute, type BattleState, type Combatant, type Command } from '../battle';
import { isTargetable } from '../battle/common';
import { heightOf, highGroundOf, obstacleTopFt } from '../battle/cover';
import { ruleVersion } from '../battle/ruleVersion';
import { moveCostFn, speedHexes, terrainAt } from '../battle/movement';
import { terrainSpellOn, terrainTags } from '../battle/terrainSpell';
import { checkReach, monsterAttackReach, optionReach, spellReach, type Reach } from '../battle/range';
import { hideInfo, siperInfo } from './stealthView';
import { getMap, haritaSecimi } from '../map/maps';
import { kenarsiz } from '../battle/darKenar';
import { TRIGGERED, activeRules, darkRule, dimLightOn, isBog, lightLevels, litHexes, ruleHex, ruleOf, zeminTuruOf } from '../battle/maprules';
import { gateAt } from '../battle/mapcommands';
import { kilitNedeni } from '../battle/ikiForm214';
import { areaHexes } from '../rules/area';
import { costsFrom, distance, hexKey, type GridSize, type Offset } from '../rules/hex';
import { ftToHex, hexToFt } from '../rules/hexScale';
import { GM_CONTEXT, contextFor } from './session';
import { hexText } from './log';
import { getLang, t } from '../i18n';
import { motorText } from './motorText';
import { savasciSahibi, savasSilahAdi, silahKimlikIkonu } from './esyaGorunumu';
import { SURFACES, surfacesAt } from '../battle/surfaces';
import { CONVEYOR_CHAR, conveyorFlow, flowAngle } from '../battle/conveyor';
import { uzak166 } from '../battle/mesafe166';
import { buzdaYurur, zemineAlisik } from '../battle/biyom';
import { zemin225On } from '../battle/zemin225Surum';

/** Standart (15×7) harita görselinin piksel boyutu; ızgara bu koordinatlarda çizilir. */
export const VIEW = { w: 1280, h: 715 };
const COLS = 15;
const ROWS = 7;
/** Altıgen yarı genişliği ve yüksekliği (görsel 23 yarım genişlik × 7,5 altıgen yüksekliği); her harita boyutunda aynı. */
const S = VIEW.w / 23;
const HH = VIEW.h / (ROWS + 0.5);

/**
 * Görev H1: haritanın dünya boyutu (çizim koordinatları; altıgen boyutu sabit): genişlik S·(1,5·sütun + 0,5),
 * yükseklik HH·(satır + 0,5). 15×7'de tam `VIEW` (1280×715).
 */
export function worldOf(size?: GridSize): { w: number; h: number } {
  if (!size || (size.cols === COLS && size.rows === ROWS)) return VIEW;
  return { w: S * (1.5 * size.cols + 0.5), h: HH * (size.rows + 0.5) };
}
/** Görev H1: savaş durumunun ızgara boyutu (motor gibi zemin tablosundan; kayıtta ayrı alan yok). */
export function gridOf(state: Pick<BattleState, 'map'>): GridSize | undefined {
  const t = state.map?.tiles;
  return t && t.length ? { cols: [...(t[0] ?? '')].length, rows: t.length } : undefined;
}
/** Görev H1: ekrandaki bir altıgenin genişliği (dünya pikseli). */
export const HEX_W = 2 * S;

export function hexCenter(o: Offset): { x: number; y: number } {
  return { x: S + o.col * 1.5 * S, y: HH / 2 + o.row * HH + (o.col % 2 === 1 ? HH / 2 : 0) };
}

/** Görev A6: jetonun çizim merkezi: çok altıgenli gövdede altıgen merkezlerinin ortalaması, yoksa kendi altıgeni. */
export function tokenCenter(state: Pick<BattleState, 'multiHex'>, c: Pick<Combatant, 'size' | 'pos'>): { x: number; y: number } {
  const body = bodyOf(state, c);
  if (body.length <= 1) return hexCenter(c.pos as Offset);
  const ps = body.map(hexCenter);
  return { x: ps.reduce((n, p) => n + p.x, 0) / ps.length, y: ps.reduce((n, p) => n + p.y, 0) / ps.length };
}

/** Düz üstlü altıgenin köşeleri (SVG polygon `points`); `scale` < 1 içe çekilmiş altıgen. */
export function hexPoints(o: Offset, scale = 1): string {
  const { x, y } = hexCenter(o);
  const w = S * scale;
  const h = (HH / 2) * scale;
  return [[x - w, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w, y], [x + w / 2, y + h], [x - w / 2, y + h]]
    .map(([px, py]) => `${(px ?? 0).toFixed(1)},${(py ?? 0).toFixed(1)}`).join(' ');
}

export function allHexes(size?: GridSize): Offset[] {
  const out: Offset[] = [];
  const rows = size?.rows ?? ROWS, cols = size?.cols ?? COLS;
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) out.push({ col, row });
  return out;
}

/** Görev H1: dünya dikdörtgenine (pay ile) düşen altıgenler (ekran dışını çizmemek için). */
export function hexesIn(size: GridSize | undefined, rect: { x: number; y: number; w: number; h: number }, margin = S * 2): Offset[] {
  return allHexes(size).filter((h) => {
    const c = hexCenter(h);
    return c.x >= rect.x - margin && c.x <= rect.x + rect.w + margin && c.y >= rect.y - margin && c.y <= rect.y + rect.h + margin;
  });
}

const noRoll = () => 0.5;
const tryCommand = (state: BattleState, cmd: Command) =>
  execute(state, cmd, contextFor(state, 'actorId' in cmd ? cmd.actorId : ''), noRoll);

/** Yürüyerek gidilebilen altıgenler ve maliyetleri (motorun `move` komutu denenerek). */
export function movableHexes(state: BattleState, actorId: string): Map<string, number> {
  const out = new Map<string, number>();
  const actor = state.combatants[actorId];
  if (!actor?.pos || state.status !== 'active') return out;
  // Görev H1: yalnızca menzildeki altıgenler denenir (geniş haritada bütün ızgarayı denemek yavaş); hızın iki katı
  // (Dash) + 1 altıgen payı, hareket her adımda en az 1 altıgen harcar.
  const reach = Math.ceil(ftToHex(Math.max(actor.speed, actor.fly ?? 0, 30) * 2, state)) + 1;
  // Dar kenar (145+): sabit zarla düşen yürüyüş menzili kesmesin (kenar zarı gerçek yürüyüşte atılır).
  const deneme = kenarsiz(state, actorId);
  // Yalnız bütçeyle varılabilen altıgenler denenir (tek arama; öbürleri zaten "hareket yetmiyor").
  const size = gridOf(state);
  const varis = size ? costsFrom(actor.pos, size, moveCostFn(deneme, deneme.combatants[actorId] as Combatant), speedHexes(actor, state) - actor.movementUsed) : null;
  for (const h of allHexes(size)) {
    const uzak = uzak166(state, actor, h);
    if (uzak > reach || (varis && uzak > 1 && !varis.has(hexKey(h)))) continue;
    const r = tryCommand(deneme, { type: 'move', actorId, to: h });
    const ev = r.ok ? r.events[0] : undefined;
    // Yol bir kural yüzünden yarıda kesiliyorsa (batak, buz) o altıgene varılamaz.
    const last = ev?.type === 'moved' ? ev.path[ev.path.length - 1] : undefined;
    if (ev?.type === 'moved' && last && last.col === h.col && last.row === h.row) out.set(hexKey(h), ev.cost);
  }
  return out;
}

/** Atlanabilen altıgenler (motorun `jump` komutu denenerek; yarım altıgen kayması dahil). */
export function jumpHexes(state: BattleState, actorId: string): Offset[] {
  const actor = state.combatants[actorId];
  if (!actor?.pos || state.status !== 'active') return [];
  return allHexes(gridOf(state)).filter((h) => !(h.col === actor.pos?.col && h.row === actor.pos?.row) && tryCommand(state, { type: 'jump', actorId, to: h }).ok);
}

export interface AttackChoice {
  id: string;
  label: string;
  /** Yapılabilirse komut; yapılamıyorsa null ve nedeni `detail`de. */
  command: Command | null;
  /** Görev OYUNCU-HEDEF-DOST: zararlı eylem dosta (`ally`) ya da yardım düşmana (`foe`): arayüz bir kez onay ister. */
  cross?: 'ally' | 'foe';
  detail: string;
  /** Görev KUSANMA PR 2: silahın ikonu (`EsyaIkonu`; büyülüde kendi eşyası, düzde silah kimliği). */
  ikon?: string;
}

/** Tek hedefli büyü mü (alan büyüleri haritada hedef altıgen ister). */
export function isAreaSpell(spell: Spell): boolean {
  // Görev HEDEF-SOR: Prismatic Spray ve Reverse Gravity (`aimHex`; alanı `aimArea`).
  return nisanIster(spell) || spell.area !== undefined && (spell.mechanics.kind === 'save' || spell.mechanics.kind === 'sleep');
}

function previewText(state: BattleState, actor: Combatant, target: Combatant, reach: Reach): { ok: boolean; text: string } {
  const r = checkReach(state, actor, target, reach);
  if (!r.ok) return { ok: false, text: r.error };
  const V = t().view;
  const parts: string[] = [];
  if (actor.pos && target.pos) {
    const d = uzak166(state, actor, target);
    parts.push(V.distance(d, hexToFt(d, state)));
  }
  if (r.cover) parts.push(V.cover(r.cover));
  // Kuyruk K69: çok altıgenli hedefin gövdesi.
  if (isMultiHex(state, target)) parts.push(V.bodyHexes(target.size, bodyOf(state, target).length));
  // Kuyruk K68c: görüş hattı engelin üstünden (irtifa).
  if (r.over) parts.push(V.seenOver(r.over));
  // Kuyruk K71d (sürüm 59+, K8): yüksek zemin tek satır: ft farkıyla; havadaki/yüzdeki için "sayılmaz".
  const k8 = highGroundOf(state, actor, target);
  if (k8) {
    if (k8.aloft && Math.abs(k8.ft) >= 10) parts.push(V.k71dAloft);
    else if (k8.side > 0) parts.push(V.k71dHigh(k8.ft));
    else if (k8.side < 0) parts.push(V.k71dLow(-k8.ft));
  } else {
    const ha = heightOf(state, actor);
    const ht = heightOf(state, target);
    if (ha > ht) parts.push(V.highGround);
    if (ha < ht) parts.push(V.lowGround);
  }
  for (const s of r.sources) parts.push(`${motorText(s.reason)} (${s.effect === 'advantage' ? V.adv : V.dis})`);
  return { ok: true, text: parts.join(' · ') };
}

/** Hedef seçilince: sıradaki savaşçının o hedefe yapabileceği saldırılar ve önizlemesi. */
export function attackChoices(state: BattleState, actorId: string, targetId: string): AttackChoice[] {
  const actor = state.combatants[actorId];
  const target = state.combatants[targetId];
  if (!actor || !target || actor.id === target.id) return [];
  // Ölü ya da kaldırılmış (0 HP canavar, ölü karakter, kaybolan çağrı) hedef olamaz; ölmekte ya da stabil (baygın)
  // karakter hedef olabilir (SRD 5.2.1: Unconscious; Görev U).
  if (!isTargetable(target) || target.summon?.gone) return [];
  const out: AttackChoice[] = [];
  // Görev OYUNCU-HEDEF-DOST: dosta zararlı eylem onaylı (SRD hedefi tarafla sınırlamıyor); kendisi ve sivil hariç ayrım yok.
  const sameSide = target.side === actor.side;
  const add = (id: string, label: string, reach: Reach, command: Command, cross?: 'ally' | 'foe') => {
    const p = previewText(state, actor, target, reach);
    out.push({ id, label, command: p.ok ? command : null, detail: p.text, ...(cross ? { cross } : {}) });
  };
  const hostile = sameSide ? 'ally' as const : undefined;
  actor.weaponOptions.forEach((o, i) => {
    add(`w${i}`, savasSilahAdi(actor, motorText(o.label)), optionReach(o), { type: 'attack', actorId, targetId, option: o }, hostile);
    const ikon = silahKimlikIkonu(savasciSahibi(actor), o.weaponId);
    if (ikon) out[out.length - 1]!.ikon = ikon;
  });
  // Görev TE99 (99+): kalkanla kullanılamayan iki elli silah kapalı, nedeniyle.
  (actor.shieldBlocked ?? []).forEach((o, i) => out.push({ id: `wb${i}`, label: savasSilahAdi(actor, motorText(o.label)), command: null, detail: t().view.shieldTwoHanded }));
  // Görev HEX-TAKIM (214): zırhı giyilmeyen silah kapalı, nedeniyle.
  if (actor.kilitliSilah) out.push({ id: 'wk', label: actor.kilitliSilah.esya, command: null, detail: motorText(kilitNedeni(actor.kilitliSilah)) });
  actor.attacks.forEach((a, i) => {
    // Haritalı savaşta alanlı saldırı (nefes, koni, çizgi) hedefle değil "Nefes / alan" menüsünden, önizlemeyle (Görev R4).
    if (state.map && a.area) return;
    const used = sarjBekler(actor, i);
    if (used) out.push({ id: `m${i}`, label: a.name, command: null, detail: t().view.noRecharge });
    else add(`m${i}`, a.name, monsterAttackReach(a), { type: 'monster_attack', actorId, targetId, attackIndex: i }, hostile);
  });
  if (actor.multiattack) {
    const first = actor.attacks.find((a) => !a.recharge && a.repeat > 0);
    if (first) add('multi', 'Multiattack', monsterAttackReach(first), { type: 'multiattack', actorId, targetId }, hostile);
  }
  for (const name of actor.spellNames) {
    const spell = spells.find((s) => s.name === name);
    // Görev HEDEF-SOR: Power Word Stun, Kill ve Heal (`needsTarget`) `utility` olsa da hedefli.
    if (!spell || (spell.mechanics.kind === 'utility' && !hedefIster(spell)) || isAreaSpell(spell)) continue;
    if (spell.mechanics.kind === 'buff' && !spell.mechanics.ward) continue;
    // İyileştirme ve koruma (Shield of Faith) dostlara, diğerleri düşmanlara.
    const friendly = spell.mechanics.kind === 'heal' || spell.mechanics.kind === 'buff' || spell.mechanics.powerWord === 'heal';
    // Görev B5: büyü kaldırma (Dispel Magic, Remove Curse) iki tarafa da. Görev OYUNCU-HEDEF-DOST: karşı taraf da (onaylı,
    // `crossSide`); "willing creature" isteyen büyüler hariç (`data/dost-hedef.json`).
    const crossing = spell.mechanics.kind !== 'dispel' && (friendly ? !sameSide : sameSide);
    if (crossing && needsWilling(spell.name)) continue;
    const engel = hedefIster(spell) ? sozHedefProblem(state, actor, target, spell) ?? unseenTargetProblem(state, actor, spell, { targetId }) : null;
    if (engel) { out.push({ id: `s-${name}`, label: spell.name, command: null, detail: engel }); continue; }
    add(`s-${name}`, spell.name, spellReach(spell, actor), { type: 'cast_spell', actorId, spellName: name, targetId, ...(crossing ? { crossSide: true as const } : {}) },
      crossing ? (friendly ? 'foe' : 'ally') : undefined);
  }
  return out;
}

/** Sıradaki savaşçının alan büyüleri (haritada hedef altıgen seçilir). */
export function areaSpellsOf(actor: Combatant): Spell[] {
  return actor.spellNames.map((n) => spells.find((s) => s.name === n)).filter((s): s is Spell => !!s && isAreaSpell(s));
}

/** Alan büyüsünün seçilen noktada kaplayacağı altıgenler. */
export function areaPreview(state: BattleState, actor: Combatant, spell: Spell, aim: Offset | null): Offset[] {
  if (!spell.area || !actor.pos) return [];
  return areaHexes(spell.area, actor.pos, aim, { cols: COLS, rows: ROWS }, state);
}

/**
 * Altıgenin zemin bilgisi, oyuncu sırasıyla (UNUTULANLAR-1): zeminin adı → geçiş → siper → saklanma → tehlike, yükseklik, yüzey, nesne.
 * Koordinat, ham zemin harfi (`"n"`) ve 0 yükseklik yalnız `raw` ile (Ayarlar ▸ Geliştirici "Altıgen ham bilgisi", `hexRawSetting.ts`).
 */
export function terrainInfo(state: BattleState, o: Offset, actor?: Combatant, opts: { raw?: boolean } = {}): string {
  const V = t().view;
  // Kuyruk 30 D1: bulunmamış gizli nesne zeminin adını değiştirmez (ad sızmasın).
  const tt = { ...terrainAt(state, o), name: zeminAdi(state, o) };
  // Görev MALEK-HARITA-V2: haritanın kendi zemin adı (asit) iki dilde.
  const zt = getLang() === 'en' ? zeminTuruOf(state, tt.char) : undefined;
  if (zt && zt.name === tt.name) tt.name = zt.nameEn;
  const raw = opts.raw ?? true;
  // Kuyruk K56: arazi × büyü açıkken zemin türü (etiketler) adın yanında.
  const tags = terrainSpellOn(state) ? terrainTags(state, o).map((x) => V.terrainTags[x] ?? x) : [];
  const parts = [`${raw ? `${hexText(o)} · "${tt.char}" ` : ''}${tt.name}${tags.length ? ` (${tags.join(', ')})` : ''}`];
  // Geçiş: maliyet, rampa, tırmanma, saplanma, batma, kayma, basamak.
  // Görev ZEMIN-SRD (225+): sırası gelenin yurdu ya da alıştığı zemin.
  const alisik = !!actor && zemin225On(state) && tt.movement === 'difficult' && zemineAlisik(actor, tt.char);
  // Görev ZEMIN-SRD-2 (226+): sırası gelenden küçük eşya yavaşlatmaz; 20° ve üstü rampa zorlu.
  const kucuk = !!actor && tt.movement === 'difficult' && kucukEsya(state, actor, o);
  const gecis = tt.movement === 'normal' && dikRampada(state, o) ? 'difficult' : tt.movement;
  parts.push(alisik ? V.moveHome(actor.name) : kucuk ? V.moveSmall(actor.name) : V.move[gecis] ?? gecis);
  if (state.map?.heights && isRamp(state, o)) parts.push(V.ramp);
  // Kuyruk K71b (sürüm 57+): geçilmez engelde tırmanma bilgisi (yüzey DC'si ve çarpanı ya da tırmanılmaz).
  if (climbOn(state) && tt.movement === 'blocked' && !tt.outOfBounds && !tt.flyersPass) parts.push(((s) => (s ? V.climbable(s.topFt, s.dc, s.carpan) : V.unclimbable))(surfaceAt(state, o)));
  if (isBog(state, o)) parts.push(V.bog);
  else if (tt.rule === 'deepWater' || (ruleOf(state, 'moat')?.terrain === tt.char)) parts.push(V.deepWater);
  if (tt.rule === 'ice' && ruleOf(state, 'ice')) parts.push(zemin225On(state) ? (actor && buzdaYurur(actor) ? V.iceHome : V.iceSrd) : V.ice);
  if (tt.char === CONVEYOR_CHAR && ruleOf(state, 'conveyor')) parts.push(V.conveyor(conveyorFlow(state) !== null));
  else if (tt.stairs) parts.push(V.stairs);
  // Siper: zeminin verdiği, görüşü kesmesi, hangi düşmana karşı (Görev SIPER-GIZLEN).
  if (tt.cover) parts.push(V.coverPlain(tt.cover));
  // Kuyruk K68c (sürüm 52): yüksekliği bilinen engel (duvar, kapı, panel) görüşü tepesine dek keser.
  if (tt.blocksSight) parts.push(((top) => (Number.isFinite(top) ? V.blocksSightTo(top) : V.blocksSight))(ruleVersion(state) >= 52 ? obstacleTopFt(state, o) : Infinity));
  const siper = siperInfo(state, actor, o);
  if (siper) parts.push(siper);
  // Gizlenme (Görev K): saklanılabilir mi, neden; sırası gelen savaşçıya göre (bitişik düşman, gece, gözcü).
  const gizlen = state.map ? hideInfo(state, actor, o) : '';
  if (gizlen) parts.push(gizlen);
  if (tt.hazard) parts.push(`${tt.hazard.damage} ${tt.hazard.damageType}`);
  // Görev MALEK-HARITA-V2: çukurun zararı (düşme; dibi yanıyorsa ateş de).
  const pit = tt.rule === 'pitFall' ? ruleOf(state, 'pitFall') : undefined;
  if (pit) parts.push(V.pit(String(pit.damage), (pit.burn as { damage?: string } | undefined)?.damage));
  // Kuyruk 26: yükseklik katmanlı haritada seviye ve ft.
  const lv = state.map?.heights ? heightAt(state, o) : tt.height;
  if (raw || lv) parts.push(state.map?.heights ? V.heightLevel(lv, lv * levelFeet(state)) : V.height(lv));
  const loot = ruleOf(state, 'loot');
  if (loot && (tt.char === 'h' || tt.char === 'k')) parts.push(V.loot(String(loot.note ?? V.lootDefault)));
  const marks = mapMarks(state);
  if (marks.traps.has(hexKey(o))) parts.push(V.trap);
  if (marks.warn.has(hexKey(o))) parts.push(V.lavaRising);
  if (marks.dark.has(hexKey(o))) parts.push(V.dark);
  // Görev Y1: yüzeyler (ad, kalan süre; SRD dışı olanlar "ev kuralı").
  const surf = surfacesAt(state, o).map((z) => {
    const def = SURFACES[z.surface as keyof typeof SURFACES];
    const left = z.until !== undefined ? ` (${V.surfaceRounds(z.until - state.round + 1)})` : '';
    return `${getLang() === 'en' ? def.en : def.tr}${left}${def.srd.startsWith('ev kuralı') ? ` — ${V.houseRule}` : ''}`;
  });
  if (surf.length) parts.push(V.surface(surf.join(', ')));
  // Görev S2: nesne (ad, HP, AC, durum).
  const ob = objectAt(state, o);
  // Kuyruk 30 D1: bulunmamış gizli nesne bilgi kutusunda da yazmaz.
  if (ob && !concealed(state, ob)) {
    const def = OBJECTS[ob.kind];
    // Görev NESNE-GORUNUM: v2 haritada simgenin gösterdiği durum (yanıyor, sönük, okundu…); v1'de eski metin.
    const st = state.map?.izgara === 2 ? nesneDurumMetni(ob) : ob.kind === 'lever' ? V.leverState(ob.state === 'tipped') : ob.state ? (V.objectState[ob.state] ?? '') : '';
    parts.push(V.object(getLang() === 'en' ? def.en : def.tr, ob.hp, def.hp, def.ac, st));
    // Kuyruk KQ3 NA1: ağırlık oyuncuya da görünür (sürüm 80+).
    const lb = objectWeightLb(ob);
    if (nesneOn(state) && lb > 0) parts.push(t().na1.info(lb, t().na1.cls[weightClassOf(lb)] ?? ''));
  }
  return parts.join(' · ');
}

/** Kurulumda bir tarafın başlangıç altıgenleri. */
export function startZoneOf(state: BattleState, side: Combatant['side']): Offset[] {
  if (!state.map) return [];
  const map = getMap(state.map.id, { mirrored: state.map.mirrored, variantId: state.map.variantId, ...haritaSecimi(state.map) });
  return side === 'party' ? map.startZones.players : map.startZones.enemies;
}

/** Kurulumda savaşçının konabileceği altıgenler (motorun `place` komutu denenerek; masumlar dahil). */
export function placeHexes(state: BattleState, actorId: string): Offset[] {
  if (state.status !== 'setup') return [];
  // Kurulumu GM yapar: herkes haritanın her geçerli, boş altıgenine (Görev F).
  return allHexes(gridOf(state)).filter((h) => execute(state, { type: 'place', actorId, at: h }, GM_CONTEXT, noRoll).ok);
}

/** Haritadaki işaretler: lav uyarısı, bulunmuş tuzaklar, kapalı kapı, karanlık (ışıksız) altıgenler. */
export function mapMarks(state: BattleState): { warn: Set<string>; traps: Set<string>; dark: Set<string>; dim: Set<string> } {
  const warn = new Set((state.map?.lavaWarning?.hexes ?? []).map(hexKey));
  const traps = new Set([...(state.map?.trapsFound ?? []), ...(state.map?.trapsSprung ?? []), ...tuzakHexleri(state, true).map(hexKey)]);
  const dark = new Set<string>();
  const dim = new Set<string>();
  // Kuyruk K67a (sürüm 51): karanlık kuralında ve "Gece görüşü kuralları" açık gece haritasında karanlık + loş halka.
  if (dimLightOn(state) && darkRule(state)) {
    const lv = lightLevels(state);
    for (const h of allHexes(gridOf(state))) { const k = hexKey(h); const v = lv.get(k); if (!v) dark.add(k); else if (v === 'dim') dim.add(k); }
    return { warn, traps, dark, dim };
  }
  // Karartma yalnızca görüş sınırı olan karanlıkta (`darkness`); gecenin ışıksız altıgeni bilgi kutusunda.
  if (ruleOf(state, 'darkness')) {
    const lit = litHexes(state);
    for (const h of allHexes(gridOf(state))) if (!lit.has(hexKey(h))) dark.add(hexKey(h));
  }
  return { warn, traps, dark, dim };
}

/** GM'in tetikleyebileceği harita olayları ve kapı (bu haritada varsa). */
export function gmMapActions(state: BattleState): { triggers: string[]; gate: { at: Offset; state: string } | null } {
  const triggers = activeRules(state).map((r) => r.id).filter((id) => (TRIGGERED as readonly string[]).includes(id));
  const rule = ruleOf(state, 'gate');
  if (!rule || !state.map) return { triggers, gate: null };
  const at = ruleHex(state, rule.hex);
  return { triggers, gate: { at, state: gateAt(state, at)?.state ?? 'open' } };
}

/** Kuyruk 21 D2b: çalışan yürüyen merdiven altıgenleri için ok konumları (akış yönü, ekran açısı). */
export function conveyorArrows(state: BattleState): Array<{ key: string; x: number; y: number; angle: number }> {
  const flow = conveyorFlow(state);
  if (flow === null || !state.map) return [];
  const out: Array<{ key: string; x: number; y: number; angle: number }> = [];
  state.map.tiles.forEach((line, row) => [...line].forEach((ch, col) => {
    if (ch !== CONVEYOR_CHAR) return;
    const c = hexCenter({ col, row });
    out.push({ key: `${col},${row}`, x: c.x, y: c.y, angle: flowAngle(flow) });
  }));
  return out;
}
