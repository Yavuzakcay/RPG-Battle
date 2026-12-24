/**
 * Görev AKIN-BIYOM: tek biyomda geçen Akın koşusunun güzergâhı (`data/akin.json` `biyomlar`). Bütçe Karışık koşununki
 * (`akin.ts`), isteğe bağlı biyom çarpanıyla. Farkları:
 * - Haritalar: önce hepsi bir kez; yetmezse ikinci tur (art arda gelmez, gecesi olan gece, ilk gelişteki düşman türleri olmadan).
 *   Final haritası yalnız boss savaşında.
 * - Düşman havuzu haritanın değil biyomun: bütün haritalarının ortamı, SRD tablosu ve seçilebilir katalog canavarları.
 * - Aynı tür koşuda en çok iki savaşta lider (boss dahil).
 * - Boss biyomun ortamından; bütçeye uyan üçten azsa biyomun en yakın CR'li yaratıklarıyla üçe tamamlanır.
 * Saf; canavar verisi yüklü olmalı (`loadMonsters`).
 */
import data from '../../data/akin.json';
import { swimSpeedAt } from '../battle/srdD1';
import { getMonster, katalogEnvs } from '../data';
import { MONSTER_ENVS, monsterEnv, type MonsterEnv } from '../data/monsterEnv';
import { encounterBudget } from '../rules/budget';
import { seededRng, type Rng } from '../rules/dice';
import { cmpCode } from '../rules/order';
import { AKIN_BOSSLAR, AKIN_BUTUN_HARITALAR, akinCarpani, akinSeviyeCarpani, bolge, crSayi, partiSeviyesi, sec, seviyeDegeri, type AkinHarita, type AkinSecim } from './akin';
import { crXp, ortamCanavarlari, regionEncounter } from './encounter';
import type { JourneyRoute, JourneyStop } from './types';

export interface AkinBiyom { id: string; kapak: string; haritalar: string[]; final: string; carpan?: Record<string, number> }
export const AKIN_BIYOMLAR = data.biyomlar as readonly AkinBiyom[];
export const akinBiyomu = (id?: string): AkinBiyom | undefined => AKIN_BIYOMLAR.find((b) => b.id === id);
/** Aynı türün koşuda en çok lider olabileceği savaş (boss dahil). */
export const LIDER_SINIRI = 2;
const EN_AZ_BOSS = 3;

export interface HaritaYeri { mapId: string; variantId: string }
type Uygun = AkinSecim['uygun'];

const haritaOf = (id: string): AkinHarita => AKIN_BUTUN_HARITALAR.find((h) => h.mapId === id) as AkinHarita;

/**
 * Yaratık bu haritada yaşar mı: karada sürünen ama yüzen (köpekbalığı, piranha, aboleth) hiçbirinde; yerinden kımıldayamayan
 * (Living Inn) yalnız kendi haritasında.
 */
export function haritadaYasar(id: string, mapId: string): boolean {
  const m = getMonster(id);
  if (m.fly) return true;
  if ((m.swim ?? swimSpeedAt(id) ?? 0) > m.speed && m.speed <= 10) return false;
  return m.speed > 0 || !!monsterEnv(id)?.ortam.includes(mapId);
}

/** Biyomun düşman havuzu (XP'ye göre artan): haritalarının ortam birleşimi. */
export const biyomHavuzu = (b: AkinBiyom): MonsterEnv[] => ortamCanavarlari([...b.haritalar, b.final], [...MONSTER_ENVS, ...katalogEnvs.values()]);

/**
 * Biyomun bu bütçe ve seviyedeki bossları: listedekilerden ortamı biyomda olanlar; üçten azsa bütçe aralığının ortasına CR'si en
 * yakın biyom yaratıklarıyla üçe tamamlanır (`ek`: tamamlayanlar).
 */
export function biyomBosslari(b: AkinBiyom, butce: number, level: number, uygun: (id: string) => boolean = () => true): { liste: string[]; ek: string[] } {
  const p = data.bossPay;
  const orada = [...b.haritalar, b.final];
  const sigar = (m: { id: string; cr: string }) => crXp(m.cr) <= butce * p.enCok && crSayi(m.cr) <= level + p.crEk && uygun(m.id) && haritadaYasar(m.id, b.final);
  const liste = AKIN_BOSSLAR.filter((id) => monsterEnv(id)?.ortam.some((o) => orada.includes(o))).map((id) => ({ id, cr: getMonster(id).cr }))
    .filter((m) => sigar(m) && crXp(m.cr) >= butce * p.enAz).map((m) => m.id);
  if (liste.length >= EN_AZ_BOSS) return { liste, ek: [] };
  const havuz = biyomHavuzu(b).filter((m) => !liste.includes(m.id));
  const uyan = havuz.filter(sigar);
  const orta = (butce * (p.enAz + p.enCok)) / 2;
  const hedef = Math.max(0, ...havuz.filter((m) => crXp(m.cr) <= orta).map((m) => m.crSayi));
  const ek = [...(uyan.length ? uyan : havuz.slice(0, EN_AZ_BOSS))].sort((x, y) => Math.abs(x.crSayi - hedef) - Math.abs(y.crSayi - hedef) || y.crSayi - x.crSayi || cmpCode(x.id, y.id))
    .slice(0, EN_AZ_BOSS - liste.length).map((m) => m.id);
  return { liste: [...liste, ...ek], ek };
}

