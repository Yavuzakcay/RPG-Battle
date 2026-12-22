/**
 * Mekanik matris: sahnenin ızgara ölçeği (Görev MATRIS-SAHNE).
 *
 * Matrisin bütün konumları FT kafesinde yazılır: (sütun, satır) 5 ft'lik kafes noktasıdır (`hex(A_ROW + 4)` = büyücüden 20 ft). SRD kahini
 * de bu ft mesafelerinden hesaplar. Savaş motoruna giden sahne, seçilen ızgaraya (5 ft ya da 3 ft altıgen) burada, tek yerde çevrilir:
 *  - 5 ft: kafes = altıgen, dönüşüm yok (matrisin asıl ölçümü; haritaların v2 ızgarasından bağımsız).
 *  - 3 ft: her yaratık, büyücüyle (gövde kenarından gövde kenarına) ve nişan noktasıyla ft mesafesi korunacak biçimde yerleşir:
 *    altıgen mesafesi = ⌊ft / 3⌋ (motorun "N ft içinde" ölçüsü, `hexesWithin`). Gövdeler (3 ft'te Medium 3, Gargantuan 37 altıgen)
 *    çakışmaz. Zemin ve yüzey altıgenleri ft konumundan örneklenir. Tutturulamayan mesafe satıra `sahne sapması` diye yazılır.
 */
import { spells } from '../../data';
import { bodyAt } from '../../battle/body';
import { loadMap, maps, RAW_MAPS, type BattleMap, type RawMap } from '../../map/maps';
import type { BattleState, Combatant, Command } from '../../battle/types';
import { distance, hexKey, isInside, withinRange, type GridSize, type Offset } from '../../rules/hex';
import { footprintDistance } from '../../rules/footprint';
import { hexesWithin } from '../../rules/hexScale';

export type MatrisFt = 5 | 3;
/** Ft kafesinin adımı (kahinin ve konumların birimi). */
export const KAFES_FT = 5;
/** Kafes sahnesi: 31 × 45 nokta (≈ 134 × 225 ft). */
export const COLS = 31;
export const ROWS = 45;

let olcek: MatrisFt = 5;
/** Çevrilen sahne sayısı ve içinde tutturulamayan mesafesi olanlar (CLI özeti; doğru satırlarda da olabilir). */
export const sayac = { sahne: 0, sapmali: 0, ornek: new Map<string, number>() };
export const matrisFt = (): MatrisFt => olcek;
export const setMatrisFt = (ft: MatrisFt): void => { olcek = ft; };

const K = Math.sqrt(3) / 2;
/** Flat-top odd-q altıgenin merkezi (ft); `hf` altıgen genişliği. */
const merkez = (o: Offset, hf: number): [number, number] => [o.col * hf * K, (o.row + (o.col & 1 ? 0.5 : 0)) * hf];
function enYakin(x: number, y: number, hf: number): Offset {
  let best: Offset = { col: 0, row: 0 };
  let d0 = Infinity;
  const c0 = Math.round(x / (hf * K));
  for (let col = c0 - 1; col <= c0 + 1; col++) {
    const row = Math.round(y / hf - (col & 1 ? 0.5 : 0));
    const [a, b] = merkez({ col, row }, hf);
    const d = (a - x) ** 2 + (b - y) ** 2;
    if (d < d0 - 1e-9) { d0 = d; best = { col, row }; }
  }
  return best;
}
/** Kafes noktası → ızgaradaki en yakın altıgen; ızgara altıgeni → en yakın kafes noktası. */
const izgaraya = (o: Offset, hf: number): Offset => enYakin(...merkez(o, KAFES_FT), hf);
const kafese = (o: Offset, hf: number): Offset => enYakin(...merkez(o, hf), KAFES_FT);

export const boyut = (hf: MatrisFt): GridSize => (hf === 5 ? { cols: COLS, rows: ROWS }
  : { cols: Math.ceil((COLS * KAFES_FT) / hf), rows: Math.ceil((ROWS * KAFES_FT) / hf) });

