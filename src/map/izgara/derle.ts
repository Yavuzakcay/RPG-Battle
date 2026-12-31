/**
 * Görev V2-HARITA-MEKANIK Aşama 2: onaylı v2 ızgarasından oynanır harita kaydı (saf; `scripts/v2-derle.ts` ve test kullanır,
 * uygulama içe aktarmaz: homografi ana parçaya girmez). Zemin harfleri, yükseklik, rampa ve dar kenar ızgaradan; kurallar,
 * hedefler, gruplar, nesneler ve başlangıçlar v1 haritasından (koordinatları `koordinat.ts` ile taşınır). Üretilen dosya
 * `harita/<bolge>/izgara/<kimlik>.harita.json` (RawMap biçimi, `hexFeet` 3, `izgara` 2); test yeniden derleyip karşılaştırır.
 */
import ayar from '../../../data/v2-izgara.json';
import kural from '../../../data/kural-kontrol.json';
import zorlu from '../../../data/zemin-zorlu.json';
import { footprint } from '../../rules/footprint';
import { neighbors } from '../../rules/hex';
import { IMAGE_H, IMAGE_W } from '../effects';
import { disAnahtar, type RawMap } from '../maps';
import { isSafeStart, terrainOf } from '../terrain';
import { inisKaydi, donusturucu, koordinatlariTopla, type KoordinatKaydi } from './koordinat';
import { rampaEgimi, type IzgaraModeli, type KapiKademesi } from './model';

const KAPILAR = new Set(['door', 'gate']);

export interface Derleme { harita: RawMap; sorunlar: string[]; notlar: string[] }

/** `variants[0].rules[2].hexes` yoluna yazar. */
function yaz(kok: unknown, yol: string, deger: unknown): void {
  const parca = yol.replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
  let o = kok as Record<string, unknown>;
  for (const p of parca.slice(0, -1)) o = o[p] as Record<string, unknown>;
  o[parca[parca.length - 1] as string] = deger;
}
/** Başlangıç alanına en az bu kadar Medium gövde (3 altıgen) yan yana sığmalı: parti 6 + çağrı payı; düşman 10. */
const SIGAN = { players: 8, enemies: 10 } as const;
/** Alana aynı anda sığan Medium gövde sayısı (satır satır yerleştirme). */
export function sigan(hexes: readonly (readonly number[])[], hexFeet: number | undefined): number {
  const bos = new Set(hexes.map(([c, r]) => `${c! - 1},${r! - 1}`));
  let n = 0;
  for (const [c, r] of [...hexes].sort((a, b) => a[1]! - b[1]! || a[0]! - b[0]!)) {
    const g = footprint({ col: c! - 1, row: r! - 1 }, 'M', hexFeet).map((o) => `${o.col},${o.row}`);
    if (!g.every((k) => bos.has(k))) continue;
    for (const k of g) bos.delete(k);
    n++;
  }
  return n;
}
/** Alanı, hedef sayıda gövde sığana dek en çok bitişiği olan güvenli komşu altıgenle büyütür (yer kalmazsa olduğu kadar). */
function buyut(h: RawMap, hexes: number[][], yasak: ReadonlySet<string>, hedef: number, uygun: (c: number, r: number) => boolean): void {
  const grid = { cols: h.tiles[0]!.length, rows: h.tiles.length };
  const nesne = new Set((h.objects ?? []).flatMap((o) => [o.at, ...(o.kaplar ?? [])]).map(([c, r]) => `${c},${r}`));
  const var_ = new Set(hexes.map(([c, r]) => `${c},${r}`));
  const yuk = (c: number, r: number): number => h.heights?.[r - 1]?.[c - 1] ?? 0;
  while (sigan(hexes, h.hexFeet) < hedef) {
    const say = new Map<string, number>();
    for (const [c, r] of hexes) {
      for (const n of neighbors({ col: c! - 1, row: r! - 1 }, grid)) {
        const [x, y] = [n.col + 1, n.row + 1], k = `${x},${y}`;
        if (var_.has(k) || yasak.has(k) || nesne.has(k) || yuk(x, y) !== yuk(c!, r!) || !isSafeStart(terrainOf(h.tiles[y - 1]![x - 1]!)) || !uygun(x, y)) continue;
        say.set(k, (say.get(k) ?? 0) + 1);
      }
    }
    const en = [...say.entries()].sort((a, b) => b[1] - a[1])[0];
    if (!en) return;
    var_.add(en[0]);
    hexes.push(en[0].split(',').map(Number));
  }
}

