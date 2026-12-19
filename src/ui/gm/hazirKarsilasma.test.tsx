/** Görev ODA-8b: Game Master kurulumunda "Hazır karşılaşma" bölümü (sunucuda çizilen HTML). */
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GmScreen } from '../../screens/GmScreen';
import { demoCharacters } from '../../screens/fixtures';

const html = (characters: Parameters<typeof GmScreen>[0]['characters']) =>
  renderToStaticMarkup(<GmScreen characters={characters} onStart={() => {}} onBack={() => {}} initial={{ mapId: 'buzul-acik' }} />);

describe('ODA-8b hazır karşılaşma bölümü', () => {
  it('parti boşken yalnız ipucu; partiyle zorluk düğmeleri ve Üret', () => {
    const empty = html([]);
    expect(empty).toContain('data-testid="hazir-karsilasma"');
    expect(empty).toContain('Önce partiye karakter seç.');
    expect(empty).not.toContain('data-testid="hazir-uret"');
    const full = html(demoCharacters());
    expect(full).toContain('data-testid="hazir-uret"');
    expect(full).toMatch(/aria-checked="true" class="on"[^>]*>Orta</);
    expect(full).not.toContain('data-testid="hazir-onizleme"');
  });
});
