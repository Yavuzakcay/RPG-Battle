/**
 * Dungeondex Kitap kabuğu (Görev DD-Kitap): kapak ve açık kitap sunucu çizimi, kapak adımları (tam / azaltılmış),
 * ayar kapalıyken doğrudan açık kitap.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadMonsters } from '../../data';
import { setLang, t } from '../../i18n';
import { loadDexExtras, type DexExtras } from '../catalog';
import { Dungeondex } from '../../screens/Dungeondex';
import { coverSteps } from './Book';
import { BOOK_ANIM, logoStageIn } from './kitapData';

let extras: Omit<DexExtras, 'mapNames'>;
beforeAll(async () => { await loadMonsters(); extras = await loadDexExtras(); setLang('tr'); });

describe('Dungeondex Kitap', () => {
  it('kapak: başlık, "Dokun, aç", sayaç veriden; kitap kapak açılana dek çizilmez', () => {
    const m = renderToStaticMarkup(<Dungeondex onBack={() => {}} extras={extras} cover />);
    expect(m).toContain('data-testid="dex-cover"');
    expect(m).toContain('Dokun, aç');
    expect(m).toContain('339 büyü');
    // Görev KATALOG-F2: 330 SRD canavarı + 22 Dungeondex kadim kaydı (KATALOG-F2-DUZELT); KATALOG-DEX-DENGE-HAZIRLIK: + 30 Mühür Ruhu.
    // MONSTER-BOSS-DENGE: + 5 Kadim mücevher evresi (kapak sayacı 387). KESIM-VE-EKLEME: + 35 yeni yaratık, + 26 füzyon (448).
    // FUZYON-50: + 20 füzyon (448 → 468; o görevde güncellenmemişti).
    // CUGGUL-KAYIT: + 36 Cuggul (468 → 504).
    // MALEK-CAGIRMA: + Çekirdek Kulu (504 → 505).
    // FUZYON-56: + 6 füzyon (505 → 511).
    // BINEK-DENIZ-HAVA: + 5 füzyon kaydı, + 2 kuş (511 → 518).
    // BIYOM-BINEK: + 5 füzyon, + 8 yaratık (518 → 531).
    // KOZMIK-BESLI: + 5 boss, + Kefen Sürüsü; KOZMIK-IKI: + 3 (531 → 540); EMMARE-KAMILE: + 2 (542).
    expect(m).toContain('542 canavar');
    expect(m).toContain('splash-kapali-kanat');
    expect(m).not.toContain('dex-cat-buyu');
  });
  it('kapak kapalıyken açık kitap: sekmeler, vitrin, şerit, sayfada kart', () => {
    const m = renderToStaticMarkup(<Dungeondex onBack={() => {}} extras={extras} cover={false} initial={{ cat: 'canavar', id: 'goblin-warrior' }} />);
    expect(m).not.toContain('dex-cover');
    expect(m).toContain('ddk-pagenav');
    expect(m).toContain('dex-prev');
    expect(m).not.toContain('ddk-bar');
    expect(m).toContain('ddk-vitrin');
    expect(m).toContain('ddk-serit');
    expect(m).toContain('data-testid="dex-card"');
    expect(m).toContain('monsters/');
    setLang('en');
    try {
      const e = renderToStaticMarkup(<Dungeondex onBack={() => {}} extras={extras} cover />);
      expect(e).toContain(t().dex.cover.tap);
      expect(e).toContain('Tap to open');
    } finally { setLang('tr'); }
  });
  it('kapak adımları: tam = kanat → kapak dönüşü → açık; azaltılmış = kısa fade → açık', () => {
    expect(coverSteps('full').map((s) => s[0])).toEqual(['wings', 'turn', 'open']);
    expect(coverSteps('full')[1]![1]).toBe(BOOK_ANIM.kapakMs);
    expect(coverSteps('reduced').map((s) => s[0])).toEqual(['fade', 'open']);
    expect(coverSteps('reduced')[0]![1]).toBeLessThanOrEqual(400);
  });
  it('logo sahnesi pencereye ortalanır', () => {
    const s = logoStageIn({ x: 0.2, y: 0.25, w: 0.6, h: 0.45 }, 0.75);
    const n = (v: string) => parseFloat(v) / 100;
    expect(n(s.width!)).toBeGreaterThan(0.5);
    expect(n(s.left!) + n(s.width!) / 2).toBeGreaterThan(0.4);
    expect(n(s.left!) + n(s.width!) / 2).toBeLessThan(0.6);
  });
});
