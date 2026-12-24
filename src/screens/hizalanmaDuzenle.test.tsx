/** HIZALANMA-DUZENLE: kayıtlı karakterde serbest kaydırıcılar; odaya üyeyken kilit, atılınca açılır; elle düzenleme Moral'e dokunmaz, günlüğü korur. */
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { alignmentEditable, Builder, withAlignment } from './Builder';
import { newCharacter, type SavedCharacter } from '../rules/builder';
import { withSuggestions } from './builderDefaults';
import { addEvent, ALIGN_EVENTS, axesOf, labelOf, migrateAlignment, newAlignmentAt, setPurified, startContributions, startValue, toggleUndo, type Alignment } from '../rules/alignment';
import { manualEdit, setAxis, squareAxes, suggestedStart } from '../rules/alignmentShift';
import { applyAlignAct } from '../rules/alignmentMoral';
import { createRoom, saveRooms } from '../oda/store';
import { normalizeRoom, type Oda } from '../oda/model';
import { loadCharacters, saveCharacters } from '../app/storage';
import { AlignmentPanel } from '../ui/gm/AlignmentPanel';
import { canliYaziciAyarla, karakterlerKaydedildi, uyelikKoru } from '../oda/canliKarakter';
import { demoCharacters } from './fixtures';
import { globalRules } from './OdaScreens';
import { atildiMi, cevrimiciAc, cevrimiciKapat, hostOdaGuncelle, istemciAyril, kodlaKatil } from './odaCanli';
import { addImported } from './sheet/io';
import { setLang, t } from '../i18n';

const T = '2026-12-24T10:00:00.000Z';
const fresh = () => withSuggestions(newCharacter('hd'));
const kaynak = startValue(startContributions(fresh().sheet));
const kayitli = (h: Alignment = suggestedStart(kaynak)): SavedCharacter => ({ ...fresh(), hizalanma: h });
const draw = (c: SavedCharacter, gmCopy = false) => { const h = renderToStaticMarkup(<Builder initial={c} gmCopy={gmCopy} step={'summary' as never} onSave={() => {}} onCancel={() => {}} />); return h.slice(h.indexOf('class="align-step"')); };
const sliders = (h: string) => [...h.matchAll(/<input type="range"[^>]*class="align-range"/g)].length;
const UYE = { oda: 'o1', no: 'a'.repeat(32), ad: 'Ejder Masası' };
afterEach(() => { setLang('tr'); vi.unstubAllGlobals(); });
const depo = () => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); };