/** v2 görselinin yolu: v1 görselinin adı + `-v2` (aynı bölge klasörü). */
export const v2Gorsel = (image: string): string => image.replace(/\.webp$/, '-v2.webp');

const boyutOf = (h: RawMap): { cols: number; rows: number } => ({ cols: h.tiles[0]!.length, rows: h.tiles.length });

/** Görev NESNE-GORUNUM: resimde çizili nesneler (`resimde`); köprü dışında her nesnenin kararı ızgara dosyasında olmalı. */
function resimdeYaz(kararlar: NonNullable<IzgaraModeli['veri']['resimde']>, h: RawMap): string[] {
  const sorunlar: string[] = [], kalan = new Set(Object.keys(kararlar)), varyantlar = new Set(h.variants.map((v) => v.id));
  for (const [i, o] of (h.objects ?? []).entries()) {
    const ad = o.id ?? `objects[${i}]`, karar = kararlar[ad];
    kalan.delete(ad);
    if (karar === undefined) { if (o.kind !== 'bridge') sorunlar.push(`resimde: "${ad}" (${o.kind}) için karar yok`); continue; }
    if (typeof karar === 'object') for (const v of karar) if (!varyantlar.has(v)) sorunlar.push(`resimde: "${ad}" için "${v}" varyantı yok`);
    if (karar === true) o.resimde = true;
    else if (karar && karar.length) o.resimde = [...karar];
  }
  for (const ad of kalan) sorunlar.push(`resimde: "${ad}" nesnesi yok`);
  return sorunlar;
}

/**
 * `hedefOf`: kat geçişinin gittiği haritanın v1 kaydı ve (oynanırsa) v2 modeli; model yoksa iniş koordinatı v1 kalır.
 */
export function derleHarita(model: IzgaraModeli, raw: RawMap, hedefOf: (id: string) => { raw: RawMap; model: IzgaraModeli | null } | null, harici: readonly KoordinatKaydi[] = []): Derleme {
  const h = structuredClone(raw);
  const sorunlar: string[] = [], notlar: string[] = [];
  const d = donusturucu(model, { ...boyutOf(raw), tiles: raw.tiles });
  const { kayitlar, bilinmeyen } = koordinatlariTopla(raw);
  if (bilinmeyen.length) sorunlar.push(`katalogda olmayan koordinat: ${bilinmeyen.join(', ')}`);
  for (const k of kayitlar) {
    if (k.hedef) {
      const t = hedefOf(k.hedef);
      if (!t?.model) { notlar.push(`${k.yol}: hedef harita "${k.hedef}" v1, koordinat aynı kaldı`); continue; }
      yaz(h, k.yol, donusturucu(t.model, { ...boyutOf(t.raw), tiles: t.raw.tiles }).tasi(inisKaydi(k, raw.id)).v2);
      continue;
    }
    const t = d.tasi(k);
    if (t.v2 === null || t.notlar.some((n) => n.includes('uygun yer yok') || n.includes('tutmuyor') || n.includes('oyun alanı dışında'))) sorunlar.push(`${k.yol}: ${t.notlar.join('; ')}`);
    yaz(h, k.yol, t.v2);
  }
  efektNoktalari(model, h);

  // Serüven, sefer, yerleşim ve hapishane verisindeki v1 listelerinin karşılığı (oyun `disHexler` ile okur).
  const dis: Record<string, Array<[number, number]>> = {};
  // Giriş listesi ulaşılamayan yere (hendek, surun dışı) taşmasın: ilk altıgeni ulaşılır olan listede kopuk altıgenler düşer.
  const kopuk = new Set(model.kopukHexler().map((o) => `${o.col + 1},${o.row + 1}`));
  const bagli = (a: Array<[number, number]>): Array<[number, number]> => (a[0] && !kopuk.has(a[0].join(',')) ? a.filter((x) => !kopuk.has(x.join(','))) : a);
  for (const k of harici) {
    const t = d.tasi(k);
    const liste = (a: unknown): Array<[number, number]> => (Array.isArray(a) && typeof a[0] === 'number' ? [a as unknown as [number, number]] : a as Array<[number, number]>);
    const v2 = t.v2 === null ? [] : bagli(liste(t.v2));
    if (!v2.length) { sorunlar.push(`dış koordinat ${k.yol}: ${t.notlar.join('; ') || 'yer yok'}`); continue; }
    const a = disAnahtar(liste(k.deger));
    // Aynı v1 listesi birden çok yerde (giriş ve kapı): ilk kayıt kazanır; kapı altıgeni ve giriş aynı listeyse not düşülür.
    if (dis[a] && JSON.stringify(dis[a]) !== JSON.stringify(v2)) { notlar.push(`dış koordinat ${k.yol}: aynı v1 listesi için ikinci karşılık atlandı`); continue; }
    dis[a] = v2;
  }
  if (Object.keys(dis).length) h.dis = dis;
  return bitir(model, h, raw, sorunlar, notlar, d.ornekle);
}

