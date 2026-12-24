/** Görev SAGLAMLIK PR-2: bozuk tek kayıt, dolu depo, okunamayan liste; oda, kampanya, Akın, keşif ve zar kayıtları. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { blankCharacter } from '../rules/builder';
import type { SavedCharacter } from '../rules/builder';
import { kampanyalariOku, kampanyalariYaz } from '../oda/kampanyaStore';
import { createRoom, loadRooms, saveRooms } from '../oda/store';
import { DEFAULT_KURALLAR } from '../oda/model';
import { AKIN_KEY, AKIN_SAVAS_KEY } from './akinKayit';
import { ayirAkin, loadAkin, loadAkinSavas } from './akinSave';
import { BOZUK, depoDinle, kilitli, sayfaGizlenince, yaz, yazilamayan } from './depo';
import { loadDiceStore, saveDiceStore } from './diceUnlock';
import { loadStore, saveStore } from './discovery';
import { KARAKTER_KEY, alanBirlestir, karakterleriAc, loadCharacters, saveCharacters, sekmeleriBirlestir } from './storage';
import { okunamayanlar, yenidenOku, yenidenYaz } from './yedek';

/** Tarayıcı deposu gibi: `sinir` karakterden fazlası yazılmaz. */
function sahteDepo() {
  const m = new Map<string, string>();
  const d = {
    m, sinir: Infinity, haber: 0,
    get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => {
      const toplam = [...m].reduce((n, [a, b]) => n + (a === k ? 0 : a.length + b.length), k.length + v.length);
      if (toplam > d.sinir) throw new DOMException('dolu', 'QuotaExceededError');
      m.set(k, v);
    },
    removeItem: (k: string) => { m.delete(k); }, clear: () => m.clear(),
  };
  return d;
}
let d: ReturnType<typeof sahteDepo>;
beforeEach(() => {
  d = sahteDepo(); vi.stubGlobal('localStorage', d); kilitli.clear();
  // Önceki testin modül durumu: tutulan öğeler ve oturumdaki liste.
  loadCharacters(); saveCharacters([]); d.m.clear(); yazilamayan.clear();
  depoDinle(() => { d.haber++; });
});
afterEach(() => { vi.unstubAllGlobals(); depoDinle(() => { /* */ }); });

const kisi = (id: string, name: string, ek: Partial<SavedCharacter> = {}): SavedCharacter => { const c = blankCharacter(id); return { ...c, ...ek, sheet: { ...c.sheet, name } }; };
const adlar = (l: SavedCharacter[]) => l.map((c) => c.sheet.name);
const ayrilan = () => [...d.m.keys()].filter((k) => k.startsWith(BOZUK));

