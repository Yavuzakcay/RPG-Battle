/**
 * Görev ARAYUZ-SADE-4 (yalnız karakter kartı): net durum satırı (HP, HP zarı, sakatlık sayısı, bitkinlik), sakatlıklar katlı ve
 * tekrarsız, dinlenme ve kaynaklar tek katta, seyrek eylemler "Diğer" katında; karakter kâğıdında beceri adları arayüz dilinde.
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { PlayerScreen, RestPanel } from './PlayerScreen';
import { SheetView } from './sheet/SheetView';
import SakatlikList from '../ui/SakatlikList';
import { demoCharacters } from './fixtures';
import { fullStatus } from '../rules/characterRest';
import type { SakatlikKaydi } from '../battle/sakatlik';

const KORLUK: SakatlikKaydi = { id: 'korluk', kademe: 'orta', tur: 'radiant' };
const YARA: SakatlikKaydi = { id: 'yara-izi', kademe: 'hafif', tur: 'fire' };
const hurt = () => {
  const c = demoCharacters()[0]!;
  return { ...c, status: { ...fullStatus(c.sheet), hp: 3, exhaustion: 1, sakatliklar: [KORLUK, YARA] } };
};

describe('ARAYUZ-SADE-4 karakter kartı', () => {
  it('durum satırı tek satırda HP, HP zarı, sakatlık sayısı ve bitkinlik; dinlenme ve kaynaklar katta', () => {
    const m = renderToStaticMarkup(<RestPanel c={hurt()} onUpdate={() => {}} />);
    expect(m).toMatch(/class="rest-status hurt">Durum: HP 3\/\d+ · HP zarı \d+\/\d+ · 2 sakatlık · Bitkinlik 1</);
    expect(m).toMatch(/<details class="rest-fold"><summary>Dinlenme ve kaynaklar<\/summary>/);
    expect(m).toContain('Kısa dinlenme');
    expect(m).toContain('Uzun dinlenme');
  });
  it('kartta sakatlıklar katlı: başlıkta sayı ve adlar; "Körlük: Körlük" ve "tapınak … Tapınakta" tekrarı yok', () => {
    const m = renderToStaticMarkup(<SakatlikList list={[KORLUK, YARA]} compact />);
    // Sakatlık glifleri (varsa) başlıkta yazıdan önce, aria-hidden; metin aynen.
    expect(m).toMatch(/<details class="sakatlik-list sakatlik-fold"><summary>(<img class="sakatlik-glif"[^>]*aria-hidden="true"[^>]*\/>)* ?<small><strong>Sakatlıklar \(2\): Körlük, Yara izi</);
    expect(m).not.toContain('Körlük: Körlük');
    expect(m).not.toMatch(/İyileşir: tapınak<\/small> <small class="tag"/);
    // Serüven kampı görünümü (compact değil) aynen.
    expect(renderToStaticMarkup(<SakatlikList list={[KORLUK]} />)).toContain('Körlük: Körlük');
  });
  it('eylemler: Düzenle ve Karakter kâğıdı açıkta, Notlar ve Sil "Diğer" katında', () => {
    const c = hurt();
    const m = renderToStaticMarkup(<PlayerScreen characters={[c]} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} onUpdate={() => {}} onNotes={() => {}} onSheet={() => {}} />);
    const actions = /class="card-actions char-card-actions">([\s\S]*?)<\/details><\/div>/.exec(m)?.[1] ?? '';
    expect(actions).toMatch(/^<button>Düzenle<\/button><button class="ghost">Karakter kâğıdı<\/button><details class="card-more"><summary>Diğer<\/summary>/);
    expect(actions).toContain('Notları düzenle');
    expect(actions).toContain('>Sil<');
  });
  it('karakter kâğıdında beceri adları arayüz dilinde (TR) ve alfabetik', () => {
    const m = renderToStaticMarkup(<SheetView c={demoCharacters()[0]!} />);
    const names = [...(/class="sheet-list skills">([\s\S]*?)<\/ul>/.exec(m)?.[1] ?? '').matchAll(/<\/span> ([^<]+) <b>/g)].map((x) => x[1]);
    expect(names).toContain('Akrobasi');
    expect(names).not.toContain('Acrobatics');
    expect([...names].sort((a, b) => (a ?? '').localeCompare(b ?? '', 'tr'))).toEqual(names);
  });
});
