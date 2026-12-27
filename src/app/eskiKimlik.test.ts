/** Görev EJDER-ADLARI eki: iç kimliği değişen zar temaları ve dünya haritası yerleri; eski kayıtta kimse zarını ya da konumunu kaybetmez. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import eski from '../../data/eski-kimlik.json';
import gorseller from '../../data/zar-gorselleri.json';
import etiketler from '../../data/harita/etiketler.json';
import { blankCharacter, type SavedCharacter } from '../rules/builder';
import { executeSeruven, type SeruvenCommand, type SeruvenEvent, type SeruvenState } from '../journey/seruven';
import { exportCharacter, parseCharacterFile } from '../screens/sheet/io';
import { loadRooms, saveRooms, addOnlineCopy } from '../oda/store';
import { newRoom } from '../oda/model';
import { partyAt } from '../sim/balance';
import { hubById } from '../world/walk';
import { openHubs, partyPos } from '../world/roam';
import { AKIN_KEY } from './akinKayit';
import { savedChoice, resolveDice } from './diceOwn';
import { choiceOf, emptyStore, isUnlocked, loadDiceStore, pendingNotices, setChoice, unlock } from './diceUnlock';
import { kimlikleriYenile, yeniKimlik } from './eskiKimlik';
import { JOURNEY_KEY } from './journeySave';
import { loadSeruven, saveSeruven } from './seruvenSave';
import { KARAKTER_KEY, loadCharacters } from './storage';

const ZAR = Object.entries(eski.zar), YER = Object.entries(eski.yer);
const TERS = Object.fromEntries([...ZAR, ...YER].map(([e, y]) => [y, e]));
/** Bugünkü kaydı eski uygulamanın yazdığı hâle çevirir. */
const eskit = (json: string) => json.replace(/"([a-z_-]+)"/g, (t, id: string) => (TERS[id] ? `"${TERS[id]}"` : t));

let m: Map<string, string>;
beforeEach(() => {
  m = new Map();
  vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); }, key: () => null, length: 0, clear: () => m.clear() });
});
afterEach(() => vi.unstubAllGlobals());

describe('eski kimlik eşlemesi', () => {
  it('eski kimlik veride yok, yenisi var; yalnız tam kimlik çevrilir', () => {
    const temalar = gorseller.themes.map((t) => t.id);
    for (const [e, y] of ZAR) { expect(temalar).toContain(y); expect(temalar).not.toContain(e); expect(yeniKimlik(e)).toBe(y); }
    const yerler = [...etiketler.etiketler.map((x) => x.id)];
    for (const [e, y] of YER) { expect(hubById(y) !== undefined || yerler.includes(y), y).toBe(true); expect(hubById(e)).toBeUndefined(); expect(yerler).not.toContain(e); }
    const [e, y] = ZAR[0]!;
    expect(kimlikleriYenile(JSON.stringify({ a: e, [e]: 2, b: `${e} notu`, c: `x${e}` }))).toBe(JSON.stringify({ a: y, [y]: 2, b: `${e} notu`, c: `x${e}` }));
    expect(yeniKimlik('constructor')).toBe('constructor');
  });

  it('açılmış, seçili ve bildirimi bekleyen zarlar yeni kimlikle durur', () => {
    const yeniler = ZAR.map(([, y]) => y);
    const s = setChoice(unlock(emptyStore(), yeniler).store, 'k1', yeniler[1]!);
    m.set('rpg-battle-zar-acilanlar', eskit(JSON.stringify(s)));
    expect(m.get('rpg-battle-zar-acilanlar')).toContain(ZAR[1]![0]);
    const okunan = loadDiceStore();
    expect(okunan).toEqual(s);
    for (const y of yeniler) expect(isUnlocked(okunan, y)).toBe(true);
    expect(choiceOf(okunan, 'k1')).toBe(yeniler[1]);
    expect(pendingNotices(okunan)).toEqual(yeniler);
  });

  it('karakterin seçili zarı: cihaz kaydı, karakter dosyası, oda kopyası ve ağdan gelen kopya', () => {
    const [e, y] = ZAR[2]!, store = unlock(emptyStore(), [y]).store;
    const c: SavedCharacter = { ...blankCharacter('k1'), zar: y };
    m.set(KARAKTER_KEY, eskit(JSON.stringify([c])));
    expect(m.get(KARAKTER_KEY)).toContain(e);
    expect(loadCharacters().map((x) => x.zar)).toEqual([y]);

    const dosya = parseCharacterFile(eskit(exportCharacter({ ...c, sheet: { ...c.sheet, name: 'Mara' } })));
    expect(dosya.ok && dosya.character.zar).toBe(y);

    saveRooms([addOnlineCopy(newRoom('o1', 'Oda', '2026-01-01T00:00:00.000Z'), { karakterId: c.id, istemciId: 'i1', kopya: c, kopyaZamani: '', rev: 0 } as never)]);
    m.set('rpg-battle-oda', eskit(m.get('rpg-battle-oda')!));
    expect(m.get('rpg-battle-oda')).toContain(e);
    expect(loadRooms()[0]!.cevrimici.map((g) => g.kopya.zar)).toEqual([y]);

    // Eski sayfası açık oyuncudan gelen karakter kayıttan geçmez.
    expect(savedChoice({ id: 'k1', zar: e }, store)).toBe(y);
    expect(resolveDice({ ...c, zar: e }, store)).toBe(y);
  });

  it('Akın kaydındaki açılan zar çevrilir', () => {
    const [e, y] = ZAR[0]!;
    expect(JSON.parse(kimlikleriYenile(JSON.stringify({ [AKIN_KEY]: { ek: { zar: e } } })))).toEqual({ [AKIN_KEY]: { ek: { zar: y } } });
  });

  it('Serüven: konum, açılmış merkezler ve olay günlüğü yeni kimlikle aynı duruma oynar', () => {
    const events: SeruvenEvent[] = [];
    let s: SeruvenState | null = null;
    const run = (c: SeruvenCommand) => { const r = executeSeruven(s, c); if (!r.ok) throw new Error(r.error); events.push(...r.events); s = r.state; return r.state; };
    run({ type: 'start', id: 'g', seed: 7, toggles: { irkBaslangic: false, karsilasmaYok: true }, party: partyAt(3).map((sh, i) => ({ id: `p${i}`, name: sh.name, sheet: sh })) });
    const y = YER[0]![1], son = run({ type: 'world_walk', to: hubById(y)!.px });
    expect(openHubs(son)).toContain(y);
    saveSeruven(events);
    m.set(JOURNEY_KEY, eskit(m.get(JOURNEY_KEY)!));
    expect(m.get(JOURNEY_KEY)).toContain(Object.keys(eski.yer)[0]);
    const { state } = loadSeruven();
    expect(state).toEqual(JSON.parse(JSON.stringify(son)));
    expect(openHubs(state!)).toContain(y);
    expect(partyPos(state!)).toEqual(partyPos(son));
  });
});
