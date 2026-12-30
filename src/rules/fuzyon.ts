/**
 * Görev KESIM-VE-EKLEME B: füzyon hayvanın taban stat bloğu, iki ebeveynden (kullanıcı kuralı; elle sayı yazılmaz).
 * Saf: veri okumaz; üretici `scripts/fuzyon-canavarlar.ts` ebeveyn kayıtlarını verir, test (`src/data/fuzyon.test.ts`)
 * kuralı ve üretilen dosyayı denetler. Uygulama bu modülü içe aktarmaz (yalnız üretici ve test).
 *
 * Kural:
 * - Altı yetenek puanı, AC, can: iki ebeveynin ortalaması, buçuk yukarı. Yürüme hızı da, 5 ft basamağında (hızlar altıgen başına 5 ft).
 * - Yüzme/uçma/tırmanma/kazma: ikisinde de varsa ortalama (5 ft basamağı, buçuk yukarı), yalnız birinde varsa aynen. Uçamayan vekilde (kivi) uçma alınmaz.
 * - Duyular: birinde varsa aynen, ikisinde de varsa büyük olan.
 * - Her ebeveynden bir özellik (stat bloğundaki ilk özellik; yoksa gelmez; uçamayan vekilde uçuşa bağlı Flyby atlanır) ve bir saldırı
 *   (ortalama hasarı en yüksek; yeniden dolan saldırı her tur kullanılamadığı için seçilmez). Saldırı bonusu ve hasar değiştiricisi
 *   ortalama yeteneklerle yeniden; zarlar aynı. Sabit hasarlı (zarsız) saldırı sabit kalır.
 * - Ebeveynlerden birinde Multiattack varsa füzyonda da var (iki saldırıdan birer); yoksa tur başına bir saldırı.
 * - Boyut büyük olan; tür Beast. CR etiketi ebeveyn CR ortalamasına en yakın basamak (eşitlikte büyük olan); ayrıca CR tahmincisi.
 * - Görev FUZYON-50 (yalnız yeni 20 kayıt; ilk 26 aynı): `boyut: 'ortalama'` boyut basamaklarının ortalaması (buçuk yukarı), ya da
 *   sabit boyut (Dev Sivrisinek: Huge). `yalnizStat` ebeveyn yalnız sayıları verir (yetenek, AC, can, hız, duyu, CR): özellik,
 *   saldırı ve Multiattack gelmez (Dev Sivrisinek'in fil boyu vekili; saldırısı yalnız Stirge'nin kan emmesi).
 * - Görev BINEK-DENIZ-HAVA (beş kayıt, üç hayvan): sayılar kullanıcı kararı; `istisna`ya yetenek, erişim, Multiattack, nefes eklendi.
 * - Görev FUZYON-56 (altı kayıt): boy ve CR kullanıcı kararı; ortalamanın tutmadığı can, AC, isabet, hasar zarı ve hareket `istisna`da.
 * - Görev BIYOM-BINEK (beş kayıt): boy, CR ve hız kullanıcı kararı; `istisna`ya ek özellik ve hasar bağışıklığı eklendi.
 */
import type { CreatureSize, Monster, MonsterAttack } from '../data/types';
import type { Ability } from './abilities';
import { CR_STEPS, estimateCr, type CrEstimate } from './crEstimate';

export type HizTuru = 'walk' | 'swim' | 'fly' | 'climb' | 'burrow';
export type DuyuTuru = 'darkvision' | 'blindsight' | 'tremorsense' | 'truesight';

export interface FuzyonEbeveyn {
  /** Oyun kaydı (`data/monsters.json`). */
  m: Monster;
  /** SRD stat bloğunun hızları (`data/srd/monsters.json` `speed`). */
  hiz: Partial<Record<HizTuru, number>>;
  /** Duyular (karanlık görüş oyun kaydından, diğerleri SRD `senses`). */
  duyu: Partial<Record<DuyuTuru, number>>;
  /** Saldırı ekleri (`data/attack-riders.json`, saldırı adına göre). */
  ekler?: Record<string, unknown>;
  /** Görünen ad (vekilde gerçek hayvanın adı; vekil adı geçmez). */
  ad: string;
  /** Uçamayan vekil (kivi): uçma hızı ve uçuşa bağlı özellik alınmaz. */
  ucmaYok?: boolean;
  /** FUZYON-50: yalnız sayılar (yetenek, AC, can, hız, duyu, CR); özellik, saldırı ve Multiattack bu ebeveynden gelmez. */
  yalnizStat?: boolean;
}

