/**
 * Görev ODA-6a/6b: uygulama yapıştırıcısı (`odaCanli` + ana parçadaki `canliKarakter`) sekme bağlantısında uçtan uca:
 * GM kopyayı değiştirir → oyuncunun asıl karakteri yazıcıyla güncellenir ve bildirim gelir; oyuncunun kaydı odaya
 * yama olarak gider; özel mesaj yalnız oyuncuya.
 */
import { describe, it, expect, afterAll } from 'vitest';
import { createRoom } from '../oda/store';
import { canliYaziciAyarla, karakterlerKaydedildi } from '../oda/canliKarakter';
import type { SavedCharacter } from '../rules/builder';
import { demoCharacters } from './fixtures';
import { globalRules } from './OdaScreens';
import { cevrimiciAc, cevrimiciKapat, hostKopyaDuzenle, hostOdaGuncelle, istemciAyril, kodlaKatil } from './odaCanli';

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function kadar(f: () => boolean, ms = 4000): Promise<void> {
  const son = Date.now() + ms;
  while (!f()) { if (Date.now() > son) throw new Error('zaman aşımı'); await bekle(10); }
}

afterAll(async () => { await istemciAyril(); await cevrimiciKapat(); canliYaziciAyarla(null); });

describe('ODA-6: canlı karakter kâğıdı ve özel mesaj (uygulama yapıştırıcısı)', () => {
  it('GM değişikliği oyuncunun asıl karakterine yazılır; oyuncunun kaydı odaya gider; özel mesaj gelir', async () => {
    const { room } = createRoom([], 'Masa', globalRules(), new Date().toISOString(), 'Ayşe');
    const host = await cevrimiciAc(room);
    hostOdaGuncelle(room, true);
    const C1 = demoCharacters()[0] as SavedCharacter;
    // Oyuncu cihazının karakter deposu (uygulama kökünün yerine).
    let liste: SavedCharacter[] = [C1];
    const bildirimler: string[] = [];
    canliYaziciAyarla((fn, b) => { const n = fn(liste); if (n !== liste) { liste = n; karakterlerKaydedildi(n); } if (b) bildirimler.push(b); });
    const c = await kodlaKatil({ kod: host.kod, ad: 'Ada' });
    await kadar(() => c.rol === 'oyuncu');
    c.karakterGonder(C1);
    await kadar(() => c.kopyalar.get(C1.id)?.rev === 0);
    expect(hostKopyaDuzenle(room.id, { ...C1, sheet: { ...C1.sheet, name: 'Kahraman' } })).toBe('tamam');
    await kadar(() => liste[0]?.sheet.name === 'Kahraman');
    expect(bildirimler.join(' ')).toContain('Kahraman');
    // Oyuncunun kendi kaydı (sihirbaz): kök `karakterlerKaydedildi` çağırır, fark odaya yama olarak gider.
    liste = [{ ...liste[0] as SavedCharacter, zar: 'klasik' }];
    karakterlerKaydedildi(liste);
    await kadar(() => host.uyesi(C1.id)?.kopyalar.get(C1.id)?.zar === 'klasik');
    expect(host.karakterRev(C1.id)).toBe(2);
    expect(bildirimler).toHaveLength(1);
    // Özel mesaj.
    host.ozelGonder(c.istemciId, 'Selam');
    await kadar(() => c.ozelMesajlar.length === 1);
    await kadar(() => host.mesajlar(c.istemciId)[0]?.alindi === true);
  }, 15_000);
});
