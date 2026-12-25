/**
 * Görev BOSS-ATOLYESI (B): Game Master'ın kendi canavarı/bossu. Saf model (React, DOM, depolama yok): şablondan kayıt, kayıttan
 * motorun canavar kaydı (`Monster`), doğrulama (sorun anahtarları; metin arayüzde `t().gm.atolye.sorun`), canlı CR tahmini
 * (Multiattack sayılır), tek dosyalık paket (dışa aktarma / içe aktarma: yalnız JSON, şema doğrulama, boyut ve adet sınırı,
 * çakışan kimliğe yeni kimlik, hatalı kayıt atlanır). Görseller kayıtta data URL (depolama katmanı `bossAtolyeStore.ts` ayırır).
 *
 * Şablonun özel yetenekleri (canavar özelliği, yetenek, efsanevi eylem, tepki, büyü, pasif) aynen gelir; kapatılanlar `kapali`
 * listesinde. Motor şablonun verisini `Monster.sablon` kimliğiyle arar (kural sürümü 124+, `create.ts` `combatantFromMonster`).
 */
import { estimateCr, averageDamage, CR_STEPS, type CrEstimate } from '../rules/crEstimate';
import { parseDice } from '../rules/dice';
import type { Ability } from '../rules/abilities';
import { getMonster, katalogMonsters, monsters, monsterSpells, type BuyusuzSilah, type CreatureSize, type FazBlock, type Monster, type MonsterAttack } from '../data';
import { fazlarErrors } from '../rules/faz2Schema';
import { CUSTOM_HP_MAX, CUSTOM_IMAGE_MAX } from './limits';
import { creatureTypeAt } from '../battle/srdD1';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { k109Abilities, k109Legendary } from '../battle/katalog109Data';
import yetenekData from '../../data/canavar-yetenekleri.json';
import efsaneviData from '../../data/efsanevi.json';
import tepkiData from '../../data/monster-reactions.json';

export const ATOLYE_SURUM = 1;
/** Can üst sınırı (eski "sıfırdan" formu da; eskiden 999). */
export const ATOLYE_HP_MAX = CUSTOM_HP_MAX;
/** Tek görselin en büyük boyutu (data URL karakteri; ≤ 512 px küçültülmüş). */
export const ATOLYE_GORSEL_MAX = CUSTOM_IMAGE_MAX;
export const ATOLYE_SALDIRI_MAX = 10;
export const ATOLYE_AD_MAX = 50;
export const PAKET_TUR = 'dice-and-hex-canavar-paketi';
export const PAKET_SURUM = 1;
export const PAKET_CANAVAR_MAX = 50;
/** Paket dosyasının en büyük boyutu (karakter). */
export const PAKET_BOYUT_MAX = 20_000_000;

export const ABILITIES: readonly Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
export const HASAR_TURLERI = ['acid', 'bludgeoning', 'cold', 'fire', 'force', 'lightning', 'necrotic', 'piercing', 'poison', 'psychic', 'radiant', 'slashing', 'thunder'] as const;
export const DURUMLAR = ['Blinded', 'Charmed', 'Deafened', 'Exhaustion', 'Frightened', 'Grappled', 'Incapacitated', 'Invisible', 'Paralyzed', 'Petrified', 'Poisoned', 'Prone', 'Restrained', 'Stunned', 'Unconscious'] as const;
export const BOYUTLAR: readonly CreatureSize[] = ['T', 'S', 'M', 'L', 'H', 'G'];

export interface AtolyeSaldiri {
  ad: string;
  bonus: number;
  /** "2d6+4" biçiminde. */
  hasar: string;
  tur: string;
  menzilli: boolean;
  /** Yakın dövüş erişimi ya da menzil (ft). */
  erimFt: number;
  /** Multiattack'ta kaç kez (0 = Multiattack'a girmez). */
  tekrar: number;
  /** Büyülü saldırı (büyüsüz silah savunmasını aşar; 124+). */
  buyulu?: boolean;
  /** Şablondaki asıl saldırı (save, alan, Recharge, ek etki korunur). */
  kaynak?: MonsterAttack;
}