/** FUZYON-50: boyut kuralı. Yoksa büyük olan (ilk 26 füzyon); `ortalama` basamak ortalaması buçuk yukarı; harf sabit boyut. */
export type FuzyonBoyut = 'ortalama' | CreatureSize;

/**
 * FUZYON-50 ek (kullanıcı kararı 2026-12-21): "statlar ebeveyn ortalaması" kuralının bilinçli istisnası. Ortalama kayıt üretildikten
 * sonra yalnız verilen alanlar değişir; yeni eylem türü yok (saldırı yine yakın dövüş, Multiattack yine iki saldırı).
 * FUZYON-56 (kullanıcı kararı: boy ve CR sabit): `hiz` ve saldırıda `zar`/`ekZar`.
 */
export interface FuzyonIstisna {
  cr?: string;
  hp?: number;
  ac?: number;
  size?: CreatureSize;
  /** Her saldırının bonusuna eklenir. */
  bonusEk?: number;
  /** Hasar zarı bu kadar kademe yukarı (d4 → d6 → d8 → d10 → d12). */
  zarKademe?: number;
  /**
   * Ebeveynin saldırı adı → füzyondaki ad ve hasar türü (zar ve bonus ortalamadan). FUZYON-56: `zar` hasar zarı ("2d8": yetenek değiştiricisi
   * eklenir; "1": sabit hasar), `ekZar` ebeveynin ek hasar zarının yerine (türü ebeveynden; Sting zehri).
   */
  saldiri?: Record<string, { ad: string; tur?: string; zar?: string; ekZar?: string; erisim?: number; eksiz?: true }>;
  /** (`saldiri` içinde) BINEK-DENIZ-HAVA: `erisim` erişim (ft), `eksiz` ebeveynin ek etkisi (yakalama, düşürme) alınmaz. Verilen yetenek puanları ortalamanın yerine. */
  yetenek?: Partial<Record<Ability, number>>;
  /** BINEK-DENIZ-HAVA: ebeveynde yokken de Multiattack (iki saldırıdan birer). */
  multi?: true;
  /** BINEK-DENIZ-HAVA: ebeveynden alınmayan özellikler. */
  ozellikYok?: string[];
  /** BIYOM-BINEK: ebeveynin ilk özelliği olmayan ek özellik (açıklaması verilen SRD hayvanından). */
  ozellikEk?: Array<{ ebeveyn: string; ad: string }>;
  /** BIYOM-BINEK: hasar bağışıklığı (lav canlıları: ateş). */
  bagisik?: string[];
  /** BINEK-DENIZ-HAVA: yeniden dolan kurtarmalı çizgi nefesi (Multiattack ve CR tahmini dışı; var olan alan saldırısı kalıbı). */
  nefes?: { ad: string; yetenek: Ability; dc: number; zar: string; tur: string; uzunlukFt: number; enFt: number; recharge: number };
  /** BINEK-DENIZ-HAVA: jetonun görsel ölçeği (boyut ölçeğinin yerine; yalnız çizim). */
  jetonOlcek?: number;
  /** FUZYON-56: çizimdeki hayvanın hareketi: verilen hız ortalamanın yerine (0: o hız yok). */
  hiz?: Partial<Record<HizTuru, number>>;
}
const ZAR_KADEME = [4, 6, 8, 10, 12];
const kademe = (zar: string, n: number) => zar.replace(/d(\d+)$/, (_m, y: string) => {
  const i = ZAR_KADEME.indexOf(Number(y));
  return `d${i < 0 ? y : ZAR_KADEME[Math.min(ZAR_KADEME.length - 1, i + n)]}`;
});

