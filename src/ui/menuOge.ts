/**
 * Görev MENU-HASAR-HAK (yalnız arayüz): savaş menüsü öğesinin (`actionMenu.ts` anahtarı) hakkı ve özeti. Hangi öğenin hangi kaynağı
 * harcadığı savaşçının kendi verisinden; öğenin yaptığı, motorun komutuyla ölçülür (`menuOzet.ts`). Hakkı bitmiş güç gizlenmez: soluk
 * durur ve "Hak kalmadı" yazar. Hakkı hiç olmayan (kaynaksız) güç eskisi gibi. Saf.
 */
import { items as esyalar } from '../data';
import type { AttackOption, BattleState, Combatant, Command } from '../battle';
import type { Offset } from '../rules/hex';
import { actionAttacks } from '../battle/economy';
import { breathOf } from '../battle/breath';
import { abilitiesOf } from '../battle/monsterAbilities';
import { t } from '../i18n';
import { placeOf, type MenuItem } from './actionMenu';
import { attackLabel } from './attackLabel';
import { areaAttacksOf } from './hud';
import { motorText } from './motorText';
import { savasSilahAdi } from './esyaGorunumu';
import { komutOzeti, silahOzeti, type MenuOzet } from './menuOzet';
import { gucMetni, hakMetni, kaynakMetni, saldiriMetni } from './menuOzetMetin';
import { acElDurumu } from '../battle/glarginCore';
import { acElMetni } from './acElMetni';

/** Sınıf gücü olmayan sabit menü anahtarlarının kaynağı. */
const SABIT: Record<string, string> = { surge: 'actionSurge', wind: 'secondWind', rage: 'rage', superiorDefense: 'focus', 'font-slot': 'sorceryPoints' };

export const yetenekOf = (state: BattleState, c: Combatant, key: string) => (!key.startsWith('mab-') ? undefined
  : abilitiesOf(state, c).filter((a) => key === `mab-${a.id}` || key.startsWith(`mab-${a.id}-`)).sort((a, b) => b.id.length - a.id.length)[0]);
export const gucOf = (c: Combatant, key: string) => c.features?.find((f) => key === f.key || key.startsWith(`${f.key}:`));
const sekil = (c: Combatant) => c.features?.find((f) => f.effect.kind === 'wildShape');

/** Öğenin harcadığı kaynak (yoksa undefined). */
export function kaynakOf(c: Combatant, key: string): string | undefined {
  const id = SABIT[key] ?? gucOf(c, key)?.resource ?? c.focusActions?.find((a) => a.id === key)?.resource
    ?? (key === 'stunning' ? c.stunning?.resource : key.startsWith('shape-') && key !== 'shape-off' ? sekil(c)?.resource : undefined);
  return id !== undefined && c.resources[id] !== undefined ? id : undefined;
}

/**
 * Hak satırı ve bitmiş hak: hakkı bittiği için yapılamayan öğe görünür kalır, nedeni "Hak kalmadı" (grubunda sona iner). Bitmiş Wild
 * Shape'te biçim listesi yerine tek satır.
 */
export function hakliOgeler(state: BattleState, c: Combatant, list: MenuItem[]): MenuItem[] {
  const M = t().battle.menuOzet;
  const acik: MenuItem[] = [], bitmis: MenuItem[] = [];
  const bos = { reason: M.hakYok, goster: true, bitti: true };
  let bicim = false;
  for (const it of list) {
    if (placeOf(it.key).area !== 'special') { acik.push(it); continue; }
    const y = yetenekOf(state, c, it.key);
    const k = kaynakOf(c, it.key);
    const kalan = y?.uses !== undefined ? c.resources[`mab:${y.id}`] ?? y.uses : k ? c.resources[k] ?? 0 : null;
    if (kalan === null) { acik.push(it); continue; }
    const hak = y?.uses !== undefined ? { hak: hakMetni({ kalan, toplam: Math.max(kalan, y.uses) }) } : kaynakMetni(c, k as string);
    if (!it.reason || kalan > 0) { acik.push({ ...it, ...hak }); continue; }
    if (it.key.startsWith('shape-')) {
      if (bicim) continue;
      bicim = true;
      const f = sekil(c);
      bitmis.push({ ...it, key: 'shape-yok', label: t().battle.label.featureName[f?.key ?? ''] ?? motorText(f?.name ?? it.label), ...hak, ...bos });
    } else bitmis.push({ ...it, ...hak, ...bos });
  }
  return [...acik, ...bitmis];
}

