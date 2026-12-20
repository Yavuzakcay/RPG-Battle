/**
 * Görev ODA-8f-2: not defteri ve oturum özeti arayüzü. Game Master'ın defteri (oda kapalıyken kampanya kaydından:
 * görünürlük rozetleri, düzenleme), oturum özeti taslağının metni, "Oturumu bitir" (özet notu oturuma bağlanır, oturum
 * kapanır), oyuncunun `kendime` notları (yalnız bu cihaz) ve savaş sonunda düşenler.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NotDefteriPanel, NotDefteriDugmesi } from './NotDefteri';
import { KampanyaPaneli, ozetMetni } from './KampanyaPaneli';
import { newRoom } from '../../oda/model';
import { kampanyaKaydet, kampanyaOku } from '../../oda/kampanyaStore';
import { kendiNotlarim, kendiNotSil, kendiNotYaz, NOTLARIM_KEY } from '../../oda/notStore';
import { gmNotSil, gmNotYaz, oturumuBitir } from '../odaCanli';
import { acikOturum, oturumBaslat, oyuncuGordu, savasEkle, yeniKampanya } from '../../room/masa/kampanya';
import { roomBattleExit } from '../../oda/exit';
import { saveRooms } from '../../oda/store';
import type { BattleState } from '../../battle/types';

const T = '2026-12-20T10:00:00.000Z';
const KID = 'e'.repeat(32);
const mem = new Map<string, string>();
const depo = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => { mem.set(k, v); }, removeItem: (k: string) => { mem.delete(k); } };
const g = globalThis as { localStorage?: unknown };
const eski = g.localStorage;

describe('ODA-8f-2: not defteri ve oturum özeti', () => {
  beforeEach(() => { mem.clear(); g.localStorage = depo; });
  afterEach(() => { g.localStorage = eski; });

  it('Game Master defteri oda kapalıyken kayıttan: yaz, düzenle, görünürlük rozetleri, sil', () => {
    kampanyaKaydet(yeniKampanya(KID, 'K', 'o1', { cihazId: '', ad: 'Usta' }, T));
    const a = gmNotYaz(KID, 'o1', { baslik: 'Görev', metin: 'Kervan', gorunurluk: 'herkes' });
    const b = gmNotYaz(KID, 'o1', { baslik: 'Sır', metin: 'Hain', gorunurluk: 'gm' });
    expect(typeof a).toBe('object');
    expect(gmNotYaz(KID, 'o1', { baslik: ' ', metin: '', gorunurluk: 'gm' })).toBe('gecersiz');
    const h = renderToStaticMarkup(<NotDefteriPanel odaId="o1" kampanyaId={KID} gm />);
    expect(h.match(/data-testid="masa-not"/g)).toHaveLength(2);
    expect(h).toContain('data-gorunurluk="gm"');
    expect(h).toContain('Yalnız Game Master');
    expect(h).toContain('masa-not-duzenle');
    // Herkese açık not önce.
    expect(h.indexOf('Görev')).toBeLessThan(h.indexOf('Sır'));
    expect(gmNotSil(KID, 'o1', (b as { id: string }).id)).toBeNull();
    expect(kampanyaOku(KID)?.notlar.map((n) => n.baslik)).toEqual(['Görev']);
    // Kampanyasız ya da host'suz savaş düğmesi görünmez.
    expect(renderToStaticMarkup(<NotDefteriPanel gm={false} />)).toBe('');
    expect(renderToStaticMarkup(<NotDefteriDugmesi odaId="o1" gm />)).toBe('');
  });

  it('özet taslağı metni ve "Oturumu bitir": özet notu oturuma bağlanır, oturum kapanır', () => {
    let k = oturumBaslat(yeniKampanya(KID, 'K', 'o1', { cihazId: '', ad: 'Usta' }, T), 's1', '123456', T);
    k = oyuncuGordu(k, 'adaadaadaadaadaa', 'Ada', T);
    k = savasEkle(k, { zaman: T, harita: 'volkan', sonuc: 'zafer', tur: 5, dusenler: ['Bor'] }, T);
    kampanyaKaydet(k);
    const metin = ozetMetni({ katilanlar: ['Ada'], savaslar: [{ harita: 'volkan', sonuc: 'zafer', tur: 5, dusenler: ['Bor'] }], seviyeler: [{ karakterId: 'c', ad: 'Mira', eski: 3, yeni: 4 }], zar: { d20: 6, yirmi: 1, bir: 2 } });
    expect(metin).toContain('Katılanlar: Ada');
    expect(metin).toMatch(/• .+: zafer, 5 tur \(düşenler: Bor\)/);
    expect(metin).toContain('Mira: 3 → 4');
    expect(metin).toContain('6 d20, 1 kez doğal 20, 2 kez doğal 1');
    const h = renderToStaticMarkup(<KampanyaPaneli room={{ ...newRoom('o1', 'Masa', T), kampanyaId: KID }} onChange={() => {}} />);
    expect(h).toContain('kampanya-oturum-bitir-ac');
    const son = oturumuBitir('o1', KID, { baslik: 'Oturum özeti', metin })!;
    expect(acikOturum(son)).toBeUndefined();
    const not = son.notlar.find((n) => n.oturumId === 's1')!;
    expect(not).toMatchObject({ gorunurluk: 'herkes', baslik: 'Oturum özeti', yazar: { oyuncuId: null } });
    expect(son.oturumlar[0]?.ozetNotId).toBe(not.id);
    expect(renderToStaticMarkup(<KampanyaPaneli room={{ ...newRoom('o1', 'Masa', T), kampanyaId: KID }} onChange={() => {}} />)).toContain('özet var');
    // Açık oturum yokken bitirmek bir şey değiştirmez.
    expect(oturumuBitir('o1', KID, null)?.notlar).toHaveLength(1);
  });

  it('oyuncunun kendime notları yalnız bu cihazda, kampanya başına', () => {
    expect(kendiNotYaz(KID, { baslik: 'Benim', metin: 'sır', gorunurluk: 'herkes' }, 'Ada')).toBeNull();
    const n = kendiNotlarim(KID)[0]!;
    expect(n.gorunurluk).toBe('kendime');
    expect(kendiNotlarim('f'.repeat(32))).toEqual([]);
    expect(kendiNotYaz(KID, { id: n.id, baslik: 'Benim', metin: 'sır 2', gorunurluk: 'kendime' }, 'Ada')).toBeNull();
    expect(kendiNotlarim(KID).map((x) => [x.metin, x.rev])).toEqual([['sır 2', 2]]);
    kendiNotSil(KID, n.id);
    expect(kendiNotlarim(KID)).toEqual([]);
    expect(mem.has(NOTLARIM_KEY)).toBe(true);
  });

  it('savaş sonunda düşen parti üyeleri oturuma yazılır (çağrılanlar ve düşmanlar sayılmaz)', () => {
    kampanyaKaydet(oturumBaslat(yeniKampanya(KID, 'K', 'o1', { cihazId: '', ad: '' }, T), 's1', '123456', T));
    saveRooms([{ ...newRoom('o1', 'Masa', T), kampanyaId: KID }]);
    const c = (name: string, side: string, life: string, hp: number, summon?: object) => ({ name, side, life, hp, ...(summon ? { summon } : {}) });
    roomBattleExit('o1', { status: 'finished', winner: 'party', round: 3, map: { id: 'col' }, combatants: {
      a: c('Ada', 'party', 'alive', 5), b: c('Bor', 'party', 'dying', 0), k: c('Kurt', 'party', 'alive', 0, { ownerId: 'a' }), d: c('Ork', 'enemy', 'dead', 0),
    } } as unknown as BattleState);
    expect(kampanyaOku(KID)?.oturumlar[0]?.savaslar[0]?.dusenler).toEqual(['Bor']);
  });
});