describe('HIZALANMA-DUZENLE oluşturucu', () => {
  it('odasız kayıtlı karakter düzenlenir, üyeyken kilitli, Game Master kopyada her zaman (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const H = t().view.hizalanma;
      const acik = draw(kayitli());
      expect(sliders(acik)).toBe(12);
      expect(acik).toContain(H.backAuto);
      const kilit = draw({ ...kayitli(), uyelikler: [UYE] });
      expect(sliders(kilit)).toBe(0);
      expect(kilit).toContain('align-locked');
      expect(kilit).toContain('Ejder Masası');
      expect(sliders(draw({ ...kayitli(), uyelikler: [UYE] }, true))).toBe(12);
      // Hizalanması hiç yazılmamış üye karakter de seçemez.
      expect(sliders(draw({ ...fresh(), uyelikler: [UYE] }))).toBe(0);
    }
  });

  it('birden çok odanın üyesi: ekranda bütün odalar yazar; Game Master panelinde kendi açtığı oda öbür odanın kilidini açmaz (TR ve EN)', () => {
    const iki = { ...kayitli(), uyelikler: [UYE, { oda: 'o2', no: 'b'.repeat(32), ad: 'İkinci Masa' }] };
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const h = draw(iki);
      expect(sliders(h)).toBe(0);
      expect(h).toContain('Ejder Masası');
      expect(h).toContain('İkinci Masa');
    }
    depo();
    const { list, room } = createRoom([], 'Benim', globalRules(), T, 'Ayşe');
    saveRooms(list);
    const panel = (c: SavedCharacter) => renderToStaticMarkup(<AlignmentPanel characters={[c]} onUpdate={() => {}} />);
    const benim = { oda: room.id, no: 'c'.repeat(32), ad: 'Benim' };
    expect(panel({ ...kayitli(), uyelikler: [benim] })).not.toContain('align-locked');
    const kilit = panel({ ...kayitli(), uyelikler: [UYE, benim] });
    expect(kilit).toContain('align-locked');
    expect(kilit).toContain('Ejder Masası');
  });

  it('eski kayıttaki tek üyelik yüklenince listeye döner (karakter deposu, dosya, oda kaydı)', () => {
    depo();
    const eski = { ...kayitli(), uyelik: UYE };
    saveCharacters([eski as SavedCharacter]);
    const [c] = loadCharacters();
    expect(c).not.toHaveProperty('uyelik');
    expect(c!.uyelikler).toEqual([UYE]);
    expect(alignmentEditable(c!, false)).toBe(false);
    const { room } = createRoom([], 'Masa', globalRules(), T, 'Ayşe');
    const oda = normalizeRoom(JSON.parse(JSON.stringify({ ...room, cevrimici: [{ karakterId: eski.id, istemciId: 'p', kopya: eski, kopyaZamani: T }] })));
    expect(oda!.cevrimici[0]!.kopya.uyelikler).toEqual([UYE]);
  });

  it('eski ±50 kaydı da düzenlenir; öneriye dönülür', () => {
    const eski = { duzen: 20, iyilik: -10, baslangic: { duzen: 20, iyilik: -10 }, baslangicTuru: 'otomatik', gunluk: [] } as Alignment;
    const c = kayitli(eski), asil = migrateAlignment(eski);
    expect(sliders(draw(c))).toBe(12);
    const son = withAlignment({ ...c, hizalanma: manualEdit(asil, kaynak.eksenler, '', '') }, c).hizalanma!;
    expect(axesOf(son)).toEqual(kaynak.eksenler);
  });

  it('elle düzenleme: Moral ve durum aynı, günlük korunur ve "elle" satırı düşer; geri al değerleri doğru kaydırır', () => {
    let a = suggestedStart(kaynak);
    for (const e of ALIGN_EVENTS.slice(0, 3)) a = addEvent(a, e.id, 'gm', T);
    const c: SavedCharacter = { ...kayitli(a), status: { moral: 2 } as SavedCharacter['status'] };
    const hedef = setAxis(setAxis(axesOf(a), 'cesaret', -100), 'yonetim', 100);
    const son = withAlignment({ ...c, hizalanma: manualEdit(a, hedef, '', '') }, c);
    expect(son.status).toBe(c.status);
    const h = son.hizalanma!;
    expect(axesOf(h)).toEqual(hedef);
    expect(h.gunluk.slice(0, -1)).toEqual(a.gunluk);
    expect(h.gunluk.at(-1)).toMatchObject({ tur: 'elle', kim: 'oyuncu' });
    expect(h.gunluk.at(-1)!.moral).toBeUndefined();
    expect(h.vicdan).toEqual(a.vicdan);
    const g = toggleUndo(h, a.gunluk[0]!.id);
    expect(g.gunluk).toHaveLength(h.gunluk.length);
    // Kilitliyken (üye) taslaktaki düzenleme yazılmaz.
    const uye = { ...c, uyelikler: [UYE] };
    expect(axesOf(withAlignment({ ...uye, hizalanma: manualEdit(a, hedef, '', '') }, uye).hizalanma!)).toEqual(axesOf(a));
    expect(alignmentEditable(uye, true)).toBe(true);
  });

  it('elle düzenlemeyle aşılan eşik sonraki olayda "yeni yol" ödülü doğurmaz; etiket histerezissiz', () => {
    const a = newAlignmentAt('neu', 'neu');
    const h = manualEdit(a, squareAxes(axesOf(a), 'pos', 'pos'), 'oyuncu', T);
    expect(labelOf(h, 'en')).toBe('Lawful Good');
    const yuksek = manualEdit(h, setAxis(axesOf(h), 'cesaret', 90), 'oyuncu', T);
    const r = applyAlignAct(yuksek, { kind: 'serbest', eksen: 'cesaret', miktar: 2, gerekce: 'x' }, 'gm', T, { moral: 5, max: 10, day: 'g' });
    expect(r.nedenler).not.toContain('yeniYol');
    // Arınmada erdem ekseni 0'ın altına inmez.
    expect(axesOf(manualEdit(setPurified(a, true, 'gm', T), setAxis(axesOf(a), 'cesaret', -50), 'oyuncu', T)).cesaret).toBe(0);
    expect(manualEdit(a, axesOf(a), 'oyuncu', T)).toBe(a);
  });

  it('kaydedilen eski ekran üyeliği geri getirmez ya da silmez; kopya olarak içe aktarılan karakter üye değildir', () => {
    const c = kayitli(), u = { ...c, uyelikler: [UYE] };
    expect(uyelikKoru(u, c)).not.toHaveProperty('uyelikler');
    expect(uyelikKoru(c, u).uyelikler).toEqual([UYE]);
    const r = addImported([u], u, true, () => 'yeni');
    expect(r.ok && r.added).not.toHaveProperty('uyelikler');
  });
});

const kadar = async (f: () => boolean, ms = 5000) => { const son = Date.now() + ms; while (!f()) { if (Date.now() > son) throw new Error('zaman aşımı'); await new Promise((r) => setTimeout(r, 10)); } };
afterAll(async () => { await istemciAyril(); await cevrimiciKapat(); canliYaziciAyarla(null); });

