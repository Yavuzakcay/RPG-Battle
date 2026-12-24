/**
 * Görev NESNE-GORUNUM: v2 haritada nesnenin nasıl çizileceği (yalnız görünüm; motor, kayıt ve replay bilmez). Saf.
 * - Resimde çizili nesne (haritanın nesnesinde `resimde`; nesne haritadaki yerindeyken) sprite almaz: kendi altıgeninde simge.
 * - Kapı, kale kapısı ve kol her zaman simgeyle; kapalı kapıda ayrıca geçidi kesen ahşap engel (`kapiEngeli`).
 * - Sağlam köprü resimde çizili sayılır, simgesi de yok (`gorseldeCizili`). Kalanı sprite, gerçek boyunda (`spriteBoyu`).
 * Yalnız savaş ekranı parçasında yüklenir.
 */
import ayar from '../../data/nesne-gorunum.json';
import { neighbors, type Offset } from '../rules/hex';
import { OBJECTS, objectHexes } from '../battle/objectData';
import { haritaOf } from '../map/maps';
import { isStandable, terrainOf } from '../map/terrain';
import type { BattleState, MapObject } from '../battle/types';
import { getLang, t } from '../i18n';
import { gorseldeCizili } from './sprites';

type Harita = NonNullable<BattleState['map']>;
type Nokta = { x: number; y: number };
export type NesneCizimi = 'yok' | 'simge' | 'sprite';
export const NESNE_AYAR = ayar;
const HEP_SIMGE: ReadonlySet<string> = new Set(ayar.hepSimge);

/** Nesne bu haritanın (oynanan varyantın) resminde, durduğu yerde çizili mi. Taşınan ya da yeri değişen nesne çizili değildir. */
export function resimdeCizili(map: Pick<Harita, 'id' | 'variantId' | 'izgara' | 'haritaSurum'>, ob: Pick<MapObject, 'kind' | 'at' | 'carriedBy'>): boolean {
  if (map.izgara !== 2 || ob.carriedBy) return false;
  const o = haritaOf(map)?.objects.find((x) => x.kind === ob.kind && x.at.col === ob.at.col && x.at.row === ob.at.row);
  return o?.resimde === true || !!(map.variantId && o?.resimde?.includes(map.variantId));
}

/** v2 haritada nesnenin çizimi: hiç (köprü), simge ya da sprite. */
export function nesneCizimi(map: Pick<Harita, 'id' | 'variantId' | 'izgara' | 'haritaSurum'>, ob: Pick<MapObject, 'kind' | 'at' | 'carriedBy'>): NesneCizimi {
  if (gorseldeCizili(ob.kind, map.izgara)) return 'yok';
  return HEP_SIMGE.has(ob.kind) || resimdeCizili(map, ob) ? 'simge' : 'sprite';
}

/** Sprite'ın çizim boyu (altıgen boyunun katı). */
export const spriteBoyu = (kind: string): number => (ayar.boy as Record<string, number>)[kind] ?? ayar.boyVarsayilan;

/** Nesnenin görünen durumu (metin ve simge aynı yerden): motorun durumu, yoksa türün başlangıç hâli (mangal yanıyor, sandık kapalı). */
export type NesneDurumu = 'open' | 'closed' | 'locked' | 'tipped' | 'burning' | 'lit' | 'out' | 'read' | 'loaded' | 'spent' | 'solved' | 'pulled' | 'notPulled';
export function nesneDurumu(ob: Pick<MapObject, 'kind' | 'state'>): NesneDurumu | null {
  if (ob.kind === 'lever') return ob.state === 'tipped' ? 'pulled' : 'notPulled';
  if (ob.kind === 'statueEye') return ob.state === 'open' ? 'solved' : null;
  if (ob.state) return ob.state;
  if (ob.kind === 'brazier' || ob.kind === 'cauldron') return 'lit';
  return ob.kind === 'chest' ? 'closed' : OBJECTS[ob.kind]?.defaultState ?? null;
}
export function nesneDurumMetni(ob: Pick<MapObject, 'kind' | 'state'>): string {
  const d = nesneDurumu(ob);
  return d ? t().view.nesneDurum[d] : '';
}
/** Ekran okuyucu adı ve açıklama: "Kapı, kilitli". */
export function nesneAdi(ob: Pick<MapObject, 'kind' | 'state'>): string {
  const def = OBJECTS[ob.kind], durum = nesneDurumMetni(ob);
  return `${getLang() === 'en' ? def.en : def.tr}${durum ? `, ${durum}` : ''}`;
}

