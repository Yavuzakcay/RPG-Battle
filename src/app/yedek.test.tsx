/** Görev SAGLAMLIK PR-2: yedek gidiş-dönüş, geri sarma ve onay kutusu. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { YedekOnayi } from '../ui/settings/YedekPaneli';
import { bellekGorselDeposu, setGorselDeposu } from './bossAtolyeStore';
import { BOZUK, kilitli, yazilamayan } from './depo';
import { gorselleriEkle, gorselleriYukle, okunamayanlar, yedegiYukle, yedekOku, yedekOzeti, yedekTopla } from './yedek';

function sahteDepo(kayit: Record<string, string> = {}) {
  const m = new Map(Object.entries(kayit));
  const d = { m, sinir: Infinity, get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, removeItem: (k: string) => { m.delete(k); },
    setItem: (k: string, v: string) => { if ([...m].reduce((n, [a, b]) => n + (a === k ? 0 : b.length), v.length) > d.sinir) throw new DOMException('dolu', 'QuotaExceededError'); m.set(k, v); } };
  return d;
}
beforeEach(() => { yazilamayan.clear(); kilitli.clear(); });
afterEach(() => { setGorselDeposu(undefined); vi.unstubAllGlobals(); });

const ESKI = {
  'rpg-battle-characters': '[{"id":"a"},{"id":"b"}]', 'rpg-battle-oda': '{"surum":2,"odalar":[{"id":"o"}]}', 'rpg-battle-save': '{"version":45}', 'rpg-battle-theme': 'dark',
  'rpg-battle-cihaz': 'sir', 'rpg-battle-canavarlarim': '{"surum":1,"kayitlar":[{"id":"c","gorsel":"idb:c:ana","fazlar":[]}]}', [`${BOZUK}oda-1`]: '{"anahtar":"rpg-battle-oda","ad":"Cuma","zaman":""}\n{}',
};

it('gidiş-dönüş: her kayıt ve görsel aynen döner; başka sitenin anahtarı, geçici kayıt ve sunucu adresi dosyaya girmez', async () => {
  const g = bellekGorselDeposu();
  g.veri.set('c:ana', 'data:image/webp;base64,AA');
  setGorselDeposu(g);
  const d = sahteDepo({ ...ESKI, baska: 'x', 'rpg-battle-donus-savas': 'gecici', 'rpg-battle-oda-sunucu': 'wss://baska.example/oda' });
  const metin = JSON.stringify(await gorselleriEkle(yedekTopla(d)));
  expect(metin).not.toContain('baska');
  expect(metin).not.toContain('gecici');
  g.veri.clear();
  const r = yedekOku(metin);
  if (!r.ok) throw new Error(r.hata);
  expect(yedekOzeti(r.yedek.kayitlar)).toEqual({ karakter: 2, oda: 1, kampanya: 0, canavar: 1, savas: true, akin: false });
  const yeni = sahteDepo({ 'rpg-battle-characters': '[]', 'rpg-battle-akin': 'eski koşu', baska: 'y', [`${BOZUK}characters-9`]: '{"anahtar":"rpg-battle-characters","ad":"Mora","zaman":""}\n{}' });
  expect(await gorselleriYukle(r.yedek)).toBe(true);
  expect(yedegiYukle(r.yedek, yeni)).toBe(true);
  // Yedekte olmayan koşu gider; bu cihazın okunamayanları ve başka anahtarlar durur.
  expect(Object.fromEntries(yeni.m)).toEqual({ ...ESKI, baska: 'y', [`${BOZUK}characters-9`]: expect.any(String) });
  expect(g.veri.get('c:ana')).toBe('data:image/webp;base64,AA');
});

it('sığmayan yedek: bu cihazın kayıtları olduğu gibi kalır', () => {
  const d = sahteDepo({ 'rpg-battle-characters': '[{"id":"z"}]', 'rpg-battle-cihaz': 'benim' });
  const once = Object.fromEntries(d.m);
  d.sinir = 40;
  expect(yedegiYukle({ tur: 'dice-and-hex-yedek', surum: 1, zaman: '', kayitlar: { 'rpg-battle-oda': '1', 'rpg-battle-save': 'x'.repeat(100) } }, d)).toBe(false);
  expect(Object.fromEntries(d.m)).toEqual(once);
});

it('yazılamayan son hâl yedeğe girer; okunamadığı için kilitli eski liste de kaybolmaz; kimliksiz yedek cihazınkini silmez', () => {
  const d = sahteDepo({ 'rpg-battle-characters': '[{"id"' });
  kilitli.add('rpg-battle-characters');
  yazilamayan.set('rpg-battle-characters', '[{"id":"yeni"}]');
  const y = yedekTopla(d);
  const yeni = sahteDepo({ 'rpg-battle-cihaz': 'benim' });
  expect(yedegiYukle(y, yeni)).toBe(true);
  expect(yeni.m.get('rpg-battle-characters')).toBe('[{"id":"yeni"}]');
  expect(okunamayanlar(yeni)).toMatchObject([{ anahtar: 'rpg-battle-characters', ad: '', ham: '[{"id"' }]);
  expect(yeni.m.get('rpg-battle-cihaz')).toBe('benim');
});

it('yanlış dosya nedenini söyler, oyunun olmayan anahtarı alınmaz', () => {
  expect(yedekOku('{')).toEqual({ ok: false, hata: 'json' });
  expect(yedekOku('{"tur":"dice-and-hex-karakter"}')).toEqual({ ok: false, hata: 'tur' });
  expect(yedekOku('{"tur":"dice-and-hex-yedek","surum":2,"kayitlar":{"rpg-battle-oda":"1"}}')).toEqual({ ok: false, hata: 'surum' });
  expect(yedekOku('{"tur":"dice-and-hex-yedek","surum":1,"kayitlar":{"baska":"1","rpg-battle-oda-sunucu":"wss://x","rpg-battle-oda":5}}')).toEqual({ ok: false, hata: 'bos' });
});

it('onay kutusu gelecek ve şu anki kayıtları sayıyla gösterir', () => {
  const f = () => undefined;
  const h = renderToStaticMarkup(<YedekOnayi gelen={{ tur: 'dice-and-hex-yedek', surum: 1, zaman: '2026-12-24T10:00:00Z', kayitlar: ESKI }} simdiki={yedekOzeti({})} bekle={false} onGo={f} onSave={f} onCancel={f} />);
  expect(h).toContain('2 karakter, 1 oda, 1 kayıtlı canavar, süren savaş');
  expect(h).toContain('Bu cihazda şu an var:</strong> kayıt yok');
});