/** Öğeyi deneyecek komutlar: hedefe, altıgene, kendine. Ölçülecek bir şey yapmayan öğede null. */
function komutlar(state: BattleState, c: Combatant, key: string): ((kime: string, at: Offset) => Command[]) | null {
  const actorId = c.id;
  const f = gucOf(c, key);
  if (f) {
    const havuz = f.effect.kind === 'healPool' && f.resource ? c.resources[f.resource] ?? 0 : 0;
    // Can havuzunda miktarı oyuncu seçer: ortalama değil, "en çok" (`ogeOzeti`).
    if (f.effect.kind === 'healPool') return havuz > 0 ? (kime) => [{ type: 'use_feature', actorId, feature: f.key, targetId: kime, amount: havuz }] : null;
    const choice = key.startsWith(`${f.key}:`) ? { choice: key.slice(f.key.length + 1) } : {};
    const temel = { type: 'use_feature' as const, actorId, feature: f.key, ...choice };
    return (kime, at) => [{ ...temel, targetId: kime }, { ...temel, to: at }, { ...temel, targetId: kime, to: at }, temel];
  }
  if (key === 'wind') return () => [{ type: 'second_wind', actorId }];
  if (key === 'strike' || key === 'ac-el') return (kime) => [{ type: 'bonus_strike', actorId, targetId: kime }];
  if (key === 'eldritch-smite') return () => [{ type: 'eldritch_smite', actorId }];
  if (key === 'horde') { const o = c.weaponOptions[0]; return o ? (kime) => [{ type: 'horde_breaker', actorId, targetId: kime, option: o }] : null; }
  if (key === 'followup') return (kime) => [{ type: 'spell_followup', actorId, targetId: kime }];
  if (key.startsWith('item-')) return (kime) => [{ type: 'use_item', actorId, itemId: key.slice(5), targetId: kime }];
  const y = yetenekOf(state, c, key);
  if (y) { const option = key.length > y.id.length + 4 ? { option: key.slice(y.id.length + 5) } : {}; return (kime) => [{ type: 'monster_ability', actorId, abilityId: y.id, targetId: kime, ...option }]; }
  return null;
}

/** Öğenin motorda ölçülen özeti; ölçülecek bir şey yapmayan öğede null. */
export function ogeOlcumu(state: BattleState, c: Combatant, key: string): MenuOzet | null {
  // Vuruş veren Focus eylemi (Flurry of Blows): bonus vuruşun özeti, vuruş sayısıyla.
  const fo = c.focusActions?.find((a) => a.id === key);
  if (fo) return fo.strikes && c.bonusStrike ? kat(komutOzeti(state, c.id, 'strike', (kime) => [{ type: 'bonus_strike', actorId: c.id, targetId: kime }]), fo.strikes) : null;
  const k = komutlar(state, c, key);
  return k ? komutOzeti(state, c.id, key, k) : null;
}
/** Can havuzundan seçilen kadar veren güç (Lay On Hands): sayı değil "havuzdan". */
export const havuzMu = (c: Combatant, key: string): boolean => gucOf(c, key)?.effect.kind === 'healPool';
/** Öğenin hasar/can özeti (metin); yoksa ''. Eşyada sayı yoksa eşyanın kısa etkisi çağıranda. */
export function ogeOzeti(state: BattleState, c: Combatant, key: string, ara = ''): string {
  if (havuzMu(c, key)) return [t().battle.menuOzet.havuz, ara].filter(Boolean).join(' · ');
  return gucMetni(ogeOlcumu(state, c, key), ara);
}
const kat = (o: MenuOzet | null, n: number): MenuOzet | null => o && { ...o, hasar: o.hasar.map((p) => ({ ...p, kat: p.kat * n })) };