describe('karakter listesi', () => {
  it('bozuk tek karakter ötekileri götürmez: ayrı anahtara taşınır, adıyla bildirilir, kaydedince de kaybolmaz', () => {
    const bozuk = { id: 'b', sheet: { name: 'Mora', classId: 5 } };
    d.m.set(KARAKTER_KEY, JSON.stringify([kisi('a', 'Kael'), bozuk, null, kisi('c', 'Bor')]));
    expect(adlar(loadCharacters())).toEqual(['Kael', 'Bor']);
    expect(okunamayanlar().map((o) => [o.anahtar, o.ad, JSON.parse(o.ham)]).sort()).toEqual([[KARAKTER_KEY, '?', null], [KARAKTER_KEY, 'Mora', bozuk]]);
    expect(d.haber).toBeGreaterThan(0);
    // İkinci okuma ve kayıt yeniden ayırmaz, okunanları bozmaz.
    saveCharacters(loadCharacters());
    expect(adlar(loadCharacters())).toEqual(['Kael', 'Bor']);
    expect(ayrilan()).toHaveLength(2);
  });

  it('beceri listesi olmayan çok eski kayıt okunur', () => {
    const { classSkills: _a, otherSkills: _b, ...eski } = kisi('a', 'Kael');
    d.m.set(KARAKTER_KEY, JSON.stringify([eski]));
    expect(loadCharacters()[0]).toMatchObject({ id: 'a', classSkills: [], otherSkills: [] });
    expect(ayrilan()).toEqual([]);
  });

  it('hiç okunamayan liste: ham metin olduğu gibi ayrılır, depo doluyken de', () => {
    const ham = `${JSON.stringify([kisi('a', 'Kael')]).slice(0, -20)}`;
    d.m.set(KARAKTER_KEY, ham);
    d.sinir = KARAKTER_KEY.length + ham.length + 200;
    expect(loadCharacters()).toEqual([]);
    expect(okunamayanlar()).toMatchObject([{ anahtar: KARAKTER_KEY, ad: '', ham }]);
    expect(d.m.has(KARAKTER_KEY)).toBe(false);
  });

  it('hiç okunamayan ve ayrılamayan listenin üstüne yazılmaz; yer açılınca ayrılır ve yeni liste yazılır', () => {
    const ham = '[{"id":"a"';
    d.m.set(KARAKTER_KEY, ham);
    d.sinir = KARAKTER_KEY.length + ham.length;
    loadCharacters();
    saveCharacters([kisi('y', 'Yeni')]);
    expect(d.m.get(KARAKTER_KEY)).toBe(ham);
    expect(yazilamayan.has(KARAKTER_KEY)).toBe(true);
    d.sinir = Infinity;
    expect(yenidenYaz()).toBe(true);
    expect(okunamayanlar()[0]?.ham).toBe(ham);
    expect(adlar(loadCharacters())).toEqual(['Yeni']);
  });

  it('ayrılamayan bozuk karakter her kayıtta listenin sonunda durur', () => {
    const bozuk = { id: 'b', sheet: 5 };
    d.m.set(KARAKTER_KEY, JSON.stringify([kisi('a', 'Kael'), bozuk]));
    const yazAsil = d.setItem;
    d.setItem = (k, v) => { if (k.startsWith(BOZUK)) throw new DOMException('dolu', 'QuotaExceededError'); yazAsil(k, v); };
    const l = loadCharacters();
    expect(adlar(l)).toEqual(['Kael']);
    saveCharacters([{ ...l[0]!, kadro: 'yedek' }]);
    expect(JSON.parse(d.m.get(KARAKTER_KEY)!)).toMatchObject([{ id: 'a', kadro: 'yedek' }, bozuk]);
  });

  it('dolu depo: eski kayıt durur, yeni hâl bellekte ve bildirilir; yer açılınca yazılır', () => {
    saveCharacters([kisi('a', 'Kael')]);
    const eski = d.m.get(KARAKTER_KEY);
    d.sinir = 10;
    d.haber = 0;
    saveCharacters([kisi('a', 'Kael'), kisi('b', 'Bor')]);
    expect(d.m.get(KARAKTER_KEY)).toBe(eski);
    expect(d.haber).toBe(1);
    expect(adlar(JSON.parse(yazilamayan.get(KARAKTER_KEY)!))).toEqual(['Kael', 'Bor']);
    d.sinir = Infinity;
    expect(yenidenYaz()).toBe(true);
    expect(adlar(loadCharacters())).toEqual(['Kael', 'Bor']);
    expect(yazilamayan.size).toBe(0);
  });

  it('okunamayan karakter "Yeniden dene" ile yerine döner; yine okunamıyorsa ayrı kalır', async () => {
    d.m.set(KARAKTER_KEY, JSON.stringify([kisi('a', 'Kael'), { id: 'b', sheet: 5 }]));
    loadCharacters();
    const [o] = okunamayanlar();
    expect(await yenidenOku(o!)).toBe(false);
    expect(okunamayanlar()).toHaveLength(1);
    // Yeni sürüm okuyabiliyor (burada: kayıt düzeltildi).
    expect(await yenidenOku({ ...o!, ham: JSON.stringify(kisi('b', 'Bor')) })).toBe(true);
    expect(adlar(loadCharacters())).toEqual(['Kael', 'Bor']);
    expect(okunamayanlar()).toEqual([]);
  });
});