function karistir<T>(list: readonly T[], rng: Rng): T[] {
  const l = [...list];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.min(i, Math.floor(rng() * (i + 1))); [l[i], l[j]] = [l[j] as T, l[i] as T]; }
  return l;
}

/** Boss'tan önceki `n` savaşın haritaları: tur tur, her turda her harita bir kez; ikinci tur ilkinin son haritasıyla başlamaz. */
export function biyomHaritalari(b: AkinBiyom, n: number, rng: Rng): HaritaYeri[] {
  const bir = karistir(b.haritalar, rng);
  const iki = karistir(b.haritalar, rng);
  if (iki[0] === bir[bir.length - 1]) iki.push(iki.shift() as string);
  const sira = [...bir, ...iki].slice(0, n);
  return sira.map((mapId, i) => {
    const [gunduz, gece] = haritaOf(mapId).varyantlar as [string, string | undefined];
    const ilk = sira.indexOf(mapId) === i;
    // İki kez gelen harita önce gündüz, sonra gece; bir kez gelen Karışık koşudaki oranla gece.
    const geceMi = sira.lastIndexOf(mapId) !== sira.indexOf(mapId) ? !ilk : rng() < data.geceOrani;
    return { mapId, variantId: (geceMi ? gece : undefined) ?? gunduz };
  });
}

/** Savaşın lideri: düşman listesinin ilk türü. */
export const lideri = (stop: Pick<JourneyStop, 'enemies'>): string | undefined => Object.keys(stop.enemies ?? {})[0];

/** Biyom koşusunun güzergâhı: aynı tohum ve seçim aynı koşuyu verir. */
export function biyomRotasi(b: AkinBiyom, s: AkinSecim, seed: number): JourneyRoute {
  const rng = seededRng(seed);
  const levels = [...s.levels];
  const level = partiSeviyesi(levels);
  const seviyeCarpani = akinSeviyeCarpani(level, s.zorluk) * seviyeDegeri(b.carpan ?? {}, level);
  const enCok = Math.min(data.enCokDusman.enCok, data.enCokDusman.taban + levels.length);
  const havuz = biyomHavuzu(b);
  const uygun = (y: HaritaYeri) => { const f = s.uygun?.(y.mapId, y.variantId); return (id: string) => haritadaYasar(id, y.mapId) && (f?.(id) ?? true); };
  const son = s.uzunluk - 1;
  const [finalGunduz, finalGece] = haritaOf(b.final).varyantlar as [string, string | undefined];
  const final: HaritaYeri = { mapId: b.final, variantId: (rng() < data.geceOrani ? finalGece : undefined) ?? finalGunduz };
  // Boss önce seçilir: liderlik sınırı onu da sayar.
  const boss = sec(biyomBosslari(b, encounterBudget(levels, 'moderate') * seviyeCarpani * akinCarpani(s.zorluk, s.uzunluk, son), level, uygun(final)).liste, rng);
  const lider: Record<string, number> = { [boss]: 1 };
  const yerler = [...biyomHaritalari(b, son, rng), final];
  const stops: JourneyStop[] = [];
  yerler.forEach((yer, i) => {
    const onceki = Object.keys(stops.find((x) => x.harita?.mapId === yer.mapId)?.enemies ?? {});
    const { enemies } = regionEncounter(bolge(yer.mapId, yer.variantId), levels, rng, {
      difficulty: 'moderate', multiplier: akinCarpani(s.zorluk, s.uzunluk, i), seviyeCarpani, rules: { enCok },
      havuz: havuz.filter((m) => !onceki.includes(m.id)), uygun: uygun(yer), liderOlur: (id) => (lider[id] ?? 0) < LIDER_SINIRI,
      ...(i === son ? { lider: { id: boss, cr: getMonster(boss).cr } } : {}) });
    if (i < son) { const l = lideri({ enemies }); if (l) lider[l] = (lider[l] ?? 0) + 1; }
    stops.push({ id: `akin-${i + 1}`, kind: 'battle', name: { tr: yer.mapId, en: yer.mapId }, travelHours: i === 0 ? 0 : data.yolSaat, harita: yer, enemies, ...(i === son ? { boss } : {}) });
  });
  return { id: `akin:${s.zorluk}:${s.uzunluk}:${b.id}`, name: { tr: 'Akın', en: 'Onslaught' }, level, stops, kosu: { ...data.dinlenme, biyom: b.id } };
}

/** Haritaya yerleşemeyen düşman listesinin bir eksiği: yardımcıların en irisinden (eşitse sondakinden) biri çıkar; yalnız lider kaldıysa null. */
export function seyrelt(enemies: Readonly<Record<string, number>>): Record<string, number> | null {
  const boy = (id: string) => 'TSMLHG'.indexOf(getMonster(id).size ?? 'M');
  const cikan = Object.keys(enemies).filter((id, i) => i > 0 || (enemies[id] ?? 0) > 1).reduce<string | null>((a, id) => (a === null || boy(id) >= boy(a) ? id : a), null);
  return cikan === null ? null : Object.fromEntries(Object.entries(enemies).map(([id, n]) => [id, id === cikan ? n - 1 : n] as const).filter(([, n]) => n > 0));
}
