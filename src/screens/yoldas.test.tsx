/** Görev YOLDAS-SAVAS: "Yoldaşlarım" katı ve paneli (karakter kartı, Game Master kurulumu), kilitler, güçlü yoldaş uyarısı; TR ve EN. */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { setLang, t } from '../i18n';
import { newRoom } from '../oda/model';
import { addOnlineCopy } from '../oda/store';
import type { SavedCharacter } from '../rules/builder';
import { yoldasDurumYaz, yoldasEkle, yoldasSec } from '../rules/yoldas';
import { statusIcons } from '../ui/damageFloats';
import { YoldasNotu } from '../ui/YoldasNotu';
import { YoldasPanel, yoldasGucu } from '../ui/YoldasPanel';
import type { BattleState, Combatant } from '../battle/types';
import { GmScreen } from './GmScreen';
import { PlayerScreen } from './PlayerScreen';
import { demoCharacters } from './fixtures';

const T = '2026-12-24T10:00:00.000Z';
const CH = demoCharacters()[0] as SavedCharacter;
const UYE = { oda: 'o1', no: 'a'.repeat(32), ad: 'Ejder Masası' };
const panel = (c: SavedCharacter, p: { kilit?: string; kapali?: string; gm?: boolean } = {}) => renderToStaticMarkup(<YoldasPanel c={c} onUpdate={() => {}} {...p} />);
const liste = (c: SavedCharacter) => renderToStaticMarkup(<PlayerScreen characters={[c]} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} onUpdate={() => {}} onKadro={() => {}} />);
const gm = (c: SavedCharacter) => {
  const o = addOnlineCopy(newRoom('o', 'Masa', T), { karakterId: c.id, istemciId: 'p', kopya: c, kopyaZamani: T });
  return renderToStaticMarkup(<GmScreen characters={o.cevrimici.map((g) => g.kopya)} room={o} onRoomChange={() => {}} onUpdateCharacters={() => {}} onStart={() => {}} onBack={() => {}} />);
};
const olu = yoldasDurumYaz(yoldasEkle(CH, 'wolf', 'Boz'), 'y1', { hp: 0, olu: true, olum: { zaman: T, neden: 'savas', harita: 'col', tur: 3, kim: 'Ogre' } });

beforeAll(() => { setLang('tr'); });
afterEach(() => { setLang('tr'); vi.unstubAllGlobals(); });

