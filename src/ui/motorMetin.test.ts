/**
 * KUCUK-ARTIK-2 kilit testi: motorun ürettiği her Türkçe metnin (ret, gerekçe, günlük notu, etiket, ad) İngilizcesi
 * `data/neden-metinleri-en.json`'da. Yeni metin çevirisiz eklenirse kırmızı: tabloya `sablon` satırı yazılır.
 */
import { describe, expect, it } from 'vitest';
import tablo from '../../data/neden-metinleri-en.json';
import { motorMetinleri } from './motorMetinTara';
import { adlariKoru, gorunenAd, motorText, reasonText } from './reasons';
import { getLang, setLang } from '../i18n';

const KAYNAK = import.meta.glob<string>(['../battle/**/*.ts', '../rules/*.ts', '../map/*.ts', '../journey/engine.ts', '../app/setup.ts', '../room/auth.ts'], { query: '?raw', import: 'default', eager: true });
const METINLER = motorMetinleri(KAYNAK);
const SABLON = tablo.sablon as Record<string, string>;

/** Çağrılan yaratık tanımları: depodaki ek paketler ve eşyalar (`yaratiklar`). */
interface Yaratik { id: string; canavar?: string; ad?: { tr: string; en?: string } }
const PAKETLER = import.meta.glob<unknown>(['../../icerik/ek-*.json', '../../data/items-*.json'], { import: 'default', eager: true });
const yaratiklari = (o: unknown): Yaratik[] => (!o || typeof o !== 'object' ? []
  : Object.entries(o).flatMap(([k, v]) => (k === 'yaratiklar' && Array.isArray(v) ? v as Yaratik[] : yaratiklari(v))));

const KALIP = tablo.motor.map((p) => new RegExp(p.kalip, 's'));

/** Oyuncunun ekranına çıkmayan metinler ve nedeni. */
const GORUNMEZ: Array<{ re: RegExp; neden: string }> = [
  { re: /^Ek paket/, neden: 'geliştirici notu (paket yorumlayıcısı)' },
  { re: /^(Düz|satır \{1\}|bölge|hücre)$/, neden: 'test fikstürü ve zemin öneri aracı' },
  { re: /^(: kaçınma|Zihin Atlama|Taraf kilidi: )$/, neden: 'günlük bu kurtarmaları kendi metniyle yazar (log.ts saveLabel)' },
];
const gorunmez = (m: string): boolean => GORUNMEZ.some((g) => g.re.test(m));
const yerler = (x: string): string[] => [...new Set(x.match(/\{\d+\}/g) ?? [])].sort();

describe('KUCUK-ARTIK-2: motor metinleri İngilizcede', () => {
  it('tarama çalışıyor', () => {
    expect(METINLER.length).toBeGreaterThan(1500);
    expect(METINLER.filter((m) => m.ret).length).toBeGreaterThan(500);
  });
  it('her ret metninin ve ekrana çıkan her metnin çevirisi var', () => {
    const eksik = METINLER.filter((m) => !gorunmez(m.metin) && SABLON[m.metin] === undefined && !KALIP.some((k) => k.test(m.metin.replace(/\{\d+\}/g, '5')))).map((m) => `${m.dosya}:${m.satir} ${m.ret ? '[ret] ' : ''}${m.metin}`);
    expect(eksik).toEqual([]);
  });
  it('çeviride Türkçe harf yok, yer tutucular aynı', () => {
    const bozuk = Object.entries(SABLON).filter(([tr, en]) => !en.trim() || /[çğıöşüÇĞİÖŞÜ]/.test(en.replace(/Bükrek|Hızır/g, '')) || yerler(en).some((y) => !yerler(tr).includes(y)));
    expect(bozuk).toEqual([]);
  });
  it('yer tutucular dolar, iç metin de çevrilir; bilinmeyen metin aynen kalır', async () => {
    expect(reasonText('Alçak engel', 'en')).toBe('Low obstacle');
    expect(reasonText('Alçak engel', 'tr')).toBe('Alçak engel');
    expect(reasonText('Zzz bilinmeyen', 'en')).toBe('Zzz bilinmeyen');
    const once = getLang();
    await setLang('en');
    expect(motorText('Alan: 10 ft küre, merkez sütun 10, satır 7; etkilenen: Rook.')).toBe('Area: 10 ft sphere, center column 10, row 7; affected: Rook.');
    try { expect(motorText('Lav')).toBe('Lava'); } finally { await setLang(once); }
  });
  it('ek paketin ve eşyanın çağırdığı her yaratığın adı İngilizce', async () => {
    const hepsi = Object.entries(PAKETLER).flatMap(([dosya, p]) => yaratiklari(p).map((y) => ({ dosya, y })));
    expect(hepsi.filter((x) => x.dosya.includes('/icerik/')).length).toBeGreaterThanOrEqual(10);
    const once = getLang();
    await setLang('en');
    try {
      const eksik = hepsi.filter(({ y: { ad } }) => ad).filter(({ y }) => {
        const tr = y.ad?.tr as string, en = y.ad?.en;
        // Savaştaki gibi: çağıran paketi taşır, çağrılanın adı "Türkçe ad (sahip)".
        const cagri = { name: `${tr} (Mara)`, monsterId: `pk-x-${y.id}`, summon: {} };
        adlariKoru({ sahip: { name: 'Mara', paket: { yaratiklar: { [y.id]: y as unknown as Record<string, unknown> } } }, cagri });
        return !en || /[çğıöşüÇĞİÖŞÜ]/.test(en) || gorunenAd(cagri) !== `${en} (Mara)`;
      }).map(({ dosya, y }) => `${dosya} ${y.id}: ${y.ad?.tr}`);
      expect(eksik).toEqual([]);
      expect(motorText('Sadık Yoldaş savaşta değil.')).toBe('Loyal Companion is not in the battle.');
    } finally { await setLang(once); }
    expect(gorunenAd({ name: 'Sadık Yoldaş (Mara)', summon: {} })).toBe('Sadık Yoldaş (Mara)');
  });
});
