/**
 * Y1 G2: eylem değerlendiricisi. Adayları (`actions.ts`) kuru çalıştırmayla (`preview.ts`) puanlar:
 * beklenen hasar (hedefin canıyla sınırlı), öldürme ve etkisiz bırakma, kontrol değeri (durum × hedefin tehdidi),
 * iyileştirme/koruma (eksik canla sınırlı, yerdeki dostu kaldırma), dost ateşi ve kendine hasar cezası, tehlikeli
 * altıgen (kendi konumu; itilen düşmanda değer), kaynak maliyeti (slot seviyesi, özellik kaynağı), düşman
 * konsantrasyonunu kırma, kendini koruma (düşük canda maruziyet). Ağırlıklar rolden (`data/yz-roller.json`).
 * Zorluk: Kolay en iyiyi ~%60 seçer (deterministik karma), Usta ilk adaylarda bir adım ileri bakar. Saf.
 */
import { bossEsya113On } from '../bossEsya113Surum';
import { moraDengeOn } from '../moraDengeSurum';
import { aiKip, slotCostFactor, Y114 } from '../yz114';
import { yz119On } from '../yz119Surum';
import { mechanicsAt } from '../spellVersion';
import aiData from '../../../data/yapay-zeka.json';
import { spells, buyuAdiyla } from '../../data';
import { type Offset } from '../../rules/hex';
import { adjacentFt, adjacentHexes, ftToHex } from '../../rules/hexScale';
import data from '../../../data/yz-roller.json';
import type { BattleState, Combatant, Command } from '../types';
import { aiStats, iyimserOnizleme, previewCommand, type CommandPreview } from './preview';
import { yzHiz } from '../yzSuzgec';
import type { AiHelpers, Candidate } from './actions';
import { uzak166 } from '../mesafe166';
import { uzak169 } from '../govde169';
import { boss176 } from '../duvarIzi176';
import { duvarKomutDegeri } from './duvar176';

export type AiRole = 'hasarci' | 'kontrolcu' | 'destek' | 'tank';
export type AiDifficulty = 'kolay' | 'normal' | 'usta';
export const AI_ROLES: AiRole[] = ['hasarci', 'kontrolcu', 'destek', 'tank'];

type Weights = (typeof data.roller)['hasarci'];
const C = data.sabitler;
const COND = data.durumDegeri as unknown as Record<string, number>;
const FLAG = data.bayrakDegeri as unknown as Record<string, number>;
const RULE = data.kuralOnceligi as unknown as Record<string, number>;
const PRIO = data.hedefOnceligi as unknown as Record<string, number>;

/** Yaratığın rolü: Game Master atadıysa o, yoksa veriden türetilir. */
export function roleOf(actor: Combatant, spellKinds?: { heal: number; control: number }): AiRole {
  if (actor.aiRole) return actor.aiRole;
  const k = spellKinds ?? { heal: 0, control: 0 };
  const heals = k.heal + (actor.features ?? []).filter((f) => /heal|iyiles/i.test(f.effect.kind)).length;
  if (actor.side === 'party' && heals >= data.rolTuretme.destekEsigi) return 'destek';
  if (k.control >= data.rolTuretme.kontrolEsigi) return 'kontrolcu';
  const melee = !actor.weaponOptions.some((o) => o.ranged) && !(actor.attacks ?? []).some((a) => a.ranged);
  if (actor.ac >= data.rolTuretme.tankAc && melee) return 'tank';
  return 'hasarci';
}

/**
 * Y2 G3: zorluk etiketi (K58 arayüzü okuyacak): Usta "deneysel" ve dürüst açıklama (`data/yz-roller.json`).
 */
export function difficultyNote(d: AiDifficulty, lang: 'tr' | 'en' = 'tr'): { experimental: boolean; text: string } | null {
  if (d !== 'usta') return null;
  const u = data.zorluk.usta;
  return { experimental: !!u.deneysel, text: u.aciklama[lang] };
}

export function difficultyOf(state: BattleState, side: Combatant['side']): AiDifficulty {
  return state.yz?.zorluk?.[side] ?? 'normal';
}

const pool = (c: Combatant): number => Math.max(0, c.hp) + (c.tempHp ?? 0);