export interface KayitliCanavar {
  id: string;
  /** Şablon canavarın kimliği (SRD ya da özgün); yoksa sıfırdan. */
  sablon: string | null;
  ad: string;
  boyut: CreatureSize;
  ac: number;
  hp: number;
  hiz: { yurume: number; ucus: number; yuzme: number; tirmanma: number; kazma: number };
  yetenekler: Record<Ability, number>;
  kurtarmalar: Ability[];
  /** Game Master'ın CR'si; `null`: canlı tahmin. */
  cr: string | null;
  saldirilar: AtolyeSaldiri[];
  direnc: string[];
  bagisiklik: string[];
  zayiflik: string[];
  durumBagisiklik: string[];
  /** Legendary Resistance (günde). */
  lr: number;
  buyusuzSilah: BuyusuzSilah | null;
  buyuSeviyeBagisik: number | null;
  /** Faz geçişleri (en çok 3; görsel data URL). */
  fazlar: FazBlock[];
  /** Kapatılan şablon yetenekleri (`sablonYetenekleri` anahtarları). */
  kapali: string[];
  /** Ana jeton görseli (data URL). */
  gorsel?: string;
  kaydedildi?: string;
}

export type AtolyeYetenekTuru = 'ozellik' | 'yetenek' | 'efsanevi' | 'tepki' | 'buyu' | 'pasif';
export interface AtolyeYetenek { anahtar: string; ad: string; tur: AtolyeYetenekTuru }

type YetenekKaydi = { abilities?: Array<{ id: string; en?: string; tr?: string; name?: string }>; passive?: Record<string, unknown> };
const YETENEK = yetenekData as unknown as Record<string, YetenekKaydi>;
const EFSANEVI = (efsaneviData as unknown as { monsters: Record<string, { actions: Array<{ id: string; en?: string; tr?: string; name?: string }> }> }).monsters;
const TEPKI = (tepkiData as unknown as { monsters: Record<string, Array<{ id: string; name: string; status?: string }>> }).monsters;

const mod = (n: number) => Math.floor((n - 10) / 2);
const crNum = (cr: string) => (cr.includes('/') ? Number(cr.split('/')[0]) / Number(cr.split('/')[1]) : Number(cr));
const pb = (cr: string) => 2 + Math.floor(Math.max(0, crNum(cr) - 1) / 4);
const safeMonster = (id: string | null): Monster | undefined => { if (!id) return undefined; try { return getMonster(id); } catch { return undefined; } };
const SPEED_RE = (kind: string) => new RegExp(`^Hız:.*\\b${kind} (\\d+) ft`);
const speedOf = (m: Monster, kind: string): number => {
  for (const u of m.unsupported ?? []) { const r = SPEED_RE(kind).exec(u); if (r) return Number(r[1]); }
  return 0;
};

/** Şablon olabilen canavarlar: SRD ve özgün (katalog); kâğıt düşmanlar canavar listesinde değil. Ada göre sıralı. */
export function sablonlar(): Monster[] {
  const seen = new Set<string>();
  return [...monsters, ...katalogMonsters].filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true))).sort((a, b) => a.name.localeCompare(b.name));
}