/**
 * Görev ESKI-HARITA: görselde duran ışık efektinin noktaları (`yerler` yolu `variants[1].effects[0].points`): görsel pikselinden
 * efekt çerçevesine (1280×715, kırpılmış ızgara dikdörtgeni). Yalnız görünüm; yazılmayan efekt v1'deki gibi kalır.
 */
function efektNoktalari(model: IzgaraModeli, h: RawMap): void {
  const [a, , c] = model.veri.izgara.kose;
  for (const y of model.veri.yerler ?? []) {
    if (!/^variants\[\d+\]\.effects\[\d+\]\.points$/.test(y.yol) || !y.noktalar) continue;
    yaz(h, y.yol, y.noktalar.map(([x, z]) => [Math.round(((x - a[0]) / (c[0] - a[0])) * IMAGE_W), Math.round(((z - a[1]) / (c[1] - a[1])) * IMAGE_H)]));
  }
}

/** Görev EJDER-MEZARI: başlangıç alanının görseldeki poligonundaki yürünür altıgenler (1 tabanlı). */
function poligonAlani(model: IzgaraModeli, yol: string): number[][] | null {
  const y = model.veri.yerler?.find((x) => x.yol === yol);
  if (!y?.poligon) return null;
  return model.hepsi().filter((b) => b.icerde && !b.engel && !b.yariEngel && model.poligonTutar(b, y.poligon!)).map((b) => [b.hex.col + 1, b.hex.row + 1]);
}

/**
 * Görev EJDER-MEZARI: v1'i olmayan yeni harita (`v1: null`, `harita` bloğu). Koordinat taşınmaz: zemin, yükseklik ve dar kenar
 * ızgaradan, başlangıç alanları `yerler` poligonlarından; kural, nesne ve hedef yok (yalnız bloktakiler).
 */