/** Görev MORA-GUC-BAGLA B2 (119+): `data/yapay-zeka.json` `yz119`. */
const Y119 = (aiData as unknown as { yz119: { sure: { turTavan: number; iskonto: number; varsayilanTur: number; hasarlaBiter: number }; yukariSlot: { benzerlik: number; fark: number } } }).yz119;
interface Sure119 { n: number; repeat: boolean; breaks: boolean }
/** Büyünün süren etkisinin tur sayısı, tekrar kurtulması ve hasarla bitmesi (119+; büyü değilse ya da etkisizse null). */
export function spellSure(state: BattleState, cmd: Command): Sure119 | null {
  if (!yz119On(state) || cmd.type !== 'cast_spell') return null;
  const sp = buyuAdiyla(cmd.spellName);
  if (!sp) return null;
  const m = mechanicsAt(state, sp) as unknown as { kind?: string; conditions?: string[]; failEffect?: { rounds?: number; repeatSave?: boolean; breakOnDamage?: unknown; damageSave?: unknown }; effect?: { rounds?: number; repeatSave?: boolean; breakOnDamage?: unknown; damageSave?: unknown } };
  const e = m.failEffect ?? m.effect;
  const rounds = e?.rounds ?? Y119.sure.varsayilanTur;
  // Etkisiz `save` + durum (Hold Person): durum süresi kurtulma biter (her tur sonu tekrar).
  const repeat = e ? !!e.repeatSave || !!e.damageSave : m.kind === 'save' && !!m.conditions?.length;
  return { n: Math.max(1, Math.min(rounds, Y119.sure.turTavan)), repeat, breaks: !!e?.breakOnDamage };
}
/** Beklenen tur: Σ_{k<n} (iskonto × q)^k; q = tekrar kurtulmada tutmama olasılığı (ilk kurtulmanın olasılığından). */
export function expectedTurns(sure: Sure119, saveP: number | undefined): number {
  const q = sure.repeat ? Math.max(0, 1 - (saveP ?? 0.5)) : 1;
  const g = Y119.sure.iskonto * q * (sure.breaks ? Y119.sure.hasarlaBiter : 1);
  let t = 0, f = 1;
  for (let k = 0; k < sure.n; k++) { t += f; f *= g; }
  return t;
}
const condValue = (name: string): number => COND[name] ?? COND._varsayilan ?? 0.25;

export interface Scored extends Candidate {
  score: number;
  parts: Record<string, number>;
  preview: CommandPreview;
}

/** Düşmanların bu altıgendeki yaratığa erişimdeki toplam tehdidi (yakın dövüş bitişik, menzilli hepsi yarı). */
function exposure(state: BattleState, actor: Combatant, h: Offset, helpers: AiHelpers): number {
  let t = 0;
  for (const f of helpers.foes) {
    if (!f.pos) continue;
    const d = uzak169(state, f, { ...actor, pos: h });
    const ranged = f.weaponOptions.some((o) => o.ranged) || (f.attacks ?? []).some((a) => a.ranged);
    if (adjacentFt(d, state)) t += helpers.threat(f);
    else if (ranged) t += helpers.threat(f) * 0.3;
    else if (d <= adjacentHexes(state) + Math.ceil(ftToHex(f.speed, state))) t += helpers.threat(f) * 0.4;
  }
  void state;
  return t;
}

const onizlemeKipi = (actor: Combatant) => ({ range: false, ...(actor.tabanId ? { hizli: true } : {}) });