/** Şablonun özel yetenekleri (adlarıyla; tek tek kapatılabilir). */
export function sablonYetenekleri(id: string | null): AtolyeYetenek[] {
  const m = safeMonster(id);
  if (!m || !id) return [];
  const out: AtolyeYetenek[] = [];
  // Legendary Resistance kendi alanında (`lr`), listede değil.
  for (const u of m.unsupported ?? []) if (u.startsWith('Trait: ') && !u.startsWith('Trait: Legendary Resistance')) out.push({ anahtar: `trait:${u.slice(7)}`, ad: u.slice(7), tur: 'ozellik' });
  if (m.packTactics) out.push({ anahtar: 'ozellik:packTactics', ad: 'Pack Tactics', tur: 'ozellik' });
  if (m.undeadFortitude) out.push({ anahtar: 'ozellik:undeadFortitude', ad: 'Undead Fortitude', tur: 'ozellik' });
  if ((m.regeneration ?? 0) > 0) out.push({ anahtar: 'ozellik:regeneration', ad: `Regeneration (${m.regeneration})`, tur: 'ozellik' });
  // Katalog canavarının 109 yamaları ve eklemeleri (`data/katalog-gucler.json`) de listede (motor aynı listeyi süzer).
  const v = { kuralSurumu: CURRENT_RULES };
  const ad = (a: { id: string; en?: string; tr?: string; name?: string }) => a.en ?? a.name ?? a.tr ?? a.id;
  for (const a of k109Abilities(v, id, YETENEK[id]?.abilities ?? [])) out.push({ anahtar: `yetenek:${a.id}`, ad: ad(a), tur: 'yetenek' });
  const pas = Object.keys(YETENEK[id]?.passive ?? {});
  if (pas.length) out.push({ anahtar: 'pasif', ad: pas.join(', '), tur: 'pasif' });
  for (const a of EFSANEVI[id] ? k109Legendary(v, id, EFSANEVI[id].actions) : []) out.push({ anahtar: `efsanevi:${a.id}`, ad: ad(a), tur: 'efsanevi' });
  for (const r of (TEPKI[id] ?? []).filter((x) => x.status !== 'none')) out.push({ anahtar: `tepki:${r.id}`, ad: r.name, tur: 'tepki' });
  if (monsterSpells[id]) out.push({ anahtar: 'buyu', ad: 'Spellcasting', tur: 'buyu' });
  return out;
}

const saldiriOf = (a: MonsterAttack): AtolyeSaldiri => ({
  ad: a.name, bonus: a.bonus, hasar: a.damageDice ?? '', tur: a.damageType ?? 'bludgeoning', menzilli: !!a.ranged,
  erimFt: a.ranged ? a.range?.[0] ?? 80 : a.reachFt ?? 5, tekrar: a.repeat ?? 1, ...(a.buyulu ? { buyulu: true } : {}), kaynak: a,
});

