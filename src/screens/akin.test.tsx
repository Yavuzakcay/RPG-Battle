/** Görev AKIN: ana menü kartı (yarım kalan koşu), kurulum, savaş arası ve sonuç ekranı; TR/EN; Serüven modüllerini çekmeyen içe aktarma. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { akinBaslat } from '../app/akinBattle';
import { akinKomut } from '../app/akinKosu';
import { dereceYaz, malekDereceYaz } from '../app/akinDerece';
import { saveAkin, type AkinKayit } from '../app/akinSave';
import { setLang, t } from '../i18n';
import { AKINLAR, AKIN_BIYOMLAR, oynananSavaslar, temaAdi, yenilmezMi, type AkinTanimi } from '../journey/akinTablo';
import { seededRng } from '../rules/dice';
import type { SavedCharacter } from '../rules/builder';
import { yoldasEkle } from '../rules/yoldas';
import type { JourneyCommand } from '../journey/types';
import { setVarsayilanIzgara } from '../map/maps';
import { partyAt } from '../sim/balance';
import { AkinScreen } from './AkinScreen';
import { AkinKarti, savasGorevi, yaratik } from './akin/AkinKarti';
import { demoCharacters } from './fixtures';
import { Home } from './Screens';

const KADRO: SavedCharacter[] = partyAt(9, 'a2-klasik').map((sheet, i) => ({ ...(demoCharacters()[0] as SavedCharacter), id: `kar${i + 1}`, sheet }));
beforeEach(() => { const m = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); }, removeItem: (k: string) => { m.delete(k); } }); setLang('tr'); setVarsayilanIzgara(2); });
afterEach(() => { setLang('tr'); setVarsayilanIzgara(1); vi.unstubAllGlobals(); });

const menu = () => renderToStaticMarkup(<Home onPlayer={() => {}} onGm={() => {}} onAkin={() => {}} />);
const ekran = (list = KADRO) => renderToStaticMarkup(<AkinScreen characters={list} onBack={() => {}} onBattle={() => {}} onUpdateCharacters={() => {}} />).replaceAll('&#x27;', "'");
const kosu = (cmds: ((k: AkinKayit) => JourneyCommand)[] = [], chars = KADRO, uzunluk: 5 | 7 = 5, biyom?: string): AkinKayit => {
  let k: AkinKayit | null = null;
  for (const c of [() => akinBaslat(chars, biyom === 'malek' ? { tur: 'malek' } : biyom ? { tur: 'tablo', biyom, bant: 3, zorluk: 'normal' } : { tur: 'karisik', zorluk: 'normal', uzunluk }, 7), ...cmds]) { const r = akinKomut(k, c(k as unknown as AkinKayit), seededRng(3)); if (!r.ok) throw new Error(r.error); k = r.kayit; }
  return k as unknown as AkinKayit;
};
const kazan = (olu = false) => (k: AkinKayit): JourneyCommand => ({ type: 'battle_result', outcome: 'won', xp: 0, statuses: Object.fromEntries(k.state.party.map((m, i) => [m.id, i === 0 && olu ? { ...m.status, hp: 0, dead: true } : { ...m.status, hp: 5 }])),
  oduller: [{ tur: 'esya', id: 'ring-of-protection', ad: 'Ring of Protection' }, { tur: 'iksir', id: 'potion-of-healing', ad: 'Potion of Healing' }, { tur: 'kisa' }] });

const kaybet = (k: AkinKayit): JourneyCommand => ({ type: 'battle_result', outcome: 'lost', xp: 0, statuses: Object.fromEntries(k.state.party.map((m) => [m.id, m.status])) });
/** Savaşı kazanır, ödülü seçer (0: eşya, 2: kısa dinlenme), ilerler. */
const ilerle = (odul: 0 | 2) => [kazan(), (k: AkinKayit): JourneyCommand => ({ type: 'pick_prize', index: odul, ...(odul ? {} : { memberId: k.state.party[1]!.id }) }), (): JourneyCommand => ({ type: 'advance' })];

