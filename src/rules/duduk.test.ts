/** Görev YOLDAS-DUDUK: 16 düdüğün listesi ve sınırı, seviye şartı, Game Master izni, dinlenme, oda kilidi, eski kaydın geçişi. */
import { describe, expect, it } from 'vitest';
import { cagiranBilgisi, cagriHali, cagriKartlari, dudukYaratiklari, genelYaratiklar, yaratikBilgisi, yoldasGecisi } from '../app/duduk';
import { odulHavuzu } from '../app/akinOdul';
import { yoldasCanavari } from '../app/yoldas';
import { getMonster, items } from '../data';
import enJson from '../../data/katalog-en.json';
import { demoCharacters } from '../screens/fixtures';
import { DUDUKLER, DUDUK_IDS, dudukAl, dudukDinlen, dudukDurumYaz, dudukDefteri, dudukGirisi, dudukKilidi, dudukNormal, dudukVer, girisCani, izinDegistir, izinHepsi, izinYaz, sikAdla, sikEkle, tasidigiDudukler, type YoldasIzni } from './duduk';
import { cagriEngeli, gerekenSeviye, izinli, ozelYaratiklar, type CagiranBilgisi } from './dudukKural';
import type { SavedCharacter } from './builder';
import { eskiYoldas } from '../battle/fixtures/eskiYoldas';

const CH = demoCharacters()[0] as SavedCharacter;
const y = (id: string) => yaratikBilgisi(getMonster(id));
const cagiran = (dudukler: string[], seviye = 20, ek: Partial<CagiranBilgisi> = {}): CagiranBilgisi => ({ dudukler, seviye, ...ek });
const engel = (d: string, id: string, c: CagiranBilgisi = cagiran([d])) => cagriEngeli(c, d, y(id))?.kod ?? null;
const duduklu = (...ids: string[]): SavedCharacter => ({ ...CH, sheet: ids.reduce((s, id) => dudukVer(s, id), { ...CH.sheet, level: 20 }) });