/** Şablondan yeni kayıt (bütün değerler şablonun; özel yetenekler açık). */
export function sablondanKayit(m: Monster, id: string): KayitliCanavar {
  const lr = Number(/Legendary Resistance \((\d+)\/Day/.exec(m.traits ?? '')?.[1] ?? 0);
  const cond = (m.unsupported ?? []).find((u) => u.startsWith('Durum bağışıklığı:'))?.slice(18).split(',').map((x) => x.trim()).filter((x) => (DURUMLAR as readonly string[]).includes(x)) ?? [];
  return {
    id, sablon: m.id, ad: m.name, boyut: m.size ?? 'M', ac: m.ac, hp: m.hp,
    hiz: { yurume: m.speed, ucus: m.fly ?? 0, yuzme: m.swim ?? speedOf(m, 'Swim'), tirmanma: speedOf(m, 'Climb'), kazma: speedOf(m, 'Burrow') },
    yetenekler: { ...m.abilities }, kurtarmalar: ABILITIES.filter((a) => (m.saves?.[a] ?? mod(m.abilities[a])) > mod(m.abilities[a])),
    cr: m.cr, saldirilar: m.attacks.map(saldiriOf),
    direnc: [...(m.resistances ?? [])], bagisiklik: [...(m.immunities ?? [])], zayiflik: [...(m.vulnerabilities ?? [])], durumBagisiklik: cond,
    lr, buyusuzSilah: m.buyusuzSilah ?? null, buyuSeviyeBagisik: m.buyuSeviyeBagisik ?? null,
    fazlar: (m.fazlar ?? (m.faz2 ? [m.faz2] : [])).map((f) => ({ ...f })), kapali: [],
  };
}

/** Sıfırdan yeni kayıt (şablonsuz; tek saldırı, yetenekler 10). */
export function bosKayit(id: string, saldiriAd: string): KayitliCanavar {
  return {
    id, sablon: null, ad: '', boyut: 'M', ac: 12, hp: 15, hiz: { yurume: 30, ucus: 0, yuzme: 0, tirmanma: 0, kazma: 0 },
    yetenekler: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, kurtarmalar: [], cr: null,
    saldirilar: [{ ad: saldiriAd, bonus: 3, hasar: '1d6+1', tur: 'slashing', menzilli: false, erimFt: 5, tekrar: 1 }],
    direnc: [], bagisiklik: [], zayiflik: [], durumBagisiklik: [], lr: 0, buyusuzSilah: null, buyuSeviyeBagisik: null, fazlar: [], kapali: [],
  };
}

/** Eski "sıfırdan" formunun girdisi (tek saldırı) kayıtlı canavara (Game Master ekranı; aynı motor kaydı). */
export function formdanKayit(m: { name: string; ac: number; hp: number; speed: number; attackName: string; attackBonus: number; damage: string; damageType: string; ranged: boolean; cr?: string; image?: string }, id: string): KayitliCanavar {
  const k = bosKayit(id, m.attackName.trim() || 'Saldırı');
  return {
    ...k, ad: m.name.trim(), ac: m.ac, hp: m.hp, hiz: { ...k.hiz, yurume: m.speed }, cr: m.cr ?? null,
    saldirilar: [{ ad: m.attackName.trim() || 'Saldırı', bonus: m.attackBonus, hasar: m.damage, tur: m.damageType, menzilli: m.ranged, erimFt: m.ranged ? 80 : 5, tekrar: 1 }],
    ...(m.image ? { gorsel: m.image } : {}),
  };
}

/** Kaydın kopyası (yeni kimlik, "(kopya)" adı arayüzden). */
export function kopyala(k: KayitliCanavar, id: string, ad: string): KayitliCanavar {
  const c = JSON.parse(JSON.stringify(k)) as KayitliCanavar;
  return { ...c, id, ad: ad.slice(0, ATOLYE_AD_MAX) };
}

/** Sorun anahtarı (metin arayüzde). */
export type AtolyeSorun = { k: 'ad' | 'ac' | 'hp' | 'hiz' | 'yetenek' | 'cr' | 'saldiriYok' | 'saldiriSayi' | 'saldiriAd' | 'saldiriBonus' | 'saldiriHasar' | 'saldiriTekrar' | 'erim'
  | 'lr' | 'buyuSeviye' | 'faz' | 'gorsel' | 'tur' | 'boyut'; n?: number; ayrinti?: string };

const isInt = (n: unknown, lo: number, hi: number) => typeof n === 'number' && Number.isInteger(n) && n >= lo && n <= hi;
const imgOk = (g: unknown) => typeof g === 'string' && g.startsWith('data:image/') && g.length <= ATOLYE_GORSEL_MAX;

/** Kaydın sorunları; boşsa geçerli. */
export function kayitSorunlari(k: KayitliCanavar): AtolyeSorun[] {
  const out: AtolyeSorun[] = [];
  if (typeof k.ad !== 'string' || k.ad.trim() === '' || k.ad.length > ATOLYE_AD_MAX) out.push({ k: 'ad' });
  if (!BOYUTLAR.includes(k.boyut)) out.push({ k: 'boyut' });
  if (!isInt(k.ac, 1, 30)) out.push({ k: 'ac' });
  if (!isInt(k.hp, 1, ATOLYE_HP_MAX)) out.push({ k: 'hp' });
  if (!k.hiz || Object.values(k.hiz).some((v) => !isInt(v, 0, 120) || v % 5 !== 0)) out.push({ k: 'hiz' });
  if (!k.yetenekler || ABILITIES.some((a) => !isInt(k.yetenekler[a], 1, 30))) out.push({ k: 'yetenek' });
  if (k.cr !== null && !CR_STEPS.includes(k.cr)) out.push({ k: 'cr' });
  if (!Array.isArray(k.saldirilar) || k.saldirilar.length === 0) out.push({ k: 'saldiriYok' });
  else if (k.saldirilar.length > ATOLYE_SALDIRI_MAX) out.push({ k: 'saldiriSayi' });
  for (const [i, s] of (k.saldirilar ?? []).entries()) {
    if (typeof s.ad !== 'string' || s.ad.trim() === '' || s.ad.length > ATOLYE_AD_MAX) out.push({ k: 'saldiriAd', n: i + 1 });
    if (!isInt(s.bonus, -5, 30)) out.push({ k: 'saldiriBonus', n: i + 1 });
    if (!s.kaynak?.save || s.hasar) { try { parseDice(s.hasar); } catch { out.push({ k: 'saldiriHasar', n: i + 1 }); } }
    if (!(HASAR_TURLERI as readonly string[]).includes(s.tur)) out.push({ k: 'tur', n: i + 1 });
    if (!isInt(s.tekrar, 0, 10)) out.push({ k: 'saldiriTekrar', n: i + 1 });
    if (!isInt(s.erimFt, 5, 600) || s.erimFt % 5 !== 0) out.push({ k: 'erim', n: i + 1 });
  }
  const types = [...(k.direnc ?? []), ...(k.bagisiklik ?? []), ...(k.zayiflik ?? [])];
  if (types.some((x) => !(HASAR_TURLERI as readonly string[]).includes(x)) || (k.durumBagisiklik ?? []).some((x) => !(DURUMLAR as readonly string[]).includes(x))) out.push({ k: 'tur' });
  if (!isInt(k.lr, 0, 10)) out.push({ k: 'lr' });
  if (k.buyuSeviyeBagisik !== null && !isInt(k.buyuSeviyeBagisik, 0, 9)) out.push({ k: 'buyuSeviye' });
  const fe = fazlarErrors(k.fazlar ?? [], 'fazlar', (g) => imgOk(g));
  if ((k.fazlar ?? []).length && fe.length) out.push({ k: 'faz', ayrinti: fe[0] });
  if (k.gorsel !== undefined && !imgOk(k.gorsel)) out.push({ k: 'gorsel' });
  return out;
}

/** Canlı CR tahmini: en iyi saldırı bonusu, tur başına hasar Multiattack'la (tekrar × ortalama; Multiattack yoksa en güçlü tek saldırı). */
export function kayitCr(k: Pick<KayitliCanavar, 'hp' | 'ac' | 'saldirilar'>): CrEstimate | null {
  try {
    const atk = k.saldirilar.filter((s) => s.hasar && !s.kaynak?.save && !s.kaynak?.bonusAction);
    if (!atk.length) return null;
    const avg = (s: AtolyeSaldiri) => averageDamage(s.hasar);
    const best = atk.reduce((a, b) => (avg(b) > avg(a) ? b : a));
    const multi = atk.reduce((n, s) => n + Math.max(0, s.tekrar), 0) > 1;
    const dpr = multi ? atk.reduce((n, s) => n + avg(s) * Math.max(0, s.tekrar), 0) : avg(best);
    const bonus = Math.max(...atk.map((s) => s.bonus));
    return avg(best) > 0 ? estimateCr({ hp: k.hp, ac: k.ac, attackBonus: bonus, damage: best.hasar, attacksPerRound: dpr / avg(best) }) : null;
  } catch {
    return null;
  }
}

const HIZ_NOT = '(yalnızca yürüme/uçma kullanılır)';

/** Kaydı motorun canavar kaydına çevirir (savaşa sokarken; savaş kaydı kendi kopyasını taşır). */
export function kayittanCanavar(k: KayitliCanavar): Monster {
  const t = safeMonster(k.sablon);
  const off = new Set(k.kapali);
  const cr = k.cr ?? kayitCr(k)?.cr ?? '0';
  const unsupported = [
    ...(t?.unsupported ?? []).filter((u) => !u.startsWith('Hız:') && !u.startsWith('Durum bağışıklığı:') && !(u.startsWith('Trait: ') && off.has(`trait:${u.slice(7)}`))),
    ...(k.hiz.tirmanma > 0 ? [`Hız: Climb ${k.hiz.tirmanma} ft ${HIZ_NOT}`] : []),
    ...(k.hiz.kazma > 0 ? [`Hız: Burrow ${k.hiz.kazma} ft ${HIZ_NOT}`] : []),
    // Şablonun yüzme notu (su soluma) yalnız şablon yüzebiliyorsa ve yüzme hızı kaldıysa.
    ...(k.hiz.yuzme > 0 && t?.unsupported?.some((u) => /^Hız:.*\bSwim/.test(u)) ? [`Hız: Swim ${k.hiz.yuzme} ft ${HIZ_NOT}`] : []),
    ...(k.durumBagisiklik.length ? [`Durum bağışıklığı: ${k.durumBagisiklik.join(', ')}`] : []),
  ];
  const traits0 = (t?.traits ?? '').replace(/Legendary Resistance \(\d+\/Day[^)]*\)\.?\s*/g, '').trim();
  const traits = k.lr > 0 ? `${traits0} Legendary Resistance (${k.lr}/Day).`.trim() : traits0;
  const attacks: MonsterAttack[] = k.saldirilar.map((s) => {
    const src = s.kaynak;
    const same = !!src && src.damageDice === s.hasar && src.damageType === s.tur;
    const base: MonsterAttack = src ? { ...src } : { name: s.ad, bonus: s.bonus, damage: '' };
    return {
      ...base, name: s.ad.trim(), bonus: s.bonus, damage: same ? src!.damage : `${s.hasar} ${s.tur}`.trim(),
      ...(s.hasar ? { damageDice: s.hasar, damageType: s.tur } : {}), ranged: s.menzilli, repeat: s.tekrar,
      ...(s.menzilli ? { range: [s.erimFt, Math.max(s.erimFt, src?.range?.[1] ?? s.erimFt * 4)] as [number, number], reachFt: undefined } : { reachFt: s.erimFt, range: src?.save ? src.range : undefined }),
      ...(s.buyulu ? { buyulu: true } : { buyulu: undefined }),
    };
  });
  const dexSame = !!t && t.abilities.dex === k.yetenekler.dex;
  const type = t ? creatureTypeAt(t.id, CURRENT_RULES) ?? t.creatureType : undefined;
  const p = pb(cr);
  const saves = Object.fromEntries(k.kurtarmalar.map((a) => [a, mod(k.yetenekler[a]) + p])) as Partial<Record<Ability, number>>;
  return {
    id: k.id, name: k.ad.trim(), size: k.boyut, ac: k.ac, hp: k.hp, speed: k.hiz.yurume,
    ...(k.hiz.ucus ? { fly: k.hiz.ucus } : {}), ...(k.hiz.yuzme ? { swim: k.hiz.yuzme } : {}),
    abilities: { ...k.yetenekler }, saves, cr, attacks,
    multiattack: attacks.reduce((n, a) => n + (a.bonusAction ? 0 : a.repeat ?? 0), 0) > 1,
    traits: traits || 'Özel canavar (Game Master)',
    ...(t?.skills ? { skills: { ...t.skills } } : {}),
    ...(t?.darkvision ? { darkvision: t.darkvision } : {}),
    ...(t?.bonusActions ? { bonusActions: [...t.bonusActions] } : {}),
    ...(dexSame && t?.initiative !== undefined ? { initiative: t.initiative } : {}),
    ...(t?.packTactics && !off.has('ozellik:packTactics') ? { packTactics: true } : {}),
    ...(t?.undeadFortitude && !off.has('ozellik:undeadFortitude') ? { undeadFortitude: true } : {}),
    ...((t?.regeneration ?? 0) > 0 && !off.has('ozellik:regeneration') ? { regeneration: t?.regeneration } : {}),
    ...(type ? { creatureType: type } : {}),
    ...(t?.riders ? { riders: t.riders } : {}),
    ...(t?.egitimli ? { egitimli: true } : {}),
    resistances: [...k.direnc], immunities: [...k.bagisiklik], vulnerabilities: [...k.zayiflik],
    unsupported,
    ...(k.buyusuzSilah ? { buyusuzSilah: k.buyusuzSilah } : {}),
    ...(k.buyuSeviyeBagisik !== null ? { buyuSeviyeBagisik: k.buyuSeviyeBagisik } : {}),
    ...(k.fazlar.length ? { fazlar: k.fazlar.map((f) => ({ ...f })) } : {}),
    ...(k.gorsel ? { avatar: k.gorsel } : t ? { avatar: `monsters/${t.id}.webp` } : {}),
    ...(k.sablon ? { sablon: k.sablon } : {}),
    ...(k.kapali.length ? { kapali: [...k.kapali] } : {}),
  };
}

