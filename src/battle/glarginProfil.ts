/**
 * Görev GLARGIN-MIDE (229+): bir büyünün Glargin'e ne getirdiği (hasar türleri, durumlar, başka etki) ve ona karşı bağışıklığı ya da
 * direnci. Liste tutulmaz: hasar motorun hasar profilinden (`profileIn` + `adjustDamage`: tür, soy, eşya, süren etki, biçim, büyü
 * direnci), durum `immuneTo` + `wardedFrom`'dan sorulur. Büyünün içeriği kendi verisinden (yapıldığı sürümün mekaniği) okunur, zar
 * sonucundan değil: dolu ve boş midede, isabette ve ıskada aynı. Tanınmayan her alan "başka etki" sayılır (büyü bağışık sayılmaz).
 *
 * Soran `glarginCore.ts`'e sorgu `mideKanca.ts` kaydıyla bağlanır (bu modülü `yutma.ts` yükler).
 */
import { spells } from '../data';
import type { Spell } from '../data/types';
import { adjustDamage } from '../rules/damage';
import { registerBuyuProfili, type BuyuIpucu, type BuyuKarsiligi } from './mideKanca';
import { wardedFrom } from './mind';
import { immuneTo } from './reduce';
import { globalRule } from './ruleControl';
import { mechanicsAt } from './spellVersion';
import { grantsAfterImmunity } from './srdD3';
import { uykusuz } from './uykusuz';
import { profileIn } from './zones';
import type { BattleState, Combatant } from './types';

type Ham = Record<string, unknown>;

/** Yaratığa kendi başına bir şey yapmayan alanlar (hasar ve durum ayrıca okunur; geri kalanı hedefleme, geometri, not). */
const SAF = new Set(['kind', 'damage', 'damageType', 'damageChoices', 'split', 'save', 'halfOnSave', 'halfOnMiss', 'scalesWithLevel', 'rays', 'raysByLevel',
  'upcast', 'conditions', 'conditionChoices', 'choiceEffects', 'effect', 'failEffect', 'zone', 'aftermath', 'afterHit', 'burst', 'ongoing', 'smiteSave',
  'approx', 'sigmayan', 'kapsamDisi', 'gmNote', 'gmNoteEn', 'gmNoted', 'k19', 'offCombat', 'ignoresCover', 'castOnly', 'held', 'selfLight', 'selfLightDim',
  'repeat', 'addCastingMod', 'lingering', 'leap', 'leapPick', 'leapAsk', 'reaction', 'cloud', 'stormBonus', 'stormTakeover', 'extraTargets', 'extraWithinFt',
  'freeShape', 'multiPoint', 'areaTargets', 'area83', 'cylinderFt', 'wallPathFt', 'pathRules', 'melee', 'drain', 'dustAtZero', 'notBelowOne', 'maxHpDrain',
  'riseZombie', 'freeHand', 'bladeRecall', 'explode', 'swapChoice', 'autoFailTypes', 'autoSuccessTypes', 'targetFt', 'failEffectSingle', 'failEffectGate',
  'abilityChoices', 'curse', 'vsTypes', 'sphereTerrain', 'smiteReveal', 'wardLight', 'sleeplessPass', 'lingerMoveFt', 'destroysForce', 'destroysSphere', 'ignitesObjects', 'spellAttackInstead', 'illusion', 'illusionAt']);
/** Süren etkide yalnız durumu taşıyan ya da süresini anlatan alanlar. */
const ETKI_SAF = new Set(['grants', 'rounds', 'icon', 'targets', 'side', 'save', 'repeatSave', 'repeatSaveUnseen', 'repeatSaveEvery', 'repeatTally', 'tallyFailGrants', 'damageSave',
  'breakOnDamage', 'breakOnAct', 'charm', 'saveAdvantage', 'onlyTypes', 'delayed', 'sourceTurnDamage', 'repeatFailDamage', 'untilSourceTurn', 'untilSourceTurnEnd', 'needsHearing']);
/** Alanın (zone) kendi alanları: zemin ve geometri büyüyü yutmayla değişmez. */
const ALAN_SAF = new Set(['rounds', 'on', 'save', 'damage', 'damageType', 'half', 'conditions', 'hold', 'escape', 'once', 'color', 'icon', 'obscured', 'difficult', 'ground',
  'surface', 'heightFt', 'heightFromRadius', 'notCaster', 'casterEnd', 'castTrigger', 'sideDamage', 'targets', 'light', 'lightDim', 'drift', 'casterTurn', 'budget', 'occupy',
  'solid', 'panels', 'panelHp', 'panelAc', 'panelImmune', 'panelVuln', 'frigidAir', 'cutDamage', 'bead', 'windWall', 'dispersesGas', 'siegePass', 'camouflaged', 'healAllies']);

const nesne = (v: unknown): v is Ham => !!v && typeof v === 'object' && !Array.isArray(v);
const dizi = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

interface Icerik { turler: Set<string>; durumlar: Set<string>; baska: boolean }

