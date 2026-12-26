/**
 * Görev YOLDAS-DUDUK: düdüklerin canavar verisiyle birleştiği yer (saf): çağrılabilen yaratıklar, çağırma penceresinin kartları ve eski
 * yoldaş kaydının geçişi. Kural `rules/dudukKural.ts`, kayıt `rules/duduk.ts`.
 */
import type { Monster } from '../data';
import { crNumber } from '../data/monsterEnv';
import { swimSpeedAt } from '../battle/srdD1';
import type { SavedCharacter } from '../rules/builder';
import { dudukVer, tasidigiDudukler, dudukDurumYaz, izinYaz, sikEkle, DUDUKLER, DUDUK_IDS, type DudukDurumu, type SikYoldas, type YoldasIzni } from '../rules/duduk';
import { cagriEngeli, EJDER_RENKLERI, ejderOf, izinli, ozelYaratiklar, yaratiginDudugu, yetenDuduk, type CagiranBilgisi, type CagriEngeli, type YaratikBilgisi } from '../rules/dudukKural';
import { gemYoldasOf } from '../rules/gemYoldas';
import { yoldaslarOf, type Yoldas } from '../rules/yoldas';
import { yoldasAdaylari, yoldasCanavari, yoldasTuru } from './yoldas';

export const yaratikBilgisi = (m: Monster): YaratikBilgisi => { const t = yoldasTuru(m); return { id: m.id, cr: crNumber(m.cr), genel: t === 'hayvan' || t === 'fuzyon' ? t : null }; };

let genel: Monster[] = [];
/** Genel düdüklerin bütün yaratıkları: hayvanlar ve füzyonlar, CR ve ad sırasıyla (canavar verisi yüklüyken). */
export function genelYaratiklar(): Monster[] {
  if (!genel.length) genel = yoldasAdaylari().filter((a) => a.tur === 'hayvan' || a.tur === 'fuzyon').map((a) => a.m).sort((a, b) => crNumber(a.cr) - crNumber(b.cr) || (a.name < b.name ? -1 : 1));
  return genel;
}
/** Düdüğün çağırabildiği yaratıklar (sınır ve seviye bakılmadan). */
export const dudukYaratiklari = (duduk: string): Monster[] => (DUDUKLER[duduk]?.tur === 'genel' ? genelYaratiklar() : ozelYaratiklar(duduk).flatMap((id) => yoldasCanavari({ canavar: id }) ?? []));

/** Karakterin çağıran bilgisi (kart ve kurulum ekranları; savaşta savaşçının kendi kaydından). `izinGerek`: Game Master'lı oyun. */
export const cagiranBilgisi = (c: SavedCharacter, izinGerek: boolean, seviyesiz = false): CagiranBilgisi => ({
  dudukler: tasidigiDudukler(c.sheet), seviye: c.sheet.level, ...(izinGerek ? { izin: c.yoldasIzni ?? {} } : {}), ...(seviyesiz ? { seviyesiz } : {}),
  ...(c.evreMuaf ? { muaf: c.evreMuaf } : {}), ...(c.dudukDurum ? { durum: c.dudukDurum } : {}) });

export interface CagriSuzgeci { ara?: string; /** Yalnız sık çağrılanlar. */ sik?: boolean; crEnAz?: number; crEnCok?: number; tur?: 'hayvan' | 'fuzyon' | null; ucar?: boolean; yuzer?: boolean; renk?: string | null }
export interface CagriKarti { m: Monster; ad?: string; engel: CagriEngeli | null; ucar: boolean; yuzer: boolean; tur: 'hayvan' | 'fuzyon' | null; renk?: string; evre?: number }

export const ucarMi = (m: Monster): boolean => (m.fly ?? 0) > 0;
export const yuzerMi = (m: Monster): boolean => (m.swim ?? swimSpeedAt(m.id) ?? 0) > 0;

/**
 * Pencerenin kartları: düdüğün türündeki yaratıklar; önce çağrılabilenler. Game Master'ın vermediği yaratık hiç görünmez, başka nedenle
 * çağrılamayan nedeniyle durur. Ad verilmiş sık yoldaş, süzgeç "sık" iken kendi adıyla ayrı kart olur.
 */