/** Tek komutun puanı ve bileşenleri. */
export function scoreCommand(state: BattleState, actor: Combatant, cmd: Command, helpers: AiHelpers, role: AiRole, p?: CommandPreview, diff: AiDifficulty = 'normal'): { score: number; parts: Record<string, number>; preview: CommandPreview } {
  const preview = p ?? previewCommand(state, cmd, undefined, onizlemeKipi(actor));
  const parts: Record<string, number> = {};
  const add = (k: string, v: number) => { if (v) parts[k] = (parts[k] ?? 0) + v; };
  if (!preview.ok) return { score: -Infinity, parts, preview };
  const w: Weights = data.roller[role];
  const low = actor.hp <= actor.maxHp * C.kotuCan;
  // Görev YZ-DUZELT (114+): YZ kipi (tekil/grup; 113 ve altı null: terimler yok).
  const kip = aiKip(state, actor);
  // Y2 G3: Usta'nın ek terimleri (öldürmeyi garantile, odaklı ateş, tehdit sırası, slotu güçlü hedefe sakla).
  const U = diff === 'usta' ? data.zorluk.usta : null;
  const maxThreat = U ? helpers.foes.reduce((m, f) => Math.max(m, helpers.threat(f)), 1) : 1;
  let mainThreat = 0;
  // Görev MORA-GUC-BAGLA B2 (119+): kontrol/zayıflatma beklenen tur sayısıyla (hasarla aynı ölçek: bir turluk tehdit × tur).
  const sure119 = spellSure(state, cmd);
  for (const t of preview.targets) {
    const c = state.combatants[t.id];
    if (!c) continue;
    const isAlly = c.side === actor.side || (actor.side === 'party' && !!c.civilian);
    const neutral = !isAlly && !!c.civilian;
    const threat = helpers.threat(c);
    const dmg = Math.min(t.damage.avg, pool(c));
    if (neutral) continue;
    if (!isAlly) {
      add('hasar', w.hasar * dmg);
      add('oldurme', w.oldurme * t.killP * (threat * 2 + C.oldurmeTaban));
      if (U && dmg > 0) {
        mainThreat = Math.max(mainThreat, threat);
        // Kalan can beklenen hasarın altındaysa (ölüm olasılığı yüksek) o hedefe odak.
        add('kesin', w.oldurme * Math.max(0, t.killP - U.kesinEsik) * (threat * 2 + C.oldurmeTaban) * U.kesin);
        // Yaralı hedefe yığılma (aynı turda dostların vurduğu): eksik can oranı × hasar.
        add('odak', w.hasar * dmg * (1 - Math.max(0, c.hp) / Math.max(1, c.maxHp)) * U.odak);
        // Tehdit sırası: en tehlikeli düşmana vurmak (en tehlikeliye göre oran, ortanın üstü artı).
        add('tehdit', w.hasar * dmg * (threat / maxThreat - 0.5) * U.tehdit);
      }
      // YZ-DUZELT (114+, grup): odak ateşi (yaralı hedefi bitir).
      if (kip === 'grup' && !U && dmg > 0) add('odak114', w.hasar * dmg * (1 - Math.max(0, c.hp) / Math.max(1, c.maxHp)) * Y114.grup.odak);
      let ctl = 0;
      for (const [k, pk] of Object.entries(t.conditions)) if (!c.conditions.includes(k)) ctl += pk * condValue(k) * threat;
      const turns = sure119 ? expectedTurns(sure119, t.saveP) : 1;
      add('kontrol', w.kontrol * ctl * turns);
      // K59: etkinin içeriğine göre değer (`effectWeight`; tanınmayan etki eskisi gibi `etkiDegeri`).
      add('zayiflatma', w.kontrol * t.effectValue * threat * turns);
      let dis = 0;
      for (const [k, pk] of Object.entries(t.flags)) if (k !== 'regenBlocked') dis += pk * (FLAG[k] ?? 0) * threat;
      add('etkisiz', w.kontrol * dis);
      // Yerdeki yenilenen düşmanın yenilenmesini kesmek onu öldürür (Kuyruk 41b).
      if (t.flags.regenBlocked) add('oldurme', w.oldurme * t.flags.regenBlocked * (threat * 2 + C.oldurmeTaban));
      if (c.concentration && t.damage.avg > 0) add('konsantrasyon', w.kontrol * C.konsantrasyonKirma * threat * (t.hitP ?? 1));
      // İtilen/ışınlanan düşmanın vardığı altıgenin riski (bataklık, lav kıyısı, alev): bir durum-turu ölçeğinde.
      const dest = t.movedTo ?? t.teleportedTo;
      if (dest) add('itme', w.kontrol * Math.min(3, helpers.risk(c, dest) / C.itmeRiski) * Math.max(threat, 3));
    } else {
      const self = t.self;
      const missing = Math.max(0, c.maxHp - Math.max(0, c.hp));
      const heal = Math.min(t.healing.avg, missing);
      // Canı azaldıkça her can puanı daha değerli (düşmesini önler): tam canda 1×, 0 canda 2×.
      const urgency = 1 + Math.max(0, 1 - Math.max(0, c.hp) / Math.max(1, c.maxHp));
      add('iyilestirme', w.iyilestirme * heal * urgency * (self && low ? 1.5 : 1));
      if (c.hp <= 0 && t.healing.avg > 0) add('canlandirma', w.iyilestirme * C.canlandirma * Math.max(threat, 3));
      const eff = Object.values(t.effects).reduce((s, x) => s + x, 0);
      add('guclendirme', w.guclendirme * eff * C.etkiDegeri * Math.max(threat, 2));
      // Korunan dost (Resilient Sphere: yalıtılmış, yaralı): çevresindeki düşman tehdidi kadar.
      if (t.flags.sealed && c.pos) add('koruma', w.guclendirme * t.flags.sealed * exposure(state, c, c.pos, helpers) * 0.5);
      let bad = 0;
      for (const [k, pk] of Object.entries(t.conditions)) if (!c.conditions.includes(k)) bad += pk * condValue(k) * Math.max(threat, 2);
      add('dostDurum', -w.dostAtesi * bad);
      if (self) add('kendi', -w.kendi * t.damage.avg * (low ? 2 : 1));
      else {
        add('dostAtesi', -w.dostAtesi * t.damage.avg);
        add('dostOlum', -w.dostAtesi * t.killP * (threat * 2 + C.oldurmeTaban));
      }
    }
  }
  // Kaynak maliyeti.
  // YZ-DUZELT (114+): yuva maliyeti kalan yuvaya göre (bolluk) ve tekilde ucuz (yüksek yuva savaş sonunda kalmasın).
  const slotCost = preview.spent.slots.reduce((s, l) => s + l * C.slotSeviye * (kip ? slotCostFactor(actor, l, kip) : 1), 0);
  const resCost = Object.values(preview.spent.resources).reduce((s, n) => s + n * C.kaynak, 0);
  add('kaynak', -w.kaynak * (slotCost + resCost));
  if (kip) for (const [k, v] of Object.entries(kipParts(state, actor, cmd, kip, parts))) add(k, v);
  // Görev BOSS-ESYA-KANCA (113+): boss profilinin YZ alanları (kaynak kuralı, imza eşya önceliği).
  for (const [k, v] of Object.entries(bossYzParts(state, actor, cmd, preview, w.kaynak))) add(k, v);
  // Görev YZ-DUVAR-ZAMAN (176+): duvarın değeri partiyi bölmesinden, Time Stop'unki ek turlardaki hazırlıktan (`helpers.zaman176`).
  if (boss176(state, actor) && cmd.type === 'cast_spell') {
    const sp = buyuAdiyla(cmd.spellName);
    add('duvar176', w.kontrol * (duvarKomutDegeri(state, actor, sp, cmd, helpers) ?? 0));
    if (cmd.spellName === 'Time Stop') add('zaman176', helpers.zaman176?.() ?? 0);
  }
  // Usta: slot/kaynak düşük tehditli hedefe harcanmaz (güçlü hedefi bekle).
  if (U && slotCost + resCost > 0 && mainThreat > 0) add('zamanlama', -w.kaynak * (slotCost + resCost) * U.zamanlama * Math.max(0, 1 - mainThreat / maxThreat));
  // Konum: kendi altıgeninin riski ve maruziyet (yalnız konum değişince).
  const to = preview.actorPos;
  if (actor.pos && to && (to.col !== actor.pos.col || to.row !== actor.pos.row)) {
    add('arazi', -w.arazi * (helpers.risk(actor, to) - helpers.risk(actor, actor.pos)) / C.riskOlcegi);
    const ex = exposure(state, actor, actor.pos, helpers) - exposure(state, actor, to, helpers);
    // Düşük canda bir turluk bitişik saldırılardan kaçmak yaklaşık o saldırıların değeri kadar. Y2: ağırlık can
    // oranına bağlı (korunmaEsik üstünde 0, 0 canda korunmaTavan): sağlıklı yakın dövüşçünün yaklaşması cezalanmaz
    // (Mağara/Kale: Trol hücumu ve yaklaşma eksi puanla seçilmiyor, savaş uzuyordu).
    const ratio = Math.max(0, actor.hp) / Math.max(1, actor.maxHp);
    // YZ-DUZELT (114+, tekil büyücü): menzilli saldırganlara karşı siper/maruziyet ağırlığı (can oranı eşiği yok).
    if (kip === 'tekil' && !meleeMinded(actor)) add('siper114', w.kendi * ex * C.korunmaTavan * Y114.tekil.siperCarpan);
    else add('korunma', w.kendi * ex * C.korunmaTavan * Math.max(0, (C.korunmaEsik - ratio) / C.korunmaEsik));
  }
  // Hedef öncelik sırası (yakalanan, Vex, hükümlü, koşucu, uzaklık): tek hedefli komutun hedefi önde ise küçük değer.
  const tid = (cmd as { targetId?: string }).targetId;
  const rank = tid ? helpers.foes.findIndex((f) => f.id === tid) : -1;
  if (rank >= 0) add('sira', C.sira * Math.max(0, 1 - rank / 4));
  const tgt = tid ? state.combatants[tid] : undefined;
  if (tgt && tgt.side !== actor.side) for (const k of helpers.priorityKeys(tgt)) add('oncelik', PRIO[k] ?? 0);
  const score = Object.values(parts).reduce((s, v) => s + v, 0);
  return { score, parts, preview };
}

