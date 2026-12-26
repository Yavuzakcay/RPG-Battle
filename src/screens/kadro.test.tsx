/** Görev KADRO-YEDEK: karakter listesinin üç sekmesi, kilitler (oda, savaş), ölü kâğıt, Game Master kadro katı, parti seçiminde yalnız Aktif. */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MAX_PARTY, MAX_ROSTER } from '../app/limits';
import { SAVE_KEY, SAVE_VERSION, savedBattleActive } from '../app/saveKey';
import { setLang, t } from '../i18n';
import { newRoom } from '../oda/model';
import { addOnlineCopy, joinRoom, saveRooms } from '../oda/store';
import type { SavedCharacter } from '../rules/builder';
import { fullStatus } from '../rules/characterRest';
import { kadroYaz, oldur, type KadroDurumu } from '../rules/kadro';
import { GmScreen, KadroPanel } from './GmScreen';
import { JourneyScreen } from './JourneyScreen';
import { OdaKatil } from './OdaScreens';
import { PlayerScreen } from './PlayerScreen';
import { SeruvenScreen } from './SeruvenScreen';
import { SheetView } from './sheet/SheetView';
import { demoCharacters } from './fixtures';

const T = '2026-12-24T10:00:00.000Z';
const [mira, bor] = demoCharacters() as [SavedCharacter, SavedCharacter];
const ad = (c: SavedCharacter, name: string, ek: Partial<SavedCharacter> = {}): SavedCharacter => ({ ...c, id: name, sheet: { ...c.sheet, name }, ...ek });
const AKTIF = ad(mira, 'Aylin');
const YEDEK = ad(bor, 'Yaman', { kadro: 'yedek' });
const OLU = oldur(ad(bor, 'Orhan'), fullStatus(bor.sheet), { zaman: T, neden: 'savas', harita: 'col', tur: 4, kim: 'Ork', neyle: 'Greataxe' });
const UYE = { oda: 'o1', no: 'a'.repeat(32), ad: 'Ejder Masası' };
const ciz = (list: SavedCharacter[], sekme: KadroDurumu = 'aktif') => renderToStaticMarkup(
  <PlayerScreen characters={list} sekme={sekme} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} onUpdate={() => {}} onNotes={() => {}} onSheet={() => {}} onKadro={() => {}} />).replaceAll('&#x27;', "'");
const dugme = (m: string, id: string) => new RegExp(`<button[^>]*data-testid="${id}"[^>]*>`).exec(m)?.[0] ?? '';
const depo = (ilk: Record<string, string> = {}) => { const m = new Map(Object.entries(ilk)); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); return m; };
const kayit = (...tur: string[]) => JSON.stringify({ version: SAVE_VERSION, events: [{ type: 'battle_started' }, ...tur.map((type) => ({ type }))] });

beforeAll(() => { setLang('tr'); });
afterEach(() => { setLang('tr'); vi.unstubAllGlobals(); });

describe('KADRO-YEDEK karakter listesi', () => {
  it('üç sekme: her durum kendi sekmesinde, sayılarıyla; eski kayıt Aktif', () => {
    const list = [AKTIF, YEDEK, OLU];
    for (const [sekme, var_, yok] of [['aktif', 'Aylin', ['Yaman', 'Orhan']], ['yedek', 'Yaman', ['Aylin', 'Orhan']], ['olu', 'Orhan', ['Aylin', 'Yaman']]] as const) {
      const m = ciz(list, sekme);
      expect(m).toContain(var_);
      for (const x of yok) expect(m).not.toContain(x);
      expect(m).toMatch(new RegExp(`aria-selected="true" data-testid="kadro-sekme-${sekme}"`));
    }
    expect(ciz(list)).toContain(`Aktif 1/${MAX_PARTY} · kayıt 3/${MAX_ROSTER}`);
    expect(ciz([OLU])).toContain(t().player.kadro.empty.aktif);
  });
  it('Aktif: Yedeğe al; Yedek: Kadroya al (yer yoksa kapalı); kadro dolu olsa da yeni karakter açık, 30 kayıtta kapalı', () => {
    expect(dugme(ciz([AKTIF]), 'kadro-ver')).not.toContain('disabled');
    expect(dugme(ciz([AKTIF, YEDEK], 'yedek'), 'kadro-al')).not.toContain('disabled');
    const dolu = [...Array.from({ length: MAX_PARTY }, (_, i) => ad(bor, `A${i}`)), YEDEK];
    expect(dugme(ciz(dolu, 'yedek'), 'kadro-al')).toContain('disabled');
    expect(ciz(dolu)).toContain(t().player.kadro.yeniYedek);
    expect(ciz(dolu)).toContain(`<button>${t().player.newCharacter}`);
    const otuz = [AKTIF, ...Array.from({ length: MAX_ROSTER - 1 }, (_, i) => ad(bor, `Y${i}`, { kadro: 'yedek' }))];
    expect(ciz(otuz)).toContain(`<button disabled="">${t().player.newCharacter}`);
  });
  it('Ölü: kâğıt salt okunur (düzenleme, not, dinlenme yok), ne zaman ve nasıl öldüğü yazar, Geri getir ve onaylı silme var (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const L = t(), m = ciz([OLU], 'olu');
      expect(m).toContain(L.player.kadro.olduren('Ork', 'Greataxe'));
      expect(m).toContain(L.player.kadro.tur(4));
      expect(m).toContain('2026');
      expect(m).toContain(lang === 'tr' ? 'Çöl' : 'Desert');
      expect(m).not.toContain(`>${L.common.edit}<`);
      expect(m).not.toContain(L.story.notes);
      expect(m).not.toContain('rest-fold');
      expect(m).toContain(`>${L.common.delete}<`);
      expect(dugme(m, 'kadro-getir')).not.toContain('disabled');
      expect(renderToStaticMarkup(<SheetView c={OLU} />)).toContain(L.player.kadro.olduren('Ork', 'Greataxe'));
    }
    setLang('tr');
    // Eski kayıttaki ölü: bilinmiyor.
    expect(ciz([{ ...AKTIF, status: { ...fullStatus(mira.sheet), dead: true } }], 'olu')).toContain(t().player.kadro.olumYok);
  });
  it('odadayken üç işlem de kapalı ve oda yazar; odasızda açık', () => {
    for (const [c, sekme, id] of [[AKTIF, 'aktif', 'kadro-ver'], [YEDEK, 'yedek', 'kadro-al'], [OLU, 'olu', 'kadro-getir']] as const) {
      const m = ciz([{ ...c, uyelikler: [UYE] }], sekme);
      expect(dugme(m, id)).toContain('disabled');
      expect(m).toContain('Ejder Masası');
      expect(dugme(ciz([c], sekme), id)).not.toContain('disabled');
    }
  });
  it('savaş sürerken kapalı: bitmemiş kayıtlı savaş; biten ya da açılamayan kayıt kapatmaz', () => {
    depo({ [SAVE_KEY]: kayit('turn_ended') });
    expect(savedBattleActive()).toBe(true);
    const m = ciz([AKTIF]);
    expect(dugme(m, 'kadro-ver')).toContain('disabled');
    expect(m).toContain('data-testid="kadro-savas-birak"');
    depo({ [SAVE_KEY]: kayit('turn_ended', 'battle_finished') });
    expect(savedBattleActive()).toBe(false);
    expect(dugme(ciz([AKTIF]), 'kadro-ver')).not.toContain('disabled');
    depo({ [SAVE_KEY]: '{bozuk' });
    expect(savedBattleActive()).toBe(false);
    depo();
    expect(savedBattleActive()).toBe(false);
  });
});