function icerik(m: Ham, secim: string | undefined, ek: readonly string[], bagisikDurum: (d: string) => boolean, bicimde: boolean): Icerik {
  const turler = new Set<string>(), durumlar = new Set<string>();
  let baska = false;
  const tur = (v: unknown) => { if (typeof v === 'string' && v) turler.add(v.toLowerCase()); };
  const durum = (v: unknown) => { for (const d of dizi(v)) durumlar.add(d); };
  /** `{ type }` biçimli hasar (gecikmeli, süren, tur başı). */
  const zar = (v: unknown) => { if (nesne(v)) tur(v.type); };
  for (const [k, v] of Object.entries(m)) if (v !== undefined && v !== null && !SAF.has(k) && !/^(a\d|s\d|k\d+c?|g6|y1|mb7|m\d+|b102)$/.test(k)) baska = true;

  // Seçilen tür: yapımdaki seçim; yoksa olaylarda görülen (`ek`); o da yoksa büyünün varsayılanı.
  const secmeli = dizi(m.damageChoices);
  if (secmeli.length && secim && secmeli.includes(secim)) tur(secim);
  else if (!secmeli.length || !ek.length) tur(m.damageType);
  for (const t of ek) tur(t);
  if (Array.isArray(m.split)) for (const p of m.split) zar(p);
  if (m.damage && !turler.size) baska = true;
  if (nesne(m.burst)) tur(m.burst.damageType);
  if (nesne(m.ongoing)) tur(m.ongoing.type);
  if (nesne(m.smiteSave)) durum(m.smiteSave.grants);

  /** Süren etki: durumları hiç tutmuyorsa (bağışık) öbür alanları da işlemez. */
  let verir = false;
  const etki = (v: unknown) => {
    if (!nesne(v)) return;
    const verdigi = dizi(v.grants);
    durum(verdigi);
    durum(v.tallyFailGrants);
    if (verdigi.length) { verir = true; if (grantsAfterImmunity(verdigi, bagisikDurum) === null) return; }
    zar(v.delayed); zar(v.sourceTurnDamage); zar(v.repeatFailDamage);
    for (const [k, x] of Object.entries(v)) if (x !== undefined && x !== null && !ETKI_SAF.has(k)
      && !(k === 'raw' && nesne(x) && Object.keys(x).every((r) => r === 'shakeable' || r === 'breakOnDamageDealt'))) baska = true;
  };
  const secilen = secim && nesne(m.choiceEffects) ? m.choiceEffects[secim] : undefined;
  etki(secilen ?? m.failEffect);
  etki(secilen ? undefined : m.effect);
  etki(m.afterHit);
  if (!secilen && !secim && nesne(m.choiceEffects)) for (const v of Object.values(m.choiceEffects)) etki(v);

  for (const alan of [m.zone, m.aftermath]) {
    if (!nesne(alan)) continue;
    tur(alan.damageType);
    durum(alan.conditions);
    if (nesne(alan.castTrigger)) { tur(alan.castTrigger.damageType); durum(alan.castTrigger.conditions); }
    // `revertShape` yalnız biçim değiştirmiş yaratığa bir şey yapar.
    for (const [k, x] of Object.entries(alan)) if (x !== undefined && x !== null && !ALAN_SAF.has(k) && !(k === 'revertShape' && !bicimde)) baska = true;
    if (Array.isArray(alan.stages)) for (const s of alan.stages) if (nesne(s)) tur(s.damageType);
  }
  // Düz durum listesi yalnız etki kendi durumunu vermiyorsa geçerli (`failEffect.grants` varsa onunkiler).
  if (!verir) {
    const secenekler = dizi(m.conditionChoices);
    if (secim && (secenekler.includes(secim) || secilen)) durumlar.add(secim);
    else durum(m.conditions);
  }
  return { turler, durumlar, baska };
}

const bul = (i: BuyuIpucu): Spell | undefined => (i.id ? spells.find((s) => s.id === i.id) : undefined) ?? spells.find((s) => s.name === i.ad);

function mekanik(state: BattleState, i: BuyuIpucu): Ham | null {
  const s = bul(i);
  if (!s) return null;
  const temel = s.mechanics.upgrade && globalRule(state, 'spellsK19') ? { ...s, mechanics: { ...s.mechanics, ...s.mechanics.upgrade, upgrade: undefined } } : s;
  const { upgrade, ...m } = mechanicsAt(state, temel);
  void upgrade;
  return m as unknown as Ham;
}

/** Büyü bu yaratığa karşı: bağışık (hiçbir parçası işlemez), dirençli (kalan bütün hasar türleri) ya da olağan (null). */
export function buyuKarsiligi(state: BattleState, c: Combatant, casterId: string | undefined, ipucu: BuyuIpucu): BuyuKarsiligi {
  const bagisikDurum = (d: string) => immuneTo(c, d, state, casterId) || wardedFrom(state, c.id, casterId, d);
  let x: Icerik;
  if (ipucu.turler) x = { turler: new Set(ipucu.turler), durumlar: new Set(), baska: false };
  else {
    const m = mekanik(state, ipucu);
    if (!m) return null;
    if (m.sleeplessPass && uykusuz(c)) return 'bagisik';
    x = icerik(m, ipucu.secim, ipucu.ek ?? [], bagisikDurum, !!c.shape);
  }
  const prof = profileIn(state, c, true, casterId ? state.combatants[casterId] : undefined);
  const not = (t: string) => adjustDamage(10, t, prof).note;
  const kalan = [...x.turler].filter((t) => not(t) !== 'immune');
  if (!x.baska && x.turler.size + x.durumlar.size > 0 && !kalan.length && [...x.durumlar].every(bagisikDurum)) return 'bagisik';
  return kalan.length && kalan.every((t) => not(t) === 'resistant') ? 'direncli' : null;
}

registerBuyuProfili(buyuKarsiligi);
