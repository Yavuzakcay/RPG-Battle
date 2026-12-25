/**
 * Görev ALT-SINIF-VERI-1 PR 4: paket alt sınıflarının (`icerik/ek-*.json`) açıklaması ve rolü İngilizcede Türkçe kalmasın.
 * Ölçüt: `en` boş değil, `tr` ile aynı değil ve Türkçeye özgü harf içermiyor. Adlar kapsam dışı (Vertigo, Ninja, Kraken aynı);
 * `OZEL` iki dilde aynı kalan özel adlar.
 */
import { describe, expect, it } from 'vitest';

const FILES = import.meta.glob('../../icerik/ek-*.json', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>;
interface IkiDil { tr: string; en?: string }
interface Paket { subclasses: { id: string; role?: IkiDil; features: { id: string; description: IkiDil }[] }[] }

const OZEL = /Gülbank/g;
const kusur = (t: IkiDil): string | null => (!t.en?.trim() ? 'boş' : t.en.trim() === t.tr.trim() ? 'en = tr' : /[çğıöşüÇĞİÖŞÜ]/.test(t.en.replace(OZEL, '')) ? 'Türkçe harf' : null);

describe('paket alt sınıflarının İngilizcesi', () => {
  it('ölçüt çevrilmemiş metni yakalar', () => {
    expect([kusur({ tr: 'Uçar.', en: 'Uçar.' }), kusur({ tr: 'Uçar.', en: '' }), kusur({ tr: 'Uçar.' }), kusur({ tr: 'Uçar.', en: 'Uçma speed.' }), kusur({ tr: 'Uçar.', en: 'You fly.' })])
      .toEqual(['en = tr', 'boş', 'boş', 'Türkçe harf', null]);
  });
  it('her açıklama ve rol çevrilmiş', async () => {
    const kotu: string[] = [];
    let sayi = 0;
    for (const [yol, oku] of Object.entries(FILES)) {
      for (const s of (JSON.parse(await oku()) as Paket).subclasses) {
        const bak = (yer: string, t: IkiDil) => { sayi++; const k = kusur(t); if (k) kotu.push(`${yol.split('/').pop()} ${s.id}/${yer}: ${k}`); };
        if (s.role) bak('role', s.role);
        for (const f of s.features) bak(f.id, f.description);
      }
    }
    expect(Object.keys(FILES).length).toBe(12);
    expect(sayi).toBeGreaterThan(500);
    expect(kotu).toEqual([]);
  });
});