describe('16 düdük', () => {
  it('eşya kayıtları: ad, nadirlik, uyumsuz, iki dilde metin, oyuncuya açık', () => {
    expect(DUDUK_IDS).toHaveLength(16);
    const nadir = Object.fromEntries(DUDUK_IDS.map((id) => [id, items.find((i) => i.id === id)?.katalog?.nadirlik]));
    expect(nadir).toEqual({ 'wooden-whistle': 'siradan', 'steel-whistle': 'olagandisi', 'silver-whistle': 'nadir', 'golden-whistle': 'cokNadir', 'diamond-whistle': 'efsanevi',
      ...Object.fromEntries(['sapphire', 'ruby', 'emerald', 'crystal', 'amethyst', 'chromatic', 'metallic'].map((x) => [`${x}-whistle`, 'efsanevi'])),
      ...Object.fromEntries(['whistle-of-hexonia', 'phoenix-whistle', 'bukrek-whistle', 'tarrasque-whistle'].map((x) => [x, 'yadigar'])) });
    expect(items.filter((i) => i.duduk).map((i) => i.id).sort()).toEqual([...DUDUK_IDS].sort());
    for (const id of DUDUK_IDS) {
      const it = items.find((i) => i.id === id)!;
      expect([it.name, it.attunement, it.gizli, it.uyumSinif, it.requires]).toEqual([DUDUKLER[id]!.ad, false, undefined, undefined, undefined]);
    }
  });
  it('Akın ödülünde Artifact dışındaki 12 düdük var', () => {
    expect(odulHavuzu().filter((i) => i.duduk)).toHaveLength(12);
  });
  it('hiçbir düdük metninde yakalama ya da top çağrışımı yok (TR ve EN)', () => {
    const kotu = /yakala|\btop(?:u|a|un|lar)?\b|küre|evcil|kafes|\bball|catch|captur|\borb\b|trainer|terbiye/i;
    const en = enJson.esyalar as Record<string, unknown>;
    for (const id of DUDUK_IDS) expect(JSON.stringify([items.find((i) => i.id === id), en[id]])).not.toMatch(kotu);
  });
  it('genel düdükler: 103 hayvan ve binek, 66 füzyon, CR sınırı içeride ve dışarıda', () => {
    const g = genelYaratiklar().map((m) => yaratikBilgisi(m));
    expect([g.filter((x) => x.genel === 'hayvan').length, g.filter((x) => x.genel === 'fuzyon').length]).toEqual([103, 66]);
    const sinir = { 'wooden-whistle': 0.5, 'steel-whistle': 2, 'silver-whistle': 4, 'golden-whistle': 6, 'diamond-whistle': Infinity };
    for (const [d, en] of Object.entries(sinir)) for (const x of g) expect(cagriEngeli(cagiran([d], 1), d, x)?.kod ?? null, `${d} ${x.id}`).toBe(x.cr <= en ? null : 'cr');
    expect(engel('diamond-whistle', 'tarrasque')).toBe('tur');
  });
  it('özel düdükler: 20 taş ejderha, 40 ejderha, 4 tek yaratık; hepsinin kaydı var ve hiçbir düdük ötekinin yaratığını çağırmaz', () => {
    const ozel = DUDUK_IDS.filter((d) => DUDUKLER[d]!.tur !== 'genel');
    const hepsi = ozel.flatMap((d) => ozelYaratiklar(d));
    expect([hepsi.length, new Set(hepsi).size]).toEqual([64, 64]);
    for (const id of hepsi) expect(yoldasCanavari({ canavar: id }), id).toBeDefined();
    for (const d of ozel) for (const id of hepsi) expect(engel(d, id) === null, `${d} ${id}`).toBe(ozelYaratiklar(d).includes(id));
    expect(dudukYaratiklari('chromatic-whistle')).toHaveLength(20);
  });
  it('seviye: yavru 5, genç 10, yetişkin 15, kadim 20; Artifact 20; muaf ve Game Master istisnası', () => {
    const evre = ['alphlet', 'alphyr', 'alphadrake', 'alphawyrm'];
    expect(evre.map(gerekenSeviye)).toEqual([5, 10, 15, 20]);
    expect(['black-dragon-wyrmling', 'young-black-dragon', 'adult-black-dragon', 'ancient-black-dragon', 'tarrasque', 'wolf'].map(gerekenSeviye)).toEqual([5, 10, 15, 20, 20, 0]);
    for (const [s, n] of [[4, 0], [5, 1], [9, 1], [10, 2], [14, 2], [15, 3], [19, 3], [20, 4]] as const) expect(evre.filter((id) => !engel('sapphire-whistle', id, cagiran(['sapphire-whistle'], s))).length, `seviye ${s}`).toBe(n);
    expect(cagriEngeli(cagiran(['tarrasque-whistle'], 19), 'tarrasque-whistle', y('tarrasque'))).toEqual({ kod: 'seviye', seviye: 20 });
    expect(engel('tarrasque-whistle', 'tarrasque', cagiran(['tarrasque-whistle'], 3, { seviyesiz: true }))).toBeNull();
    expect(engel('sapphire-whistle', 'alphawyrm', cagiran(['sapphire-whistle'], 3, { muaf: ['alphawyrm'] }))).toBeNull();
    expect(engel('sapphire-whistle', 'alphadrake', cagiran(['sapphire-whistle'], 3, { muaf: ['alphawyrm'] }))).toBe('seviye');
  });
});