describe('KADRO-YEDEK Game Master', () => {
  const panel = (list: SavedCharacter[], kopyalar: string[] = [], kilitli = false) => renderToStaticMarkup(<KadroPanel characters={list} kopyalar={new Set(kopyalar)} kilitli={kilitli} onIslem={() => {}} />);
  it('kopyanın durumu odadayken de açık; bu cihazın başka odadaki karakteri ve savaşta hepsi kapalı', () => {
    const uye = (c: SavedCharacter): SavedCharacter => ({ ...c, uyelikler: [UYE] });
    expect(dugme(panel([uye(OLU)], ['Orhan']), 'gm-kadro-getir')).not.toContain('disabled');
    expect(dugme(panel([uye(OLU)]), 'gm-kadro-getir')).toContain('disabled');
    expect(dugme(panel([uye(OLU)], ['Orhan'], true), 'gm-kadro-getir')).toContain('disabled');
    expect(panel([AKTIF, YEDEK, OLU])).toContain(t().player.kadro.gm(1, 1));
  });
  it('parti seçiminde yalnız Aktif karakterler (Hızlı savaş, yerel oda, Yolculuk, Serüven)', () => {
    const list = [AKTIF, YEDEK, OLU];
    const cipler = (m: string) => [...m.matchAll(/data-testid="party-chip"[\s\S]*?<\/label>/g)].map((x) => x[0]).join('');
    const gm = renderToStaticMarkup(<GmScreen characters={list} onStart={() => {}} onBack={() => {}} />);
    expect(cipler(gm)).toContain('Aylin');
    expect(cipler(gm)).not.toContain('Yaman');
    expect(cipler(gm)).not.toContain('Orhan');
    depo();
    for (const m of [renderToStaticMarkup(<JourneyScreen characters={list} onBack={() => {}} onBattle={() => {}} />), renderToStaticMarkup(<SeruvenScreen characters={list} onBack={() => {}} onBattle={() => {}} />)]) {
      expect(m).toContain('Aylin');
      expect(m).not.toContain('Yaman');
      expect(m).not.toContain('Orhan');
    }
    // Partide kalmış ölü ve yedek kimlikler yer tutmaz: Aylin hâlâ eklenebilir.
    const dolu = ['Yaman', 'Orhan', 'x1', 'x2', 'x3', 'x4'].reduce(joinRoom, newRoom('o', 'Masa', T));
    saveRooms([dolu]);
    const katil = renderToStaticMarkup(<OdaKatil characters={list} roomId="o" onBack={() => {}} />);
    expect(katil).toContain('Aylin');
    expect(katil).not.toContain('Yaman');
    expect(katil).toContain(`<button type="button" class="cta">${t().oda.joinAdd}`);
  });
  it('odadaki Yedek ve Ölü kopya kadro katında görünür, partide görünmez; Ölü Alignment panelinde yok', () => {
    let o = newRoom('o', 'Masa', T);
    for (const c of [AKTIF, YEDEK, OLU]) o = addOnlineCopy(o, { karakterId: c.id, istemciId: 'p', kopya: c, kopyaZamani: T });
    const m = renderToStaticMarkup(<GmScreen characters={o.cevrimici.map((g) => g.kopya)} room={o} onRoomChange={() => {}} onUpdateCharacters={() => {}} onStart={() => {}} onBack={() => {}} />);
    const kat = /<details class="gm-kadro"[\s\S]*?<\/details>/.exec(m)?.[0] ?? '';
    for (const x of ['Aylin', 'Yaman', 'Orhan']) expect(kat).toContain(x);
    expect(kat).toContain(t().player.kadro.kopya);
    expect(o.parti).toEqual(['Aylin']);
    expect(kadroYaz(YEDEK, false)).not.toHaveProperty('kadro');
  });
});