// ---- Paket (dışa / içe aktarma) ----

export interface CanavarPaketi { tur: typeof PAKET_TUR; surum: number; ad: string; canavarlar: KayitliCanavar[] }

/** Tek dosyalık paket (görseller gömülü). */
export function paketYaz(ad: string, kayitlar: KayitliCanavar[]): string {
  const p: CanavarPaketi = { tur: PAKET_TUR, surum: PAKET_SURUM, ad: ad.slice(0, ATOLYE_AD_MAX), canavarlar: kayitlar.map(({ kaydedildi: _k, ...r }) => r as KayitliCanavar) };
  return JSON.stringify(p);
}

export type PaketHata = 'json' | 'tur' | 'surum' | 'boyut' | 'adet' | 'bos';
export interface PaketSonucu { ok: boolean; hata?: PaketHata; ad?: string; kayitlar: KayitliCanavar[]; atlanan: Array<{ sira: number; ad: string; sorun: AtolyeSorun[] }>; yeniKimlik: number }

/** Bilinmeyen alanları atar, eksikleri varsayılanla doldurur (şema). */
function temizle(x: Record<string, unknown>): KayitliCanavar {
  const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);
  const h = (x.hiz ?? {}) as Record<string, unknown>;
  const num = (v: unknown, d = 0) => (typeof v === 'number' ? v : d);
  const sablon = typeof x.sablon === 'string' && safeMonster(x.sablon) ? x.sablon : null;
  return {
    id: String(x.id ?? ''), sablon, ad: String(x.ad ?? ''), boyut: (x.boyut as CreatureSize) ?? 'M', ac: num(x.ac), hp: num(x.hp),
    hiz: { yurume: num(h.yurume), ucus: num(h.ucus), yuzme: num(h.yuzme), tirmanma: num(h.tirmanma), kazma: num(h.kazma) },
    yetenekler: Object.fromEntries(ABILITIES.map((a) => [a, num((x.yetenekler as Record<string, unknown> | undefined)?.[a], 10)])) as Record<Ability, number>,
    kurtarmalar: arr(x.kurtarmalar).filter((a): a is Ability => (ABILITIES as readonly string[]).includes(a)),
    cr: typeof x.cr === 'string' ? x.cr : null,
    saldirilar: (Array.isArray(x.saldirilar) ? x.saldirilar : []).map((s0) => {
      const s = (s0 ?? {}) as Record<string, unknown>;
      // Şablondaki asıl saldırı dosyadan alınmaz: aynı adlı şablon saldırısı (yoksa yok; save/alan/ek şablondan).
      const kn = s.kaynak && typeof s.kaynak === 'object' ? (s.kaynak as { name?: unknown }).name : undefined;
      // KUCUK-ARTIK-1: paket eski saldırı adını taşıyabilir (`eskiAdlar`).
      const m = sablon && typeof kn === 'string' ? safeMonster(sablon) : undefined;
      const kaynak = m?.attacks.find((a) => a.name === (m.eskiAdlar?.[kn as string] ?? kn));
      return { ad: String(s.ad ?? ''), bonus: num(s.bonus), hasar: String(s.hasar ?? ''), tur: String(s.tur ?? ''), menzilli: !!s.menzilli, erimFt: num(s.erimFt, 5), tekrar: num(s.tekrar, 1),
        ...(s.buyulu ? { buyulu: true } : {}), ...(kaynak ? { kaynak } : {}) };
    }),
    direnc: arr(x.direnc), bagisiklik: arr(x.bagisiklik), zayiflik: arr(x.zayiflik), durumBagisiklik: arr(x.durumBagisiklik),
    lr: num(x.lr), buyusuzSilah: x.buyusuzSilah === 'bagisik' || x.buyusuzSilah === 'direnc' ? x.buyusuzSilah : null,
    buyuSeviyeBagisik: typeof x.buyuSeviyeBagisik === 'number' ? x.buyuSeviyeBagisik : null,
    fazlar: Array.isArray(x.fazlar) ? (x.fazlar as FazBlock[]) : [], kapali: arr(x.kapali),
    ...(typeof x.gorsel === 'string' ? { gorsel: x.gorsel } : {}),
  };
}

