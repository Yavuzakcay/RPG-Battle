/**
 * Görev KATALOG-GUC (kural sürümü 218) kilidi: katalog eşyasının gücü kartında yazdığı gibi çalışır. "Oyunda …" notu ve `kismi` durumu
 * yalnız sapma olmayan notlarda ve kapsam dışı üç kayıtta kalır; yeni sapma yazılmaz, oyun karta uydurulur. Belge aynı listeyi taşır.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import katalog from '../../data/items-katalog.json';
import tur from '../../data/esya-tur-adi.json';
import en from '../../data/katalog-en.json';

interface Guc { ad: string; durum?: string; not?: string; oyuncuNotu?: string }
const E = (katalog as unknown as { esyalar: Array<{ id: string; katalog?: { ozellikler?: Guc[] } }> }).esyalar;
const gucler = E.flatMap((e) => (e.katalog?.ozellikler ?? []).map((g) => ({ id: e.id, ...g })));
const SAPMA_DEGIL = /^Oyunda (.+ kuralları geçerlidir\.|yuvası karakter oluşturucuda, Donanım'da seçilir; .+|hangi taşa geçirildiğini karakter oluşturucuda, Donanım'da seçersin\.)$/;
/** Kapsam dışı: Hex'in iki eşyasının Serüven'e kalan parçaları, "beklesin" denen iksir (`METIN-DENETIM-2.md`). */
const KAPSAM_DISI = ['angelic-reprieve-potion', 'kaltakkirans-maw-chain-greatsword', 'kaltakkirans-paladin-armor'];

describe('KATALOG-GUC kilidi: güçler kartında yazdığı gibi', () => {
  it('sapma notu yalnız kapsam dışı üç kayıtta', () => {
    expect(gucler.filter((g) => g.oyuncuNotu && !SAPMA_DEGIL.test(g.oyuncuNotu)).map((g) => g.id).sort()).toEqual(KAPSAM_DISI);
  });
  it('`kismi` güç yalnız kapsam dışı üç kayıtta', () => {
    expect(gucler.filter((g) => g.durum === 'kismi').map((g) => g.id).sort()).toEqual(KAPSAM_DISI);
  });
  it('218’de düzelen gücün notu iki dilde de kalktı', () => {
    const d = gucler.filter((g) => g.not?.startsWith('KATALOG-GUC (kural sürümü 218)'));
    expect(d.length).toBeGreaterThan(50);
    const EN = (en as unknown as { esyalar: Record<string, { gucler: Record<string, { oyuncuNotu?: string }> }> }).esyalar;
    expect(d.filter((g) => g.oyuncuNotu || EN[g.id]?.gucler[g.ad]?.oyuncuNotu).map((g) => g.id)).toEqual([]);
  });
  it('kart sözü ayrılan silah yok ve belge aynı listeyi taşır', () => {
    expect((tur as unknown as { soz: Record<string, unknown> }).soz).toEqual({});
    const satir = readFileSync('harita/belgeler/KATALOG-TAM.md', 'utf8').split('\n').flatMap((s) => { const m = /^\| .+\(`([a-z0-9-]+)`\) \| (.+?) \| (.+) \|$/.exec(s); return m ? [`${m[1]}|${m[2]}|${m[3]}`] : []; });
    expect(satir.sort()).toEqual(gucler.filter((g) => g.oyuncuNotu).map((g) => `${g.id}|${g.ad}|${g.oyuncuNotu}`).sort());
  });
});
