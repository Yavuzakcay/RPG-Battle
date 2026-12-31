/**
 * Görev MENU-HASAR-HAK PR 2 (yalnız arayüz): menü öğesinin açıklama metni, var olan metinlerden ve kısaltılmadan: büyü ve eşya
 * (`describeTr`), alt sınıf kartı, sınıf özelliği prospektüsü, tür özelliği, silah prospektüsü, düğme ipucu (`hints`). İngilizcesi
 * olmayan metinde bugünkü "Description available in Turkish only" notu. Yalnız açıklama kartı (tembel parça) içe aktarır. Saf.
 */
import { aciklamaOf, classes, items, weapons, type Spell } from '../../data';
import type { AttackOption, BattleState, Combatant } from '../../battle';
import { specAt } from '../../battle/imza';
import { dugmeOf } from '../../battle/paket/core';
import { formMonsterId } from '../../battle/shapeMonsterCore';
import type { MonsterAbility } from '../../battle/monsterAbilities';
import { silahTabani } from '../../rules/silahKimlik';
import { tabanGizli } from '../../rules/turAdi';
import { findSubclass } from '../../rules/subclasses';
import { ESYA_DATA } from '../../dungeondex/prospektus/esya';
import { BUYU_DATA } from '../../dungeondex/prospektus/buyu';
import { OZELLIK_DATA } from '../../dungeondex/prospektus/ozellik';
import srdSpells from '../../../data/srd/spells.json';
import kisa from '../../../data/aciklamalar.json';
import { getLang, t } from '../../i18n';
import { actionHint } from '../actionHints';
import { propertyDescription, masteryDescription, weaponPropertyKeys } from '../descriptions';
import { describeTr, gucMetni, gucYazisi } from '../trDesc';
import { esyaOf, gucOf, yetenekOf } from '../menuOge';

const dolu = (l: Array<string | undefined>): string[] => [...new Set(l.map((x) => x?.trim() ?? '').filter(Boolean))];
/** Yalnız Türkçesi olan metin: İngilizce arayüzde not. */
const yalnizTr = (x: string | undefined): string | undefined => (x ? (getLang() === 'tr' ? x : t().common.descTrOnly) : undefined);

/** Büyü: açıklama; Türkçede ayrıca prospektüsün "nasıl", "risk" ve "kimler" cümleleri (İngilizcede SRD metninin içinde). */
export function buyuAciklamasi(sp: Spell): string[] {
  const k = BUYU_DATA.kayitlar[sp.id];
  const ek = getLang() === 'tr' && k ? dolu([k.nasil, k.risk, k.kimler]).join(' ') : '';
  return dolu([describeTr('buyu', sp.id), ek]);
}
/** Yukarı slotun (Cantrip'te seviyenin) ne kattığı. */
export function yukariMetni(sp: Spell): string {
  if (getLang() === 'tr') return BUYU_DATA.kayitlar[sp.id]?.yukari ?? '';
  return (srdSpells as { spells: Array<{ id: string; higherLevel?: string }> }).spells.find((x) => x.id === sp.id)?.higherLevel ?? '';
}

const altSinifKarti = (subId: string, fid: string): string | undefined => {
  for (const c of classes) {
    const d = findSubclass(c.id, subId)?.features.find((f) => f.id === fid)?.description;
    if (d) return (getLang() === 'en' ? d.en : d.tr) || yalnizTr(d.tr);
  }
  return undefined;
};
/** SRD sınıf metinleri (yalnız İngilizce arayüzde, kart açılınca iner). */
let srdSiniflar: Record<string, string> | null = null;
export const loadSrdSiniflar = async (): Promise<void> => {
  if (srdSiniflar) return;
  const d = (await import('../../../data/srd/classes.json')).default as unknown as { classes: Array<{ id: string; features: Array<{ id: string; text: string }> }> };
  srdSiniflar = Object.fromEntries(d.classes.flatMap((c) => c.features.map((f) => [`${c.id}:${f.id}`, f.text])));
};
/** Sınıf özelliği: Türkçede prospektüsün, İngilizcede SRD'nin tamamı; yoksa düğme ipucu ya da kısa özet. */
function sinifOzelligi(key0: string, ipucu: string): string[] {
  const key = key0.split('/')[0] as string, dil = getLang();
  const k = OZELLIK_DATA.sinif.kayitlar[key];
  const tam = dil === 'en' ? [srdSiniflar?.[key]] : k ? [k.ne, [k.nasil, k.risk].filter(Boolean).join(' ')] : [];
  return dolu(tam.some(Boolean) ? tam : [ipucu || aciklamaOf('yetenek', key, dil) || (kisa.features[dil] as Record<string, string>)[key]]);
}

