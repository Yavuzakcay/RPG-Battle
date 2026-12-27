/**
 * Donanım açıklamaları (Görev H): zırh, kalkan, silah ve eşyanın bir satır özeti ve ayrıntısı.
 * Yalnızca veri alanlarından üretilir (data/armor.json, weapons.json, items.json; SRD 5.2.1 tabloları).
 */
import type { Armor, Item, Weapon } from '../data/types';
import { getLang, t } from '../i18n';
import { describeTr, gucYazisi } from './trDesc';
import sihirli from '../../data/prospektus/esya-sihirli.json';
import donanim from '../../data/prospektus/esya-donanim.json';
import { srdEsyaEn, weapons } from '../data';
import { itemHasMechanic } from '../rules/itemWorks';
import { gucYeri, metinYeter, ozelTurAdi, tabanGizli } from '../rules/turAdi';
import { kusanmaTuru } from '../rules/kusanma';
import { yuvaMetni } from './yuvaMetni';

export { itemHasMechanic };

const abilityShort = (a: string) => a.toUpperCase();

export function armorSummary(a: Armor): string {
  const e = t().equip;
  const ac = a.type === 'none' ? e.acNone : a.type === 'light' ? e.acLight(a.baseAc) : a.type === 'medium' ? e.acMedium(a.baseAc) : e.acHeavy(a.baseAc);
  return [ac, a.strength !== undefined ? e.strength(a.strength) : '', a.stealthDisadvantage ? e.stealthDis : ''].filter(Boolean).join(' · ');
}

export function armorDetail(a: Armor): string {
  const d = t().equip.armorDetail;
  const first = a.type === 'none' ? d.none : d[a.type](a.baseAc);
  return [first, a.strength !== undefined ? d.strength(a.strength) : '', a.stealthDisadvantage ? d.stealth : ''].filter(Boolean).join(' ');
}

/** Silahın özellik adları (SRD terimleriyle). */
function weaponProps(w: Weapon): string[] {
  const p = t().equip.prop;
  const out: string[] = [];
  if (w.finesse) out.push(p.finesse);
  if (w.light) out.push(p.light);
  if (w.heavy) out.push(p.heavy);
  if (w.twoHanded) out.push(p.twoHanded);
  if (w.reach) out.push(p.reach);
  if (w.versatileDamage) out.push(p.versatile(w.versatileDamage));
  if (w.thrown && w.range) out.push(`${p.thrown} ${p.range(w.range[0], w.range[1])}`);
  if (w.ammunition && w.range) out.push(`${p.ammunition} ${p.range(w.range[0], w.range[1])}`);
  if (w.loading) out.push(p.loading);
  return out;
}

export function weaponSummary(w: Weapon): string {
  const e = t().equip;
  return [`${w.damage} ${e.damageType[w.damageType] ?? w.damageType}`, w.ranged ? e.ranged : e.melee, ...weaponProps(w)].join(' · ');
}

export function weaponDetail(w: Weapon): string {
  const e = t().equip;
  const d = e.propDetail;
  const parts = [e.weaponDetail(w.name, e.category[w.category], w.damage, e.damageType[w.damageType] ?? w.damageType, w.ranged ? e.ranged : e.melee)];
  if (w.finesse) parts.push(d.finesse);
  if (w.light) parts.push(d.light);
  if (w.heavy) parts.push(d.heavy);
  if (w.twoHanded) parts.push(d.twoHanded);
  if (w.reach) parts.push(d.reach);
  if (w.versatileDamage) parts.push(d.versatile(w.versatileDamage));
  if (w.thrown && w.range) parts.push(d.thrown(w.range[0], w.range[1]));
  if (w.ammunition && w.range) parts.push(d.ammunition(w.range[0], w.range[1]));
  if (w.loading) parts.push(d.loading);
  return parts.join(' ');
}

/** Hasar türünün oyuncunun dilindeki adı (kart, eşya özeti, savaş çekmecesi); tabloda olmayan kendi adıyla. */
export const hasarAdi = (tur: string): string => t().equip.damageType[tur.toLowerCase()] ?? tur;