export function cagriKartlari(c: CagiranBilgisi, duduk: string, sik: readonly SikYoldas[], f: CagriSuzgeci = {}): CagriKarti[] {
  const kart = (m: Monster, ad?: string): CagriKarti => {
    const y = yaratikBilgisi(m), e = ejderOf(m.id);
    return { m, ...(ad ? { ad } : {}), engel: cagriEngeli(c, duduk, y), ucar: ucarMi(m), yuzer: yuzerMi(m), tur: y.genel, ...(e ? { renk: e.renk } : {}), ...((n) => (n !== undefined ? { evre: n } : {}))(e?.evre ?? gemYoldasOf(m.id)?.evre) };
  };
  const hepsi = dudukYaratiklari(duduk);
  const liste = f.sik ? sik.flatMap((x) => { const m = hepsi.find((k) => k.id === x.canavar); return m ? [kart(m, x.ad)] : []; }) : hepsi.map((m) => kart(m, sik.find((x) => x.canavar === m.id)?.ad));
  const q = (f.ara ?? '').trim().toLocaleLowerCase('tr');
  const uyan = liste.filter((k) => k.engel?.kod !== 'izin' && (!q || k.m.name.toLocaleLowerCase('tr').includes(q) || !!k.ad?.toLocaleLowerCase('tr').includes(q))
    && (f.crEnAz === undefined || crNumber(k.m.cr) >= f.crEnAz) && (f.crEnCok === undefined || crNumber(k.m.cr) <= f.crEnCok)
    && (!f.tur || k.tur === f.tur) && (!f.ucar || k.ucar) && (!f.yuzer || k.yuzer) && (!f.renk || k.renk === f.renk));
  return [...uyan.filter((k) => !k.engel), ...uyan.filter((k) => k.engel)];
}
/** Düdüğün renkleri (yalnız ejder düdüğü). */
export const dudukRenkleri = (duduk: string): string[] => { const r = DUDUKLER[duduk]?.renkler ?? []; return EJDER_RENKLERI.filter((x) => r.includes(x)); };

/** "Yoldaş çağır" düğmesinin hâli: düdük yok (gizli), izin yok, çağrılabilecek yok ya da hazır. */
export type CagriHali = 'yok' | 'izinsiz' | 'bos' | 'hazir';
export function cagriHali(c: CagiranBilgisi): CagriHali {
  if (!c.dudukler.length) return 'yok';
  let gorunen = false;
  for (const d of c.dudukler) for (const m of dudukYaratiklari(d)) {
    const e = cagriEngeli(c, d, yaratikBilgisi(m));
    if (!e) return 'hazir';
    if (e.kod !== 'izin') gorunen = true;
  }
  return gorunen ? 'bos' : 'izinsiz';
}

// ---------------------------------------------------------------- Game Master izni

export type IzinSuzgecTuru = 'hayvan' | 'fuzyon' | 'tas' | 'ejder' | 'tek';
export interface IzinSatiri { m: Monster; tur: IzinSuzgecTuru; /** Tek tek mi, toplu izinle mi verildi. */ verildi: 'tek' | 'toplu' | null; /** Verilse de çağıramamasının nedeni (düdüğü yok ya da yetmiyor, seviye). */ engel: CagriEngeli | null; /** Bu yaratığı çağıran en mütevazı düdük. */ gereken: string }
let izinListe: Array<{ m: Monster; tur: IzinSuzgecTuru }> = [];
const izinYaratiklari = (): typeof izinListe => {
  if (!izinListe.length) izinListe = [...genelYaratiklar().map((m) => ({ m, tur: yaratikBilgisi(m).genel as IzinSuzgecTuru })),
    ...DUDUK_IDS.flatMap((id) => { const d = DUDUKLER[id]!; return d.tur === 'genel' ? [] : dudukYaratiklari(id).map((m) => ({ m, tur: d.tur as IzinSuzgecTuru })); })];
  return izinListe;
};
/** Game Master'ın tek tek verebileceği yaratıklar; önce karakterin düdüğü ve seviyesiyle çağırabilecekleri. */
export function izinSatirlari(c: SavedCharacter, f: { ara?: string; tur?: IzinSuzgecTuru | null; crEnAz?: number; crEnCok?: number; yalnizYeten?: boolean } = {}): IzinSatiri[] {
  const b = cagiranBilgisi(c, false), { durum: _d, ...cagiran } = b, q = (f.ara ?? '').trim().toLocaleLowerCase('tr'), izin = c.yoldasIzni;
  const satirlar = izinYaratiklari().filter(({ m, tur }) => (!f.tur || tur === f.tur) && (!q || m.name.toLocaleLowerCase('tr').includes(q))
    && (f.crEnAz === undefined || crNumber(m.cr) >= f.crEnAz) && (f.crEnCok === undefined || crNumber(m.cr) <= f.crEnCok)).map(({ m, tur }): IzinSatiri => {
    const y = yaratikBilgisi(m), engeller = b.dudukler.map((d) => cagriEngeli(cagiran, d, y));
    return { m, tur, verildi: izin?.canavarlar?.includes(m.id) ? 'tek' : izinli(izin, y) ? 'toplu' : null, gereken: yaratiginDudugu(m.id) ?? yetenDuduk(y.cr),
      engel: engeller.includes(null) ? null : engeller.find((e) => e?.kod === 'seviye') ?? { kod: 'duduk' } };
  });
  return [...satirlar.filter((s) => !s.engel), ...(f.yalnizYeten ? [] : satirlar.filter((s) => s.engel))];
}
/** Kaç ayrı izin verildi (özet satırı). */
export const izinSayisi = (i: YoldasIzni | undefined): number => (i ? (i.hepsi ? 1 : 0) + (i.canavarlar?.length ?? 0) + (i.hatlar?.length ?? 0) + (i.renkler?.length ?? 0) : 0);