/** YZ-DUZELT: yakın dövüşçü mü (en iyi yakın dövüş silahı en iyi menzilli silahtan ve hasar cantrip'inden az değil). */
export function meleeMinded(actor: Combatant): boolean {
  const avgOf = (d: string) => { const m = /^(\d+)d(\d+)([+-]\d+)?/.exec(d.replace(/\s/g, '')); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : Number(d) || 0; };
  const melee = actor.weaponOptions.filter((o) => !o.ranged && !o.spell).map((o) => avgOf(o.damage));
  if (!melee.length) return false;
  const ranged = actor.weaponOptions.filter((o) => o.ranged || o.spell).map((o) => avgOf(o.damage));
  return Math.max(...melee) >= Math.max(0, ...ranged) && (actor.spellNames.length === 0 || actor.spellSaveDc === null || Math.max(...melee) >= 10);
}

/**
 * YZ-DUZELT (114+): kip terimleri. Tekil: kontrol/etkisizleştirme/zayıflatma × (1 + dusmanKatsayi × (düşman − 1)); konsantrasyon
 * yokken konsantrasyon büyüsüne +konsantrasyonBonus; tank rolündeki yakın dövüşçünün menzilli/fırlatma saldırısına, bir düşman
 * bu tur yürüme menzilindeyken −kapanCeza. Grup: büyücü/iyileştirici dostuna bitişik düşmana saldırıya +korumaOncelik.
 */