describe('ana menü', () => {
  it('Akın kartı; koşu sürerken kaçıncı savaş; bitince sonuç; EN Onslaught', () => {
    expect(menu()).toContain('data-testid="home-akin"');
    expect(menu()).toContain('Akın');
    saveAkin(kosu());
    expect(menu()).toContain(t().home.akinResume);
    expect(menu()).toContain('1/5. savaş · Normal');
    saveAkin(kosu([(k) => ({ type: 'battle_result', outcome: 'lost', xp: 0, statuses: Object.fromEntries(k.state.party.map((m) => [m.id, m.status])) })]));
    expect(menu()).toContain('Koşu bitti');
    setLang('en');
    expect(menu()).toContain('Onslaught');
  });
});

describe('AKIN-YOLDAS', () => {
  const ile = (canavar: string) => KADRO.map((c, i) => (i ? c : yoldasEkle(c, canavar, 'Boz')));
  it('kurulum: üyenin yanında yoldaşı, yoksa "+ Yoldaş"; güçlü yoldaşta başlamadan derece uyarısı; hazır partide düğme yok', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const A = t().akin, h = ekran(ile('wolf'));
      expect(h.match(/data-testid="yoldas-dugme"/g)).toHaveLength(4);
      expect(h.match(/class="yoldas-dugme dolu"/g)).toHaveLength(1);
      expect(h).toContain('Boz');
      expect(h.split(`+ ${t().yoldas.tek}`)).toHaveLength(4);
      expect(h).toContain(A.companionNote);
      expect(h).not.toContain('data-testid="akin-guclu-yoldas"');
      const g = ekran(ile('gammawyrm'));
      expect(g).toContain(A.companionStrong);
      expect(g.indexOf('data-testid="akin-guclu-yoldas"')).toBeLessThan(g.indexOf('data-testid="akin-basla"'));
      expect(ekran([])).not.toContain('data-testid="yoldas-dugme"');
      expect(ekran()).not.toContain(A.companionNote);
    }
  });
  it('savaş arası: yoldaşın canı ve ölümü üyenin kartında; Diriltme kapalıyken adı yok; sonuçta derece notu yalnız güçlü yoldaşta', () => {
    const y = (d: object) => (k: AkinKayit): JourneyCommand => ({ ...(kazan()(k) as Extract<JourneyCommand, { type: 'battle_result' }>), yoldaslar: { 'akin:kar1': { no: 'y1', canavar: 'wolf', ad: 'Boz', ...d } } });
    saveAkin(kosu([y({ hp: 4 })], ile('wolf')));
    expect(ekran()).toMatch(/data-testid="akin-yoldas".*?Boz.*?4\/11 HP/);
    saveAkin(kosu([y({ hp: 0, olu: true })], ile('wolf')));
    const h = ekran();
    expect(h).toContain('class="akin-yoldas olu"');
    expect(h).toContain('data-testid="akin-odul-diriltme"');
    saveAkin(kosu([kaybet], ile('gammawyrm')));
    expect(ekran()).toContain(t().akin.companionStrongEnd);
    saveAkin(kosu([kaybet], ile('wolf')));
    expect(ekran()).not.toContain(t().akin.companionStrongEnd);
  });
});