// ---------------------------------------------------------------- eski kayıt

const YOLDASSIZ = <T extends { yoldaslar?: Yoldas[]; yoldasSecili?: string }>(c: T): T => { const { yoldaslar: _y, yoldasSecili: _s, ...r } = c; return r as T; };
/** Eski yoldaş listesinin izni: hepsini Game Master vermiş sayılır. */
export const eskiIzin = (l: readonly Pick<Yoldas, 'canavar'>[]): YoldasIzni | undefined => (l.length ? { canavarlar: [...new Set(l.map((y) => y.canavar))] } : undefined);

/**
 * Eski yoldaş kaydı → düdükler (canavar verisi yüklüyken, bir kez; yoldaşı olmayan karakter aynı nesne). Hayvan ve füzyonlar adıyla sık
 * çağrılanlara, en güçlüsüne yeten genel düdük bir kez; taş ejderha ve Dragon of Hexonia'nın sahibine kendi düdüğü, canı ve haklarıyla.
 * Sahip olunan evre seviye şartı aranmadan kalır; ölü ya da 0 HP'deki yaratık uzun dinlenme ister. Kayıtsız canavar sık listede durur.
 */
export function yoldasGecisi(c: SavedCharacter): SavedCharacter {
  const liste = yoldaslarOf(c);
  if (c.yoldaslar === undefined && c.yoldasSecili === undefined) return c;
  let out = YOLDASSIZ(c);
  let enCr = -1;
  const ozel = new Map<string, { y: Yoldas; m: Monster }>(), muaf: string[] = [];
  for (const y of liste) {
    const m = yoldasCanavari(y), d = m && yaratiginDudugu(m.id);
    if (!m || !d) { out = sikEkle(out, y.canavar, y.ad); if (m) enCr = Math.max(enCr, crNumber(m.cr)); continue; }
    muaf.push(m.id);
    const eski = ozel.get(d);
    if (!eski || crNumber(m.cr) > crNumber(eski.m.cr)) ozel.set(d, { y, m });
  }
  const ver = (id: string) => { out = { ...out, sheet: dudukVer(out.sheet, id) }; };
  if (enCr >= 0) {
    const gereken = yetenDuduk(enCr);
    if (!tasidigiDudukler(out.sheet).some((id) => DUDUKLER[id]!.tur === 'genel' && DUDUK_IDS.indexOf(id) >= DUDUK_IDS.indexOf(gereken))) ver(gereken);
  }
  for (const [d, { y, m }] of ozel) {
    ver(d);
    const dustu = !!y.olu || (y.hp !== undefined && y.hp <= 0);
    const durum: DudukDurumu = { canavar: m.id, ...(!dustu && y.hp !== undefined ? { hp: y.hp } : {}), ...(!dustu && y.bitkinlik ? { bitkinlik: y.bitkinlik } : {}), ...(!dustu && y.kaynak ? { kaynak: y.kaynak } : {}), ...(dustu ? { dustu: true as const } : {}) };
    if (Object.keys(durum).length > 1) out = dudukDurumYaz(out, d, durum);
  }
  if (muaf.length) out = { ...out, evreMuaf: [...new Set([...(out.evreMuaf ?? []), ...muaf])] };
  const izin = eskiIzin(liste);
  return izin ? izinYaz(out, { ...out.yoldasIzni, canavarlar: [...new Set([...(out.yoldasIzni?.canavarlar ?? []), ...(izin.canavarlar ?? [])])] }) : out;
}
