/**
 * Kuyruk 19 (SRD denetimi, görev 7): sihirli eşyaların savaş etkileri (`data/items.json`). Savaşçı oluşturulurken:
 * - `passive`: kalıcı süren etki `item:<id>` (direnç, uçuş, karanlık görüş, save avantajı, AC…; mevcut etki makinesi);
 * - `bonus.weapon`: bütün silah saldırılarına saldırı/hasar; `bonus.spell`: büyü saldırısı ve DC'si;
 * - `onHit`: silah isabetinde ek hasar (`itemHits`, yaratık türüne ve yakın/menzilliye göre);
 * - `spells` + `charges`: yüklü büyüler slotsuz yapılır (kaynak `item:<id>`, DC/saldırı eşyanınki).
 * Hepsi `srdK19` anahtarına bağlı (kapalıyken savaş başında kaldırılır: `create.ts` `stripItemsWhenOff`).
 */
import { silahTabani } from '../rules/silahKimlik';
import { items, type Item } from '../data';
import { esyaAt, pasifAt } from './esya205';
import { METIN_DUZELT6_VERSION } from './metinDuzelt6Surum';
import { direncSecimiOf } from '../rules/esyaDirenc';
import { eldivenEkleri, eldivenUstu } from './eldiven';
import type { ActiveEffect, AttackOption, Combatant } from './types';


export type ItemHit = { label: string; dice: string; type: string; vs?: string[]; ranged?: boolean; melee?: boolean; critOnly?: boolean; ammo?: boolean; weaponId?: string; replaceType?: boolean;
  /** Görev KARAR104 (A10, 104+ `k104` işareti): eşyanın bağlı silahı (null: uygun silah yok, ek işlemez); yoksa eski davranış. */
  bound?: string | null;
  /** Görev BOSS-ESYA-KANCA (113): turda bir (`traitTurns` anahtarı) ve seçilebilir hasar türleri (Hükümdar Vuruşu). */
  turdaBir?: string; secim?: string[];
  /** METIN-DUZELT PR F (209+): türünün direnci yok sayılır (Hükümdar Vuruşu, 10 taş). */
  direncYokSay?: true;
  /** KANCA-122 (122+): bağlı silahın (yoksa `weaponId`) bütün hasarı bu türde (`create.ts` savaş başında seçeneğe yazar). */
  forceType?: string; /** KATALOG-GUC (218) */ derinSudaYok?: true;
  /** ELDIVEN-AILESI (234+; `eldiven.ts`) */ eldiven?: true; tas?: true };

/** Bu saldırıya uygulanacak eşya isabet ekleri. */
export function itemHitsFor(actor: Combatant, option: AttackOption, target: Combatant, natural20 = false): ItemHit[] {
  const type = (target.creatureType ?? '').toLowerCase();
  // Görev TE99 (99+, `te99` işareti): eşya silaha bağlı: tür değişimi ek hasar değil (Javelin of Lightning, savaş başında
  // `altDamageType`), cephane eki yalnız cephaneli silahta (Ammunition of Slaying), silah eki yalnız o silahta.
  const t99 = !!actor.te99;
  return eldivenEkleri(actor, option, (actor.itemHits ?? []).filter((h) => (!h.critOnly || natural20) && (!h.vs || h.vs.includes(type)) && (!h.ranged || option.ranged) && (!h.melee || !option.ranged)
    && !(t99 && (h.replaceType || (h.ammo && !option.ammo) || (h.weaponId && silahTabani(option.weaponId ?? '') !== h.weaponId)))
    // Görev KARAR104 (A10, 104+): silah eşyasının eki yalnız bağlı silahla (SRD "made with this magic weapon").
    && !(actor.k104 && h.bound !== undefined && option.weaponId !== h.bound)));
}

