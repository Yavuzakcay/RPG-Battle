/** DENGE-SIFIR (kilit): ejderha boss satırlarının kayıtlı ölçümleri aralıkta (ölçüm koşturulmaz; `bossDengeKilit.ts`). */
import { describe, expect, it } from 'vitest';
import boss from '../../data/sim-boss.json';
import olcum from '../../data/boss-denge-olcum.json';
import { ayarImzasi, ejderhaSatirlari, hedefAraligi, kilitSorunlari, senaryoIzgarasi, type BossSatir, type OlcumDosyasi } from './bossDengeKilit';

const rows = boss.bosslar as unknown as BossSatir[];
const f = olcum as unknown as OlcumDosyasi;

describe('DENGE-SIFIR: ejderha boss dengesi kilidi', () => {
  it('60 ejderha satırı (10 renkli aile + 5 taş hattı × 4 evre)', () => {
    expect(ejderhaSatirlari(rows)).toHaveLength(60);
  });
  it('her satırın Normal ve Kolay ölçümü güncel ayarla, en az 100 tohumla, hedef aralıkta; Normal aile sırası tutuyor', () => {
    expect(kilitSorunlari(f, rows)).toEqual([]);
  });
  it('kilit gerçekten kırmızı olur: aralık dışı, eski ayar ve bozuk sıra yakalanır', () => {
    const b = ejderhaSatirlari(rows).find((x) => x.renkli && x.evre === 2)!;
    const yavru = ejderhaSatirlari(rows).find((x) => x.aile === b.aile && x.evre === 1)!;
    const bozuk: OlcumDosyasi = { ...f, istisna: {}, bekliyor: {}, satirlar: { ...f.satirlar,
      [yavru.id]: { normal: { yuzde: 75, tohum: 100, imza: ayarImzasi(yavru, 'normal') }, kolay: { yuzde: 80, tohum: 100, imza: ayarImzasi(yavru, 'kolay') } },
      [b.id]: { normal: { yuzde: 99, tohum: 100, imza: ayarImzasi(b, 'normal') }, kolay: { yuzde: 80, tohum: 100, imza: 'eski' } } } };
    const s = kilitSorunlari(bozuk, rows);
    expect(s.some((x) => x.startsWith(`${b.id} normal: %99 aralık dışı`))).toBe(true);
    expect(s.some((x) => x.startsWith(`${b.id} kolay: ölçüm eski ayarla`))).toBe(true);
    expect(s.some((x) => x.includes(`${yavru.id} %`) && x.includes('sırası bozuk'))).toBe(true);
    // Sıra istisnası yalnız adı geçen çifti atlar; aralık denetimi sürer.
    const istisnali = kilitSorunlari({ ...bozuk, siraIstisna: { [`${yavru.id} > ${b.id}`]: 'deneme' } }, rows);
    expect(istisnali.some((x) => x.includes(`${yavru.id} %`) && x.includes('sırası bozuk'))).toBe(false);
    expect(istisnali.some((x) => x.startsWith(`${b.id} normal: %99 aralık dışı`))).toBe(true);
  });
  it('sıra istisnası yalnız var olan ardışık evre çiftini adlandırır (yazım hatası sessizce geçmesin)', () => {
    const ciftler = new Set<string>();
    const ej = ejderhaSatirlari(rows);
    for (const x of ej) {
      const sonraki = ej.find((y) => y !== x && (x.mucevher ? y.hat === x.hat : y.aile === x.aile) && !!y.mucevher === !!x.mucevher && y.evre === (x.evre ?? 0) + 1);
      if (sonraki) ciftler.add(`${x.id} > ${sonraki.id}`);
    }
    for (const k of Object.keys(f.siraIstisna ?? {})) expect(ciftler.has(k), k).toBe(true);
  });
  it('V2-KILIT B2: "bekliyor" satırı eski ayarla geçer; güncel ölçüm kaydedilince listeden çıkarılması istenir', () => {
    const b = ejderhaSatirlari(rows).find((x) => x.id === 'ancient-blue-dragon')!;
    expect(f.bekliyor?.['ancient-blue-dragon.normal']).toBeTruthy();
    const guncel: OlcumDosyasi = { ...f, satirlar: { ...f.satirlar, [b.id]: { ...f.satirlar[b.id], normal: { yuzde: 40, tohum: 100, imza: ayarImzasi(b, 'normal') } } } };
    expect(kilitSorunlari(guncel, rows)).toContain('ancient-blue-dragon normal: ölçüm güncel ayarla kayıtlı, "bekliyor" listesinden çıkar');
    const { bekliyor: _b, ...bekleyensiz } = f;
    expect(kilitSorunlari(bekleyensiz, rows).some((x) => x.startsWith('ancient-blue-dragon normal: ölçüm eski ayarla'))).toBe(true);
  });
  it('GEM-KILIT-158: gevşek aralık yalnız taş ejderha Normal satırlarında (renkli ve Kolay katı hedefle)', () => {
    const ej = ejderhaSatirlari(rows);
    const gem = ej.find((x) => x.mucevher && x.evre === 3)!;
    const renkli = ej.find((x) => x.renkli && x.evre === 3)!;
    const g: OlcumDosyasi = { ...f, gevsek: { not: 'deneme', mucevher: { '3': [25, 60] } } };
    expect(hedefAraligi(g, gem, 'normal')).toEqual([25, 60]);
    expect(hedefAraligi(g, gem, 'kolay')).toEqual(f.hedef.kolay);
    expect(hedefAraligi(g, renkli, 'normal')).toEqual(f.hedef.renkli['3']);
    const { gevsek: _g, ...katı } = g;
    expect(hedefAraligi(katı, gem, 'normal')).toEqual(f.hedef.mucevher['3']);
  });
  it('V2-OLCUM-IMZA: imzada senaryonun ızgarası (veriden; test ortamının v1 ayarından bağımsız)', () => {
    expect(senaryoIzgarasi('k29-col-gemi-enkazi')).toBe(2);
    expect(senaryoIzgarasi('k36-iskele')).toBe(1);
    const b = ejderhaSatirlari(rows).find((x) => x.id === 'ancient-blue-dragon')!;
    expect(ayarImzasi(b, 'normal')).toMatch(/\|i2$/);
    expect(ayarImzasi(ejderhaSatirlari(rows).find((x) => x.id === 'bronze-dragon-wyrmling')!, 'normal')).toMatch(/\|i1$/);
  });
  it('V2-OLCUM-IMZA: tur sınırına takılan tohum (z > 0) ve z\'siz ölçüm kilidi kırar', () => {
    const b = ejderhaSatirlari(rows).find((x) => x.id === 'ancient-blue-dragon')!;
    const { bekliyor: _b, ...bekleyensiz } = f;
    const kayit = (z?: number): OlcumDosyasi => ({ ...bekleyensiz, satirlar: { ...f.satirlar, [b.id]: { ...f.satirlar[b.id],
      normal: { yuzde: Math.round((hedefAraligi(f, b, 'normal')[0] + hedefAraligi(f, b, 'normal')[1]) / 2), tohum: 100, imza: ayarImzasi(b, 'normal'), ...(z === undefined ? {} : { z }) } } } });
    expect(kilitSorunlari(kayit(3), rows)).toContain('ancient-blue-dragon normal: z3 (tur sınırına takılan tohum)');
    expect(kilitSorunlari(kayit(), rows)).toContain('ancient-blue-dragon normal: tur sınırı sayısı (z) yok');
    expect(kilitSorunlari(kayit(0), rows).some((x) => x.startsWith('ancient-blue-dragon normal'))).toBe(false);
  });
});