describe('Game Master izni', () => {
  const D = ['wooden-whistle', 'sapphire-whistle', 'chromatic-whistle', 'tarrasque-whistle'];
  const izinle = (izin: YoldasIzni | undefined, d: string, id: string, seviye = 20) => engel(d, id, cagiran(D, seviye, { izin: izin ?? {} }));
  it('varsayılan hiçbiri; düdüğü taşımak yetmez', () => {
    for (const [d, id] of [['wooden-whistle', 'wolf'], ['sapphire-whistle', 'alphlet'], ['chromatic-whistle', 'red-dragon-wyrmling'], ['tarrasque-whistle', 'tarrasque']] as const) expect(izinle(undefined, d, id)).toBe('izin');
  });
  it('tek yaratık, hat, renk ve bütün hayvanlarla füzyonlar; ver ve geri al', () => {
    const kurt = izinDegistir(undefined, 'canavarlar', 'wolf', true);
    expect([izinle(kurt, 'wooden-whistle', 'wolf'), izinle(kurt, 'wooden-whistle', 'mastiff')]).toEqual([null, 'izin']);
    expect(izinle(izinDegistir(kurt, 'canavarlar', 'wolf', false), 'wooden-whistle', 'wolf')).toBe('izin');
    const hat = izinDegistir(undefined, 'hatlar', 'alpha', true);
    expect([izinle(hat, 'sapphire-whistle', 'alphawyrm'), izinli(hat, y('omeglet'))]).toEqual([null, false]);
    const renk = izinDegistir(undefined, 'renkler', 'red', true);
    expect([izinle(renk, 'chromatic-whistle', 'ancient-red-dragon'), izinle(renk, 'chromatic-whistle', 'ancient-blue-dragon')]).toEqual([null, 'izin']);
    const hepsi = izinHepsi(undefined, true);
    expect(genelYaratiklar().every((m) => izinli(hepsi, yaratikBilgisi(m)))).toBe(true);
    expect(izinle(hepsi, 'tarrasque-whistle', 'tarrasque')).toBe('izin');
    expect(izinli(izinHepsi(hepsi, false), y('wolf'))).toBe(false);
  });
  it('izin düdüğün sınırının ve seviyenin yerine geçmez', () => {
    const izin: YoldasIzni = { hepsi: true, canavarlar: ['tyrannosaurus-rex'], hatlar: ['alpha'] };
    expect(izinle(izin, 'wooden-whistle', 'tyrannosaurus-rex')).toBe('cr');
    expect(izinle(izin, 'sapphire-whistle', 'alphawyrm', 10)).toBe('seviye');
    expect(engel('wooden-whistle', 'wolf', cagiran([], 20, { izin }))).toBe('duduk');
  });
  it('pencere kartları: izinsiz yaratık hiç yok, sınırı aşan nedeniyle sonda; düğmenin hâli', () => {
    const c = duduklu('wooden-whistle');
    expect(cagriKartlari(cagiranBilgisi(c, true), 'wooden-whistle', [])).toEqual([]);
    expect(cagriHali(cagiranBilgisi(c, true))).toBe('izinsiz');
    const izinliC = izinYaz(c, { canavarlar: ['wolf', 'tyrannosaurus-rex'] });
    expect(cagriKartlari(cagiranBilgisi(izinliC, true), 'wooden-whistle', []).map((k) => [k.m.id, k.engel?.kod ?? null])).toEqual([['wolf', null], ['tyrannosaurus-rex', 'cr']]);
    expect(cagriHali(cagiranBilgisi(izinliC, true))).toBe('hazir');
    expect(cagriHali(cagiranBilgisi(CH, true))).toBe('yok');
    expect(cagriKartlari(cagiranBilgisi(c, false), 'wooden-whistle', [])).toHaveLength(169);
  });
  it('süzgeçler: arama, sık yoldaşın adı, CR, tür, uçar, yüzer, renk', () => {
    const b = cagiranBilgisi(duduklu('diamond-whistle', 'chromatic-whistle'), false), sik = [{ canavar: 'wolf', ad: 'Boz' }];
    const ids = (f: Parameters<typeof cagriKartlari>[3], d = 'diamond-whistle') => cagriKartlari(b, d, sik, f);
    expect(ids({ ara: 'boz' }).map((k) => k.ad)).toEqual(['Boz']);
    expect(ids({ sik: true }).map((k) => k.m.id)).toEqual(['wolf']);
    expect(ids({ crEnAz: 5, crEnCok: 6 }).every((k) => ['5', '6'].includes(k.m.cr))).toBe(true);
    expect(ids({ tur: 'fuzyon' })).toHaveLength(66);
    for (const f of ['ucar', 'yuzer'] as const) { const l = ids({ [f]: true }); expect(l.length).toBeGreaterThan(5); expect(l.every((k) => k[f])).toBe(true); }
    expect(ids({ renk: 'red' }, 'chromatic-whistle').map((k) => k.evre)).toHaveLength(4);
  });
});