export interface FuzyonSecim {
  /** Seçilen özellik (ebeveyn kimliğiyle; açıklaması ebeveynin aynı anahtarından). */
  ozellikler: Array<{ ebeveyn: string; ad: string }>;
  /** Seçilen saldırı (ebeveyndeki adı → füzyondaki adı). */
  saldirilar: Array<{ ebeveyn: string; ad: string; yeniAd: string; yetenek: 'str' | 'dex' }>;
}

export interface FuzyonSonuc {
  rec: Monster;
  hiz: Partial<Record<HizTuru, number>>;
  duyu: Partial<Record<DuyuTuru, number>>;
  secim: FuzyonSecim;
  crEtiket: string;
  crTahmin: CrEstimate;
}

const ABILITIES: Ability[] = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const SIZES: CreatureSize[] = ['T', 'S', 'M', 'L', 'H', 'G'];

/** İki tam sayının ortalaması, buçuk yukarı. */
export const ortYukari = (a: number, b: number): number => Math.ceil((a + b) / 2);
/** Hız ortalaması 5 ft basamağında (altıgen 5 ft), buçuk yukarı: 20 + 5 → 15, 50 + 5 → 30. */
export const ortHiz = (a: number, b: number): number => Math.ceil((a + b) / 10) * 5;
export const abilityMod = (s: number): number => Math.floor((s - 10) / 2);
/** CR → yeterlilik bonusu (SRD tablosu). */
export const profOfCr = (cr: string): number => {
  const n = crNum(cr);
  return n < 5 ? 2 : n < 9 ? 3 : n < 13 ? 4 : n < 17 ? 5 : n < 21 ? 6 : n < 25 ? 7 : n < 29 ? 8 : 9;
};
export const crNum = (cr: string): number => {
  const [a, b] = cr.split('/').map(Number);
  return b ? (a ?? 0) / b : (a ?? 0);
};
/** CR ortalamasına en yakın basamak; eşitlikte büyük olan (yetenek ortalamasının "buçuk yukarı" kuralı gibi). */
export function crEtiketi(a: string, b: string): string {
  const mean = (crNum(a) + crNum(b)) / 2;
  let best = CR_STEPS[0] as string;
  for (const c of CR_STEPS) if (Math.abs(crNum(c) - mean) <= Math.abs(crNum(best) - mean)) best = c;
  return best;
}

/** Stat bloğundaki ilk özellik (`traits` metninde "Uçma N ft" ve Multiattack bölümleri özellik değil). */
export function ilkOzellik(m: Monster): string | undefined {
  const parcalar = (m.traits ?? '').split(/\.\s+|,\s+/).map((s) => s.replace(/\.$/, '').trim()).filter(Boolean);
  for (const p of parcalar) {
    if (/^Multiattack/.test(p)) return undefined;
    if (/^Uçma \d+ ft$/.test(p)) continue;
    return p;
  }
  return undefined;
}

const zarParca = (dice: string): { zar?: string; k: number } => {
  const m = /^(\d+d\d+)(?:([+-])(\d+))?$/.exec(dice.replace(/\s/g, ''));
  if (!m) return { k: Number(dice) };
  return { zar: m[1], k: Number(m[3] ?? 0) * (m[2] === '-' ? -1 : 1) };
};
const ortalama = (dice: string): number => {
  const p = zarParca(dice);
  if (!p.zar) return p.k;
  const [n, s] = p.zar.split('d').map(Number) as [number, number];
  return (n * (s + 1)) / 2 + p.k;
};
const zarYaz = (zar: string, k: number) => `${zar}${k > 0 ? `+${k}` : k < 0 ? `-${-k}` : ''}`;
const ekOrtalama = (ek: unknown): number => {
  const e = ek as { extra?: Array<{ dice: string; type: string }> } | undefined;
  return (e?.extra ?? []).reduce((t, x) => t + ortalama(x.dice), 0);
};

