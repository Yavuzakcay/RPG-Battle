/** HIZALANMA-DUZENLE: kayıtlı karakterde serbest kaydırıcılar; odaya üyeyken kilit, atılınca açılır; elle düzenleme Moral'e dokunmaz, günlüğü korur. */
import { afterAll, afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { alignmentEditable, Builder, withAlignment } from './Builder';
import { newCharacter, type SavedCharacter } from '../rules/builder';
import { withSuggestions } from './builderDefaults';
import { addEvent, ALIGN_EVENTS, axesOf, labelOf, migrateAlignment, newAlignmentAt, setPurified, startContributions, startValue, toggleUndo, type Alignment } from '../rules/alignment';
import { manualEdit, setAxis, squareAxes, suggestedStart } from '../rules/alignmentShift';
import { applyAlignAct } from '../rules/alignmentMoral';
import { createRoom } from '../oda/store';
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
afterEach(() => setLang('tr'));

describe('HIZALANMA-DUZENLE oluşturucu', () => {
  it('odasız kayıtlı karakter düzenlenir, üyeyken kilitli, Game Master kopyada her zaman (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const H = t().view.hizalanma;
      const acik = draw(kayitli());
      expect(sliders(acik)).toBe(12);
      expect(acik).toContain(H.backAuto);
      const kilit = draw({ ...kayitli(), uyelik: UYE });
      expect(sliders(kilit)).toBe(0);
      expect(kilit).toContain('align-locked');
      expect(kilit).toContain('Ejder Masası');
      expect(sliders(draw({ ...kayitli(), uyelik: UYE }, true))).toBe(12);
      // Hizalanması hiç yazılmamış üye karakter de seçemez.
      expect(sliders(draw({ ...fresh(), uyelik: UYE }))).toBe(0);
    }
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
    const uye = { ...c, uyelik: UYE };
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
    const c = kayitli(), u = { ...c, uyelik: UYE };
    expect(uyelikKoru(u, c)).not.toHaveProperty('uyelik');
    expect(uyelikKoru(c, u).uyelik).toEqual(UYE);
    const r = addImported([u], u, true, () => 'yeni');
    expect(r.ok && r.added).not.toHaveProperty('uyelik');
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
    await kadar(() => !!liste[0]!.uyelik);
    expect(alignmentEditable(liste[0]!, false)).toBe(false);
    // Kilidi atlayan yerel değişiklik odadan geri alınır.
    const asil = axesOf(liste[0]!.hizalanma!);
    liste = [{ ...liste[0]!, hizalanma: manualEdit(liste[0]!.hizalanma!, setAxis(asil, 'cesaret', -77), 'oyuncu', T) }];
    karakterlerKaydedildi(liste);
    await kadar(() => axesOf(liste[0]!.hizalanma!).cesaret === asil.cesaret);
    await istemciAyril();
    expect(liste[0]!.uyelik).toBeDefined();
    const c2 = await kodlaKatil({ kod: host.kod, ad: 'Ada', istemciId: c.istemciId, anahtar: c.anahtar! });
    await kadar(() => c2.rol === 'oyuncu');
    host.at(c2.istemciId);
    await kadar(() => atildiMi());
    expect(liste[0]!.uyelik).toBeUndefined();
    expect(alignmentEditable(liste[0]!, false)).toBe(true);
    expect(bildirim.join(' ')).toContain(liste[0]!.sheet.name);
  }, 20_000);
});