describe('Akın ekranı', () => {
  it('kurulum: aktif kadro seçili gelir, tek dokunuşla başlar; yedek görünmez; en iyi derece', () => {
    dereceYaz('normal:5', 3);
    const h = ekran([...KADRO, { ...KADRO[0]!, id: 'y', kadro: 'yedek', sheet: { ...KADRO[0]!.sheet, name: 'Yedekteki' } }]);
    expect(h.match(/class="akin-uye on"/g)?.length).toBe(4);
    expect(h).not.toContain('Yedekteki');
    expect(h).not.toMatch(/data-testid="akin-basla" disabled/);
    expect(h).toContain(t().akin.best('3/5'));
    expect(h).toContain(t().akin.rules(2, 1));
  });
  it('karakteri olmayana hazır parti: dört kişi, seviye seçimi', () => {
    const h = ekran([]);
    expect(h).toContain(t().akin.noMine);
    expect(h.match(/class="akin-uye on"/g)?.length).toBe(4);
    for (const n of [1, 3, 5, 9]) expect(h).toContain(`>${n}</button>`);
    expect(h).not.toMatch(/data-testid="akin-basla" disabled/);
  });
  it('"Nerede?": Karışık seçili, on biyom kartı görseliyle; biyomun derecesi kendi kartında; EN adlar', () => {
    dereceYaz('dag:3:normal', 3);
    const h = ekran();
    const kart = (id: string, x = h) => new RegExp(`<button[^>]*data-testid="akin-biyom-${id}".*?</button>`).exec(x)?.[0] ?? '';
    const idler = ['karisik', ...AKIN_BIYOMLAR.map((b) => b.id), 'malek'];
    expect([...h.matchAll(/data-testid="akin-biyom-([a-z]+)"/g)].map((x) => x[1])).toEqual(idler);
    for (const id of idler) {
      expect(kart(id)).toContain(`akin/${id}.webp`);
      expect(kart(id)).toContain(`<strong>${t().akin.biome[id]}</strong>`);
      expect(kart(id)).toContain(`aria-checked="${id === 'karisik'}"`);
      expect(kart(id).includes('3/5'), id).toBe(id === 'dag');
    }
    expect(h).toContain(t().akin.where);
    expect(h).toContain(t().akin.mixedNote);
    setLang('en');
    expect([kart('yeralti', ekran()), kart('karisik', ekran())].map((x) => /<strong>(.*?)</.exec(x)?.[1])).toEqual(['Underground', 'Mixed']);
  });
  it('akın kartı: ad, tema, final, savaş sayısı, görev, derece, "Neredeyse yenilmez"; EN', () => {
    const kart = (a: AkinTanimi, derece = 0) => renderToStaticMarkup(<AkinKarti akin={a} secili={false} derece={derece} onPick={() => {}} />).replaceAll('&#x27;', "'");
    for (const dil of ['tr', 'en'] as const) {
      setLang(dil);
      for (const a of AKINLAR) {
        const h = kart(a, 2), E = `${dil} ${a.biyom} ${a.bant} ${a.zorluk}`;
        expect(h, E).toContain(a.ad[dil]);
        expect(temaAdi(a, dil), E).not.toBe('');
        expect(h, E).toContain(temaAdi(a, dil));
        expect(h, E).toContain(t().akin.battles(oynananSavaslar(a).length));
        expect(h, E).toContain(t().akin.best(`2/${oynananSavaslar(a).length}`));
        expect(h.includes(t().akin.deadly), E).toBe(yenilmezMi(a));
        for (const id of a.final) expect(yaratik(id), E).toEqual({ ad: expect.stringMatching(/\S/), avatar: expect.anything() });
        const gorevli = oynananSavaslar(a).filter((s) => s.gorev);
        expect(gorevli.every((s) => savasGorevi(s) !== ''), E).toBe(true);
        expect((h.match(dil === 'tr' ? /\d\. savaş: / : /Battle \d: /g)?.length ?? 0) > 0, E).toBe(gorevli.length > 0);
      }
    }
  });
  it('görev: savaş arasında sonucu ve ödül etkisi, koşu sonunda liste', () => {
    let k = kosu([], KADRO, 5, 'col');
    const i = k.state.route.stops.findIndex((x) => x.gorev);
    for (let n = 0; n < i; n++) for (const c of ilerle(2)) { const r = akinKomut(k, c(k), seededRng(3)); if (!r.ok) throw new Error(r.error); k = r.kayit; }
    saveAkin(k);
    expect(ekran()).toContain(t().akin.missionNote);
    for (const [hal, baslik] of [['tamam', 'done'], ['yapilmadi', 'notDone'], ['basarisiz', 'failed']] as const) {
      const cmd = { ...kazan()(k), gorev: hal } as JourneyCommand;
      const r = akinKomut(k, cmd, seededRng(3)); if (!r.ok) throw new Error(r.error);
      saveAkin(r.kayit);
      const h = ekran();
      expect(h).toContain(t().goals.mission[baslik]);
      expect(h).toContain(t().goals.mission.reward[hal]);
      expect(h.includes(t().akin.passed(i + 1))).toBe(hal === 'basarisiz');
      expect(h.includes('data-testid="akin-odul-esya"')).toBe(hal !== 'basarisiz');
    }
  });
  it('koşu başlığında ve sonuçta biyomun adı; biyomsuz koşu Karışık', () => {
    const baslik = () => /<h1>.*?<\/h1>/.exec(ekran())?.[0];
    saveAkin(kosu());
    expect(baslik()).toContain('Karışık');
    saveAkin(kosu([], KADRO, 5, 'col'));
    expect(baslik()).toContain('Çöl');
    expect(baslik()).not.toContain('Karışık');
    dereceYaz('normal:5', 4);
    saveAkin(kosu([...ilerle(2), kaybet], KADRO, 5, 'col'));
    dereceYaz('col:3:normal', 1);
    const h = ekran();
    expect(h).toContain('>1/5<');
    expect(h).not.toContain('>4/5<');
    setLang('en');
    expect(baslik()).toContain('Desert');
  });
  it('savaş arası: üç ödül, dinlenme hakları, ödül seçilmeden sonraki savaş kapalı; ölü varsa Diriltme ve Raise Dead', () => {
    saveAkin(kosu([kazan()]));
    let h = ekran();
    for (const x of ['Ring of Protection', 'Potion of Healing', t().akin.prizeRest, t().akin.shortRest(2), t().akin.longRest(1), t().akin.prizeFirst]) expect(h).toContain(x);
    expect(h).toMatch(/data-testid="akin-sonraki" disabled/);
    expect(h).not.toContain('akin-odul-diriltme');
    saveAkin(kosu([kazan(true)]));
    h = ekran();
    expect(h).toContain('data-testid="akin-odul-diriltme"');
    const sela = KADRO.findIndex((c) => c.sheet.spellNames?.includes('Raise Dead'));
    expect(h.includes('data-testid="akin-dirilt"')).toBe(sela >= 0);
    saveAkin(kosu([kazan(), () => ({ type: 'pick_prize', index: 2 })]));
    h = ekran();
    expect(h).toContain(t().akin.shortRest(3));
    expect(h).not.toMatch(/data-testid="akin-sonraki" disabled/);
  });
  it('sonuç: savaş sayısı, dereceler, eşya seçimi; odaya üye karaktere verilmez; EN', () => {
    const son = kosu([...ilerle(0), ...ilerle(2), ...ilerle(2), kaybet]);
    dereceYaz('normal:5', 1);
    saveAkin({ ...son, ek: { rekor: true } });
    let h = ekran();
    for (const x of [t().akin.fallen, t().akin.result(3, 5), t().akin.record, 'Ring of Protection', t().akin.keep, '>1/5<']) expect(h).toContain(x);
    expect(h).toContain('data-testid="akin-ver"');
    expect(h).not.toContain('data-testid="akin-ek-esya"');
    h = ekran(KADRO.map((c) => ({ ...c, uyelikler: [{ oda: 'o1', no: 'a'.repeat(32), ad: 'Masa' }] })));
    expect(h).not.toContain('data-testid="akin-ver"');
    expect(h).toContain(t().akin.keepRoom);
    saveAkin({ ...son, ek: { hazir: true } });
    expect(ekran()).not.toContain(t().akin.keep);
    setLang('en');
    expect(ekran()).toContain('The party has fallen');
  });
  it('üçten az zaferle yenilgi: eşya seçimi yok, nedeni yazar', () => {
    saveAkin(kosu([...ilerle(0), ...ilerle(2), kaybet]));
    const h = ekran();
    expect(h).toContain(t().akin.needWins(3));
    expect(h).not.toContain('data-testid="akin-ver"');
    expect(h).not.toContain(t().akin.keep);
  });
  it('7 savaşı bitiren: koşudaki eşya seçiminin yanında üç yeni eşyalı ek seçim; verilen ek seçim kapanır', () => {
    const son = kosu([...ilerle(0), ...Array.from({ length: 5 }, () => ilerle(2)).flat(), (k) => ({ ...kazan()(k), oduller: undefined }) as JourneyCommand], KADRO, 7);
    expect(son.state.result).toBe('won');
    saveAkin(son);
    let h = ekran();
    for (const x of [t().akin.extra(7), t().akin.extraNote, t().akin.keep]) expect(h).toContain(x);
    const ekBolum = (x: string) => x.slice(x.indexOf('data-testid="akin-ek-esya"'), x.indexOf('data-testid="akin-esya"'));
    expect(ekBolum(h).match(/class="akin-odul on"/g)?.length).toBe(3);
    saveAkin({ ...son, ek: { ekVerildi: { karakter: 'Bor', esya: 'cloak-of-protection' } } });
    h = ekran();
    expect(ekBolum(h)).toContain(t().akin.kept('Bor', 'Cloak of Protection'));
    expect(ekBolum(h)).not.toContain('data-testid="akin-ver"');
    expect(h).toContain(t().akin.keep);
    saveAkin({ ...son, ek: { hazir: true } });
    expect(ekran()).not.toContain('data-testid="akin-ver"');
  });
  it('Malek Koşusu: kartta 20. seviye uyarısı ve kendi derecesi; aralarda ödül ve dinlenme düğmesi yok; altıncıdan sonra uzun dinlenme', () => {
    const M = () => t().akin.malek;
    const kart = () => /<button[^>]*data-testid="akin-biyom-malek".*?<\/button>/.exec(ekran())?.[0] ?? '';
    expect(kart()).toContain(M().warn);
    expect(kart()).not.toContain('/7');
    malekDereceYaz({ kazanilan: 6, deneme: 1 });
    expect(kart()).toContain('>6/7<');
    malekDereceYaz({ kazanilan: 7, deneme: 2 });
    expect(kart()).toContain('>7/7 · 2. deneme<');
    saveAkin(kosu([kazan()], KADRO, 5, 'malek'));
    let h = ekran();
    for (const x of ['Malek Koşusu', t().akin.won(1), 'Kızıl Malek · Savaş Dökümhanesi']) expect(h).toContain(x);
    for (const x of ['akin-odul-', t().akin.shortRest(0), t().akin.longRest(0)]) expect(h).not.toContain(x);
    expect(h.match(/<li /g)?.length).toBe(7);
    saveAkin(kosu([...Array.from({ length: 5 }, () => [kazan(), (): JourneyCommand => ({ type: 'advance' })]).flat(), kazan()], KADRO, 5, 'malek'));
    h = ekran();
    expect(h).toContain(M().rest);
    expect(h).toContain(M().restNote);
    expect(menu()).toContain('6/7. savaş · Malek Koşusu');
  });
  it('teklif sahnesi: metin, kabul ve ret; Kara\'ya yenilince deneme sayısı ve bitirme düğmesi; kabul ve zafer sonucu; EN', () => {
    const yol = [...Array.from({ length: 6 }, () => [kazan(), (): JourneyCommand => ({ type: 'advance' })]).flat()];
    const ret = (): JourneyCommand => ({ type: 'answer_offer', kabul: false });
    const M = () => t().akin.malek;
    saveAkin(kosu(yol, KADRO, 5, 'malek'));
    let h = ekran();
    for (const x of ['data-testid="akin-teklif"', 'malek-teklif-v2.webp', 'boss/malek-kara.webp', 'Vaat Edilen Bahçe', M().offerTitle, M().speech, M().choice, M().accept, M().refuse, 'Çekirdek Taht · 1. deneme']) expect(h).toContain(x);
    for (const x of ['data-testid="akin-bitir"', 'data-testid="akin-deneme"', 'data-testid="akin-savas"', 'data-testid="akin-sonraki"']) expect(h).not.toContain(x);
    setLang('en');
    h = ekran();
    for (const x of ["Kara Malek's Offer", 'The Promised Garden', 'Core Throne · attempt 1']) expect(h).toContain(x);
    setLang('tr');
    saveAkin(kosu([...yol, ret, kaybet], KADRO, 5, 'malek'));
    h = ekran();
    for (const x of [M().returned(2), M().finish('6/7'), 'Çekirdek Taht · 2. deneme', M().accept]) expect(h).toContain(x);
    expect(h).not.toContain(t().akin.abandon);
    saveAkin(kosu([...yol, () => ({ type: 'answer_offer', kabul: true })], KADRO, 5, 'malek'));
    h = ekran();
    for (const x of [M().accepted, t().akin.result(6, 7)]) expect(h).toContain(x);
    for (const x of [t().akin.fallen, t().akin.complete, 'data-testid="akin-ek-esya"', 'class="dustu']) expect(h).not.toContain(x);
    malekDereceYaz({ kazanilan: 7, deneme: 2 });
    saveAkin(kosu([...yol, ret, kaybet, ret, kazan()], KADRO, 5, 'malek'));
    h = ekran();
    for (const x of [M().complete, `${t().akin.result(7, 7)} · 2. deneme`, M().extra, '7/7 · 2. deneme']) expect(h).toContain(x);
  });
  it('bozuk kayıt ekranı açılır ve silinebilir', () => {
    localStorage.setItem('rpg-battle-akin', '{bozuk');
    expect(ekran()).toContain(t().akin.broken);
  });
});

