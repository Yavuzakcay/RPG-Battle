/** Görev AKIN-20: akın tablosunun verisi (tek kaynak data/akinlar.json), partiye göre ölçek ve güzergâh. */
import { describe, expect, it } from 'vitest';
import akin from '../../data/akin.json';
import kadro from '../../data/mahser-kadro.json';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { AKINLAR, AKIN_BANTLAR, AKIN_BIYOMLAR, TABLO_ZORLUKLAR, akinBul, akinXp, olcekle, oynananSavaslar, partiBandi, partiOrani, referansSeviyesi, seyrelt, tabloAyari, tabloRotasi, toplamXp, yenilmezMi } from './akinTablo';

const dort = (lv: number) => [lv, lv, lv, lv];

describe('tablo', () => {
  it('on biyom × beş bant × dört zorluk: her birinde tek akın; son savaş boss', () => {
    expect(AKIN_BIYOMLAR).toHaveLength(10);
    for (const b of AKIN_BIYOMLAR) for (let bant = 1; bant <= AKIN_BANTLAR.length; bant++) for (const z of TABLO_ZORLUKLAR) {
      expect(AKINLAR.filter((a) => a.biyom === b.id && a.bant === bant && a.zorluk === z), `${b.id} ${bant} ${z}`).toHaveLength(1);
      const a = akinBul(b.id, bant, z)!;
      for (const id of a.final) expect(a.savaslar.at(-1)!.dusmanlar, `${b.id} ${bant} ${z}`).toHaveProperty([id]);
    }
    expect(AKINLAR).toHaveLength(200);
  });
  it('Deniz bugün iki savaş (Güverte → Ada); Açık Deniz savaşları veride bekler ve bayrakla açılır', () => {
    for (const a of AKINLAR) {
      const bekleyen = a.savaslar.filter((s) => s.bekliyor);
      expect(bekleyen.map((s) => [s.harita, s.bekliyor])).toEqual(a.biyom === 'deniz' ? [['deniz-acik', 'acikDeniz']] : []);
      if (a.biyom === 'deniz') expect(oynananSavaslar(a).map((s) => s.harita)).toEqual(['gemi', 'ada']);
      expect(oynananSavaslar(a, { acikDeniz: true })).toHaveLength(a.savaslar.length);
    }
  });
  it('oynanan her savaşın haritası Akın listesinde, görevi haritanın kaydında; Dragon of Hexonia ve Malek düşman değil', () => {
    setVarsayilanIzgara(2);
    const haritalar = new Set([...akin.haritalar, ...akin.ekHaritalar].map((h) => h.mapId));
    for (const a of AKINLAR) {
      for (const s of oynananSavaslar(a)) {
        expect(haritalar.has(s.harita), s.harita).toBe(true);
        const m = getMap(s.harita);
        if (s.gorev) expect(s.gorev === 'oneri' ? m.oneriHedef : m.gorevler?.[s.gorev], `${s.harita} ${s.gorev}`).toBeTruthy();
        for (const id of Object.keys(s.dusmanlar)) expect(id).not.toMatch(/malek|dragon-of-hexonia/);
      }
      expect(oynananSavaslar(a).at(-1)!.gorev, `${a.biyom} ${a.bant} ${a.zorluk}`).toBeUndefined();
      expect(() => tabloAyari(oynananSavaslar(a).length)).not.toThrow();
    }
    setVarsayilanIzgara(1);
  });
  it('kâğıt boss finalinin yanında kendi kadrosu; onaylanan yerler', () => {
    const kadrolar = kadro.kadrolar as unknown as Record<string, { dusmanlar: Record<string, number> }>;
    for (const a of AKINLAR) for (const id of a.final) {
      const k = kadrolar[id.replace('kagit:', '')];
      if (id.startsWith('kagit:') && k) expect(a.savaslar.at(-1)!.dusmanlar, id).toEqual(k.dusmanlar);
    }
    const final = (b: string, z: (typeof TABLO_ZORLUKLAR)[number]) => akinBul(b, 5, z)!.final;
    expect(final('deniz', 'zor')).toEqual(['kagit:hasid']);
    expect(final('orman', 'zor')).toEqual(['kagit:fettan']);
    expect(final('volkan', 'kabus').some((x) => /anka|phoenix/.test(x))).toBe(true);
    expect(final('buzul', 'kabus').some((x) => /captive|tutsak/.test(x))).toBe(true);
    expect(akinBul('buzul', 5, 'kabus')!.savaslar.at(-1)!.harita).toBe('buzul-acik');
  });
  it('neredeyse yenilmez yalnız 17–20 bandında', () => {
    const l = AKINLAR.filter(yenilmezMi);
    expect(l.length).toBeGreaterThan(0);
    expect(l.every((a) => a.bant === 5 && ['zor', 'kabus'].includes(a.zorluk))).toBe(true);
  });
});

describe('ölçek', () => {
  it('referans seviyesindeki dört kişi listeyi aynen oynar', () => {
    for (const a of AKINLAR) {
      const r = tabloRotasi(a, dort(referansSeviyesi(a.bant, a.zorluk)), 3);
      expect(r.stops.map((s) => s.enemies)).toEqual(oynananSavaslar(a).map((s) => s.dusmanlar));
      expect(r.stops.every((s) => s.can === undefined)).toBe(true);
    }
  });
  it('küçük parti daha az, büyük parti daha çok düşman gücüyle; boss hep ve aynı sayıda kalır', () => {
    for (const a of AKINLAR) {
      const lv = referansSeviyesi(a.bant, a.zorluk);
      const guc = (levels: number[]) => tabloRotasi(a, levels, 3).stops.map((s) => toplamXp(s.enemies!) * (s.can ?? 1));
      const [iki, dortlu, alti] = [guc([lv, lv]), guc(dort(lv)), guc([lv, lv, lv, lv, lv, lv])];
      iki.forEach((x, i) => { expect(x).toBeLessThan(dortlu[i]!); expect(alti[i]!).toBeGreaterThan(dortlu[i]!); });
      const son = tabloRotasi(a, [lv, lv], 3).stops.at(-1)!;
      for (const id of a.final) expect(son.enemies![id], id).toBeGreaterThan(0);
      expect(son.boss).toBe(a.final[0]);
    }
  });
  it('1. seviye parti 1–4 bandında, 1. seviyeye göre küçülmüş listeyle', () => {
    expect(partiBandi(dort(1))).toBe(1);
    expect(partiOrani(dort(1), 1, 'normal')).toBeLessThan(0.7);
    // Bandın dışındaki seviye bandın ucuyla ölçeklenir: liste ne yok olur ne patlar.
    expect(partiOrani(dort(20), 1, 'normal')).toBe(partiOrani(dort(4), 1, 'normal'));
  });
  it('önce yardımcı sayısı, kalan fark düşman canı', () => {
    const o = olcekle({ 'orc-hornblower': 1, 'worg': 4 }, ['orc-hornblower'], 0.5);
    expect(o.dusmanlar['orc-hornblower']).toBe(1);
    expect(o.dusmanlar.worg ?? 0).toBeLessThan(4);
    const tek = olcekle({ lich: 1 }, ['lich'], 0.8);
    expect(tek).toEqual({ dusmanlar: { lich: 1 }, can: 0.8 });
    expect(akinXp('lich')).toBeGreaterThan(0);
  });
  it('sığmayan yardımcı eksilir, ilk tür kalır', () => {
    expect(seyrelt({ lich: 1, ghoul: 1 })).toEqual({ lich: 1 });
    expect(seyrelt({ lich: 1 })).toBeNull();
  });
});