describe('sayfa ve depo izni', () => {
  it('sayfa gizlenince ve kapanınca bir kez haber gelir; görünür olunca gelmez, bırakınca kesilir', () => {
    const belge = Object.assign(new EventTarget(), { visibilityState: 'visible' }), pencere = new EventTarget();
    vi.stubGlobal('document', belge);
    vi.stubGlobal('addEventListener', pencere.addEventListener.bind(pencere));
    vi.stubGlobal('removeEventListener', pencere.removeEventListener.bind(pencere));
    const fn = vi.fn(), birak = sayfaGizlenince(fn);
    belge.dispatchEvent(new Event('visibilitychange'));
    expect(fn).toHaveBeenCalledTimes(0);
    belge.visibilityState = 'hidden';
    belge.dispatchEvent(new Event('visibilitychange'));
    pencere.dispatchEvent(new Event('pagehide'));
    expect(fn).toHaveBeenCalledTimes(2);
    birak();
    belge.dispatchEvent(new Event('visibilitychange'));
    pencere.dispatchEvent(new Event('pagehide'));
    expect(fn).toHaveBeenCalledTimes(2);
  });
  it('ilk karakter kaydında kalıcı depo bir kez istenir; dokunuştan önce ve boş listede istenmez', async () => {
    const persist = vi.fn(async () => true), etkin = { hasBeenActive: false };
    vi.stubGlobal('navigator', { storage: { persist, persisted: async () => false }, userActivation: etkin });
    saveCharacters([kisi('a', 'Kael')]);
    etkin.hasBeenActive = true;
    saveCharacters([]);
    await Promise.resolve();
    expect(persist).not.toHaveBeenCalled();
    saveCharacters([kisi('a', 'Kael')]);
    saveCharacters([kisi('b', 'Bor')]);
    await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));
  });
});

describe('birden çok sekme', () => {
  const digerSekme = (l: SavedCharacter[]) => d.m.set(KARAKTER_KEY, JSON.stringify(l));
  it('başka sekmenin eklediği, sildiği ve değiştirdiği korunur; bu sekmenin değişikliği de', () => {
    digerSekme([kisi('a', 'Kael'), kisi('b', 'Bor'), kisi('c', 'Rook'), kisi('e', 'Eski')]);
    const bu = karakterleriAc();
    expect(sekmeleriBirlestir(bu)).toBe(bu);
    const [a, b, c, e] = bu as [SavedCharacter, SavedCharacter, SavedCharacter, SavedCharacter];
    // Öteki sekme: Kael'in canı, Rook silindi, Yeni eklendi.
    digerSekme([{ ...a, status: { hp: 3 } as SavedCharacter['status'] }, b, e, kisi('d', 'Yeni')]);
    // Bu sekme (eski listeyle): Kael'in zarı, Bor yedekte, Eski silindi.
    const son = sekmeleriBirlestir([{ ...a, zar: 'klasik' }, { ...b, kadro: 'yedek' }, c]);
    expect(adlar(son)).toEqual(['Kael', 'Bor', 'Yeni']);
    expect(son[0]).toMatchObject({ zar: 'klasik', status: { hp: 3 } });
    expect(son[1]).toMatchObject({ kadro: 'yedek' });
    saveCharacters(son);
    expect(sekmeleriBirlestir(son)).toBe(son);
  });
  it('öteki sekmede silinen ama burada değişen karakter kalır; depo boşaltıldıysa bu sekmenin listesi geçerli', () => {
    digerSekme([kisi('a', 'Kael'), kisi('b', 'Bor')]);
    const [a, b] = karakterleriAc() as [SavedCharacter, SavedCharacter];
    digerSekme([b]);
    expect(adlar(sekmeleriBirlestir([{ ...a, zar: 'klasik' }, b]))).toEqual(['Bor', 'Kael']);
    d.m.delete(KARAKTER_KEY);
    const bu = [a];
    expect(sekmeleriBirlestir(bu)).toBe(bu);
  });
  it('sihirbaz açıkken savaş sonucu yazıldıysa yalnız sihirbazda değişen alan yazılır', () => {
    const ilk = kisi('a', 'Kael', { status: { hp: 20 } as SavedCharacter['status'] });
    const simdi = { ...ilk, status: { hp: 4 } as SavedCharacter['status'] };
    expect(alanBirlestir(ilk, { ...ilk, sheet: { ...ilk.sheet, name: 'Kael II' } }, simdi)).toMatchObject({ sheet: { name: 'Kael II' }, status: { hp: 4 } });
    const { status: _s, ...canSiz } = ilk;
    expect(alanBirlestir<SavedCharacter>(ilk, canSiz, { ...simdi, zar: 'irk' })).not.toHaveProperty('status');
  });
});

