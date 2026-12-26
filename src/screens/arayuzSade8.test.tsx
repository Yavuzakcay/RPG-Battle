/**
 * Görev ARAYUZ-SADE-8 (yalnız arayüz): seviye listesi iki grupta (S10), İlerleme adımında tek başlık (S11), soy büyüsü yeteneği
 * katlı ve sade etiketli (S12), Alignment'ta seçim ızgaranın kendisinde (S15; ayrı 9 düğme yok), JSON içe aktarma ikincil ve kaynak
 * simgesinin adı dil kalıbıyla (K4). Kayıt, seçim ve hizalanma mantığı değişmedi.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder, AlignmentPicker } from './Builder';
import { PlayerScreen } from './PlayerScreen';
import { ResourceChip } from '../ui/ResourceChip';
import { demoCharacters } from './fixtures';
import { newCharacter } from '../rules/builder';
import { withSuggestions } from './builderDefaults';
import { t } from '../i18n';

const W = () => t().builder.wiz;
const draw = (c: ReturnType<typeof newCharacter>, step: string) => renderToStaticMarkup(<Builder initial={c} step={step as never} onSave={() => {}} onCancel={() => {}} />);
const fresh = (raceId = 'human') => { const c = newCharacter('s8'); return withSuggestions({ ...c, sheet: { ...c.sheet, raceId, lineageId: undefined } }); };

describe('ARAYUZ-SADE-8 sihirbaz', () => {
  it('S10: seviye listesi "Seviye 1–5" ve "Seviye 6–20" grupları; deneysel eki veriden', () => {
    const h = draw(fresh(), 'character');
    expect(h).toContain(`<optgroup label="${W().levelRange(1, 5)}">`);
    // SRD sınıfları veride tam (deneysel eşik 21): ek yok.
    expect(h).toContain(`<optgroup label="${W().levelRangeHigh(6, 20, false)}">`);
    expect(W().levelRangeHigh(6, 20, true)).toBe('Seviye 6–20 (deneysel)');
    expect((h.match(/<option value="\d+"/g) ?? []).length).toBeGreaterThanOrEqual(20);
  });
  it('S11: İlerleme adımında tek başlık (iç "Seviye ilerlemesi" yok)', () => {
    const h = draw(fresh(), 'progress');
    expect(h).toContain(`<h2>${W().steps.progress}</h2>`);
    expect(h).not.toContain(`<h2>${t().builder.progress}</h2>`);
  });
  it('S12: soy büyüsü yeteneği katlı; başlık "Büyü yeteneği", özet "En yüksek (otomatik)"', () => {
    const h = draw(fresh('tiefling'), 'character');
    expect(h).toMatch(/<details class="wiz-fold lineage-ability"><summary><span class="fold-title">Büyü yeteneği<\/span><small class="mute fold-sum"> En yüksek \(otomatik\)<\/small><\/summary>/);
    expect(h).not.toContain('Soy büyülerinin yeteneği');
  });
  it('S15: Alignment\'ta tek ızgara; 9 kare ızgaranın içinde, ayrı düğme ızgarası yok', () => {
    const h = draw(fresh(), 'summary');
    const step = h.slice(h.indexOf('class="align-step"'));
    expect((step.match(/class="align-grid"/g) ?? []).length).toBe(1);
    const grid = step.slice(step.indexOf('class="align-grid"'), step.indexOf('class="align-label"'));
    expect((grid.match(/data-kare=/g) ?? []).length).toBe(9);
    expect(grid).toContain(t().reco.tag);
    // Seçici tek başına da aynı kare kimlikleriyle çalışır (SD12 testleri).
    const p = renderToStaticMarkup(<AlignmentPicker rec={{ d: 'neg', g: 'pos' }} sel={{ d: 'neg', g: 'pos' }} locked={false} onPick={() => {}} />);
    expect(p).toMatch(/aria-checked="true"[^>]*data-kare="neg-pos"/);
  });
});

describe('ARAYUZ-SADE-8 karakter listesi (K4)', () => {
  it('JSON içe aktarma "Diğer" katında küçük düğme', () => {
    const m = renderToStaticMarkup(<PlayerScreen characters={demoCharacters().slice(0, 1)} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} onAdd={() => {}} />);
    expect(m).toMatch(new RegExp(`<details class="card-more list-more"><summary>${t().player.cardMore}</summary><label class="file-btn ghost small">${t().sheet.importJson}`));
  });
  it('kaynak simgesinin adı title ve aria-label\'da dil kalıbıyla', () => {
    const m = renderToStaticMarkup(<ResourceChip id="bardicInspiration" n={1} max={3} />);
    expect(m).toContain('title="Bardic Inspiration: 1/3 kalan"');
    expect(m).toContain('aria-label="Bardic Inspiration: 1/3 kalan"');
  });
});