/** Ebeveynin seçilen saldırısı: ortalama hasarı (ek zarlar dahil) en yüksek, yeniden dolmayan, hasarlı saldırı. */
export function enIyiSaldiri(e: FuzyonEbeveyn): MonsterAttack | undefined {
  const aday = e.m.attacks.filter((a) => a.damageDice && !a.recharge && !a.save && !a.bonusAction);
  let best: MonsterAttack | undefined;
  let bestOrt = -Infinity;
  for (const a of aday) {
    const o = ortalama(a.damageDice as string) + ekOrtalama(e.ekler?.[a.name]);
    if (o > bestOrt) { best = a; bestOrt = o; }
  }
  return best;
}

/** Ebeveyn saldırısının yeteneği: bonus − yeterlilik hangi değiştiriciye eşitse (yoksa en yakın; eşitlikte menzilli DEX, yakın STR). */
export function saldiriYetenegi(m: Monster, a: MonsterAttack): 'str' | 'dex' {
  const d = a.bonus - profOfCr(m.cr);
  const s = Math.abs(abilityMod(m.abilities.str) - d), x = Math.abs(abilityMod(m.abilities.dex) - d);
  if (s === x) return a.ranged ? 'dex' : 'str';
  return s < x ? 'str' : 'dex';
}

const BUYUK = (a: CreatureSize | undefined, b: CreatureSize | undefined): CreatureSize =>
  (SIZES[Math.max(SIZES.indexOf(a ?? 'M'), SIZES.indexOf(b ?? 'M'))] as CreatureSize);
/** FUZYON-50: boyut basamaklarının ortalaması, buçuk yukarı (Tiny + Large → Medium). */
export const ortBoyut = (a: CreatureSize | undefined, b: CreatureSize | undefined): CreatureSize =>
  (SIZES[ortYukari(SIZES.indexOf(a ?? 'M'), SIZES.indexOf(b ?? 'M'))] as CreatureSize);
const tip = (t: string) => t[0]!.toUpperCase() + t.slice(1);

const YETENEK_EN: Record<Ability, string> = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', int: 'Intelligence', wis: 'Wisdom', cha: 'Charisma' };
/** Çizgi nefesinin saldırı kaydı (yeni yaratıkların kurtarmalı alan saldırısıyla aynı biçim). */
export const nefesSaldirisi = (n: NonNullable<FuzyonIstisna['nefes']>): MonsterAttack => ({
  name: n.ad, bonus: 0,
  damage: `${YETENEK_EN[n.yetenek]} Saving Throw: DC ${n.dc}, each creature in a ${n.uzunlukFt}-foot-long, ${n.enFt}-foot-wide Line. Failure: ${Math.floor(ortalama(n.zar))} (${n.zar}) ${tip(n.tur)} damage. Success: Half damage.`,
  save: { ability: n.yetenek, dc: n.dc, halfOnSave: true }, ranged: true, range: [n.uzunlukFt, n.uzunlukFt], damageDice: n.zar, damageType: n.tur,
  recharge: n.recharge, repeat: 0, area: { shape: 'line', sizeFt: n.uzunlukFt, widthFt: n.enFt, origin: 'self', targets: 'all' },
} as MonsterAttack);

