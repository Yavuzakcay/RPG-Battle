/**
 * Görev SD4: `data/aciklamalar-tr.json` (Türkçe açıklamalar; ad İngilizce, açıklama Türkçe). Kimlik kuralı: her anahtar
 * gerçek bir SRD kaydına bağlanır; her büyü ve SRD tür özelliği kapsanır; metin Türkçe, kısa ve tek satır; eşya kartında
 * İngilizce SRD ham metni kalmaz; İngilizce arayüzde Türkçe metin yerine "yalnız Türkçe" notu çıkar.
 */
import { describe, expect, it } from 'vitest';
import { items, spells, classData, trAciklama, enDescriptions } from './index';
import { looksEnglish } from './aciklamaDil';
import { itemSummary } from '../ui/equipmentText';
import { describeTr } from '../ui/trDesc';
import { setLang, t } from '../i18n';
import srdSpecies from '../../data/srd/species.json';
import data from '../../data/aciklamalar-tr.json';
import canavarData from '../../data/aciklamalar-tr-canavar.json';

// Paket: canavar açıklamaları ayrı dosyada (yalnız Dungeondex tembel yükler); denetim ikisini birlikte tarar.
const D: Record<string, Record<string, string>> = { ...(data as unknown as Record<string, Record<string, string>>), canavar: (canavarData as unknown as { canavar: Record<string, string> }).canavar };
const traitIds = srdSpecies.species.flatMap((s) => s.traits.map((x) => `${s.id}/${x.id}`));

describe('SD4 Türkçe açıklamalar', () => {
  it('her anahtar gerçek bir kayda bağlanır', () => {
    const spellIds = new Set(spells.map((s) => s.id));
    const itemIds = new Set(items.map((i) => i.id));
    for (const k of Object.keys(D.buyu ?? {})) expect(spellIds.has(k), `buyu ${k}`).toBe(true);
    for (const k of Object.keys(D.esya ?? {})) expect(itemIds.has(k), `esya ${k}`).toBe(true);
    for (const k of Object.keys(D.tur ?? {})) expect(traitIds.includes(k), `tur ${k}`).toBe(true);
    const invs = new Set(Object.values(classData.mechanics.features).flatMap((m) => (m.invocations ?? []).map((v) => v.id)).concat(Object.values(classData.mechanics.features).map((m) => (m as { id?: string }).id ?? '')));
    for (const k of Object.keys(D.invocation ?? {})) expect(invs.size > 0 && (classData.mechanics.features[`warlock:${k}`] !== undefined || invs.has(k)), `invocation ${k}`).toBe(true);
    for (const k of Object.keys(D.yetenek ?? {})) expect(classData.mechanics.features[k] !== undefined || k.includes(':'), `yetenek ${k}`).toBe(true);
  });
  it('339 büyünün hepsi ve 41 SRD tür özelliğinin hepsi Türkçe açıklamalı', () => {
    expect(spells.length).toBe(339);
    for (const s of spells) expect(D.buyu?.[s.id], s.id).toBeTruthy();
    for (const id of traitIds) expect(D.tur?.[id], id).toBeTruthy();
  });
  it('metinler Türkçe, kısa ve tek satır; İngilizce SRD ham metni değil', () => {
    for (const [tur, tablo] of Object.entries(D)) {
      if (tur.startsWith('_') || typeof tablo !== 'object') continue;
      for (const [id, text] of Object.entries(tablo)) {
        expect(text.length, `${tur}/${id} uzunluk`).toBeGreaterThan(10);
        // Kuyruk A İş 4: canavar eylemleri (Engulf, Swallow…) zar/DC/mesafe bilgisini korumak için daha uzun olabilir.
        expect(text.length, `${tur}/${id} uzunluk`).toBeLessThanOrEqual(tur === 'canavar' ? 560 : 240);
        expect(text.includes('\n'), `${tur}/${id} satır`).toBe(false);
        expect(looksEnglish(text), `${tur}/${id} İngilizce`).toBe(false);
      }
    }
  });
  it('hiçbir eşya kartı özetinde İngilizce SRD ham metni kalmaz', () => {
    // SD4: adlar İngilizce kalır; yüklü büyü adları (Ring of Elemental Command 17 büyü: "Wall of Stone", "Create or Destroy Water")
    // dil sezgiselini yanıltmasın diye özetten çıkarılır (YAKINDA-SIFIR Tur 6 büyü listesi).
    const noNames = (i: (typeof items)[number]) => (i.spells ?? []).reduce((t, x) => t.split(x.name).join(''), itemSummary(i));
    const bad = items.filter((i) => looksEnglish(noNames(i))).map((i) => i.id);
    expect(bad).toEqual([]);
  });
  // Görev EN-ACIKLAMA: İngilizce arayüz artık data/aciklamalar-en.json'daki İngilizce açıklamayı gösterir; "yalnız Türkçe"
  // notu yalnız EN karşılığı olmayan kayıtta (geriye uyum) kalır.
  it('İngilizce arayüzde İngilizce açıklama, EN karşılığı yoksa "yalnız Türkçe" notu; Türkçede açıklama', () => {
    expect(trAciklama('buyu', 'fireball')).toMatch(/8d6/);
    setLang('tr');
    expect(describeTr('buyu', 'fireball')).toMatch(/8d6/);
    setLang('en');
    const saved = enDescriptions.buyu.fireball;
    try {
      expect(describeTr('buyu', 'fireball')).toMatch(/8d6 Fire damage/);
      delete enDescriptions.buyu.fireball;
      expect(describeTr('buyu', 'fireball')).toBe(t().common.descTrOnly);
      expect(describeTr('buyu', 'yok-boyle-buyu')).toBeUndefined();
    } finally { enDescriptions.buyu.fireball = saved!; setLang('tr'); }
  });
});