function kipParts(state: BattleState, actor: Combatant, cmd: Command, kip: 'tekil' | 'grup', parts: Record<string, number>): Record<string, number> {
  const out: Record<string, number> = {};
  const foes = Object.values(state.combatants).filter((c) => c.side !== actor.side && c.hp > 0 && !c.civilian);
  if (kip === 'tekil') {
    const mult = Y114.tekil.dusmanKatsayi * Math.max(0, foes.length - 1);
    const ctl = (parts.kontrol ?? 0) + (parts.etkisiz ?? 0) + (parts.zayiflatma ?? 0);
    if (ctl > 0 && mult > 0) out.tekilKontrol = ctl * mult;
    if (cmd.type === 'cast_spell' && !actor.concentration && buyuAdiyla(cmd.spellName)?.concentration) out.tekilKons = Y114.tekil.konsantrasyonBonus;
    if (cmd.type === 'attack' && cmd.option.ranged && !cmd.option.spell && roleOf(actor) === 'tank' && meleeMinded(actor) && actor.pos) {
      const reach = Math.floor(ftToHex(actor.speed, state)) + adjacentHexes(state);
      if (foes.some((f) => f.pos && uzak166(state, f, actor) <= reach)) out.kapan114 = -Y114.tekil.kapanCeza;
    }
  } else {
    const tid = (cmd as { targetId?: string }).targetId;
    const t = tid ? state.combatants[tid] : undefined;
    if (t && t.side !== actor.side && t.pos && Object.values(state.combatants).some((a) => a.side === actor.side && a.id !== actor.id && a.hp > 0 && a.spellNames.length > 0
      && a.spellSaveDc !== null && a.pos && adjacentFt(uzak166(state, a, t), state))) out.koruma114 = Y114.grup.korumaOncelik;
  }
  return out;
}