/** İki ebeveynden füzyon kaydı. `id`/`name` füzyonun; `avatar` jeton görseli. */
export function fuzyonUret(f: { id: string; name: string; avatar?: string; boyut?: FuzyonBoyut; istisna?: FuzyonIstisna }, A: FuzyonEbeveyn, B: FuzyonEbeveyn): FuzyonSonuc {
  const ist = f.istisna ?? {};
  const abilities = Object.fromEntries(ABILITIES.map((k) => [k, ist.yetenek?.[k] ?? ortYukari(A.m.abilities[k], B.m.abilities[k])])) as Record<Ability, number>;
  const crEtiket = ist.cr ?? crEtiketi(A.m.cr, B.m.cr);
  const pb = profOfCr(crEtiket);

  // Hızlar.
  const yurume = ist.hiz?.walk ?? ortHiz(A.hiz.walk ?? A.m.speed, B.hiz.walk ?? B.m.speed);
  const hiz: Partial<Record<HizTuru, number>> = { walk: yurume };
  for (const t of ['swim', 'fly', 'climb', 'burrow'] as const) {
    const a = t === 'fly' && A.ucmaYok ? undefined : A.hiz[t];
    const b = t === 'fly' && B.ucmaYok ? undefined : B.hiz[t];
    const v = a && b ? ortHiz(a, b) : (a ?? b);
    if (v) hiz[t] = v;
  }
  for (const [t, v] of Object.entries(ist.hiz ?? {}) as Array<[HizTuru, number]>) { if (v) hiz[t] = v; else delete hiz[t]; }
  // Duyular.
  const duyu: Partial<Record<DuyuTuru, number>> = {};
  for (const t of ['darkvision', 'blindsight', 'tremorsense', 'truesight'] as const) {
    const v = Math.max(A.duyu[t] ?? 0, B.duyu[t] ?? 0);
    if (v) duyu[t] = v;
  }

  // Özellikler.
  const ozellikler: FuzyonSecim['ozellikler'] = [];
  for (const e of [A, B]) {
    if (e.yalnizStat) continue;
    const o = ilkOzellik(e.m);
    if (!o || (e.ucmaYok && o === 'Flyby') || ist.ozellikYok?.includes(o)) continue;
    if (!ozellikler.some((x) => x.ad === o)) ozellikler.push({ ebeveyn: e.m.id, ad: o });
  }

  for (const o of ist.ozellikEk ?? []) if (!ozellikler.some((x) => x.ad === o.ad)) ozellikler.push(o);

  // Saldırılar.
  const multi = !!(ist.multi || (!A.yalnizStat && A.m.multiattack) || (!B.yalnizStat && B.m.multiattack));
  const secilen = [A, B].filter((e) => !e.yalnizStat).map((e) => ({ e, a: enIyiSaldiri(e) })).filter((x): x is { e: FuzyonEbeveyn; a: MonsterAttack } => !!x.a);
  const ayni = secilen.length === 2 && secilen[0]!.a.name === secilen[1]!.a.name;
  const saldirilar: FuzyonSecim['saldirilar'] = [];
  const riders: Record<string, unknown> = {};
  const attacks: MonsterAttack[] = secilen.map(({ e, a }) => {
    const yetenek = saldiriYetenegi(e.m, a);
    const mod = abilityMod(abilities[yetenek]);
    // Ebeveyn kimliğiyle verilen (`archelon:Bite`) ad iki ebeveynin aynı adlı saldırısını ayırır.
    const yeni = ist.saldiri?.[`${e.m.id}:${a.name}`] ?? ist.saldiri?.[a.name];
    const p = zarParca(yeni?.zar ?? (a.damageDice as string));
    const dice = p.zar ? zarYaz(ist.zarKademe ? kademe(p.zar, ist.zarKademe) : p.zar, mod) : String(p.k);
    const yeniAd = yeni?.ad ?? (ayni ? `${a.name} (${e.ad})` : a.name);
    const type = yeni?.tur ?? a.damageType ?? 'bludgeoning';
    const avgTxt = p.zar ? `${Math.max(1, Math.floor(ortalama(dice)))} (${dice.replace(/([+-])/, ' $1 ')})` : dice;
    saldirilar.push({ ebeveyn: e.m.id, ad: a.name, yeniAd, yetenek });
    const ek = (yeni?.eksiz ? undefined : e.ekler?.[a.name]) as { extra?: Array<{ dice: string; type: string }> } | undefined;
    if (ek) riders[yeniAd] = yeni?.ekZar && ek.extra ? { ...ek, extra: ek.extra.map((x) => ({ ...x, dice: yeni.ekZar })) } : ek;
    return {
      // Ek etki metni üreticide ebeveynin İngilizce açıklamasından eklenir (kayıttaki `rider` alanı ebeveyninki).
      name: yeniAd, bonus: pb + mod + (ist.bonusEk ?? 0), damage: `${avgTxt} ${tip(type)} damage.`, damageDice: dice, damageType: type,
      // `ekZar` verildiyse kayıttaki metnin ek hasar zarı da ondan ("+ 2d4 poison" → "+ 1d6 poison").
      ...(a.rider && !yeni?.eksiz ? { rider: yeni?.ekZar ? (ek?.extra ?? []).reduce((r, x) => r.replace(`${x.dice} ${x.type}`, `${yeni.ekZar} ${x.type}`), a.rider) : a.rider } : {}),
      ranged: !!a.ranged, ...(a.reachFt !== undefined ? { reachFt: yeni?.erisim ?? a.reachFt } : {}), ...(a.range ? { range: a.range } : {}),
      ...(multi ? { repeat: 1 } : {}),
    };
  });

  const nefes: MonsterAttack[] = ist.nefes ? [nefesSaldirisi(ist.nefes)] : [];
  const multiMetin = multi && attacks.length === 2 ? `Multiattack: The ${f.name} makes one ${attacks[0]!.name} attack and one ${attacks[1]!.name} attack.` : '';
  const unsupported = [
    ...(hiz.climb ? [`Hız: Climb ${hiz.climb} ft (yalnızca yürüme/uçma kullanılır)`] : []),
    ...(hiz.burrow ? [`Hız: Burrow ${hiz.burrow} ft (yalnızca yürüme/uçma kullanılır)`] : []),
    ...(['blindsight', 'tremorsense', 'truesight'] as const).filter((t) => duyu[t]).map((t) => `Duyu: ${tip(t)} ${duyu[t]} ft`),
    ...ozellikler.filter((o) => o.ad !== 'Pack Tactics').map((o) => `Trait: ${o.ad}`),
  ];
  const rec: Monster = {
    id: f.id, name: f.name,
    size: ist.size ?? (!f.boyut ? BUYUK(A.m.size, B.m.size) : f.boyut === 'ortalama' ? ortBoyut(A.m.size, B.m.size) : f.boyut),
    ac: ist.ac ?? ortYukari(A.m.ac, B.m.ac), hp: ist.hp ?? ortYukari(A.m.hp, B.m.hp), speed: yurume,
    ...(hiz.fly ? { fly: hiz.fly } : {}), ...(hiz.swim ? { swim: hiz.swim } : {}),
    ...(f.avatar ? { avatar: f.avatar } : {}), ...(ist.jetonOlcek ? { jetonOlcek: ist.jetonOlcek } : {}),
    abilities,
    ...(duyu.darkvision ? { darkvision: duyu.darkvision } : {}),
    cr: crEtiket,
    ...(multi ? { multiattack: true } : {}),
    attacks: [...attacks, ...nefes],
    traits: [ozellikler.map((o) => o.ad).join(', '), multiMetin].filter(Boolean).join('. '),
    ...(ozellikler.some((o) => o.ad === 'Pack Tactics') ? { packTactics: true } : {}),
    ...(ist.bagisik ? { immunities: [...ist.bagisik] } : {}),
    ...(unsupported.length ? { unsupported } : {}),
    creatureType: 'beast', kaynak: 'fuzyon',
    ...(Object.keys(riders).length ? { riders } : {}),
  };

  // CR tahmini: tur başına hasar (Multiattack'ta iki saldırı, yoksa en iyisi); bonus en iyi saldırınınki.
  const ortHasar = (a: MonsterAttack) => ortalama(a.damageDice as string) + ekOrtalama(riders[a.name]);
  const enIyi = [...attacks].sort((x, y) => ortHasar(y) - ortHasar(x))[0];
  const dpr = multi ? attacks.reduce((t, a) => t + ortHasar(a), 0) : (enIyi ? ortHasar(enIyi) : 0);
  const base = enIyi ? ortalama(enIyi.damageDice as string) : 0;
  const crTahmin = estimateCr({
    hp: rec.hp, ac: rec.ac, attackBonus: enIyi?.bonus ?? pb, damage: enIyi?.damageDice ?? '0',
    attacksPerRound: base > 0 ? dpr / base : 1,
  });
  return { rec, hiz, duyu, secim: { ozellikler, saldirilar }, crEtiket, crTahmin };
}