export function derleYeni(model: IzgaraModeli): Derleme {
  const v = model.veri, k = v.harita;
  const sorunlar: string[] = [], notlar: string[] = [];
  if (v.v1 !== null || !k) return { harita: null as unknown as RawMap, sorunlar: [`${v.id}: yeni harita değil (v1 ${v.v1}, harita bloğu ${k ? 'var' : 'yok'})`], notlar };
  const { sutun } = v.izgara;
  const alan = (yan: 'players' | 'enemies'): { colRange: [number, number]; hexes: number[][] } => {
    const hexes = poligonAlani(model, `startZones.${yan}.hexes`);
    if (!hexes?.length) sorunlar.push(`startZones.${yan}.hexes: görselde yer yok (yerler poligonu)`);
    return { colRange: [sutun, 1], hexes: hexes ?? [] };
  };
  const raw = {
    id: v.id, bolge: v.bolge, gorsel: `${v.bolge}/${v.id}`, name: k.name, ...(k.nameEn ? { nameEn: k.nameEn } : {}),
    environmentId: k.environmentId, ...(k.gizli ? { gizli: true } : {}), orientation: 'flat-top', offset: 'odd-q',
    size: { cols: sutun, rows: v.izgara.satir }, tiles: [], startZones: { players: alan('players'), enemies: alan('enemies') },
    ...(k.hide ? { hide: structuredClone(k.hide) } : {}),
    ...(k.oneriHedef ? { oneriHedef: structuredClone(k.oneriHedef) } : {}),
    ...(k.belirme ? { belirme: structuredClone(k.belirme) } : {}),
    variants: k.variants.map(({ kapi: _kapi, ...va }) => ({ ...structuredClone(va), rules: structuredClone(va.rules ?? []) })),
  } as unknown as RawMap;
  const d = bitir(model, structuredClone(raw), raw, sorunlar, notlar);
  efektNoktalari(model, d.harita);
  for (const [i, va] of k.variants.entries()) if (va.kapi) kapiYaz(model, d.harita, i, va.kapi, sorunlar);
  return d;
}

/** Kademe görselinin yolu: aynı dosyayı kullanan varyant varsa onunki (açık kapı = gece), yoksa `<id>-gece-kademe<N>`. */
function kademeGorseli(v: IzgaraModeli['veri'], kademe: number): string | null {
  const g = v.gorseller.find((x) => x.varyant === `gece-kademe${kademe}`);
  if (!g) return null;
  const es = v.harita!.variants.find((va) => !va.kapi && v.gorseller.some((x) => x.varyant === va.id && x.dosya === g.dosya));
  return v2Gorsel(es?.image ?? `maps/${v.bolge}/${v.id}-gece-kademe${kademe}.webp`);
}

/** Görev ESKI-HARITA: kapalı başlayan gece kapısı: kapı nesneleri, köprü yerinde su ve `kapiGecidi` kuralı (128+). */
function kapiYaz(model: IzgaraModeli, h: RawMap, i: number, kapi: KapiKademesi, sorunlar: string[]): void {
  const v = model.veri, hv = h.variants[i]!;
  const bir = (o: { col: number; row: number }): [number, number] => [o.col + 1, o.row + 1];
  hv.objects = (v.nesneler ?? []).map((n) => {
    const hx = model.nesneHexleri(n.id).filter((o) => { const b = model.bilgi(o); return b?.icerde && !b.engel; });
    if (!hx.length) { sorunlar.push(`kapı nesnesi "${n.id}": altıgeni yok`); return { id: n.id, kind: n.tur, at: [1, 1], resimde: true }; }
    const ort = [hx.reduce((t, o) => t + o.col, 0) / hx.length, hx.reduce((t, o) => t + o.row, 0) / hx.length];
    const sirali = [...hx].sort((a, b) => Math.hypot(a.col - ort[0]!, a.row - ort[1]!) - Math.hypot(b.col - ort[0]!, b.row - ort[1]!) || a.col - b.col || a.row - b.row);
    const genis = n.tur === 'gate_portcullis' || n.tur === 'gate_door';
    return { id: n.id, kind: n.tur, at: bir(sirali[0]!), ...(genis && sirali.length > 1 ? { kaplar: sirali.slice(1).map(bir) } : {}), resimde: true };
  });
  const kopru = (v.nesneler ?? []).filter((n) => n.tur === 'gate_bridge').flatMap((n) => model.nesneHexleri(n.id));
  if (kapi.baslangic === 1) {
    if (!kopru.length) sorunlar.push('kapı 1. kademede başlıyor ama asma köprü yok');
    const su = new Set(kopru.map((o) => `${o.col},${o.row}`));
    hv.tiles = h.tiles.map((s, r) => [...s].map((ch, c) => (su.has(`${c},${r}`) ? 'w' : ch)).join(''));
  }
  const gorseller = Object.fromEntries([1, 2, 3, 4].flatMap((n) => { const g = kademeGorseli(v, n); return g ? [[n, g]] : []; }));
  if (!gorseller[kapi.baslangic]) sorunlar.push(`kapı ${kapi.baslangic}. kademe görseli yok`);
  else hv.image = gorseller[kapi.baslangic]!;
  const yer = (ad: string): number[][] => poligonAlani(model, `kapi.${ad}`) ?? [];
  if (!yer('kapiOnu').length) sorunlar.push('kapi.kapiOnu: görselde yer yok (yerler poligonu)');
  (hv.rules as unknown[]).push({ id: 'kapiGecidi', surum: 128, baslangic: kapi.baslangic, ...(kapi.baslangic === 1 ? { kopru: kopru.map(bir), kopruAlti: yer('kopruAlti') } : {}), kapiOnu: yer('kapiOnu'), gorseller });
}

