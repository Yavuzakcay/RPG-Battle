/** UNUTULANLAR-1: Game Master seçicisinde bütün kâğıt bosslar (dört grup), Hex uyarısı ve "Kadrosuyla ekle". */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadLang, setLang } from '../i18n';
import { GmScreen } from './GmScreen';
import { demoCharacters } from './fixtures';

const html = () => renderToStaticMarkup(<GmScreen characters={demoCharacters()} onStart={() => {}} onBack={() => {}} initial={{ mapId: 'orman' }} />);
const grup = (m: string, g: string) => new RegExp(`<details class="tier-fold sheet-boss-fold" data-grup="${g}">([\\s\\S]*?)</details>`).exec(m)?.[1] ?? '';
const adlar = (h: string) => [...h.matchAll(/data-boss="[^"]*"><span><b>([^<]*)<\/b>/g)].map((x) => x[1]);
const satir = (m: string, id: string) => new RegExp(`data-boss="kagit:${id}">([\\s\\S]*?)<span class="stepper">`).exec(m)?.[1] ?? '';

describe('Game Master boss seçicisi', () => {
  it('dört grup, kapalı katlarda; kayıtlı karakterler ayrı katta kalır', () => {
    const m = html();
    expect(adlar(grup(m, 'ana'))).toEqual(['Mora', 'Tarvok', 'Hex'].map((x) => expect.stringContaining(x)));
    expect(adlar(grup(m, 'malek'))).toHaveLength(7);
    expect(adlar(grup(m, 'iblis')).sort()).toEqual(['Atalet', 'Cebin', 'Fettan', 'Gazab', 'Haris', 'Hasid', 'Hodbin', 'Semiz']);
    expect(adlar(grup(m, 'melek'))).toHaveLength(8);
    expect([...m.matchAll(/data-grup="(\w+)"><summary><h3 class="monster-tier">([^<]*) /g)].map((x) => x[2])).toEqual(['Ana bosslar', 'Malek', 'İblisler', 'Melekler']);
    const kayitli = /<details class="sheet-foes">([\s\S]*?)<\/details>/.exec(m)?.[1] ?? '';
    expect(kayitli).toContain('Karakter düşmanlar (0)');
    expect(kayitli).not.toContain('data-boss');
  });
  it('Hex uyarılı; "Kadrosuyla ekle" yalnız kadrosu olanlarda (Hodbin tek başına), refakatçiler ipucunda', () => {
    const m = html();
    expect(satir(m, 'hex')).toContain('neredeyse yenilmez');
    for (const id of ['mora', 'tarvok', 'haris']) expect(satir(m, id), id).not.toContain('neredeyse yenilmez');
    expect((m.match(/roster-add/g) ?? []).length).toBe(15);
    expect(satir(m, 'haris')).toContain('Haris kadrosuyla ekle: Glabrezu, Horned Devil, Balor, Haris&#x27;in Kuzgunu');
    expect(satir(m, 'hodbin')).toContain('tek başına savaşır');
    expect(satir(m, 'mora')).toContain('CR 21');
    expect(satir(m, 'mora')).not.toContain('seviye');
    for (const [id, n] of [['haris', 20], ['hasid', 18], ['gazab', 12]] as const) expect(satir(m, id), id).toContain(`· ${n}. seviye`);
    expect(satir(m, 'haris')).not.toContain('CR');
  });
  it('EN arayüz', async () => {
    await loadLang('en');
    setLang('en');
    try {
      const m = html();
      expect(satir(m, 'haris')).toContain('Add with retinue');
      expect(satir(m, 'haris')).toContain('Haris&#x27;s Raven');
      expect(satir(m, 'haris')).toContain('· Level 20');
      expect(satir(m, 'hex')).toContain('nearly unbeatable');
      expect(grup(m, 'iblis')).toContain('Demons');
    } finally { setLang('tr'); }
  });
});