describe('kayıt', () => {
  const yarali = dudukDurumYaz(duduklu('sapphire-whistle'), 'sapphire-whistle', { canavar: 'alphyr', hp: 50, tam: 200, bitkinlik: 2, kaynak: { x: 0 } });
  it('can savaşlar arasında kalır; başka evre aynı yara oranıyla gelir; uzun dinlenme doldurur ve düşeni açar', () => {
    const d = yarali.dudukDurum!['sapphire-whistle'];
    expect([girisCani(d, 'alphyr', 200), girisCani(d, 'alphawyrm', 400), girisCani(undefined, 'alphyr', 200)]).toEqual([50, 100, 200]);
    expect(dudukDinlen(yarali, 'kisa')).toEqual(yarali);
    expect(dudukDinlen(yarali, 'uzun').dudukDurum).toEqual({ 'sapphire-whistle': { canavar: 'alphyr', bitkinlik: 1 } });
    const dusen = dudukDurumYaz(yarali, 'sapphire-whistle', { canavar: 'alphyr', dustu: true });
    expect(cagriEngeli(cagiranBilgisi(dusen, false), 'sapphire-whistle', y('alphlet'))).toEqual({ kod: 'dustu' });
    expect(cagriEngeli(cagiranBilgisi(dudukDinlen(dusen, 'kisa'), false), 'sapphire-whistle', y('alphlet'))?.kod).toBe('dustu');
    expect('dudukDurum' in dudukDinlen(dusen, 'uzun')).toBe(false);
  });
  it('düdük ver ve al; sık yoldaş adıyla; bozuk kayıt atlanır, düdüksüz karakter aynen', () => {
    expect(dudukAl(dudukVer(CH.sheet, 'ruby-whistle'), 'ruby-whistle')).toEqual(CH.sheet);
    expect(tasidigiDudukler({ itemNames: [], canta: ['Ruby Whistle'] })).toEqual(['ruby-whistle']);
    const c = sikAdla(sikEkle(sikEkle(CH, 'wolf'), 'wolf'), 0, '  Boz ');
    expect(c.sikYoldas).toEqual([{ canavar: 'wolf', ad: 'Boz' }]);
    expect(dudukNormal(CH)).toBe(CH);
    expect(dudukNormal({ ...c, dudukDurum: { 'wooden-whistle': { canavar: 'wolf' }, 'ruby-whistle': { canavar: 'omeglet', hp: -1, dustu: true }, x: 3 }, yoldasIzni: { hepsi: 'evet', canavarlar: ['wolf', 5] }, evreMuaf: [] } as unknown as SavedCharacter))
      .toEqual({ ...c, dudukDurum: { 'ruby-whistle': { canavar: 'omeglet', dustu: true } }, yoldasIzni: { canavarlar: ['wolf'] } });
  });
  it('oda kilidi: oyuncu izin, muafiyet ve düdük ekleyemez; sık listesi ve dinlenme geçer; odaya girerken izin defterden', () => {
    const oda = izinYaz(yarali, { canavarlar: ['wolf'] });
    const hile = sikEkle(dudukDinlen({ ...oda, yoldasIzni: { hepsi: true as const }, evreMuaf: ['tarrasque'], sheet: dudukVer(oda.sheet, 'tarrasque-whistle') }, 'uzun'), 'wolf', 'Boz');
    const sonuc = dudukKilidi(oda, hile);
    expect([sonuc.yoldasIzni, sonuc.evreMuaf, tasidigiDudukler(sonuc.sheet), sonuc.sikYoldas]).toEqual([{ canavarlar: ['wolf'] }, undefined, ['sapphire-whistle'], [{ canavar: 'wolf', ad: 'Boz' }]]);
    expect(sonuc.dudukDurum!['sapphire-whistle']!.hp).toBeUndefined();
    expect(dudukGirisi(hile, undefined).yoldasIzni).toBeUndefined();
    expect(dudukGirisi(hile, { yoldasIzni: { hatlar: ['alpha'] } }).yoldasIzni).toEqual({ hatlar: ['alpha'] });
    // Defterdeki düdükler odadaki son hâli: başka yerde alınan geçmez, odada verilen geri gelir; eski defterde karakterinki kalır.
    expect(tasidigiDudukler(dudukGirisi(hile, { dudukler: ['sapphire-whistle', 'ruby-whistle'] }).sheet)).toEqual(['sapphire-whistle', 'ruby-whistle']);
    expect(tasidigiDudukler(dudukGirisi(hile, {}).sheet)).toEqual(['sapphire-whistle', 'tarrasque-whistle']);
    expect(dudukGirisi(oda, dudukDefteri(oda))).toEqual(oda);
  });
});