export const esyaOf = (key: string) => (key.startsWith('item-') ? esyalar.find((i) => i.id === key.slice(5)) : undefined);

/** Alan eylemlerinin (nefes, alan saldırısı) ölçümü ve özeti. */
export type AlanEylemi = { kind: 'monster'; index: number } | { kind: 'breath'; shape: 'cone' | 'line' };
export const alanOzeti = (state: BattleState, c: Combatant, act: AlanEylemi): string => gucMetni(alanOlcumu(state, c, act));
export function alanOlcumu(state: BattleState, c: Combatant, act: AlanEylemi): MenuOzet | null {
  return komutOzeti(state, c.id, JSON.stringify(act), (kime, at) => (act.kind === 'monster'
    ? [{ type: 'monster_attack', actorId: c.id, targetId: '', attackIndex: act.index, targetHex: at }, { type: 'monster_attack', actorId: c.id, targetId: kime, attackIndex: act.index, targetHex: at }]
    : [{ type: 'breath_weapon', actorId: c.id, shape: act.shape, targetHex: at }]));
}
/** Nefesin hakkı ("2/3 · uzun dinlenmede dolar"). */
export const nefesHaki = (c: Combatant): string => { const id = breathOf(c)?.spell ? undefined : c.breath?.resource; return id && c.resources[id] !== undefined ? Object.values(kaynakMetni(c, id)).filter(Boolean).join(' · ') : ''; };

export interface SaldiriSatiri { ad: string; ozet: string; menzil: string; olcum: MenuOzet | null; /** Silah (`weaponOptions`) ya da canavar saldırısı (`attacks` sırası). */ silah?: AttackOption; saldiri?: number }
/** Bu tur Attack eylemiyle kalan vuruş (eylem kullanılmadıysa tam sayısı). */
export const kalanVurus = (c: Combatant): number => (c.economy.attacksLeft > 0 ? c.economy.attacksLeft : c.economy.action ? 0 : actionAttacks(c, false));
/** "Saldır"da hedef seçilmeden önceki liste: taşınan her silah ve canavarın hedefli saldırıları (alan saldırıları kendi menüsünde). */
export function saldiriSatirlari(state: BattleState, c: Combatant): SaldiriSatiri[] {
  const M = t().battle.menuOzet;
  const satir = (ad: string, o: Pick<AttackOption, 'range' | 'reachFt' | 'returns' | 'bumerang'>, olcum: MenuOzet | null, ek: Pick<SaldiriSatiri, 'silah' | 'saldiri'>): SaldiriSatiri => {
    const menzil = o.range ? `${M.menzil(o.range[0], o.range[1])}${o.returns || o.bumerang ? `, ${t().equip.doner}` : ''}` : M.erisim(o.reachFt ?? 5);
    // GLARGIN-MIDE (229+): Aç El vuruşunun o anki zarı ve nedeni.
    const el = ek.silah ? acElDurumu(state, c, ek.silah) : null;
    return { ad, ozet: [saldiriMetni(olcum, menzil), el ? acElMetni(el) : ''].filter(Boolean).join(' · '), menzil, olcum, ...ek };
  };
  const alan = new Set(areaAttacksOf(c).map((x) => x.index));
  return [
    ...c.weaponOptions.map((o) => satir(savasSilahAdi(c, motorText(o.label)), o, silahOzeti(state, c.id, (targetId) => ({ type: 'attack', actorId: c.id, targetId, option: o }), !!o.range), { silah: o })),
    ...c.attacks.flatMap((a, i) => (alan.has(i) ? [] : [satir(attackLabel(a), a.ranged && a.range ? { range: a.range } : { reachFt: a.reachFt }, silahOzeti(state, c.id, (targetId) => ({ type: 'monster_attack', actorId: c.id, targetId, attackIndex: i }), !!a.ranged), { saldiri: i })])),
  ];
}
