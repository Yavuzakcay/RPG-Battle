/**
 * TEMIZLIK: `public/` altında oyunun hiç anmadığı görsel, ses ya da video kalmasın. Dosya okunmaz, adı aranır: src, data ve
 * harita metinlerinde geçmiyorsa kırmızı (harita görseli bir harita kaydında ya da tam yoluyla data/src'de olmalı). Kod adı parçalardan kuruyorsa (durum eki, boy) parça `KURULAN`da silinir.
 * Karakter jetonları (çözücüleri ayrı testlerde) ve dünya haritası karoları kapsam dışı.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { RAW_MAPS, V2_DONMUS_FILES, V2_FILES } from '../map/maps';

const ROOT = resolve(__dirname, '../..');
const walk = (d: string): string[] => readdirSync(join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));

/** Kesim, envanter ve dosya listeleri: dosyayı anmaları onu kullanmak değildir. */
const LISTE = /dungeondex-gorsel-esleme|sprite-mevcut|efekt-kesim|-sayfalar|\/apk-|varlik-desen|yeniden-kesim|dogrulama/;
/** Adı parçalardan kurulan dosyalar: [klasör, silinen parça]. */
const KURULAN: Array<[RegExp, RegExp]> = [
  [/^(kaynak)\//, /^kaynak-|-(64|96)$/g], [/^binek\//, /-(celestial|fey|fiend)$/], [/^monsters\//, /-uyku$/], [/^son\//, /-poster$/],
  [/^esya\//, /-kapali$/], [/^sprites\//, /-(open|locked|tipped|out|spent|read|burning)$/], [/^efekt\//, /^efekt-/], [/^acilis\//, /-(pc|mobil)-(light|dark)$/],
];
/** Bilerek bekleyenler: çalgı ikonlarının eşyaları eklenecek (kullanıcı kararı 2026-12-26). */
const BEKLEYEN = /^esya\/calgi\//;

describe('kullanılmayan public dosyası', () => {
  it('her görsel, ses ve video oyunda anılıyor; harita görselleri bir harita kaydında', () => {
    const metin = [...walk('src').filter((f) => /\.(tsx?|css)$/.test(f) && !/\.test\.|\/preview\/|\/fixtures\//.test(f)),
      ...walk('data').filter((f) => f.endsWith('.json') && !LISTE.test(f)), ...walk('harita').filter((f) => f.endsWith('.json') && !f.includes('/belgeler/')), 'index.html'];
    const oku = metin.map((f) => ({ f, s: readFileSync(join(ROOT, f), 'utf8') }));
    const adlar = new Set(oku.flatMap(({ s }) => s.match(/\w[\w-]*/g) ?? []));
    const yollar = new Set(oku.filter(({ f }) => !f.startsWith('harita/')).flatMap(({ s }) => s.match(/maps\/[\w/-]+\.webp/g) ?? []));
    const haritalar = new Set([...RAW_MAPS, ...Object.values(V2_FILES), ...Object.values(V2_DONMUS_FILES)].flatMap((m) => m.variants.map((v) => v.image)));
    const kalan = walk('public').map((f) => f.slice('public/'.length)).filter((f) => /\.(webp|png|jpe?g|mp3|mp4|webm)$/.test(f) && !/^(characters|maps\/dunya)\//.test(f) && !BEKLEYEN.test(f))
      .filter((f) => {
        if (f.startsWith('maps/')) return !yollar.has(f) && !haritalar.has(f.replace('/maske/', '/').replace(/-lav\.webp$/, '.webp').replace(/-kademe\d(?=-v2)/, ''));
        const ad = f.replace(/^.*\/|\.\w+$/g, '');
        const kisa = KURULAN.reduce((n, [klasor, parca]) => (klasor.test(f) ? n.replace(parca, '') : n), ad);
        return !adlar.has(ad) && !adlar.has(kisa);
      });
    expect(kalan).toEqual([]);
  });
});