/** Sahnenin kendi haritası: düz, kuralsız, katalogda olmayan; ölçeği açık (`hexFeet`), v2 anahtarından etkilenmez. */
export function sahneHaritasi(): string {
  const hf = olcek;
  // Yükleyicinin üst sınırı 62×31; `scene()` zemini kurulumdan sonra sahnenin tam boyuna çıkarır.
  const { cols } = boyut(hf);
  const rows = 31;
  const raw: RawMap = {
    id: `matris-${hf}ft`, name: `Matris sahnesi (${hf} ft)`, environmentId: 'd-z-zemin', orientation: 'flat-top', offset: 'odd-q', size: { cols, rows }, hexFeet: hf,
    tiles: Array.from({ length: rows }, () => '.'.repeat(cols)), startZones: { players: { colRange: [1, 3] }, enemies: { colRange: [cols - 3, cols - 1] } },
    variants: [{ id: 'duz', name: 'Düz', image: 'maps/yerlesim/kale-onu.webp', rules: [] }],
  };
  // Katalog yeniden kurulabilir (`setVarsayilanIzgara`): kayıt iki listede ayrı ayrı denetlenir.
  if (!(RAW_MAPS as RawMap[]).some((m) => m.id === raw.id)) (RAW_MAPS as RawMap[]).push(raw);
  if (!maps.some((m) => m.id === raw.id)) (maps as BattleMap[]).push(loadMap(raw));
  return raw.id;
}

export interface Cevrilen {
  state: BattleState;
  cmds: Command[];
  /** Ölçüm sonrası durum: konum ve alan yarıçapı yeniden ft kafesinde (beklentiler kafeste yazılı). */
  geri: (s: BattleState) => BattleState;
  /** Izgarada tutturulamayan mesafeler (boşsa sahne ft olarak birebir). */
  sapma: string;
}

interface Ref { ad: string; govde: Offset[]; kafes: Offset; agirlik: number }

/**
 * Kafes sahnesini ve komutları seçili ızgaraya çevirir. `atla`: çağrının/elin gövdesi ilk nişana sığmadıysa (motor "sığmıyor" dedi)
 * nişan için sıradaki en uygun altıgen; oyuncu da sığan en yakın altıgeni seçer.
 */