describe('eski yoldaş kaydı', () => {
  const S = { ...CH, sheet: { ...CH.sheet, level: 3 } } as SavedCharacter;
  it('yoldaşı olmayan karakter aynı nesne; hayvan ve füzyonlar sık listeye, yeten tek düdük; hepsi izinli', () => {
    expect(yoldasGecisi(CH)).toBe(CH);
    const c = yoldasGecisi(eskiYoldas(eskiYoldas(S, 'wolf', 'Boz'), 'brown-bear'));
    expect([c.yoldaslar, c.yoldasSecili]).toEqual([undefined, undefined]);
    expect(c.sikYoldas).toEqual([{ canavar: 'wolf', ad: 'Boz' }, { canavar: 'brown-bear' }]);
    expect(tasidigiDudukler(c.sheet)).toEqual(['steel-whistle']);
    expect(c.yoldasIzni).toEqual({ canavarlar: ['wolf', 'brown-bear'] });
    expect(cagriEngeli(cagiranBilgisi(c, true), 'steel-whistle', y('wolf'))).toBeNull();
    expect(yoldasGecisi(c)).toBe(c);
  });
  it('taş ejderha ve Dragon of Hexonia: kendi düdüğü, canı ve hakları; evre seviye aranmadan kalır; ölü olan uzun dinlenme ister', () => {
    let e = eskiYoldas(S, 'gammawyrm', undefined, { hp: 40, bitkinlik: 1, kaynak: { a: 0 } });
    e = eskiYoldas(e, 'dragon-of-hexonia-a', undefined, { hp: 0, olu: true });
    const c = yoldasGecisi(e);
    expect(tasidigiDudukler(c.sheet)).toEqual(['amethyst-whistle', 'whistle-of-hexonia']);
    expect(c.dudukDurum).toEqual({ 'amethyst-whistle': { canavar: 'gammawyrm', hp: 40, bitkinlik: 1, kaynak: { a: 0 } }, 'whistle-of-hexonia': { canavar: 'dragon-of-hexonia-a', dustu: true } });
    const b = cagiranBilgisi(c, true);
    expect(cagriEngeli(b, 'amethyst-whistle', y('gammawyrm'))).toBeNull();
    expect(cagriEngeli(b, 'amethyst-whistle', y('gammadrake'))?.kod).toBe('izin');
    expect(cagriEngeli(b, 'whistle-of-hexonia', y('dragon-of-hexonia-a'))).toEqual({ kod: 'dustu' });
  });
});
