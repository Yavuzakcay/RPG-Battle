/** Görev SAGLAMLIK: odada derleme kimliği yerine motorun ve kural verisinin özeti; hangi sayfanın eski olduğu. */
import { describe, expect, it } from 'vitest';
import { motorDosyalari, sade } from '../../scripts/lib/motor-ozeti.mjs';
import { seeded } from '../sim/balance';
import { bellekHub } from './adapters/memory';
import { OdaIstemci } from './client';
import { OdaHost, type HostOlayi } from './host';
import { ODA_PROTOKOL, type SurumBilgisi } from './protocol';
import { eskiSayfa, surumUyusmazligi, yerelSurum } from './surum';

const HOST: SurumBilgisi = { protokol: ODA_PROTOKOL, uygulama: '0.2.0+aaaaaaaa', kuralSurumu: 182, motor: '1111111111111111', zaman: 2000 };
const ODA = { ad: 'M', gmAdi: 'G', kurallarOzeti: [], hpGorunurluk: 'tam', zarModu: 'auto', yzKarakterler: [] };

async function katil(surum: SurumBilgisi, host = HOST) {
  const hub = bellekHub(), olaylar: HostOlayi[] = [];
  const h = new OdaHost({ transport: hub.baglanti(), kod: '123456', hostId: 'gm', surum: host, rng: seeded(1), oda: ODA, olay: (o) => { olaylar.push(o); } });
  await h.baslat();
  const c = new OdaIstemci({ transport: hub.baglanti(), kod: '123456', istemciId: 'A', ad: 'A', surum });
  const red: unknown[] = [];
  c.abone((o) => { if (o.tur === 'red') red.push([o.neden, o.ayrinti, o.eski]); });
  void c.baglan().catch(() => { /* ret */ });
  await Promise.resolve(); await Promise.resolve();
  hub.bosalt();
  return { girdi: h.uyeler.has('A'), red, host: olaylar.filter((o) => o.tur === 'reddedildi') };
}

describe('SAGLAMLIK: oda uyumu', () => {
  it('aynı motor, farklı derleme girer', async () => {
    expect((await katil({ ...HOST, uygulama: '0.2.0+bbbbbbbb', zaman: 3000 })).girdi).toBe(true);
  });

  it('motor farklıysa girmez; iki tarafa da hangi sayfanın eski olduğu söylenir', async () => {
    const yeni = await katil({ ...HOST, motor: '2222222222222222', zaman: 3000 });
    expect([yeni.girdi, yeni.red]).toEqual([false, [['surum', 'motor', 'host']]]);
    expect(yeni.host).toMatchObject([{ neden: 'surum', eski: 'host' }]);
    expect((await katil({ ...HOST, motor: '2222222222222222', zaman: 1000 })).red).toEqual([['surum', 'motor', 'istemci']]);
  });

  it('özet göndermeyen eski yayın: derleme kimliğine bakılır, eski olan odur', () => {
    const { motor: _m, zaman: _z, ...eski } = HOST;
    expect(surumUyusmazligi(HOST, eski)).toBeNull();
    expect(surumUyusmazligi(HOST, { ...eski, uygulama: 'x' })).toBe('uygulama');
    expect([eskiSayfa(HOST, eski), eskiSayfa(eski, HOST)]).toEqual(['istemci', 'host']);
    expect(eskiSayfa(HOST, { ...HOST, motor: 'x' })).toBe('belirsiz');
  });

  it('bu sayfanın bilgisi protokol iletisine sığar', () => {
    expect(yerelSurum()).toMatchObject({ protokol: ODA_PROTOKOL, motor: expect.any(String) });
  });
});

describe('SAGLAMLIK: motor özetinin girdisi', () => {
  const { dosyalar, bilinmeyenGloblar } = motorDosyalari();
  it('motor, kural verisi, haritalar ve alt sınıf paketleri girer; arayüz, metin ve testler girmez', () => {
    // Boş olmayan liste: motorda yeni bir `import.meta.glob` var; scripts/lib/motor-ozeti.mjs GLOBLAR'a da yazılmalı.
    expect(bilinmeyenGloblar).toEqual([]);
    for (const f of ['src/battle/commands.ts', 'src/rules/attack.ts', 'data/monsters.json', 'data/spells.json', 'data/kural-surumu.json', 'data/yapay-zeka.json']) expect(dosyalar, f).toContain(f);
    expect(dosyalar.some((f) => /^harita\/.*\.harita\.json$/.test(f)) && dosyalar.some((f) => f.startsWith('icerik/ek-'))).toBe(true);
    expect(dosyalar.filter((f) => /^src\/(ui|i18n|screens)\/|\.test\.|^data\/aciklamalar|^src\/MapBattle/.test(f))).toEqual([]);
  });
  it('yorum, boşluk ve satır sonu özeti değiştirmez; kod ve veri değiştirir', () => {
    expect(sade('a.ts', '// not\r\nexport const a: number = 1;\r\n')).toBe(sade('a.ts', 'export const a = 1;\n'));
    expect(sade('a.ts', 'export const a = 2;')).not.toBe(sade('a.ts', 'export const a = 1;'));
    expect(sade('a.json', '{ "a": 1 }\r\n')).toBe(sade('a.json', '{"a":1}'));
  });
});
