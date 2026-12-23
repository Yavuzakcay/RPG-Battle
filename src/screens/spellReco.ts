/**
 * Görev ONERI-ROL: büyü önerisi (yalnız oluşturucu; kural, komut ya da kayıt alanı eklemez). Her büyünün tek ana kullanım alanı
 * (`spellRole`) mekanik veriden türetilir, türetilemeyen `data/buyu-rolleri.json` `ezme`'den gelir. `pickSpells` hakkı rol
 * turlarıyla doldurur: önce sınıfın çekirdeği, sonra en az seçilmiş roller, rol içinde en yüksek güç kademesi ve seviye. Rol sırası,
 * kademe ve çekirdek veride; kodda ad yok. Saf.
 */
import type { Spell, SpellMechanics } from '../data/types';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { areaOfMechanics, mechanicsAt } from '../battle/spellVersion';
import data from '../../data/buyu-rolleri.json';

export const SPELL_ROLES = ['tekHedefHasar', 'alanHasar', 'kontrol', 'iyilestirme', 'savunma', 'guclendirme', 'zayiflatma', 'hareket', 'cagirma', 'tepki', 'yardimci'] as const;
export type SpellRole = (typeof SPELL_ROLES)[number];

const OVERRIDE = data.ezme as Record<string, string>;
const ORDER = data.sira as Record<string, string[]>;
const CANTRIP_ORDER = data.cantripSirasi as Record<string, string[]>;

/** Büyünün güncel kurallardaki mekaniği (savaşla aynı birleştirme; önce `upgrade`). */
function current(spell: Spell): SpellMechanics {
  const up = spell.mechanics.upgrade;
  return mechanicsAt({ kuralSurumu: CURRENT_RULES }, up ? { ...spell, mechanics: { ...spell.mechanics, ...up } } : spell);
}

type Bag = Record<string, unknown>;
const has = (o: object | null | undefined, ...keys: string[]) => !!o && keys.some((k) => { const v = (o as Bag)[k]; return v !== undefined && v !== null && v !== false; });

/** Kendine ya da dosta süren etkinin alanı (`effect` alanlarından; sıra öncelik). */
function allyEffectRole(e: object): SpellRole {
  if (has(e, 'extraAction', 'weaponOverride', 'dice', 'hpBonus', 'maxHeal', 'polymorph', 'variants')) return 'guclendirme';
  if (has(e, 'fly', 'airborne', 'speedFt', 'climb', 'jumpFt', 'waterWalk', 'freeMove', 'bonusGrant', 'dashOnCast', 'ethereal')) return 'hareket';
  if (has(e, 'ac', 'acMin', 'resist', 'reduce', 'images', 'attackedDis', 'grants', 'blink', 'sanctuary', 'bond', 'deathWard', 'tempHp', 'tempHpNow',
    'spellGlobe', 'antimagic', 'immune', 'immuneDamage', 'allyAura', 'auraLife', 'saveAdvAgainst')) return 'savunma';
  return 'yardimci';
}

/** Düşmandaki etki: yerinden, turundan ya da iradesinden eden `kontrol`, yalnız zarını/zırhını düşüren `zayiflatma`. */
const enemyEffectRole = (m: SpellMechanics, e: object | undefined): SpellRole =>
  (m.conditions?.length || m.pushFt || has(m, 'calm') || has(e, 'grants', 'command', 'banished', 'dominate', 'speedZero', 'sealed', 'charm', 'confused', 'compel', 'polymorph') ? 'kontrol' : 'zayiflatma');