/** Görev BOSS-ESYA-KANCA: komut imza eşyasının düğmesi mi (`pk:esya:<kimlik>:` ya da `pk:esya:<kimlik>/<özellik>:`); sıradaki yeri ya da -1. */
export function bossItemRank(actor: Combatant, cmd: Command): number {
  const list = actor.bossProfil?.yz?.esyaOnceligi;
  if (!list?.length || cmd.type !== 'use_feature') return -1;
  return list.findIndex((id) => cmd.feature.startsWith(`pk:esya:${id}:`) || cmd.feature.startsWith(`pk:esya:${id}/`));
}

/**
 * Görev MORA-CUBBE-VE-DENGE 3a: komut `yz.buyuOnceligi` listesindeki bir büyü mü (savaşın ilk `turEnCok` turunda); sıradaki yeri ya da -1.
 */
export function bossSpellRank(state: Pick<BattleState, 'round' | 'kuralSurumu'>, actor: Combatant, cmd: Command): number {
  const p = actor.bossProfil?.yz?.buyuOnceligi;
  if (!p?.buyuler.length || cmd.type !== 'cast_spell' || !moraDengeOn(state) || (p.turEnCok !== undefined && state.round > p.turEnCok)) return -1;
  return p.buyuler.indexOf(cmd.spellName);
}

/**
 * Görev BOSS-ESYA-KANCA (kural sürümü 113+; `data/yz-roller.json` `bossYz113`): `yz.kaynak.carpan` maliyet cezasını ölçekler;
 * `yz.kaynak.guclu` güçlü slotlu büyüyü koşulunda serbest bırakır (ceza kalkar + değer), koşul yokken saklatır; `yz.esyaOnceligi`
 * imza eşyasının düğmesine sırasıyla değer ekler. Profilsiz ya da 112 ve altı: boş.
 */
function bossYzParts(state: BattleState, actor: Combatant, cmd: Command, preview: CommandPreview, wKaynak: number): Record<string, number> {
  const y = actor.bossProfil?.yz;
  if (!y || !bossEsya113On(state)) return {};
  const B = (data as unknown as { bossYz113: { esyaOncelik: number; gucluBonus: number; gucluSakla: number; buyuOncelik: number } }).bossYz113;
  const out: Record<string, number> = {};
  const slotCost = preview.spent.slots.reduce((s, l) => s + l * C.slotSeviye, 0);
  const resCost = Object.values(preview.spent.resources).reduce((s, n) => s + n * C.kaynak, 0);
  if (typeof y.kaynak?.carpan === 'number' && slotCost + resCost > 0) out.bossKaynak = -wKaynak * (slotCost + resCost) * (y.kaynak.carpan - 1);
  const g = y.kaynak?.guclu;
  const strong = g ? preview.spent.slots.filter((l) => l >= g.yuvaEnAz) : [];
  if (g && strong.length) {
    const now = g.zaman === 'hep' || (g.zaman === 'yariCan' && actor.hp <= actor.maxHp / 2) || (g.zaman === 'faz2' && (actor.faz ?? 1) >= 2);
    out.bossGuclu = now ? B.gucluBonus + wKaynak * strong.reduce((s, l) => s + l * C.slotSeviye, 0) : -B.gucluSakla;
  }
  const rank = bossItemRank(actor, cmd);
  const n = y.esyaOnceligi?.length ?? 0;
  if (rank >= 0 && n) out.bossEsya = B.esyaOncelik * (1 - rank / (2 * n));
  // Görev MORA-CUBBE-VE-DENGE 3a: öncelikli kontrol büyüsü: düşmanlarda beklenen etki (durum, etkisiz bırakma bayrağı, süren etki:
  // hedef başına en olası olanı, toplam en çok 1) × değer; hedefsiz alan (Forcecage kafesi) kuralın önerisiyle 1 sayılır.
  const sr = bossSpellRank(state, actor, cmd);
  const sn = y.buyuOnceligi?.buyuler.length ?? 0;
  if (sr >= 0 && sn) {
    const foes = preview.targets.filter((t) => !t.ally && !t.self);
    const hit = foes.reduce((s, t) => s + Math.max(0, ...Object.values(t.conditions), ...Object.values(t.flags), ...Object.values(t.effects)), 0);
    const v = foes.length ? Math.min(1, hit) : preview.events.some((e) => e.type === 'zone_created' || (e.type === 'time_stop' && boss176(state, actor))) ? 1 : 0;
    if (v > 0) out.bossBuyu = B.buyuOncelik * v * (1 - sr / (2 * sn));
  }
  return out;
}