/** Eşya: açıklaması ve katalog güçlerinin tamamı (`gucId` verilirse yalnız o güç). */
export function esyaAciklamasi(id: string, guc?: string): string[] {
  const it = items.find((x) => x.id === id);
  if (!it) return [];
  const gucler = (it.katalog?.ozellikler ?? []).filter((o) => !guc || o.ad === guc);
  // SRD eşyasının Türkçesi prospektüste de var; ham SRD metni (`it.text`, kısaltılmış) hiç yazılmaz.
  const pro = ESYA_DATA.sihirli.kayitlar[id] ?? ESYA_DATA.donanim.kayitlar[id];
  const en = getLang() === 'en';
  const acik = describeTr('esya', id) ?? ((en && it.katalog?.ozetEn) || yalnizTr(it.katalog?.ozet ?? pro?.ne));
  if (en) return dolu([guc && gucler.length ? '' : acik, ...gucler.map((o) => gucYazisi(o, 'en')).filter((g) => !g.tr).map((g) => `${g.ad}: ${g.metin}`)]);
  return dolu([guc && gucler.length ? '' : acik, [pro?.nasil, pro?.risk].filter(Boolean).join(' '), ...gucler.map((o) => `${o.ad}: ${gucMetni(o)}`)]);
}

/** Sabit düğmelerin ait olduğu sınıf özelliği (anahtar kodda sabit, metni veride). */
const OZELLIK: Array<[RegExp, string]> = [
  [/^surge$/, 'fighter:action-surge'], [/^wind$/, 'fighter:second-wind'], [/^rage$/, 'barbarian:rage'], [/^reckless$/, 'barbarian:reckless-attack'],
  [/^steady$/, 'rogue:steady-aim'], [/^strike$/, 'monk:martial-arts'], [/^stunning$/, 'monk:stunning-strike'], [/^superiorDefense$/, 'monk:superior-defense'],
  [/^font-/, 'sorcerer:font-of-magic'], [/^shape-/, 'druid:wild-shape'], [/^resurge-/, 'druid:wild-resurgence'], [/^magician-/, 'druid:archdruid'], [/^divine-intervention$/, 'cleric:divine-intervention'],
];
/** Karadul Çemberi ev kuralı düğmeleri: alt sınıf kartındaki özellik. */
const KARADUL: Record<string, string> = { 'ev:karadul/gaze': 'karadul-cemberi/bewitching-gaze', 'ev:karadul/spider': 'karadul-cemberi/spider-shape', 'ev:karadul/matriarch': 'karadul-cemberi/widow-matriarch' };
const TUR: Record<string, string> = {
  'srd19:stonecunning': 'dwarf/stonecunning', 'srd19:adrenaline-rush': 'orc/adrenaline-rush', 'srd19:draconic-flight': 'dragonborn/draconic-flight', 'srd19:large-form': 'goliath/large-form',
};
const INVOCATION: Record<string, string> = { 'eldritch-smite': 'eldritch-smite', gaze: 'gaze-of-two-minds', famStrike: 'pact-of-the-chain', famOrder: 'investment-of-the-chain-master' };