/** Derlemenin ortak sonu (v1'den derlenen ve v1'i olmayan yeni harita): zemin, varyant görseli, kapı, başlangıç, yükseklik, dar kenar. */
function bitir(model: IzgaraModeli, h: RawMap, raw: RawMap, sorunlar: string[], notlar: string[], ornekle?: <T>(tablo: readonly ArrayLike<T>[]) => T[][]): Derleme {
  sorunlar.push(...resimdeYaz(model.veri.resimde ?? {}, h));
  const { sutun, satir } = model.veri.izgara;
  h.size = { cols: sutun, rows: satir };
  h.hexFeet = ayar.inceHexFt;
  h.izgara = 2;
  h.tiles = model.zeminSatirlari();
  // Varyantın kendi zemini: v1'de tabandan ayrılan altıgenlerin yerine varyantın harfi.
  const v1Taban = ornekle ? ornekle<string>(raw.tiles) : [];
  for (const [i, va] of raw.variants.entries()) {
    const hv = h.variants[i]!;
    hv.image = v2Gorsel(va.image);
    if (!va.tiles || !ornekle) continue;
    const vt = ornekle<string>(va.tiles);
    hv.tiles = h.tiles.map((s, r) => [...s].map((ch, c) => (vt[r]![c] !== v1Taban[r]![c] && model.bilgi({ col: c, row: r })?.icerde ? vt[r]![c]! : ch)).join(''));
  }

  // Geniş kapı: görseldeki poligonun tuttuğu bütün altıgenler (kapalıyken yanından geçilmesin, bakılmasın).
  for (const o of h.objects ?? []) {
    if (!o.id || !KAPILAR.has(o.kind)) continue;
    const ek = model.nesneHexleri(o.id).map((x): [number, number] => [x.col + 1, x.row + 1]).filter(([c, r]) => !(c === o.at[0] && r === o.at[1]));
    if (ek.length) o.kaplar = ek;
  }
  // Başlangıç: yürünmez/tehlikeli altıgen düşer; sütun aralığı altıgenleri kapsayacak kadar açılır (v1'den ölçeklenen aralık dar kalabiliyor).
  for (const yan of ['players', 'enemies'] as const) {
    const z = h.startZones[yan];
    if (!z.hexes?.length) continue;
    const iyi = z.hexes.filter(([c, r]) => { const ch = h.tiles[r! - 1]?.[c! - 1]; return ch !== undefined && isSafeStart(terrainOf(ch)); });
    if (iyi.length < z.hexes.length) notlar.push(`${yan} başlangıcı: uygun olmayan ${z.hexes.length - iyi.length} altıgen atıldı`);
    if (iyi.length < 0.7 * (raw.startZones[yan].hexes?.length ?? 0)) sorunlar.push(`${yan} başlangıcında ${iyi.length} altıgen kaldı (v1: ${raw.startZones[yan].hexes?.length})`);
    const oteki = new Set((h.startZones[yan === 'players' ? 'enemies' : 'players'].hexes ?? []).map(([c, r]) => `${c},${r}`));
    const once = iyi.length;
    buyut(h, iyi, oteki, SIGAN[yan], (c, r) => model.bilgi({ col: c - 1, row: r - 1 })?.kenar === undefined);
    if (iyi.length > once) notlar.push(`${yan} başlangıcı: ${iyi.length - once} altıgen eklendi (${SIGAN[yan]} Medium gövde sığsın)`);
    z.hexes = iyi;
    const cs = iyi.map(([c]) => c!);
    z.colRange = [Math.min(z.colRange[0]!, ...cs), Math.max(z.colRange[1]!, ...cs)];
  }

  const seviyeler = model.hepsi().some((b) => b.icerde && b.seviye !== 0);
  if (seviyeler) h.heights = Array.from({ length: satir }, (_, r) => Array.from({ length: sutun }, (_, c) => { const b = model.bilgi({ col: c, row: r }); return b?.icerde ? Math.round(b.seviye) : 0; }));
  else delete h.heights;
  const rampa = model.hepsi().filter((b) => b.icerde && b.rampa);
  if (rampa.length) h.ramps = rampa.map((b): [number, number] => [b.hex.col + 1, b.hex.row + 1]);
  else delete h.ramps;
  // Görev ZEMIN-SRD-2: basamak olmayan, eğimi `egimDerece` ve üstü rampa zorlu arazi (kural sürümü 226+).
  const dik = new Set((model.veri.rampa ?? []).filter((r) => r.tur !== 'basamak' && rampaEgimi(r, h.hexFeet, kural.rules.heightFall.defaults.levelFt) >= zorlu.egimDerece).map((r) => r.ad));
  const dikler = rampa.filter((b) => dik.has(b.rampa!));
  if (dikler.length) h.dikRampa = dikler.map((b): [number, number] => [b.hex.col + 1, b.hex.row + 1]);
  else delete h.dikRampa;

  const kenar = model.hepsi().filter((b) => b.kenar !== undefined && !b.engel);
  if (kenar.length) h.kenar = { ft: Math.max(...kenar.map((b) => b.dusmeFt ?? 0)), pay: Object.fromEntries(kenar.map((b) => [`${b.hex.col},${b.hex.row}`, b.kenar!])) };
  if (new Set(kenar.map((b) => b.dusmeFt)).size > 1) notlar.push('dar kenarda birden çok derinlik: en büyüğü yazıldı');
  if (model.veri.zeminAdlari) h.zeminAdlari = model.veri.zeminAdlari;
  if (model.veri.gorevler) h.gorevler = structuredClone(model.veri.gorevler) as NonNullable<RawMap['gorevler']>;
  delete (h as { notes?: unknown }).notes;
  return { harita: h, sorunlar, notlar };
}