const TURLER = 'Slashing|Piercing|Bludgeoning|Fire|Cold|Acid|Poison|Lightning|Thunder|Necrotic|Radiant|Force|Psychic';
const COKLU = new RegExp(`\\b(${TURLER})((?:,? (?:or|and) |, )(?=(?:${TURLER})\\b))`, 'g');
const TEK = new RegExp(`\\b(${TURLER}) damage\\b`, 'g');
/** Canavar saldırısının SRD hasar metni ("7 (2d6) Fire damage plus…"): hasar türleri oyuncunun dilinde (Türkçede "ateş hasarı"); sayılar aynen. */
export function hasarMetni(metin: string): string {
  if (getLang() === 'en') return metin;
  const H = t().battle.hasarSoz;
  return metin.replace(COKLU, (_, a: string, ara: string) => `${hasarAdi(a)}${ara.replace(/,? or /, ' ya da ').replace(/,? and /, ' ve ')}`).replace(TEK, (_, a: string) => H(hasarAdi(a))).replace(/ plus (?=\d)/g, ' artı ');
}

type Pro = Record<string, { ne?: string; nasil?: string; risk?: string }>;
/** Eşyanın açıklaması, arayüz dilinde: elle yazılmış açıklama, yoksa (Türkçe) prospektüsü ya da (İngilizce) SRD metni, o da yoksa kısa not. */
function esyaMetni(it: Item): string {
  const elle = describeTr('esya', it.id);
  if (elle) return elle;
  if (getLang() === 'en') return (it.srd && srdEsyaEn[it.srd]) || it.text || '';
  const p = (sihirli.kayitlar as Pro)[it.id] ?? (donanim.kayitlar as Pro)[it.id];
  return [p?.ne, p?.nasil, p?.risk].filter(Boolean).join(' ') || it.text || '';
}
/** Metnin başı: ilk cümle sığıyorsa o, sığmıyorsa sözcük sınırından kesilir. */
function basi(metin: string, enCok = 100): string {
  const ilk = (/^.*?[^\d\s][.!?](?=\s|$)/s.exec(metin.trim())?.[0] ?? metin.trim()).replace(/\s+/g, ' ');
  if (ilk.length <= enCok) return ilk.replace(/\.$/, '');
  return `${ilk.slice(0, enCok).replace(/[\s,;:(]+\S*$/, '')}…`;
}
/** Kartta en çok bu kadar güç adı; kalanı "+N güç". */
export const KART_GUC = 3;
/** Eşyanın işleyen güçleri kart için: adı (parantezsiz); adı bir şey söylemeyen başlıkta metninin başı (`rules/turAdi.ts` `gucYeri`). */
export function gucAdlari(it: Item): string[] {
  const dil = getLang();
  return (it.katalog?.ozellikler ?? []).filter((o) => (o.durum === 'calisir' || o.durum === 'kismi') && gucYeri(o.ad, it.id) !== 'gizli').map((o) => {
    const g = gucYazisi(o, dil), yer = gucYeri(o.ad);
    return yer === 'metin' ? basi(g.metin) : yer === 'ozet' ? basi((dil === 'en' ? it.katalog?.ozetEn : it.katalog?.ozet) ?? g.metin) : g.ad.replace(/\s*\([^)]*\)/g, '').trim();
  });
}
const buyukHarf = (x: string): string => x.charAt(0).toUpperCase() + x.slice(1);
/** İsabet ekinin metni: koşulsuz "isabette +1d6 ateş", koşullu "+2d10 ışıltı (Fiend, Undead)". Tür değiştiren alan ek hasar yazmaz. */
function isabetEki(it: Item): string {
  const h = it.onHit, e = t().equip;
  if (!h || h.dice === '0' || (h.replaceType && h.forceType)) return '';
  if (h.replaceType) return e.turOlabilir(hasarAdi(h.type));
  const kosul = [...(h.vs ?? []).map(buyukHarf), ...(['critOnly', 'ranged', 'melee'] as const).filter((k) => h[k]).map((k) => e.isabetKosulu[k])];
  return kosul.length ? e.kosulluHasar(h.dice, hasarAdi(h.type), kosul.join(', ')) : e.itemEffect.onHit(h.dice, hasarAdi(h.type));
}