describe('YOLDAS-SAVAS arayüz', () => {
  it('kart: kat özetinde sayı ve savaşa giden yoldaş; yaralı yoldaşı olan dinlenmiş karakter dinlenebilir', () => {
    const ozet = (c: SavedCharacter) => /<summary>((?:(?!<\/summary>).)*yoldas-ozet.*?)<\/summary>/.exec(liste(c))![1]!;
    expect(ozet(CH)).toContain(t().yoldas.fold(0, null));
    expect(ozet(CH)).not.toContain('<img');
    const c = yoldasEkle(CH, 'wolf', 'Boz');
    expect(ozet(c)).toContain(t().yoldas.fold(1, 'Boz'));
    expect(ozet(c)).toContain('monsters/');
    expect(liste(yoldasEkle(CH, 'gamlet'))).toContain('savaşa: Gammatiny');
    expect(ozet(yoldasSec(c, null))).toContain(t().yoldas.fold(1, null));
    const dinlen = 'class="rest-fold';
    expect(liste(c)).not.toContain(dinlen);
    expect(liste(yoldasDurumYaz(c, 'y1', { hp: 3 }))).toContain(dinlen);
  });
  it('panel: ekleme araması ve tür çipleri bütün yoldaşları kapsar; satırda can, seçim, güç (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const Y = t().yoldas, m = panel(yoldasDurumYaz(yoldasEkle(yoldasEkle(CH, 'wolf'), 'gamlet'), 'y1', { hp: 4, bitkinlik: 1 }));
      expect(m).toContain(`${Y.turler.hayvan} 90`);
      expect(m).toContain(`${Y.turler.fuzyon} 50`);
      expect(m).toContain(`${Y.turler.tas} 20`);
      expect(m).toContain(`${Y.turler.dost} 1`);
      expect(m).toContain(`${Y.turler.hepsi} 161`);
      expect(m).toContain(Y.can(4, 11));
      expect(m).toContain(Y.bitkinlik(1));
      expect(m).toContain('Force Bulwark');
      expect(m).toContain(Y.gitmez);
      expect(m).toContain('data-testid="yoldas-ara"');
    }
    expect(yoldasGucu('wolf')).toBeNull();
    for (const id of ['alphlet', 'deltlet', 'gamlet', 'omeglet', 'sigmlet']) expect(yoldasGucu(id), id).toMatch(/^\S+.*: \S/);
  });
  it('YOLDAS-SIGMA: Gargantuan seçiminde dar harita notu; savaş başında bekleyen ve küçülen yoldaşın notu, jetonda rozet (TR ve EN)', () => {
    const d = { id: 'yol1', name: 'Hex', size: 'L', conditions: [], mapStatus: {}, yoldas: { no: 'y1' }, effects: [{ id: 'k109:size:yol1', k109: { sizeTo: 'L', darGiris: true } }] } as unknown as Combatant;
    const s = { status: 'active', round: 1, combatants: { yol1: d }, yoldasBekleyen: ['Gam'] } as unknown as BattleState;
    for (const [lang, sigmaz, bekler, dar] of [['tr', 'Dar haritalara sığmayabilir', 'Gam bu haritaya sığmıyor, bu savaşta bekliyor.', 'Hex: Dar yer: Large boyda girdi, Size Shift ile büyüyebilir.'],
      ['en', 'May not fit on narrow maps', 'Gam does not fit on this map and waits out this battle.', 'Hex: Tight space: entered at Large size, can grow with Size Shift.']] as const) {
      setLang(lang);
      expect(panel(yoldasEkle(CH, 'gammawyrm'))).toContain(sigmaz);
      expect(panel(yoldasEkle(CH, 'dragon-of-hexonia-a')).match(/yoldas-satir"[^]*?card-actions/)![0]).toContain(t().yoldas.darKuculur);
      expect(panel(yoldasEkle(CH, 'wolf')).match(/yoldas-satir"[^]*?card-actions/)![0]).not.toContain('yoldas-dar');
      const m = renderToStaticMarkup(<YoldasNotu state={s} />);
      expect(m).toContain(bekler);
      expect(m).toContain(dar);
      expect(statusIcons(d).find((x) => x.key === 'dar')?.title).toBe(dar.slice(5, -1));
    }
    expect(renderToStaticMarkup(<YoldasNotu state={{ ...s, round: 2 }} />)).toBe('');
  });
  it('ölü yoldaş nedeniyle yazar ve "Geri getir" var; oda üyesinde ekleme/çıkarma/geri getirme kapalı, seçim açık; savaşta hepsi kapalı', () => {
    const m = panel(olu);
    expect(m).toContain('Ogre');
    expect(m).toMatch(/data-testid="yoldas-getir"(?![^>]*disabled)/);
    const kilitli = panel(yoldasEkle(olu, 'gamlet'), { kilit: t().yoldas.oda(UYE.ad) });
    expect(kilitli).toContain(UYE.ad);
    expect(kilitli).not.toContain('data-testid="yoldas-ekle"');
    expect(kilitli).toMatch(/<button[^>]*data-testid="yoldas-getir"[^>]*disabled/);
    expect(kilitli).toMatch(/<button[^>]*data-testid="yoldas-cikar"[^>]*disabled/);
    expect(kilitli).toMatch(/<input type="radio"(?![^>]*disabled)/);
    expect(panel(yoldasEkle(CH, 'wolf'), { kapali: t().yoldas.savas })).not.toMatch(/<input type="radio"(?![^>]*disabled)/);
  });
  it('Game Master: yoldaş katında kopyanın yoldaşı açık; güçlü yoldaşta yalnız uyarı, başlatmayı engellemez', () => {
    const uye = (c: SavedCharacter): SavedCharacter => ({ ...c, uyelikler: [UYE] });
    const zayif = gm(uye(yoldasEkle(CH, 'wolf'))), guclu = gm(uye(yoldasEkle(CH, 'gammawyrm')));
    expect(zayif).toContain('data-testid="gm-yoldas"');
    expect(zayif).toContain('data-testid="yoldas-ekle"');
    expect(zayif).not.toContain('data-testid="yoldas-uyari"');
    expect(guclu).toContain('data-testid="yoldas-uyari"');
    // Parti satırında karakterin yanında: jeton ve ad, yoksa "+ Yoldaş".
    const dugme = (m: string) => /<button[^>]*data-testid="yoldas-dugme".*?<\/button>/.exec(m)![0];
    expect(dugme(zayif)).toContain('Wolf');
    expect(dugme(zayif)).toContain('monsters/');
    expect(dugme(guclu)).toContain('⚠');
    expect(dugme(gm(uye(CH)))).toContain(`+ ${t().yoldas.tek}`);
    const engel = (m: string) => /<small class="error">([^<]*)<\/small>/.exec(m)?.[1] ?? '';
    expect(engel(guclu)).toBe(engel(zayif));
  });
});