describe('APK: Serüven sızmaz', () => {
  const kaynak = import.meta.glob(['/src/**/*.ts', '/src/**/*.tsx', '!/src/**/*.test.*'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
  /** Değer içe aktarmaları (`import type` hariç), geçişli. */
  const erisim = (kok: string): Set<string> => {
    const gorulen = new Set<string>();
    const yol = [kok];
    for (let f = yol.pop(); f; f = yol.pop()) {
      if (gorulen.has(f)) continue;
      gorulen.add(f);
      for (const [, tip, hedef] of (kaynak[f] ?? '').matchAll(/^\s*(?:import|export)\s+(type\s)?[^'"]*?from\s+['"](\.[^'"]+)['"]/gm)) {
        if (tip) continue;
        const mutlak = new URL(hedef!, `file://${f}`).pathname;
        const dosya = [mutlak, `${mutlak}.ts`, `${mutlak}.tsx`, `${mutlak}/index.ts`].find((x) => x in kaynak);
        if (dosya) yol.push(dosya); else if (mutlak.endsWith('.json')) gorulen.add(mutlak);
      }
    }
    return gorulen;
  };
  it('Akın ekranı Serüven, Yolculuk ekranı, dünya, yerleşim ve simülasyon modüllerini içe aktarmaz; bayrağa bağlı değil', () => {
    const l = [...erisim('/src/screens/AkinScreen.tsx')];
    expect(l).toContain('/src/journey/engine.ts');
    expect(l.length).toBeGreaterThan(50);
    expect(l.filter((f) => /\/(sim|world|yerlesim)\/|journey\/(seruven|hapishane|sefer)|screens\/(Seruven|Journey|Sefer)|app\/(seruven|journey)|data\/(seruven|seferler|yerlesim|hapishane)/.test(f))).toEqual([]);
    expect(kaynak['/src/App.tsx']).toContain("onAkin={() => setScreen({ name: 'akin' })}");
    expect(kaynak['/src/App.tsx']).not.toMatch(/SERUVEN_AVAILABLE[^\n]*(onAkin|AkinScreen)/);
  });
});