/** Karakterin etkin (ayarlanmış) eşyalarından savaşçı parçaları. */
export interface ItemParts {
  traits: string[]; fallReduction: number; noStealthDis: boolean; rangedReduce?: string;
  effects: ActiveEffect[]; hits: ItemHit[]; casts: Record<string, { dc?: number; attack?: number; mod?: number }>; spellBonus: number;
  /** Görev MORA-CUBBE-VE-DENGE 3b (118+): ayrı büyü saldırısı / DC bonusu (en büyüğü). */
  spellAttackBonus: number; spellDcBonus: number;
  addSpells: string[]; addResources: Record<string, number>; addFree: Record<string, string>; weaponBonus: number;
  /** Görev TE99: cephane bonusu (Ammunition, +N) ve onun dışındaki silah bonusu ayrı (99+ yalnız cephaneli silaha). */
  ammoBonus: number; weaponBonusNoAmmo: number;
  /** Görev KARAR104 (A10): bağlanan silah eşyalarının bonusu silah kimliğine göre; bağlanmayan (silah olmayan) eşyaların bonusu `looseBonus`. */
  boundBonus: Record<string, number>; looseBonus: number;
  /** Görev YAKINDA-SIFIR Tur 6 (136+): eşya büyüsünün yapım seviyesi (`spells[].level`) ve yük bedeli (`spells[].cost`; yalnız 1'den farklı). */
  spellLevels: Record<string, number>; spellCosts: Record<string, number>;
}
/** Görev KARAR104 (A10): eşyanın bağlı silahı (`rules/itemBinding.ts`); `undefined` bağlanan türden değil, `null` uygun silah yok. */
export type BindFn = (itemName: string) => string | null | undefined;
export function itemParts(owned: string[], ownerId: string, bind: BindFn = () => undefined, /** Savaşın kural sürümü (205+ eşyanın `s205` katmanı). */ surum = 0,
  /** 211+: eşyanın seçilen direnç türleri (`CharacterSheet.esyaDirenc`). */ direncler?: Record<string, string[]>): ItemParts {
  const list = owned.map((n) => items.find((i) => i.name === n)).filter((i): i is Item => !!i);
  const effects: ActiveEffect[] = [];
  const hits: ItemHit[] = [];
  const addSpells: string[] = [];
  const addResources: Record<string, number> = {};
  const addFree: Record<string, string> = {};
  const casts: Record<string, { dc?: number; attack?: number; mod?: number }> = {};
  const spellLevels: Record<string, number> = {};
  const spellCosts: Record<string, number> = {};
  const traits: string[] = [];
  let fallReduction = 0;
  let noStealthDis = false;
  let rangedReduce: string | undefined;
  let weaponBonus = 0;
  let ammoBonus = 0;
  let weaponBonusNoAmmo = 0;
  let spellBonus = 0;
  let spellAttackBonus = 0;
  let spellDcBonus = 0;
  const boundBonus: Record<string, number> = {};
  let looseBonus = 0;
  for (const it0 of list) {
    const it = esyaAt(it0, surum);
    const bound = bind(it.name);
    const pasif0 = pasifAt(it, surum);
    const pasif = it.direncSecimi && surum >= METIN_DUZELT6_VERSION ? { ...pasif0, resist: [...((pasif0?.resist as string[] | undefined) ?? []), ...direncSecimiOf(it.direncSecimi, direncler?.[it.id])] } : pasif0;
    if (pasif) {
      // Savaşçı alanına giden özel anahtarlar (işaretler, düşme, gizlilik, eldiven tepkisi); kalanı süren etki.
      const { traits: tr, fallReduction: fr, noStealthDis: ns, rangedReduce: rr, ...rest } = pasif as Record<string, unknown>;
      for (const t of (tr as string[] | undefined) ?? []) if (!traits.includes(t)) traits.push(t);
      if (typeof fr === 'number') fallReduction = Math.max(fallReduction, fr);
      if (ns) noStealthDis = true;
      if (typeof rr === 'string') rangedReduce = rr;
      if (Object.keys(rest).length) effects.push({ ...(rest as Partial<ActiveEffect>), id: `item:${it.id}`, name: it.name, sourceId: ownerId } as ActiveEffect);
    }
    if (it.onHit) hits.push({ label: it.onHit.label ?? it.name, dice: it.onHit.dice, type: it.onHit.type, ...(it.onHit.vs ? { vs: it.onHit.vs } : {}), ...(it.onHit.ranged ? { ranged: true } : {}), ...(it.onHit.melee ? { melee: true } : {}), ...(it.onHit.critOnly ? { critOnly: true } : {}),
      ...(it.onHit.ammo ? { ammo: true } : {}), ...(it.onHit.weaponId ? { weaponId: it.onHit.weaponId } : {}), ...(it.onHit.replaceType ? { replaceType: true } : {}),
      ...(it.onHit.forceType ? { forceType: it.onHit.forceType } : {}), ...(it.onHit.derinSudaYok ? { derinSudaYok: true as const } : {}), ...(bound !== undefined ? { bound } : {}) });
    if (it.bonus?.weapon && !it.bonus.ammoOnly) {
      if (bound === undefined) looseBonus = Math.max(looseBonus, it.bonus.weapon);
      else if (bound) boundBonus[bound] = Math.max(boundBonus[bound] ?? 0, it.bonus.weapon);
    }
    weaponBonus = Math.max(weaponBonus, it.bonus?.weapon ?? 0);
    if (it.bonus?.ammoOnly) ammoBonus = Math.max(ammoBonus, it.bonus.weapon ?? 0); else weaponBonusNoAmmo = Math.max(weaponBonusNoAmmo, it.bonus?.weapon ?? 0);
    spellBonus = Math.max(spellBonus, it.bonus?.spell ?? 0);
    spellAttackBonus = Math.max(spellAttackBonus, it.bonus?.spellAttack ?? 0);
    spellDcBonus = Math.max(spellDcBonus, it.bonus?.spellDc ?? 0);
    // KATALOG-GUC (218 verisi): yükü gücünün düğmesinde harcanan eşya (`spells: []`); büyüsünün kaynağını gücü dolduran eşya (`buyuKaynagi`).
    if (it.spells && !it.spells.length) addResources[`item:${it.id}`] = it.charges ?? 1;
    if (it.spells?.length) {
      const res = it.buyuKaynagi ? `pk-esya-${it.id}-${it.buyuKaynagi}` : `item:${it.id}`;
      if (!it.buyuKaynagi) addResources[res] = it.charges ?? 1;
      casts[res] = { ...(it.dc ? { dc: it.dc } : {}), ...(it.attack ? { attack: it.attack } : {}), ...(it.mod !== undefined ? { mod: it.mod } : {}) };
      for (const sp of it.spells) {
        // Tur 6: seviye ve bedel büyüyü ilk veren eşyanınki (kaynak gibi).
        if (addFree[sp.name] === undefined) {
          if (typeof sp.level === 'number') spellLevels[sp.name] = sp.level;
          if (typeof sp.cost === 'number' && sp.cost !== 1) spellCosts[sp.name] = sp.cost;
        }
        addFree[sp.name] ??= res; addSpells.push(sp.name);
      }
    }
  }
  return { traits, fallReduction, noStealthDis, ...(rangedReduce ? { rangedReduce } : {}), effects, hits, casts, spellBonus, spellAttackBonus, spellDcBonus, addSpells, addResources, addFree, weaponBonus, ammoBonus, weaponBonusNoAmmo, boundBonus, looseBonus, spellLevels, spellCosts };
}

/**
 * Kuyruk 19: süreli eşya etkisinden saldırı ve hasar bonusu: Oil of Sharpness (`weaponPlus`), Potion of Giant Strength
 * (`strFloor`: STR saldırısında skor farkının değiştiricisi). Büyü saldırısına uygulanmaz.
 */
export function itemAttackPlus(actor: Combatant, option: AttackOption, on: boolean): number {
  if (!on || option.spell) return 0;
  const fx = actor.effects ?? [];
  const plus = eldivenUstu(actor, option.weaponId, Math.max(0, ...fx.map((e) => e.weaponPlus ?? 0)));
  const floor = Math.max(0, ...fx.map((e) => e.strFloor ?? 0));
  const str = option.ability === 'str' && floor > actor.strScore ? Math.floor((floor - 10) / 2) - Math.floor((actor.strScore - 10) / 2) : 0;
  // Kargış Bağı (CHA ile vuran): iksirin STR'si daha yüksekse fark kadar.
  const cha = option.ability === 'cha' && floor > 0 ? Math.floor((floor - 10) / 2) - (option.abilityMod ?? 0) : 0;
  return plus + Math.max(0, str, cha);
}