/** Kapı şu an geçidi kesiyor mu (kapalı ya da kilitli). */
export const kapiKapali = (ob: Pick<MapObject, 'kind' | 'state'>): boolean => !!OBJECTS[ob.kind]?.door && ob.state !== 'open';

/**
 * Kapalı kapının engeli: kapının altıgenlerinin ortasından geçen, geçidi enine kesen doğru parçası. Yön, çevredeki duvar
 * altıgenlerine doğru ve yürünür altıgenlerden uzağa (iki katlı açı ortalaması), geniş kapıda dizilişi de katılır; hiçbiri
 * yön vermiyorsa (açık alana konmuş tek kapı) yatay. `birim`: altıgen boyu (dünya birimi).
 */
export function kapiEngeli(map: Pick<Harita, 'id' | 'tiles'>, ob: Pick<MapObject, 'id' | 'at' | 'kaplar'>, merkez: (h: Offset) => Nokta, birim: number): { x: number; y: number; boy: number; aci: number } {
  const hexler = objectHexes(ob), ms = hexler.map(merkez);
  const c = { x: ms.reduce((s, m) => s + m.x, 0) / ms.length, y: ms.reduce((s, m) => s + m.y, 0) / ms.length };
  const elle = (ayar.engelElle as unknown as Record<string, readonly [number, number] | undefined>)[`${map.id}/${ob.id}`];
  if (elle) return { ...c, aci: elle[0], boy: elle[1] * birim };
  const gorulen = new Set(hexler.map((h) => `${h.col},${h.row}`));
  let sx = 0, sy = 0;
  const ekle = (m: Nokta, w: number): void => {
    const dx = m.x - c.x, dy = m.y - c.y, d2 = dx * dx + dy * dy;
    if (d2 < 1e-6) return;
    sx += (w * (dx * dx - dy * dy)) / d2;
    sy += (w * 2 * dx * dy) / d2;
  };
  for (const n of hexler.flatMap((h) => neighbors(h))) {
    const k = `${n.col},${n.row}`;
    if (gorulen.has(k)) continue;
    gorulen.add(k);
    // Haritanın dışı geçit yönüdür: kenardaki kapı dışarıya açılır.
    const ch = map.tiles[n.row]?.[n.col];
    ekle(merkez(n), ch === undefined || isStandable(terrainOf(ch)) ? -1 : 1);
  }
  // Yan yana iki altıgen yatay kapıda da çapraz durur (sütunlar yarım kayık): dizilişe ancak üç altıgenden sonra bakılır.
  if (ms.length > 2) for (const m of ms) ekle(m, 1);
  let aci = Math.hypot(sx, sy) < 0.05 ? 0 : Math.atan2(sy, sx) / 2;
  // Dar kapı düz çizilidir: yatay ya da dikeye 20 dereceden yakınsa ona oturur.
  const dik = Math.round(aci / (Math.PI / 2)) * (Math.PI / 2);
  if (ms.length <= 2 && Math.abs(aci - dik) < Math.PI / 9) aci = dik;
  const [ux, uy] = [Math.cos(aci), Math.sin(aci)];
  const yarim = Math.max(...ms.map((m) => Math.abs((m.x - c.x) * ux + (m.y - c.y) * uy))) + birim * ayar.engel.uc;
  return { x: c.x, y: c.y, boy: 2 * yarim, aci: (aci * 180) / Math.PI };
}