export function cevir(state: BattleState, cmds: Command[], atla = 0): Cevrilen {
  const hf = olcek;
  if (hf === KAFES_FT) return { state, cmds, geri: (s) => s, sapma: '' };
  const grid = boyut(hf);
  const alt = (kafes: number): number => hexesWithin(kafes * KAFES_FT, { hexFeet: hf });
  const geriMap = new Map<string, Offset>();
  const sapma: string[] = [];
  const cs = Object.values(state.combatants).filter((c) => c.pos);
  const aktorId = (cmds[0] as { actorId?: string }).actorId;
  const aktor = cs.find((c) => c.id === 'A') ?? cs.find((c) => c.id === aktorId) ?? (cs[0] as Combatant);
  const yer = new Map<string, Offset>();
  const govde = (c: Pick<Combatant, 'size'>, at: Offset): Offset[] => bodyAt(state, c, at);

  /** Verilen mesafeleri en iyi tutturan altıgen (`c` varsa yaratık gövdesi, yoksa nokta). */
  const coz = (ad: string, kafes: Offset, refs: Ref[], c: Pick<Combatant, 'size'> | null, dolu: Offset[], sira = 0): Offset => {
    const nominal = izgaraya(kafes, hf);
    const [nx, ny] = merkez(kafes, KAFES_FT);
    const full = new Set(dolu.map(hexKey));
    const aday: Array<{ o: Offset; m: number; fark: string }> = [];
    for (const o of withinRange(nominal, 11, grid)) {
      const fp = c ? govde(c, o) : [o];
      if (!fp.every((h) => isInside(h, grid) && !(c && full.has(hexKey(h))))) continue;
      let m = 0;
      const fark: string[] = [];
      for (const r of refs) {
        const d5 = distance(kafes, r.kafes);
        const want = alt(d5);
        const got = footprintDistance(fp, r.govde);
        if (got === want) continue;
        const sinif = (want <= alt(1)) !== (got <= alt(1));
        m += r.agirlik * (Math.abs(got - want) + (sinif ? 5 : 0));
        if (r.agirlik >= 4) fark.push(`${ad}–${r.ad} ${got * hf} ft (istenen ${d5 * KAFES_FT})`);
      }
      const [x, y] = merkez(o, hf);
      aday.push({ o, m: m + 0.01 * Math.hypot(x - nx, y - ny), fark: fark.join(', ') });
    }
    aday.sort((a, b) => a.m - b.m || a.o.row - b.o.row || a.o.col - b.o.col);
    const best = aday[Math.min(sira, aday.length - 1)];
    if (!best) throw new Error(`Matris sahnesi: ${ad} ${hf} ft ızgaraya yerleşmiyor.`);
    if (best.fark) sapma.push(best.fark);
    geriMap.set(hexKey(best.o), kafes);
    return best.o;
  };

  const aPos = izgaraya(aktor.pos as Offset, hf);
  yer.set(aktor.id, aPos);
  geriMap.set(hexKey(aPos), aktor.pos as Offset);
  const aRef: Ref = { ad: aktor.id, govde: govde(aktor, aPos), kafes: aktor.pos as Offset, agirlik: 10 };
  const buyuOf = (c: Command) => (c.type === 'cast_spell' ? spells.find((s) => s.name === c.spellName) : undefined);
  // Nişan noktaları (ışınlanma varışı yaratık yeridir, aşağıda). Kendinden çıkan alanda nişan yalnız yön: mesafe ölçüsü değil.
  const isinlanma = (c: Command) => buyuOf(c)?.mechanics.kind === 'teleport';
  const yon = (c: Command) => buyuOf(c)?.area?.origin === 'self';
  const nisan = new Map<string, Ref>();
  const nisanSay = (o: Offset | undefined, agirlik: number) => {
    if (!o || nisan.has(hexKey(o)) || atla > 0) return;
    nisan.set(hexKey(o), { ad: 'nişan', govde: [coz('nişan', o, [aRef], null, [])], kafes: o, agirlik });
  };
  for (const c of cmds) if (!isinlanma(c)) nisanSay((c as { targetHex?: Offset }).targetHex, yon(c) ? 0 : 10);
  // Girdap hedefin çapa altıgeninde açılır: ötekilerin uzaklığı hedefin gövdesine değil bu merkeze ölçülür.
  const merkezli = cmds.some((c) => !!buyuOf(c)?.mechanics.k84?.whirlpool);
  // Yaratıklar: hedef önce, sonra ötekiler.
  const sirali = cs.filter((c) => c.id !== aktor.id).sort((a, b) => Number(b.id === 'T' || b.id === 'P') - Number(a.id === 'T' || a.id === 'P'));
  const konan: Ref[] = [aRef];
  for (const c of sirali) {
    const refs = merkezli ? konan.map((r) => (r.ad === 'T' ? { ...r, govde: [r.govde[0] as Offset], agirlik: 10 } : r)) : konan;
    const o = coz(c.id, c.pos as Offset, [...refs, ...[...nisan.values()].filter((r) => r.agirlik > 0)], c, konan.flatMap((r) => r.govde));
    yer.set(c.id, o);
    konan.push({ ad: c.id, govde: govde(c, o), kafes: c.pos as Offset, agirlik: c.id === 'T' || c.id === 'P' ? 6 : 1 });
  }
  // Çağrı/el nişanı: yaratıklar yerleştikten sonra, boş altıgenlerden sıradaki aday.
  if (atla > 0) {
    for (const c of cmds) {
      const o = (c as { targetHex?: Offset }).targetHex;
      if (o && !isinlanma(c) && !nisan.has(hexKey(o))) nisan.set(hexKey(o), { ad: 'nişan', govde: [coz('nişan', o, konan, { size: 'T' }, konan.flatMap((r) => r.govde), atla - 1)], kafes: o, agirlik: 10 });
    }
  }
  const map = state.map as NonNullable<BattleState['map']>;
  // Ağaçtan ağaca ışınlanma: 5 ft'lik ağaç = Medium ayak izi; büyücüye ve varışa mesafesi korunur.
  const agaclar: Ref[] = [];
  if (cmds.some((c) => buyuOf(c)?.mechanics.teleport?.trees)) {
    map.tiles.forEach((satir, row) => [...satir].forEach((ch, col) => {
      if (ch !== 'a') return;
      const k = { col, row };
      agaclar.push({ ad: 'ağaç', govde: govde({ size: 'M' }, coz('ağaç', k, [aRef], { size: 'M' }, konan.flatMap((r) => r.govde))), kafes: k, agirlik: 10 });
    }));
  }
  /** Yaratığın varış yeri (yürüyüş, ışınlanma): kendi gövdesi yolu kapamaz; dolu kafes noktası dolu kalır. */
  const varis = (id: string, o: Offset): Offset => {
    const ust = konan.find((r) => r.ad !== id && distance(r.kafes, o) === 0);
    if (ust) return ust.govde[0] as Offset;
    const c = state.combatants[id] as Combatant;
    return coz(`${id} varış`, o, [...agaclar, ...konan.filter((r) => r.ad !== id || id === aktor.id)], c, [...agaclar, ...konan.filter((r) => r.ad !== id)].flatMap((r) => r.govde));
  };
  /** Kafes altıgenlerinin kapladığı bölge (yüzey, serbest şekil). */
  const bolge = (hexes: readonly Offset[]): Offset[] => {
    const set = new Set(hexes.map(hexKey));
    const out: Offset[] = [];
    for (let row = 0; row < grid.rows; row++) for (let col = 0; col < grid.cols; col++) if (set.has(hexKey(kafese({ col, row }, hf)))) out.push({ col, row });
    return out;
  };
  /** Yüzey: hücresi yüzeyde olan yaratığın bütün gövdesi yüzeyde, olmayanınki dışında. */
  const yuzey = (hexes: readonly Offset[]): Offset[] => {
    const govdeler = new Set(konan.flatMap((r) => r.govde).map(hexKey));
    return [...bolge(hexes).filter((h) => !govdeler.has(hexKey(h))), ...konan.filter((r) => hexes.some((h) => hexKey(h) === hexKey(r.kafes))).flatMap((r) => r.govde)];
  };
  const cevrilen = cmds.map((c0) => {
    const c = { ...c0 } as Command & { actorId: string; targetHex?: Offset; targetHexes?: Offset[]; to?: Offset; response?: { to?: Offset } };
    if (c.targetHex) c.targetHex = isinlanma(c0) ? varis(c.actorId, c.targetHex) : (nisan.get(hexKey(c.targetHex)) as Ref).govde[0];
    if (c.targetHexes) {
      const n = c.targetHex;
      const b = bolge(c.targetHexes);
      c.targetHexes = n ? [n, ...b.filter((h) => hexKey(h) !== hexKey(n))] : b;
    }
    if (c.to) c.to = varis(c.actorId, c.to);
    if (c.response?.to) c.response = { ...c.response, to: varis(c.actorId, c.response.to) };
    return c as Command;
  });

  const v = map.tiles;
  const bosalt = new Set(konan.filter((r) => v[r.kafes.row]?.[r.kafes.col] === '.').flatMap((r) => r.govde).map(hexKey));
  const agac = new Set(agaclar.flatMap((r) => r.govde).map(hexKey));
  const tiles = Array.from({ length: grid.rows }, (_, row) => Array.from({ length: grid.cols }, (_, col) => {
    const k = kafese({ col, row }, hf);
    const h = hexKey({ col, row });
    if (agac.has(h)) return 'a';
    const ch = v[k.row]?.[k.col] ?? '.';
    return bosalt.has(h) || (agac.size > 0 && ch === 'a') ? '.' : ch;
  }).join(''));
  const combatants = Object.fromEntries(Object.entries(state.combatants).map(([id, c]) => [id, yer.has(id) ? { ...c, pos: yer.get(id) as Offset } : c]));
  const zones = (map.zones ?? []).map((z) => (z.hexes ? { ...z, hexes: yuzey(z.hexes) } : z));
  sayac.sahne++;
  if (sapma.length) sayac.sapmali++;
  for (const x of new Set(sapma)) sayac.ornek.set(x, (sayac.ornek.get(x) ?? 0) + 1);
  /** Alan yarıçapı kafeste: aynı ft'e düşen adım; hiçbirine düşmüyorsa gerçek ft / 5 (kesirli: fark görünür kalır). */
  const yaricap = (n: number): number => {
    for (let k = 0; k <= 20; k++) if (alt(k) === n) return k;
    return Math.round((n * hf * 10) / KAFES_FT) / 10;
  };
  return {
    state: { ...state, combatants, map: { ...map, tiles, zones } },
    cmds: cevrilen,
    geri: (s) => ({
      ...s,
      combatants: Object.fromEntries(Object.entries(s.combatants).map(([id, c]) => [id, c.pos ? { ...c, pos: geriMap.get(hexKey(c.pos)) ?? kafese(c.pos, hf) } : c])),
      ...(s.map ? { map: { ...s.map, zones: (s.map.zones ?? []).map((z) => (z.radius ? { ...z, radius: yaricap(z.radius) } : z)) } } : {}),
    }),
    sapma: [...new Set(sapma)].join('; '),
  };
}
