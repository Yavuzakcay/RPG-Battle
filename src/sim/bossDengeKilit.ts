/**
 * DENGE-SIFIR (kilit): ejderha boss satırlarının (`data/sim-boss.json` `renkli` ve `mucevher`) kayıtlı ölçümleri
 * (`data/boss-denge-olcum.json`). Ölçüm koşturulmaz; test (`bossDengeKilit.test.ts`) yalnız kayıtlı sonuçları denetler:
 * her satırın Normal ve Kolay ölçümü var, hedef aralıkta, en az `enAzTohum` tohumla, satırın bugünkü ayarıyla (imza) alınmış,
 * Normal'de aile sırası (Yavru > Genç > Yetişkin > Kadim) tutuyor (`siraIstisna` çiftleri hariç), tur sınırına takılan tohum yok (`z` 0). Saf.
 * V2-OLCUM-IMZA: imzada senaryonun ızgarası (`i1` v1 5 ft, `i2` v2 3 ft): ölçüm v1'den v2'ye geçişi görür.
 */
import gemTam3 from '../../data/gem-tam3.json';
import senaryolar from '../../data/sim-senaryolar.json';
import v2Ayar from '../../data/v2-harita.json';

const GEM3 = gemTam3 as unknown as { ayar: Record<string, object>; s138?: Record<string, object>; s140?: Record<string, object>; s142?: Record<string, object>; s158?: Record<string, object>; s159?: Record<string, object> };
export type Zorluk = 'normal' | 'kolay';
export interface BossSatir {
  id: string; senaryo: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number>;
  kolaySenaryo?: string; kolaySeviye?: number; kolayDestek?: { geciciCan?: number; kurtarmaAvantaji?: string[] }; binici?: string;
  renkli?: boolean; mucevher?: boolean; aile?: string; hat?: string; evre?: number;
}
/**
 * Bir ölçüm. V2-OLCUM-IMZA: `z` tur sınırına takılan tohum sayısı (iki partinin toplamı; kilit 0 ister, yoksa ölçüm z öncesi),
 * `kuralSurumu` ölçümün kural sürümü (bilgi; imzaya girmez).
 */
export interface Olcum { yuzde: number; tohum: number; imza: string; tarih?: string; z?: number; kuralSurumu?: number }
export interface OlcumDosyasi {
  hedef: { kolay: [number, number]; renkli: Record<string, [number, number]>; mucevher: Record<string, [number, number]> };
  enAzTohum: number;
  /** `<kimlik>.<zorluk>` → gerekçe: aralık dışı kalması kullanıcı kararıyla kabul edilen satır (aile sırası yine denetlenir). */
  istisna?: Record<string, string>;
  /**
   * Normal aile sırası istisnası (geçici; kullanıcı kararı 2026-12-17): `<önceki evrenin kimliği> > <sonraki evrenin kimliği>` → gerekçe.
   * Yalnız o iki satırın karşılaştırması atlanır; ailenin öbür evreleri yine denetlenir. Aralık denetimi `istisna`'dan ayrı.
   */
  siraIstisna?: Record<string, string>;
  /**
   * V2-KILIT B2: `<kimlik>.<zorluk>` → gerekçe: ayarı (harita) değişti, yeni ölçüm bekleniyor. Bu satırda imza, tohum ve
   * aralık denetlenmez (aile sırası eski ölçümle denetlenir); ölçüm güncel ayarla kaydedilince listeden çıkarılmalı (test denetler).
   */
  bekliyor?: Record<string, string>;
  /**
   * GEM-KILIT-158 (kullanıcı çerçevesi 2026-12-19): taş ejderha Normal satırlarında `hedef.mucevher` yerine geçen gevşek aralık
   * (evre → [alt, üst]; hedefin ±10 puan gevşetilmişi). Aralığa girmeyen satır `istisna`'da "yaklaşık, ayar bekliyor".
   */
  gevsek?: { not: string; mucevher: Record<string, [number, number]> };
  satirlar: Record<string, Partial<Record<Zorluk, Olcum>>>;
}

/** V2-OLCUM-IMZA: v2 hâli derlenmiş ve kapatılmamış haritalar (dosya adı = kimlik; yalnız adlar okunur, dosyalar yüklenmez). */
const V2_IDS = new Set(Object.keys(import.meta.glob('../../harita/*/izgara/*.harita.json'))
  .map((p) => p.replace(/^.*\/([^/]+)\.harita\.json$/, '$1')).filter((id) => !(v2Ayar.kapali as string[]).includes(id)));
const SENARYO_HARITA = new Map((senaryolar as unknown as { scenarios: { id: string; map?: { mapId: string } }[] }).scenarios
  .map((x) => [x.id, x.map?.mapId ?? null]));
/** Senaryonun yeni savaştaki ızgarası (sim'in varsayılanı v2; test ortamının v1 ayarından bağımsız, veriden); haritasız senaryo 0. */
export function senaryoIzgarasi(senaryo: string): 0 | 1 | 2 {
  const harita = SENARYO_HARITA.get(senaryo);
  if (harita === undefined) throw new Error(`senaryo yok: ${senaryo}`);
  return harita === null ? 0 : V2_IDS.has(harita) ? 2 : 1;
}

