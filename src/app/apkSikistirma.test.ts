import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Görev APK-BOYUT: APK yapısının yeniden sıkıştırma ve yedek silme kuralları (data/apk-sikistirma.json, scripts/apk-sikistir.mjs).
 * Yalnız dosya adları ve kaynak metin okunur; görseller açılmaz.
 */
type Kural = { yol: string; durum: string; webp?: Record<string, unknown>; kayipsiz?: string };
const ayar = JSON.parse(readFileSync('data/apk-sikistirma.json', 'utf8')) as { esikOran: number; kurallar: Kural[]; sil: { yol: string; uzanti: string }[] };

describe('APK sıkıştırma kuralları', () => {
  it('her kural var olan bir public/ klasörüne, geçerli durum ve sharp webp seçenekleriyle', () => {
    const izinli = new Set(['quality', 'alphaQuality', 'effort', 'nearLossless', 'lossless', 'smartSubsample']);
    for (const k of ayar.kurallar) {
      expect(statSync(`public/${k.yol}`).isDirectory(), k.yol).toBe(true);
      expect(['acik', 'onay-bekliyor', 'kapali'], k.yol).toContain(k.durum);
      if (k.durum !== 'kapali') {
        expect(k.webp, k.yol).toBeTruthy();
        for (const a of Object.keys(k.webp ?? {})) expect(izinli.has(a), `${k.yol}.${a}`).toBe(true);
        expect(['koru', 'donustur'], k.yol).toContain(k.kayipsiz);
      }
    }
    expect(ayar.esikOran).toBeGreaterThan(0.5);
    expect(ayar.esikOran).toBeLessThanOrEqual(1);
  });

  it('haritalar kapalı: harita görselleri APK\'da da olduğu gibi', () => {
    expect(ayar.kurallar.find((k) => k.yol === 'maps')?.durum).toBe('kapali');
  });

  it('küçük rozet jetonları kapalı ve kuralı characters kuralından önce (ilk eşleşen kural uygulanır)', () => {
    const yollar = ayar.kurallar.map((k) => k.yol);
    expect(ayar.kurallar.find((k) => k.yol === 'characters/kucuk')?.durum).toBe('kapali');
    expect(yollar.indexOf('characters/kucuk')).toBeLessThan(yollar.indexOf('characters'));
    for (const k of ayar.kurallar) {
      const once = yollar.slice(0, yollar.indexOf(k.yol));
      for (const o of once) expect(k.yol.startsWith(o + '/'), `${k.yol} ← ${o}`).toBe(false);
    }
  });

  it('silinen her webm\'in mp4 karşılığı var ve uygulamada <source> sırası mp4 önce', () => {
    for (const s of ayar.sil) {
      expect(s.uzanti).toBe('.webm');
      const adlar = readdirSync(`public/${s.yol}`);
      const webm = adlar.filter((f) => f.endsWith('.webm'));
      expect(webm.length, s.yol).toBeGreaterThan(0);
      for (const f of webm) expect(existsSync(`public/${s.yol}/${f.replace(/\.webm$/, '.mp4')}`), f).toBe(true);
    }
    // webm yalnız mp4 açılamazsa denenir; sıra değişirse APK'da webm'i silmek videoyu bozar.
    for (const dosya of ['src/ui/EndVideo.tsx', 'src/ui/MenuBackground.tsx']) {
      const metin = readFileSync(dosya, 'utf8');
      const mp4 = metin.indexOf('type="video/mp4"'), webm = metin.indexOf('type="video/webm"');
      expect(mp4, dosya).toBeGreaterThan(-1);
      expect(mp4, dosya).toBeLessThan(webm);
    }
  });
});
