/**
 * Görev CEKIRDEK-3 kilit testi: çekirdek (motor, kural modülleri, harita, oda, içerik, yolculuk) cihazın diline bağlı sıralama
 * (`localeCompare`) ve varsayılan `Math.random` kullanmaz. Sıralama `src/rules/order.ts` `cmpCode` ile; zar atan işlev `rng`'yi
 * zorunlu alır. Arayüz (`src/ui`, `src/screens`) ad sıralamaları kullanıcının dilinde kalır, kapsam dışı.
 * Eşdeğerlik kanıtı `src/rules/order.test.ts`, dil testi `node scripts/cekirdek3-dil.mjs`.
 */
import { describe, expect, it } from 'vitest';

const SRC = import.meta.glob(['../{battle,rules,map,room,content,journey}/**/*.ts', '!../**/*.test.ts', '!../**/*.test.tsx'],
  { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/**
 * Bilinen istisnalar (dosya → izin verilen `localeCompare` sayısı). İkisinde `cmpCode` farklı sıra verir; kullanıcı kararı bekliyor:
 * - `battle/imza122.ts`: zıpkın tur anahtarı "R:I" ("10:1" ile "1:5": kod biriminde "10:1" önce, dil karşılaştırmasında "1:5"
 *   önce). Aynı satırdaki kimlik eşitlik bozması da birlikte kaldı.
 * - `content/paketDurum.ts`: PAKET-DURUM.md'deki "en sık ilkel" eşitliği camelCase ilkel adlarıyla ("buyuluVurus" / "buyuVer").
 */
const LOCALE_ISTISNA: Record<string, number> = { '../battle/imza122.ts': 2, '../content/paketDurum.ts': 1 };

const say = (text: string, re: RegExp) => (text.match(re) ?? []).length;

describe('CEKIRDEK-3: çekirdek dile ve gizli rastgeleliğe bağlı değil', () => {
  it('taranan dosyalar var', () => expect(Object.keys(SRC).length).toBeGreaterThan(300));

  it('`localeCompare` yalnız istisna listesinde', () => {
    const bulunan: Record<string, number> = {};
    for (const [f, t] of Object.entries(SRC)) {
      const n = say(t, /\.localeCompare\(/g);
      if (n) bulunan[f] = n;
    }
    expect(bulunan).toEqual(LOCALE_ISTISNA);
  });

  it('varsayılan `Math.random` parametresi yok (`rng` zorunlu)', () => {
    const bulunan = Object.entries(SRC).filter(([, t]) => /=\s*Math\.random\b/.test(t)).map(([f]) => f);
    expect(bulunan).toEqual([]);
  });
});