/** Okunur JSON: zemin, yükseklik ve koordinat çiftleri tek satırda. Aynı girdi aynı bayt. */
export function haritaJson(h: RawMap): string {
  const not = { note: 'npm run v2-derle üretir (elle düzenlenmez): kaynak aynı klasördeki ızgara ve v1 haritası.' };
  const duz = (x: unknown): boolean => Array.isArray(x) && x.every((y) => typeof y !== 'object' || (Array.isArray(y) && y.every((z) => typeof z !== 'object')));
  const gez = (x: unknown, ic: string): string => {
    if (Array.isArray(x)) {
      if (!x.length) return '[]';
      const satirli = x.length > 4 && (typeof x[0] === 'string' && (x[0] as string).length > 12 || (Array.isArray(x[0]) && x[0].length > 4));
      if (satirli) return `[\n${x.map((y) => `${ic} ${JSON.stringify(y)}`).join(',\n')}\n${ic}]`;
      return duz(x) ? JSON.stringify(x) : `[\n${x.map((y) => `${ic} ${gez(y, `${ic} `)}`).join(',\n')}\n${ic}]`;
    }
    if (x && typeof x === 'object') {
      const e = Object.entries(x);
      if (e.every(([, y]) => typeof y !== 'object' || duz(y)) && JSON.stringify(x).length < 4000 && !e.some(([, y]) => Array.isArray(y) && y.length > 40)) return JSON.stringify(x);
      return `{\n${e.map(([k, y]) => `${ic} ${JSON.stringify(k)}: ${gez(y, `${ic} `)}`).join(',\n')}\n${ic}}`;
    }
    return JSON.stringify(x);
  };
  return `${gez({ ...not, ...h }, '')}\n`;
}
