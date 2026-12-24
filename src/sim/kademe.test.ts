/**
 * Görev KARA-MALEK-KAGIT: kademe tablosu (`data/boss-kademe.json`) ve ona bağlı kâğıtlar. Kâğıttaki can eki, Faz 2 geçici canı ve efsanevi
 * hasar referans sıranın kademesiyle aynı olmalı; ayar tablodan yapılır, kâğıt ona uyar.
 */
import { describe, expect, it } from 'vitest';
import kademeJson from '../../data/boss-kademe.json';
import kagitJson from '../../data/kagit-dusmanlar.json';
import guclerJson from '../../data/katalog-gucler.json';
import simBoss from '../../data/sim-boss.json';
import type { CharacterSheet } from '../rules/stats';
import { kademeSavasci, kademeSheet, zarCarp, type KademeZinciri } from './kademe';

const Z = (kademeJson as unknown as { zincirler: Record<string, KademeZinciri> }).zincirler.malek!;
type Guc = { ad: string; durum: string; not?: string };
const K = (kagitJson as unknown as { kagitlar: Record<string, { cekirdek?: Guc[]; sheet: CharacterSheet }> }).kagitlar;

describe('kademe tablosu (Malek zinciri)', () => {
  it('zar çarpanı: zar sayısı ve sabit ek ölçeklenir, en az bir zar', () => {
    expect([zarCarp('8d8+30', 0.5), zarCarp('3d8', 0.1), zarCarp('2d6', 1.5), zarCarp('8d8', 1)]).toEqual(['4d8+15', '1d8', '3d6', '8d8']);
  });

  it('yedi hâl, yedi kademe; hedef eğrisi 90/80/70/50/40/30, dinlenme yalnız Kara Malek\'ten önce', () => {
    expect(Z.sira).toHaveLength(7);
    expect(new Set(Z.sira).size).toBe(7);
    expect(Z.sira[6]).toBe('malek-kara');
    expect(Z.kademeler.map((k) => k.hedef)).toEqual([90, 80, 70, 50, 40, 30, 20]);
    expect(Z.kademeler.map((k) => !!k.dinlenme)).toEqual([false, false, false, false, false, false, true]);
  });

  it('kâğıtlar referans sıranın kademesinde; ortak kurallar (eşyasız, bağışıklık, üç tepki, açılış koruması)', () => {
    Z.sira.forEach((id, i) => {
      const s = K[id]!.sheet, p = s.bossProfili!, k = Z.kademeler[i]!;
      expect(p.canEk ?? 0, id).toBe(k.canEk);
      expect(p.fazlar?.map((f) => [f.esik, f.geciciCan, f.efsaneviEk]), id).toEqual([[0.5, k.faz2Can, 1]]);
      expect(p.buyusuzSilah, id).toBe('bagisik');
      expect(p.buyuSeviyeBagisik, id).toBe(id === 'malek-kara' ? 6 : undefined);
      expect(p.lr, id).toBe(id === 'malek-kara' ? 4 : 3);
      expect([p.canavarTabani, p.zihinAtlama], id).toEqual([undefined, undefined]);
      expect(s.itemNames, id).toEqual([]);
      const g = (guclerJson as unknown as { canavarlar: Record<string, { pasif?: { pkReactive?: boolean }; baslangic?: Array<{ etki: { images?: number } }> }> }).canavarlar[id]!;
      expect([p.katalog, g.pasif?.pkReactive, g.baslangic?.[0]?.etki.images], id).toEqual([id, true, 3]);
      expect(K[id]!.cekirdek!.length, id).toBe(id === 'malek-kara' ? 7 : 2);
      for (const c of K[id]!.cekirdek!) expect(['tam', 'kismi', 'planli'], `${id} ${c.ad}`).toContain(c.durum);
      expect((simBoss as unknown as { bosslar: Array<{ id: string }> }).bosslar.some((b) => b.id === id), id).toBe(true);
    });
  });

  it('dinlenmesiz zincir (malek-dinlenmesiz): sıra ve hedef aynı; ilk üç kademede can eki, altısında büyü seviyesi büyümez; Kara Malek aynı', () => {
    const D = (kademeJson as unknown as { zincirler: Record<string, KademeZinciri> }).zincirler['malek-dinlenmesiz']!;
    expect(D.sira).toEqual(Z.sira);
    expect(D.kademeler.map((k) => k.hedef)).toEqual(Z.kademeler.map((k) => k.hedef));
    const alti = D.kademeler.slice(0, 6);
    // YZ-DUVAR-ZAMAN ayar turu (176): 4. ve 5. kademenin can eki artırıldı (240, 200); 6. kademede can eki yalnız tur sınırını doldurur, 1 kaldı.
    expect(alti.map((k) => k.canEk)).toEqual([50, 25, 10, 240, 200, 1]);
    // MALEK-KADEME-AYAR (181): can eki yetmeyince 4. ve 5. kademede efsanevi eylemlerin hasarı artırıldı; ilk üç ve 6. kademe aynı.
    expect(alti.map((k) => k.efsaneviCarpan)).toEqual([0.1, 0.1, 0.1, 1, 0.3, 0.1]);
    alti.slice(1).forEach((k, i) => {
      expect(k.enYuksekBuyu!, `${i + 2}. kademe`).toBeLessThanOrEqual(alti[i]!.enYuksekBuyu!);
    });
    expect(D.kademeler[6]).toEqual(Z.kademeler[6]);
  });

  it('kademeSavasci: en yüksek büyü seviyesinin üstündeki slotlar harcanmış; alan yoksa savaşçı aynı', () => {
    const c = { spellSlots: [4, 3, 3, 3, 3, 2, 2, 1, 1], ad: 'x' };
    const k = { canEk: 1, faz2Can: '1d4', efsaneviCarpan: 1 };
    expect(kademeSavasci(c, { ...k, enYuksekBuyu: 5 })).toEqual({ ad: 'x', spellSlots: [4, 3, 3, 3, 3, 0, 0, 0, 0] });
    expect(kademeSavasci(c, k)).toBe(c);
  });

  it('Kul düğmeleri (MALEK-CAGIRMA): can ve hasar çarpanı yalnız dalgada; sayı, sıklık ve Kara\'nın Yankısı sabit', () => {
    const k = { canEk: 1, faz2Can: '1d4', efsaneviCarpan: 1, kulCan: 12, kulHasarCarpani: 0.5 };
    const ak = K['malek-ak']!.sheet, kara = K['malek-kara']!.sheet;
    expect(kademeSheet(ak, k).bossProfili!.cagirma).toEqual([{ ...ak.bossProfili!.cagirma![0], can: 12, hasarCarpani: 0.5 }]);
    expect(kademeSheet(kara, k).bossProfili!.cagirma).toEqual(kara.bossProfili!.cagirma);
    expect(kademeSheet(ak, { canEk: 1, faz2Can: '1d4', efsaneviCarpan: 1 }).bossProfili!.cagirma).toEqual(ak.bossProfili!.cagirma);
    // Ayar yapılmadı: hiçbir kademe bu düğmeleri kullanmıyor (MALEK-OLCUM).
    for (const z of Object.values((kademeJson as unknown as { zincirler: Record<string, KademeZinciri> }).zincirler)) for (const x of z.kademeler) expect([x.kulCan, x.kulHasarCarpani]).toEqual([undefined, undefined]);
  });

  it('kademeSheet yalnız can eki, Faz 2 canı ve efsanevi hasarı değiştirir', () => {
    const s = K['malek-kizil']!.sheet;
    const r = kademeSheet(s, { canEk: 10, faz2Can: '4d10', efsaneviCarpan: 0.5 });
    expect({ ...r, bossProfili: undefined }).toEqual({ ...s, bossProfili: undefined });
    expect([r.bossProfili!.canEk, r.bossProfili!.fazlar![0]!.geciciCan]).toEqual([10, '4d10']);
    expect(r.bossProfili!.efsanevi!.actions[0]!.damage).toBe('4d8+15');
    expect(r.bossProfili!.yz).toEqual(s.bossProfili!.yz);
  });
});