describe('öteki kayıtlar', () => {
  it('oda: okunamayan oda ve düşen karakter kopyası ayrılır, ötekiler kalır', () => {
    const { list } = createRoom([], 'Perşembe', DEFAULT_KURALLAR);
    saveRooms(list);
    const f = JSON.parse(d.m.get('rpg-battle-oda')!) as { surum: number; odalar: unknown[] };
    f.odalar = [{ ...(f.odalar[0] as object), cevrimici: [{ karakterId: 'x' }] }, { ad: 'Cuma', parti: 3 }];
    d.m.set('rpg-battle-oda', JSON.stringify(f));
    expect(loadRooms().map((o) => o.ad)).toEqual(['Perşembe']);
    expect(okunamayanlar().map((o) => o.ad).sort()).toEqual(['Cuma', 'Perşembe']);
    expect(loadRooms()).toHaveLength(1);
    expect(ayrilan()).toHaveLength(2);
  });
  it('oda: depo doluyken art arda iki değişiklik de kalır, yer açılınca ikisi birden yazılır', () => {
    const { list, room } = createRoom([], 'Perşembe', DEFAULT_KURALLAR);
    saveRooms(list);
    d.sinir = 10;
    saveRooms(createRoom(loadRooms(), 'Cuma', DEFAULT_KURALLAR).list);
    saveRooms(loadRooms().map((o) => (o.id === room.id ? { ...o, ad: 'Salı' } : o)));
    expect(loadRooms().map((o) => o.ad).sort()).toEqual(['Cuma', 'Salı']);
    d.sinir = Infinity;
    expect(yenidenYaz()).toBe(true);
    expect(loadRooms().map((o) => o.ad).sort()).toEqual(['Cuma', 'Salı']);
  });
  it('kampanya: okunamayan kampanya ve düşen not ayrılır', () => {
    const id = 'a'.repeat(32), id2 = 'b'.repeat(32);
    d.m.set('rpg-battle-kampanya', JSON.stringify({ surum: 1, kampanyalar: [{ id, odaId: 'o', ad: 'Kuzey', notlar: [{ bozuk: 1 }] }, { id: id2, ad: 'Odasız' }] }));
    const l = kampanyalariOku();
    expect(l.map((k) => k.ad)).toEqual(['Kuzey']);
    expect(okunamayanlar().map((o) => o.ad).sort()).toEqual(['Kuzey', 'Odasız']);
    kampanyalariYaz(l);
    expect(kampanyalariOku()).toEqual(l);
    expect(ayrilan()).toHaveLength(2);
  });
  it('Akın: okunamayan savaş ayrılır (durak yeni savaşla başlar); okunamayan koşu yeni koşuya kadar yerinde durur', () => {
    d.m.set(AKIN_KEY, '{"version":99}');
    d.m.set(AKIN_SAVAS_KEY, '{bozuk');
    expect(loadAkin()).toBe('bozuk');
    expect(d.m.has(AKIN_KEY)).toBe(true);
    expect(loadAkinSavas()).toBeNull();
    ayirAkin();
    expect(d.m.has(AKIN_KEY)).toBe(false);
    expect(okunamayanlar().map((o) => [o.anahtar, o.ham]).sort()).toEqual([[AKIN_KEY, '{"version":99}'], [AKIN_SAVAS_KEY, '{bozuk']].sort());
  });
  it('keşif ve zar: bozuk dosya ayrılır; bozuk profil ötekini götürmez', () => {
    d.m.set('rpg-battle-kesif', 'x{');
    expect(loadStore().profil).toBe('varsayilan');
    saveStore(loadStore());
    d.m.set('rpg-battle-zar-acilanlar', JSON.stringify({ hepsiAcik: true, profiller: { varsayilan: { acilan: {}, secim: { k: 'klasik' }, yeni: [] }, eski: 7 } }));
    expect(loadDiceStore().profiller.varsayilan?.secim).toEqual({ k: 'klasik' });
    saveDiceStore(loadDiceStore());
    expect(okunamayanlar().map((o) => o.anahtar).sort()).toEqual(['rpg-battle-kesif', 'rpg-battle-zar-acilanlar']);
    expect(ayrilan()).toHaveLength(2);
  });
  it('yazma: depo hiç yoksa da bildirilir', () => {
    expect(yaz('rpg-battle-x', '1', null)).toBe(false);
    expect(yazilamayan.get('rpg-battle-x')).toBe('1');
  });
});