/**
 * Görev YZ-HIZ: listenin yalnız en iyisi okunacaksa kazanamayacak aday tam önizlenmez. Adayın üst sınırı iyimser önizlemenin
 * (`iyimserOnizleme`) olumlu puan terimlerinin toplamıdır; `sinirPay` katı + `sinirEk` bile en iyinin `nativeOverUpcast` sonrası düşebileceği en alt
 * değerin altındaysa aday bırakılır. Sınırı yüksek olan önce puanlanır. `koru`: listede ayrıca ilk `adet` adayı okunacak küme.
 * `yeter`: çağıran yalnız en iyinin bu puana ulaşıp ulaşmadığına bakar: kesin ulaşan bulununca durulur.
 */
export interface EnIyi { taban?: number; yeter?: number; koru?: { mi: (c: Candidate) => boolean; adet: number } }
const YZ_HIZ = (aiData as unknown as { yzHiz: { sinirPay: number; sinirEk: number; enAzAday: number } }).yzHiz;

/** Bütün adayları puanlar (yüksekten düşüğe; geçersizler düşer). `enIyi`: yalnız en iyisi okunacak. */
export function evaluateCandidates(state: BattleState, actor: Combatant, cands: Candidate[], helpers: AiHelpers, role: AiRole, legacy?: Command | null, diff: AiDifficulty = 'normal', enIyi?: EnIyi): Scored[] {
  const legacyKey = legacy ? JSON.stringify(legacy) : '';
  aiStats.candidates += cands.length;
  const puanla = (c: Candidate, p?: CommandPreview): Scored | null => {
    const r = scoreCommand(state, actor, c.cmd, helpers, role, p, diff);
    if (!Number.isFinite(r.score)) return null;
    let score = r.score;
    // Görev MAHSER-YOL-A PR2: canavar tabanlı kâğıtta Attack ile Multiattack aynı eylemin iki seçeneği: Attack kalan bütün saldırılarıyla tartılır.
    const ek = actor.tabanId && c.cmd.type === 'attack' ? ((actor.economy.attacksLeft || actor.attacksPerAction) - 1) * (r.parts.hasar ?? 0) : 0;
    if (ek > 0) { score += ek; r.parts.ekSaldiri = ek; }
    if (legacyKey && JSON.stringify(c.cmd) === legacyKey) { score += C.eskiOncelik; r.parts.eski = C.eskiOncelik; }
    if (c.desc.rule) {
      const v = RULE[c.desc.id] ?? C.kuralOncelik;
      // Kural üreticisi koşulu kendisi denetledi: kaynak maliyetinin yarısı geri (kural "değer" dedi).
      const back = -(r.parts.kaynak ?? 0) / 2;
      score += v + back; r.parts.kural = v + back;
    }
    return { ...c, score, parts: r.parts, preview: r.preview };
  };
  const budar = !!enIyi && yzHiz.acik && diff === 'normal' && cands.length >= YZ_HIZ.enAzAday;
  const out = (budar ? enIyiler(state, actor, cands, puanla, enIyi) : cands.map((c) => puanla(c))).filter((x): x is Scored => !!x);
  if (yz119On(state)) nativeOverUpcast(out);
  return out.sort((a, b) => b.score - a.score);
}

function enIyiler(state: BattleState, actor: Combatant, cands: Candidate[], puanla: (c: Candidate, p?: CommandPreview) => Scored | null, enIyi: EnIyi): Array<Scored | null> {
  const sonuc: Array<Scored | null> = cands.map(() => null);
  const ust = cands.map((c) => {
    const p = iyimserOnizleme(state, c.cmd, onizlemeKipi(actor));
    if (!p) return Infinity;
    const s = p.ok ? puanla(c, p) : null;
    return s ? Object.values(s.parts).reduce((t, v) => t + Math.max(0, v), 0) : -Infinity;
  });
  // En iyi aday yukarı yuvalıysa kendi yuvasının büyüsünün altına inebilir (en çok `benzerlik` kadar); o büyünün kendisi de bırakılmamalı.
  const alt = (1 - Y119.yukariSlot.benzerlik) ** 2;
  const yeter = enIyi.yeter ?? 0;
  let tepe = Math.max(enIyi.taban ?? 0, 0);
  const korunan: number[] = [];
  for (const i of ust.map((_, k) => k).sort((a, b) => (ust[b] as number) - (ust[a] as number) || a - b)) {
    const c = cands[i] as Candidate;
    const u = ust[i] as number;
    if (u === -Infinity) continue;
    if (yeter > 0 && tepe * alt >= yeter) break;
    const kume = enIyi.koru?.mi(c) ? korunan[enIyi.koru.adet - 1] ?? 0 : Infinity;
    if (u * YZ_HIZ.sinirPay + YZ_HIZ.sinirEk < Math.min(Math.max(tepe, yeter), kume) * alt) continue;
    const s = puanla(c);
    sonuc[i] = s;
    if (!s) continue;
    tepe = Math.max(tepe, s.score);
    if (enIyi.koru?.mi(c)) { korunan.push(s.score); korunan.sort((a, b) => b - a); }
  }
  return sonuc;
}