/** Canavar yeteneği ya da saldırısının açıklaması (`loadMonsterDescriptions` yüklüyse). */
export function canavarAciklamasi(c: Combatant, ad: string): string[] {
  const id = formMonsterId(c);
  const son = `:${ad.toLowerCase().replace(/\([^)]*\)/g, '').replace(/['’]/g, '').trim().replace(/[^a-z0-9]+/g, '-')}`;
  for (const tur of ['action', 'bonus', 'legendary', 'reaction', 'trait']) {
    const m = id && describeTr('canavar', `${id}/${tur}${son}`);
    if (m) return [m];
  }
  return [];
}

/** Özel ve Eşya menüsü öğesinin açıklaması. */
export function ogeAciklamasi(state: BattleState, c: Combatant, key: string, ipucu?: string): string[] {
  const hint = ipucu || actionHint(key) || (t().battle.menuKart.ipuclari.find(([k]) => key.startsWith(k))?.[1] ?? '');
  const e = esyaOf(key);
  if (e) return esyaAciklamasi(e.id);
  const y: MonsterAbility | undefined = yetenekOf(state, c, key);
  if (y) return canavarAciklamasi(c, y.en);
  const inv = INVOCATION[key];
  if (inv) return dolu([hint, describeTr('invocation', inv)]);
  const f = gucOf(c, key);
  if (f) {
    const paket = dugmeOf(c, f.key)?.feat;
    const kart = paket?.key ?? (f.key.startsWith('imza:') ? `${f.key.slice(5).split('/')[0]}/${specAt(f.key, state)?.ozellik ?? ''}` : KARADUL[f.key] ?? f.key);
    if (kart.startsWith('esya:')) return esyaAciklamasi(kart.slice(5).split('/')[0] as string, paket?.ad);
    const alt = /^(?:[a-z]+\/)?([^/:]+)[/:]([^/:]+)$/.exec(kart);
    const metin = alt && altSinifKarti(alt[1] as string, alt[2] as string);
    if (metin) return dolu([metin]);
    const tur = TUR[f.key] ?? (f.key.startsWith('species:') ? f.key.slice(8) : undefined);
    const turMetni = tur && describeTr('tur', tur);
    if (turMetni) return dolu([turMetni]);
    return sinifOzelligi(f.key, hint);
  }
  if (key === 'ac-el') return dolu([hint, altSinifKarti('imza_glargin', 'hungry-hand')]);
  const oz = OZELLIK.find(([re]) => re.test(key))?.[1];
  return dolu([hint, ...(oz ? sinifOzelligi(oz, '') : [])]);
}

/** Silahın açıklaması; büyülü silahta eşyanın kendisi önce. */
export function silahAciklamasi(o: AttackOption): string[] {
  const id = o.weaponId ?? '';
  if (/^unarmed/i.test(id)) return [t().battle.menuKart.silahsiz];
  const esya = id.includes('#') ? id.slice(id.indexOf('#') + 1) : '';
  return dolu([...(esya ? esyaAciklamasi(esya) : []), ...(esya && items.some((i) => i.id === esya && tabanGizli(i)) ? [] : [yalnizTr(ESYA_DATA.silah.kayitlar[silahTabani(id)]?.ne)])]);
}
/** Silahın özellikleri ve ustalığı, açıklamalarıyla. */
export function silahOzellikleri(o: AttackOption): { ozellik: string[]; ustalik: string } {
  const w = weapons.find((x) => x.id === silahTabani(o.weaponId ?? ''));
  const l = getLang();
  return { ozellik: w ? weaponPropertyKeys(w).map((k) => propertyDescription(k, l)).filter(Boolean) : [], ustalik: o.mastery ? masteryDescription(o.mastery, l) : '' };
}
export const nefesAciklamasi = (): string[] => dolu([describeTr('tur', 'dragonborn/breath-weapon')]);
/** Oyunda SRD'den farklı işleyen büyünün notu (iki dilde). */
export const buyuFarki = (id: string): string => t().dex.pro.spell.gameDiff[id] ?? '';
