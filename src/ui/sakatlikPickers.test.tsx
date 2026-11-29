/**
 * Görev SAKATLIK-S4 (yalnız arayüz): savaş ekranı sakatlık seçicilerinin çizimi (Lay On Hands "Can ver / Sakatlık kaldır",
 * büyü kartında sakatlık seçimi), şehir görünümü betiğinin "Şifa evi" → "Tapınak" düzeltmesi ve tapınaksız yerleşimde
 * "Tapınak" satırının çıkmaması (öneri ONAY BEKLİYOR, SAKATLIK §14).
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LohInjuryPicker, SpellInjuryPicker } from './SakatlikPickers';
import type { SakatlikKaydi } from '../battle/sakatlik';
import { t } from '../i18n';
import { duzeltAd, dugumleriBirlestir } from '../../scripts/lib/sehir-ad.mjs';
import gorunum from '../../data/sehir-gorunum.json';
import { YERLESIM, yerlesimById } from '../yerlesim/yerlesim';
import { dugumHedefi, sehirGorunumu } from '../yerlesim/sehirGorunum';

const KORLUK: SakatlikKaydi = { id: 'korluk', kademe: 'orta', tur: 'radiant' };
const YARA: SakatlikKaydi = { id: 'yara-izi', kademe: 'hafif', tur: 'fire' };
const SOLGUN: SakatlikKaydi = { id: 'solgunluk', kademe: 'orta', tur: 'necrotic', hp: 8 };
const buttons = (html: string) => html.match(/<button[^>]*>.*?<\/button>/g) ?? [];

describe('SAKATLIK-S4: Lay On Hands seçicisi', () => {
  const K = t().sakatlik;
  const list = [{ id: 'C', name: 'Bora', sakatliklar: [KORLUK, YARA] }, { id: 'D', name: 'Ölü', life: 'dead', sakatliklar: [SOLGUN] }];
  it('"Can ver" seçili; uygun satır etkin, yara izi pasif ("Tapınakta"); ölü savaşçı yok', () => {
    const html = renderToStaticMarkup(<LohInjuryPicker combatants={list} pool={20} value={null} onPick={() => {}} />);
    const b = buttons(html);
    expect(b).toHaveLength(3);
    expect(b[0]).toContain(K.lohHeal);
    expect(b[0]).toContain('aria-checked="true"');
    expect(b[1]).toContain(K.lohOption('Bora', 'Körlük', 10));
    expect(b[1]).not.toContain('disabled');
    expect(b[2]).toContain('disabled');
    expect(b[2]).toContain(K.templeOnly);
    expect(html).not.toContain('Ölü');
  });
  it('havuz yetmezse pasif ve nedeni; seçili sakatlık işaretli', () => {
    const poor = renderToStaticMarkup(<LohInjuryPicker combatants={list} pool={5} value={null} onPick={() => {}} />);
    expect(buttons(poor)[1]).toContain('disabled');
    expect(poor).toContain(K.lohPoor(5, 10));
    const sel = renderToStaticMarkup(<LohInjuryPicker combatants={list} pool={20} value="korluk" onPick={() => {}} />);
    expect(buttons(sel)[0]).toContain('aria-checked="false"');
    expect(buttons(sel)[1]).toContain('aria-checked="true"');
  });
  it('sakatlıklı diri savaşçı yoksa çizilmez', () => {
    expect(renderToStaticMarkup(<LohInjuryPicker combatants={[{ id: 'C', name: 'Bora' }]} pool={20} value={null} onPick={() => {}} />)).toBe('');
  });
});

describe('SAKATLIK-S4: büyü kartı sakatlık seçimi', () => {
  const K = t().sakatlik;
  it('Lesser Restoration: Otomatik + uyan sakatlık; uymayan (solgunluk) listede yok', () => {
    const html = renderToStaticMarkup(<SpellInjuryPicker spellId="lesser-restoration" list={[KORLUK, SOLGUN]} auto="Blinded" value={null} onPick={() => {}} />);
    const b = buttons(html);
    expect(b).toHaveLength(2);
    expect(b[0]).toContain(K.spellAuto);
    expect(b[0]).toContain('aria-checked="true"');
    expect(b[1]).toContain(K.spellOption('Körlük'));
    const sel = renderToStaticMarkup(<SpellInjuryPicker spellId="lesser-restoration" list={[KORLUK]} auto={null} value="sakatlik:korluk" onPick={() => {}} />);
    expect(buttons(sel)[1]).toContain('aria-checked="true"');
  });
  it('hepsini kaldıran büyü (Heal) bilgi satırı; uyan yoksa çizilmez', () => {
    const heal = renderToStaticMarkup(<SpellInjuryPicker spellId="heal" list={[KORLUK]} auto={null} value={null} onPick={() => {}} />);
    expect(heal).toContain(K.alsoHeals('Körlük'));
    expect(heal).not.toContain('<button');
    expect(renderToStaticMarkup(<SpellInjuryPicker spellId="lesser-restoration" list={[YARA]} auto={null} value={null} onPick={() => {}} />)).toBe('');
  });
});

describe('SAKATLIK-S4: şehir görünümü "Tapınak" adı kalıcı', () => {
  it('ham "Şifa evi/Şifa Evi" çıktıda "Tapınak"/"Temple"; kimlik ve komşular korunur', () => {
    expect(duzeltAd('Şifa evi')).toEqual({ tr: 'Tapınak', en: 'Temple' });
    expect(duzeltAd('Şifa Evi')).toEqual({ tr: 'Tapınak', en: 'Temple' });
    expect(duzeltAd('Han')).toBeNull();
    const eski = gorunum.yerlesimler.liman.dugumler;
    const raw = eski.map((n) => ({ ad: n.id.endsWith('/sifa-evi') ? 'Şifa Evi' : n.tr, x: n.x, y: n.y }));
    const out = dugumleriBirlestir('liman', raw, eski);
    const sifa = out.find((n) => n.id === 'liman/sifa-evi');
    expect(sifa).toMatchObject({ tr: 'Tapınak', en: 'Temple' });
    expect(out.map((n) => n.id)).toEqual(eski.map((n) => n.id));
    // Eski veri hâlâ "Şifa evi" taşısa da (ilk üretim) ad düzelir, kimlik slug'dan.
    const old = dugumleriBirlestir('liman', [{ ad: 'Şifa evi', x: 0.5, y: 0.5 }], [{ id: 'liman/sifa-evi', tr: 'Şifa evi', en: 'House of Healing', x: 0, y: 0, komsular: ['liman/han'] }]);
    expect(old[0]).toMatchObject({ id: 'liman/sifa-evi', tr: 'Tapınak', en: 'Temple', komsular: ['liman/han'] });
    expect(JSON.stringify(gorunum)).not.toMatch(/Şifa evi|Şifa Evi|House of Healing/);
  });
  it('şifa binası olan her yerleşimde tapınak var; tapınaksızda bina hizmet değil', () => {
    for (const [id, g] of Object.entries(gorunum.yerlesimler)) {
      const y = yerlesimById(id)!;
      for (const n of g.dugumler.filter((x) => x.id.endsWith('/sifa-evi'))) {
        expect(y.hub.tapinak, id).toBe(true);
        expect(dugumHedefi(y, n), id).toEqual({ tur: 'hizmet', hizmet: 'sifa' });
      }
    }
    const kale = YERLESIM.yerlesimler.find((y) => !y.hub.tapinak)!;
    expect(kale).toBeTruthy();
    expect(dugumHedefi(kale, { tr: 'Tapınak' })).toEqual({ tur: 'npc' });
    expect(sehirGorunumu('liman')?.dugumler.some((n) => n.tr === 'Tapınak')).toBe(true);
  });
});