const sirali = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/** Satırın o zorluktaki ölçüm ayarı: harita, parti seviyesi, düşman listesi, Kolay desteği, binici, ızgara (V2-OLCUM-IMZA). */
export function ayarImzasi(b: BossSatir, d: Zorluk): string {
  const kolay = d === 'kolay';
  const senaryo = (kolay ? b.kolaySenaryo : undefined) ?? b.senaryo;
  const seviye = (kolay ? b.kolaySeviye : undefined) ?? b.seviye;
  const destek = kolay ? b.kolayDestek ?? null : null;
  // Taş ejderhada denge katmanı da ayardır (`data/gem-tam3.json` `ayar` + 138 `s138` + 140 `s140` + 142 `s142` + 158 `s158` + 159 `s159`): listedeki her taş ejderhanınki (eşlikçi dahil).
  const gemIds = Object.keys(b[d]).filter((id) => GEM3.ayar[id] || GEM3.s138?.[id] || GEM3.s140?.[id] || GEM3.s142?.[id] || GEM3.s158?.[id] || GEM3.s159?.[id]).sort();
  const gem = gemIds.length ? `|${JSON.stringify(gemIds.map((id) => [id, { ...GEM3.ayar[id], ...GEM3.s138?.[id], ...GEM3.s140?.[id], ...GEM3.s142?.[id], ...GEM3.s158?.[id], ...GEM3.s159?.[id] }]))}` : '';
  return [senaryo, seviye, JSON.stringify(sirali(b[d])), JSON.stringify(destek), b.binici ?? '', `i${senaryoIzgarasi(senaryo)}`].join('|') + gem;
}

export const ejderhaSatirlari = (rows: BossSatir[]): BossSatir[] => rows.filter((b) => b.renkli || b.mucevher);

export function hedefAraligi(f: OlcumDosyasi, b: BossSatir, d: Zorluk): [number, number] {
  if (d === 'kolay') return f.hedef.kolay;
  const g = b.mucevher ? f.gevsek?.mucevher[String(b.evre)] : undefined;
  if (g) return g;
  const t = (b.mucevher ? f.hedef.mucevher : f.hedef.renkli)[String(b.evre)];
  if (!t) throw new Error(`${b.id}: evre ${b.evre} için hedef yok`);
  return t;
}

/** Bütün sorunlar (boş liste: kilit yeşil). */
export function kilitSorunlari(f: OlcumDosyasi, rows: BossSatir[]): string[] {
  const out: string[] = [];
  const ej = ejderhaSatirlari(rows);
  for (const b of ej) {
    for (const d of ['normal', 'kolay'] as const) {
      const o = f.satirlar[b.id]?.[d];
      if (!o) { out.push(`${b.id} ${d}: ölçüm yok`); continue; }
      if (f.bekliyor?.[`${b.id}.${d}`]) {
        if (o.imza === ayarImzasi(b, d)) out.push(`${b.id} ${d}: ölçüm güncel ayarla kayıtlı, "bekliyor" listesinden çıkar`);
        continue;
      }
      if (o.tohum < f.enAzTohum) out.push(`${b.id} ${d}: ${o.tohum} tohum (< ${f.enAzTohum})`);
      if (o.imza !== ayarImzasi(b, d)) out.push(`${b.id} ${d}: ölçüm eski ayarla (${o.imza} ≠ ${ayarImzasi(b, d)})`);
      // V2-OLCUM-IMZA: tur sınırına takılan tohum kilidi kırar (Kongark türü takılma); `z`siz ölçüm z öncesi.
      if (o.z === undefined) out.push(`${b.id} ${d}: tur sınırı sayısı (z) yok`);
      else if (o.z > 0) out.push(`${b.id} ${d}: z${o.z} (tur sınırına takılan tohum)`);
      const [lo, hi] = hedefAraligi(f, b, d);
      if ((o.yuzde < lo || o.yuzde > hi) && !f.istisna?.[`${b.id}.${d}`]) out.push(`${b.id} ${d}: %${o.yuzde} aralık dışı (%${lo}–${hi})`);
    }
  }
  // Normal'de aile sırası: Yavru > Genç > Yetişkin > Kadim.
  const gruplar = new Map<string, BossSatir[]>();
  for (const b of ej) { const k = b.mucevher ? `hat:${b.hat}` : `aile:${b.aile}`; gruplar.set(k, [...(gruplar.get(k) ?? []), b]); }
  for (const [k, g] of gruplar) {
    const s = [...g].sort((x, y) => (x.evre ?? 0) - (y.evre ?? 0));
    for (let i = 1; i < s.length; i++) {
      const a = f.satirlar[s[i - 1]!.id]?.normal?.yuzde, c = f.satirlar[s[i]!.id]?.normal?.yuzde;
      if (f.siraIstisna?.[`${s[i - 1]!.id} > ${s[i]!.id}`]) continue;
      if (a !== undefined && c !== undefined && !(a > c)) out.push(`${k}: Normal sırası bozuk (${s[i - 1]!.id} %${a} ≤ ${s[i]!.id} %${c})`);
    }
  }
  return out;
}