describe('HIZALANMA-DUZENLE uygulama yapıştırıcısı (sekme)', () => {
  it('oyuncunun asıl kaydı: katılınca kilitli, bağlantı kesilince kilitli, atılınca açık ve bildirimli', async () => {
    const { room } = createRoom([], 'Masa', globalRules(), T, 'Ayşe');
    const host = await cevrimiciAc(room);
    hostOdaGuncelle(room, true);
    let liste: SavedCharacter[] = [{ ...(demoCharacters()[0] as SavedCharacter), hizalanma: suggestedStart(kaynak) }];
    const bildirim: string[] = [];
    canliYaziciAyarla((fn, b) => { const n = fn(liste); if (n !== liste) { liste = n; karakterlerKaydedildi(n); } if (b) bildirim.push(b); });
    const c = await kodlaKatil({ kod: host.kod, ad: 'Ada' });
    await kadar(() => c.rol === 'oyuncu');
    c.karakterGonder(liste[0]!);
    await kadar(() => !!liste[0]!.uyelikler);
    expect(alignmentEditable(liste[0]!, false)).toBe(false);
    // Kilidi atlayan yerel değişiklik odadan geri alınır.
    const asil = axesOf(liste[0]!.hizalanma!);
    liste = [{ ...liste[0]!, hizalanma: manualEdit(liste[0]!.hizalanma!, setAxis(asil, 'cesaret', -77), 'oyuncu', T) }];
    karakterlerKaydedildi(liste);
    await kadar(() => axesOf(liste[0]!.hizalanma!).cesaret === asil.cesaret);
    await istemciAyril();
    expect(liste[0]!.uyelikler).toBeDefined();
    const c2 = await kodlaKatil({ kod: host.kod, ad: 'Ada', istemciId: c.istemciId, anahtar: c.anahtar! });
    await kadar(() => c2.rol === 'oyuncu');
    host.at(c2.istemciId);
    await kadar(() => atildiMi());
    expect(liste[0]!.uyelikler).toBeUndefined();
    expect(alignmentEditable(liste[0]!, false)).toBe(true);
    expect(bildirim.join(' ')).toContain(liste[0]!.sheet.name);
  }, 20_000);

  it('iki odanın üyesi: kendi açtığı ikinci odadan atılmak ilk kilidi açmaz; ikisinden de atılınca açılır', async () => {
    let liste: SavedCharacter[] = [{ ...(demoCharacters()[0] as SavedCharacter), hizalanma: suggestedStart(kaynak) }];
    const bildirim: string[] = [];
    canliYaziciAyarla((fn, b) => { const n = fn(liste); if (n !== liste) { liste = n; karakterlerKaydedildi(n); } if (b) bildirim.push(b); });
    const odalar = () => (liste[0]!.uyelikler ?? []).map((u) => u.ad);
    const acik = () => alignmentEditable(liste[0]!, false);
    let oda1: Oda = createRoom([], 'Ustanın Masası', globalRules(), T, 'Usta').room;
    const oda2: Oda = createRoom([], 'Kendi Odam', globalRules(), T, 'Ada').room;
    /** Odayı açar, oyuncuyu bağlar, karakteri gönderir. */
    const gir = async (o: Oda) => {
      const host = await cevrimiciAc(o);
      hostOdaGuncelle(o, true);
      const c = await kodlaKatil({ kod: host.kod, ad: 'Ada' });
      await kadar(() => c.rol === 'oyuncu');
      c.karakterGonder(liste[0]!);
      await kadar(() => odalar().includes(o.ad) && host.uyeler.get(c.istemciId)?.kopyalar.size === 1);
      return { host, c };
    };
    const ilk = await gir(oda1);
    const deger = axesOf(liste[0]!.hizalanma!);
    await istemciAyril();
    oda1 = { ...oda1, uyelikler: [...ilk.host.uyelikler()] };
    await cevrimiciKapat();
    const ikinci = await gir(oda2);
    expect(odalar()).toEqual(['Ustanın Masası', 'Kendi Odam']);
    // Kendi odasının Game Master'ı olarak değeri değiştirse de ilk odaya dönünce o odanın değeri geçerli (aşağıda).
    const kopya = ikinci.host.uyeler.get(ikinci.c.istemciId)!.kopyalar.get(liste[0]!.id)!;
    expect(ikinci.host.karakterDuzenle(kopya.id, { ...kopya, hizalanma: manualEdit(kopya.hizalanma!, setAxis(deger, 'cesaret', -66), 'gm', T) })).toBe('tamam');
    await kadar(() => axesOf(liste[0]!.hizalanma!).cesaret === -66);
    ikinci.host.at(ikinci.c.istemciId);
    await kadar(() => atildiMi());
    expect(odalar()).toEqual(['Ustanın Masası']);
    expect(acik()).toBe(false);
    expect(bildirim.at(-1)).toContain('Ustanın Masası');
    await istemciAyril();
    await cevrimiciKapat();
    const son = await gir(oda1);
    await kadar(() => axesOf(liste[0]!.hizalanma!).cesaret === deger.cesaret);
    expect(odalar()).toEqual(['Ustanın Masası']);
    expect(son.host.uyelikler().filter((x) => !x.atildi)).toHaveLength(1);
    son.host.at(son.c.istemciId);
    await kadar(() => atildiMi());
    expect(liste[0]!.uyelikler).toBeUndefined();
    expect(acik()).toBe(true);
  }, 20_000);
});