/** Mekanikten türetilen rol. */
function derivedRole(spell: Spell): SpellRole {
  const m = current(spell);
  const word = (m as { powerWord?: string }).powerWord;
  const area = areaOfMechanics(m, spell.area);
  const e = m.effect as object | undefined;
  const wide = !!area || m.lingering === 'aura' || has(m, 'extraTargets');
  if (spell.castingTime === 'reaction' || m.reaction) return 'tepki';
  if (m.offCombat) return 'yardimci';
  if (has(m, 'massHeal') || word === 'heal') return 'iyilestirme';
  if (has(m, 'retreat')) return 'hareket';
  switch (m.kind) {
    case 'heal': case 'revive': case 'cure': return 'iyilestirme';
    case 'summon': return m.damage ? 'alanHasar' : 'cagirma';
    case 'teleport': return 'hareket';
    case 'dispel': return 'yardimci';
    case 'attack': return 'tekHedefHasar';
    case 'smite': return m.damage ? 'tekHedefHasar' : 'kontrol';
    case 'mark': return 'guclendirme';
    case 'auto': return wide ? 'alanHasar' : 'tekHedefHasar';
    case 'buff': return m.selfBuff ? 'guclendirme' : 'savunma';
    case 'sleep': return 'kontrol';
    case 'save': {
      if (m.damage && !(m.conditions?.length && m.zone && !m.halfOnSave)) return wide ? 'alanHasar' : 'tekHedefHasar';
      return m.zone ? 'kontrol' : enemyEffectRole(m, m.failEffect as object | undefined);
    }
    case 'zone': {
      const z = m.zone as object | undefined;
      if (has(z, 'bead')) return 'alanHasar';
      if (has(z, 'windWall', 'repel')) return 'savunma';
      return has(z, 'light', 'lightDim') ? 'yardimci' : 'kontrol';
    }
    case 'effect': {
      if (m.damage || has(e, 'sourceTurnDamage')) return wide ? 'alanHasar' : 'tekHedefHasar';
      const side = (e as { side?: string } | undefined)?.side;
      if (!e || side === 'enemy' || (side === 'any' && has(e, 'sealed', 'polymorph') && !!m.save)) return enemyEffectRole(m, e);
      return allyEffectRole(e);
    }
    default:
      if (has(m, 'prismatic')) return 'alanHasar';
      if (word === 'kill') return 'tekHedefHasar';
      return word || has(m, 'reverseGravity', 'hpTiers') ? 'kontrol' : 'yardimci';
  }
}

const cache = new WeakMap<Spell, SpellRole>();
/** Büyünün tek ana kullanım alanı (`data/buyu-rolleri.json` `ezme` önce, yoksa mekanikten). */
export function spellRole(spell: Spell): SpellRole {
  const hit = cache.get(spell);
  if (hit) return hit;
  const role = (OVERRIDE[spell.id] as SpellRole | undefined) ?? derivedRole(spell);
  cache.set(spell, role);
  return role;
}

const offs = new WeakMap<Spell, boolean>();
/** Savaşta karşılığı yok (öneride en sona). */
export function spellOffCombat(spell: Spell): boolean {
  let hit = offs.get(spell);
  if (hit === undefined) offs.set(spell, hit = !!current(spell).offCombat);
  return hit;
}
const TIER = new Map(Object.entries(data.kademe).flatMap(([t, ids]) => ids.map((id) => [id, Number(t)] as const)));
/** Güç kademesi (veride): 3 vazgeçilmez, 2 iyi, 1 durumsal, 0 salt yardımcı (yazılmayan da), −1 savaş dışı. */
export const spellTier = (spell: Spell): number => (spellOffCombat(spell) ? -1 : TIER.get(spell.id) ?? 0);
/** Sınıfın çekirdek büyüleri (kimlik, veri sırasıyla). */
export const coreSpells = (classId: string): readonly string[] => (data.cekirdek as Record<string, string[]>)[classId] ?? [];
/** Büyünün öneri koşulu (`zirhsiz`), yoksa undefined. */
export const spellCondition = (spell: Spell): string | undefined => (data.kosul as Record<string, string>)[spell.id];
/** Cantrip'in hasar türü (hasarsızda ve silah türüne bağlı olanda yok). */
export const cantripDamage = (spell: Spell): string | undefined => (spell.level === 0 && spell.mechanics.damage ? spell.mechanics.damageType : undefined);

export interface PickOptions {
  /** Kaç büyü (`keep` hariç, eklenecek sayı). */
  count: number;
  /** Rol sırası için sınıf (veride yoksa genel sıra). */
  classId: string;
  /** Sınıfın öncelik listesindeki yer (eşitlik bozma). */
  rank: (name: string) => number;
  /** Zaten seçili büyüler: rol, seviye ve konsantrasyon sayımına girer, yeniden seçilmez. */
  keep?: readonly Spell[];
  /** `keep` içinden rol sırasını etkilemeyenler (okul kotasının düşük seviyeli büyüleri; paylarda sayılır). */
  seeds?: readonly Spell[];
  /** Bir seviyeden en çok kaç büyü (yoksa sınırsız). */
  levelCap?: (level: number) => number;
  /** Ek süzgeç (büyü kitabının okul kotası); seçilenlerin üstüne bu büyü eklenebilir mi. */
  allow?: (spell: Spell, picked: readonly Spell[]) => boolean;
}

/** Aday kademeleri: iyi ve vazgeçilmezler bitmeden durumsal, o bitmeden salt yardımcı, en son savaş dışı. */
const STAGES = [2, 1, 0, -1];