/**
 * Görev MORA-GUC-BAGLA B2 (119+): harcanan yuva büyünün seviyesinin üstündeyse (seçilen ya da alt yuva kalmadığı için kendiliğinden)
 * ve aynı yuva seviyesinin kendi büyüsünün (kontrol büyüleri dahil) en iyi adayı yukarı yuvalı adayın puanının (1 − benzerlik)
 * katından az değilse, yukarı yuvalı aday o adayın biraz altına iner (`yukariSlot` parçası). Puanı belirgin üstünse dokunulmaz.
 */
export function nativeOverUpcast(out: Scored[]): void {
  const lv = (s: Scored): { spell: number; slot: number } | null => {
    if (s.cmd.type !== 'cast_spell') return null;
    const sp = spells.find((x) => x.name === (s.cmd as { spellName: string }).spellName);
    const slot = s.preview.spent.slots[0];
    return sp && sp.level >= 1 && slot ? { spell: sp.level, slot } : null;
  };
  const best = new Map<number, number>();
  for (const s of out) { const l = lv(s); if (l && l.spell === l.slot) best.set(l.slot, Math.max(best.get(l.slot) ?? -Infinity, s.score)); }
  for (const s of out) {
    const l = lv(s);
    if (!l || l.slot <= l.spell) continue;
    const nat = best.get(l.slot);
    if (nat === undefined || nat < s.score - Y119.yukariSlot.benzerlik * Math.abs(s.score)) continue;
    const to = nat - Y119.yukariSlot.fark;
    if (to < s.score) { s.parts.yukariSlot = to - s.score; s.score = to; }
  }
}

/** Deterministik karma (0–1): aynı durumda aynı seçim (simülasyon ve replay tekrarlanabilir). */
function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 100000) / 100000;
}

/**
 * Zorluğa göre seçim. Kolay: `enIyi` olasılıkla en iyi, yoksa ilk `aday` içinden biri. Usta: ilk `ileriBakis` aday
 * için `follow(cmd)` (komut uygulandıktan sonra aynı yaratığın en iyi sonraki komutunun puanı) × `ileriAgirlik`.
 */
export function pickByDifficulty(state: BattleState, actor: Combatant, scored: Scored[], difficulty: AiDifficulty, follow?: (cmd: Command) => number): Scored | null {
  if (!scored.length) return null;
  if (difficulty === 'kolay') {
    const k = `${state.round}|${state.turnIndex}|${actor.id}|${actor.hp}|${actor.movementUsed}|${actor.economy.action ? 1 : 0}|${actor.economy.attacksLeft}`;
    const r = hash01(k);
    if (r < data.zorluk.kolay.enIyi || scored.length === 1) return scored[0] as Scored;
    const pool2 = scored.slice(1, Math.max(2, data.zorluk.kolay.aday));
    return pool2[Math.floor(hash01(`${k}#`) * pool2.length)] ?? (scored[0] as Scored);
  }
  if (difficulty === 'usta' && follow) {
    const top = scored.slice(0, data.zorluk.usta.ileriBakis);
    let best: { s: Scored; v: number } | null = null;
    for (const s of top) {
      const v = s.score + data.zorluk.usta.ileriAgirlik * Math.max(0, follow(s.cmd));
      if (!best || v > best.v) best = { s, v };
    }
    return best?.s ?? (scored[0] as Scored);
  }
  return scored[0] as Scored;
}