/** Eşyanın oyunda uygulanan sayısal etkileri. `ust`: üst satır (`kusanmaDegeri`) bonusu ve AC'yi zaten yazıyor. */
function etkiler(it: Item, ust: boolean): string[] {
  // Gücünün metni aynı sayıları söylüyorsa (`metinYeter`) burada yazılmaz.
  const yeter = metinYeter(it.id), e = t().equip, f = yeter ? {} as Item['effects'] : it.effects, b = yeter ? { ...it.bonus, spell: 0 } : it.bonus;
  const fx: string[] = [];
  if (!ust && (f.acBonus || f.armorAcBonus || f.shieldAcBonus)) fx.push(e.itemEffect.acBonus((f.acBonus ?? 0) + (f.armorAcBonus ?? 0) + (f.shieldAcBonus ?? 0)));
  if (f.saveBonus) fx.push(e.itemEffect.saveBonus(f.saveBonus));
  if (f.unarmoredAcBonus) fx.push(e.itemEffect.unarmored(f.unarmoredAcBonus));
  // Görev MORA-CUBBE-VE-DENGE: zırhsız taban AC ve giyme şartı.
  if (f.unarmoredBase) fx.push(e.itemEffect.unarmoredBase(f.unarmoredBase));
  if (it.requires) fx.push(e.itemEffect.requires(abilityShort(it.requires.ability), it.requires.min));
  for (const [a, v] of Object.entries(f.setAbility ?? {})) if (v !== undefined) fx.push(e.itemEffect.setAbility(abilityShort(a), v));
  // Kuyruk A5: diğer savaş alanlarının kısa özeti (bonus, isabet eki, yüklü büyüler, kullanım).
  if (!ust && b?.weapon) fx.push(e.itemEffect.weapon(b.weapon));
  if (b?.armor || b?.shield) fx.push(e.itemEffect.acBonus((b.armor ?? 0) + (b.shield ?? 0)));
  if (b?.spell) fx.push(e.itemEffect.spell(b.spell));
  fx.push(isabetEki(it));
  if (it.spells?.length) fx.push(e.itemEffect.spells(it.spells.map((x) => x.name).join(', '), it.charges));
  if (it.use) fx.push(e.itemEffect.use[it.use.kind] ?? '');
  return fx.filter(Boolean);
}

/**
 * Eşyanın kart özeti: sayısal etkiler, sonra işleyen güçlerin adları (en çok üç, kalanı "+N güç"). Güç listesi olmayan (SRD) eşyada
 * etkiler yetmiyorsa açıklamasının başı; hiçbiri yoksa açıklaması. Tamamı ⓘ kutusunda (`itemDetail`).
 */
export function itemSummary(it: Item, ust = false): string {
  const e = t().equip;
  const fx = etkiler(it, ust), guc = gucAdlari(it);
  // Görev SD4: açıklama arayüz dilinde; Türkçe açıklaması olmayan (elle yazılmış kısa) metin olduğu gibi.
  const aciklama = esyaMetni(it);
  const sinir = Math.max(guc.length, 0) > KART_GUC ? [...guc.slice(0, KART_GUC), e.gucFazla(guc.length - KART_GUC)] : guc;
  const eksik = !it.katalog && (!!it.paket || Object.keys(it.passive ?? {}).length > 0);
  const govde = sinir.length ? [...fx, ...sinir] : fx.length ? [...fx, eksik ? basi(aciklama) : ''] : it.katalog && ust ? [] : [basi(aciklama, 160)];
  // Kuşanılan eşyanın yuvası üst satırda (`kusanmaDegeri`); değnek ve cübbede burada.
  return [...govde, kusanmaTuru(it) ? '' : yuvaMetni(it), it.attunement ? e.attunement : ''].filter(Boolean).join(' · ');
}

/** ⓘ kutusu: etkiler, taban ve ustalık (kendi tür adı olan silahta), sonra bütün güçler ya da açıklamanın tamamı; satır satır. */
export function itemDetail(it: Item): string {
  const e = t().equip, dil = getLang();
  const guc = (it.katalog?.ozellikler ?? []).map((o) => gucYazisi(o, dil)).map((g) => `${g.ad}: ${g.metin}`);
  const aciklama = guc.length ? '' : esyaMetni(it);
  const taban = ozelTurAdi(it) && !tabanGizli(it) && weapons.find((w) => w.id === it.katalog?.taban)?.name;
  const ilk = [...etkiler(it, false), yuvaMetni(it), it.attunement ? e.attunement : ''].filter(Boolean).join(' · ');
  const bas = ilk || !aciklama ? [`${it.name}${ilk ? `: ${ilk}` : ''}${itemHasMechanic(it) ? '' : ` (${e.noMechanic})`}.`, aciklama] : [`${it.name}: ${aciklama}${itemHasMechanic(it) ? '' : ` (${e.noMechanic})`}`];
  return [...bas, taban ? e.tabanla(taban) : '', ...guc].filter(Boolean).join('\n');
}