/**
 * Hakkı doldurur. Önce sınıfın çekirdeği (veri sırasıyla). Sonra her adımda en az seçilmiş rol (eşitlikte veri sırası), o rolde
 * en yüksek kademe, sonra en yüksek seviye, sonra öncelik sırası. Kademe 2–3 aday varken kademe 1 seçilmez: önce sınırlar gevşer
 * (seviye payı → konsantrasyon payı → rol payı), sonra kademe düşer. Kalan hak, henüz büyüsü olmayan seviye sayısına inince yalnız o
 * seviyelerin iyi büyülerinden seçilir (slotu olan her seviyeden en az bir).
 */
export function pickSpells(pool: readonly Spell[], o: PickOptions): Spell[] {
  const keep = o.keep ?? [];
  const total = keep.length + o.count;
  const half = Math.ceil(total * data.rolPayi);
  const concMax = Math.floor(total * data.konsantrasyonPayi);
  const cantrip = pool.every((x) => x.level === 0);
  const table = cantrip ? CANTRIP_ORDER : ORDER;
  const order = [...new Set([...(table[o.classId] ?? table.genel ?? []), ...SPELL_ROLES])] as SpellRole[];
  const free = pool.map((x, i) => ({ x, i, role: spellRole(x), tier: spellTier(x) })).filter(({ x }) => !keep.includes(x));
  free.sort((a, b) => b.tier - a.tier || b.x.level - a.x.level || o.rank(a.x.name) - o.rank(b.x.name) || a.i - b.i);
  const levels = new Set(free.filter((f) => f.tier >= 0).map((f) => f.x.level));
  const picked: Spell[] = [];
  const seeds = new Set(o.seeds ?? []);
  const all = () => [...keep, ...picked];
  for (const id of coreSpells(o.classId)) {
    const f = free.find(({ x }) => x.id === id);
    if (f && picked.length < o.count && (!o.allow || o.allow(f.x, all()))) picked.push(f.x);
  }
  while (picked.length < o.count) {
    const cur = all();
    const n = new Map<SpellRole, number>();
    for (const x of cur) n.set(spellRole(x), (n.get(spellRole(x)) ?? 0) + 1);
    // Sıra puanı: tohumlar dışında o rolden kaç büyü var, eşitlikte verideki sıra.
    const turn = (r: SpellRole) => cur.filter((x) => !seeds.has(x) && spellRole(x) === r).length * 100 + order.indexOf(r);
    const conc = cur.filter((x) => x.concentration).length;
    const damage = new Set(cur.map(cantripDamage).filter((t) => t !== undefined));
    const missing = new Set([...levels].filter((l) => !cur.some((x) => x.level === l)));
    const reserve = missing.size > 0 && o.count - picked.length <= missing.size;
    const ok = (f: (typeof free)[number], relax: number) =>
      (relax >= 3 || ((n.get(f.role) ?? 0) < half && !(cantripDamage(f.x) !== undefined && damage.has(cantripDamage(f.x) as string))))
      && (relax >= 1 || !o.levelCap || cur.filter((x) => x.level === f.x.level).length < o.levelCap(f.x.level))
      && (relax >= 2 || !f.x.concentration || conc < concMax || f.x.level === 0);
    const left = free.filter((f) => !picked.includes(f.x) && (!o.allow || o.allow(f.x, cur)));
    const choose = (stage: number, only: boolean) => {
      const at = left.filter((f) => f.tier >= stage && (!only || missing.has(f.x.level)));
      for (let relax = 0; relax <= 3 && at.length > 0; relax++) {
        const c = at.filter((f) => ok(f, relax));
        if (!c.length) continue;
        const best = Math.min(...c.map((f) => turn(f.role)));
        return c.find((f) => turn(f.role) === best);
      }
      return undefined;
    };
    const next = STAGES.map((s) => () => (reserve ? choose(s, true) : undefined) ?? choose(s, false))
      .reduce<(typeof free)[number] | undefined>((hit, f) => hit ?? f(), undefined);
    if (!next) break;
    picked.push(next.x);
  }
  return picked;
}

/**
 * Seviye payı: birden çok seviyede slotu olan büyücüde o seviyenin slot sayısı + `seviyeEk` (tek slotluk en üst seviyeye
 * yığılmasın); Pact Magic'te ve tek seviyeli büyücüde sınır yok. `scale`: kitap gibi hazırlanandan büyük listeler.
 */
export function levelCapOf(slots: readonly number[], scale = 1): ((level: number) => number) | undefined {
  if (slots.filter((n) => n > 0).length < 2) return undefined;
  return (level) => Math.ceil(((slots[level - 1] ?? 0) + data.seviyeEk) * Math.max(1, scale));
}
