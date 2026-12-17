/**
 * DENGE-SIFIR (kilit): ejderha boss satırlarının (`data/sim-boss.json` `renkli` ve `mucevher`) kayıtlı ölçümleri
 * (`data/boss-denge-olcum.json`). Ölçüm koşturulmaz; test (`bossDengeKilit.test.ts`) yalnız kayıtlı sonuçları denetler:
 * her satırın Normal ve Kolay ölçümü var, hedef aralıkta, en az `enAzTohum` tohumla, satırın bugünkü ayarıyla (imza) alınmış,
 * Normal'de aile sırası (Yavru > Genç > Yetişkin > Kadim) tutuyor (`siraIstisna` çiftleri hariç). Saf.
 */
import gemTam3 from '../../data/gem-tam3.json';

const GEM3 = gemTam3 as unknown as { ayar: Record<string, object>; s138?: Record<string, object>; s140?: Record<string, object>; s142?: Record<string, object> };
export type Zorluk = 'normal' | 'kolay';
export interface BossSatir {
  id: string; senaryo: string; seviye: number; normal: Record<string, number>; kolay: Record<string, number>;
  kolaySenaryo?: string; kolaySeviye?: number; kolayDestek?: { geciciCan?: number; kurtarmaAvantaji?: string[] }; binici?: string;
  renkli?: boolean; mucevher?: boolean; aile?: string; hat?: string; evre?: number;
}
export interface Olcum { yuzde: number; tohum: number; imza: string; tarih?: string }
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
  satirlar: Record<string, Partial<Record<Zorluk, Olcum>>>;
}

const sirali = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

/** Satırın o zorluktaki ölçüm ayarı: harita, parti seviyesi, düşman listesi, Kolay desteği, binici. */
export function ayarImzasi(b: BossSatir, d: Zorluk): string {
  const kolay = d === 'kolay';
  const senaryo = (kolay ? b.kolaySenaryo : undefined) ?? b.senaryo;
  const seviye = (kolay ? b.kolaySeviye : undefined) ?? b.seviye;
  const destek = kolay ? b.kolayDestek ?? null : null;
  // Taş ejderhada denge katmanı da ayardır (`data/gem-tam3.json` `ayar` + 138 `s138` + 140 `s140` + 142 `s142`): listedeki her taş ejderhanınki (eşlikçi dahil).
  const gemIds = Object.keys(b[d]).filter((id) => GEM3.ayar[id] || GEM3.s138?.[id] || GEM3.s140?.[id] || GEM3.s142?.[id]).sort();
  const gem = gemIds.length ? `|${JSON.stringify(gemIds.map((id) => [id, { ...GEM3.ayar[id], ...GEM3.s138?.[id], ...GEM3.s140?.[id], ...GEM3.s142?.[id] }]))}` : '';
  return [senaryo, seviye, JSON.stringify(sirali(b[d])), JSON.stringify(destek), b.binici ?? ''].join('|') + gem;
}

export const ejderhaSatirlari = (rows: BossSatir[]): BossSatir[] => rows.filter((b) => b.renkli || b.mucevher);

export function hedefAraligi(f: OlcumDosyasi, b: BossSatir, d: Zorluk): [number, number] {
  if (d === 'kolay') return f.hedef.kolay;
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