/**
 * Paketi okur (yalnız JSON; kod çalıştırılmaz). Boyut ve adet sınırı, şema doğrulama; hatalı kayıt atlanır ve bildirilir; mevcut
 * kimlikle çakışana yeni kimlik (`yeniId`).
 */
export function paketOku(text: string, mevcut: ReadonlySet<string>, yeniId: () => string): PaketSonucu {
  const fail = (hata: PaketHata): PaketSonucu => ({ ok: false, hata, kayitlar: [], atlanan: [], yeniKimlik: 0 });
  if (text.length > PAKET_BOYUT_MAX) return fail('boyut');
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return fail('json'); }
  const p = raw as Partial<CanavarPaketi> | null;
  if (!p || typeof p !== 'object' || p.tur !== PAKET_TUR) return fail('tur');
  if (typeof p.surum !== 'number' || p.surum > PAKET_SURUM) return fail('surum');
  if (!Array.isArray(p.canavarlar) || p.canavarlar.length === 0) return fail('bos');
  if (p.canavarlar.length > PAKET_CANAVAR_MAX) return fail('adet');
  const used = new Set(mevcut);
  const kayitlar: KayitliCanavar[] = [];
  const atlanan: PaketSonucu['atlanan'] = [];
  let yeniKimlik = 0;
  p.canavarlar.forEach((x, i) => {
    if (!x || typeof x !== 'object') { atlanan.push({ sira: i + 1, ad: '', sorun: [{ k: 'ad' }] }); return; }
    const k = temizle(x as unknown as Record<string, unknown>);
    const sorun = kayitSorunlari(k);
    if (sorun.length) { atlanan.push({ sira: i + 1, ad: k.ad, sorun }); return; }
    if (!/^ozel-[\w-]{1,64}$/.test(k.id) || used.has(k.id)) { k.id = `ozel-${yeniId()}`; yeniKimlik++; }
    used.add(k.id);
    kayitlar.push(k);
  });
  return { ok: true, ad: typeof p.ad === 'string' ? p.ad.slice(0, ATOLYE_AD_MAX) : '', kayitlar, atlanan, yeniKimlik };
}
