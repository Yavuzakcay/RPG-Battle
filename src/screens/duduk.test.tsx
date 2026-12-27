/** Görev YOLDAS-DUDUK: çağırma penceresi, karakterin düdükleri ve Game Master izni; TR ve EN. */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { cagiranBilgisi, izinSatirlari, izinSayisi } from '../app/duduk';
import { setLang, t } from '../i18n';
import type { SavedCharacter } from '../rules/builder';
import { dudukVer, dudukDurumYaz, DUDUK_IDS, izinYaz, sikEkle, type YoldasIzni } from '../rules/duduk';
import { DudukPaneli } from '../ui/DudukPaneli';
import { DudukPenceresi } from '../ui/DudukPenceresi';
import { DudukIzinleri, DudukIzni, TekTek } from '../ui/gm/DudukIzni';
import { newRoom } from '../oda/model';
import { addOnlineCopy } from '../oda/store';
import { GmScreen } from './GmScreen';
import { PlayerScreen } from './PlayerScreen';
import { tokenFilters } from '../ui/statusFx';
import { tokenScale } from '../ui/tokenSize';
import { demoCharacters } from './fixtures';

const CH = demoCharacters()[0] as SavedCharacter;
const ile = (level: number, ...d: string[]): SavedCharacter => ({ ...CH, sheet: d.reduce((s, id) => dudukVer(s, id), { ...CH.sheet, level }) });
const pencere = (c: SavedCharacter, izinGerek = false, yer?: (m: { id: string }) => { neden?: string; boy?: string }) => renderToStaticMarkup(
  <DudukPenceresi kim="Bor" cagiran={cagiranBilgisi(c, izinGerek)} sik={c.sikYoldas ?? []} {...(yer ? { yer } : {})} onSec={() => {}} onSik={() => {}} onKapat={() => {}} />);
const kart = (html: string, id: string): string => new RegExp(`<li class="duduk-kart[^>]*>(?:(?!</li>).)*data-yoldas="${id}".*?</li>`).exec(html)?.[0] ?? '';

beforeAll(() => { setLang('tr'); });
afterEach(() => { setLang('tr'); });

describe('YOLDAS-DUDUK çağırma penceresi', () => {
  it('düdük çipleri, süzgeçler, kartta CR/boy/can; sınırı aşan soluk ve nedeniyle (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const D = t().duduk, m = pencere(ile(5, 'steel-whistle'));
      expect(m).toContain('data-testid="duduk-steel-whistle"');
      for (const x of ['duduk-ara', 'duduk-cr', 'duduk-suz-hayvan', 'duduk-suz-fuzyon', 'duduk-suz-ucar', 'duduk-suz-yuzer']) expect(m, x).toContain(`data-testid="${x}"`);
      expect(m).toContain(D.sinir.genel('2'));
      expect(m).toMatch(/CR 0 · Tiny · HP \d/);
      expect(m).toContain('data-testid="duduk-daha"');
      expect(m).not.toContain('duduk-suz-sik');
      const ejder = pencere(ile(10, 'chromatic-whistle'));
      expect(ejder).toContain('data-testid="duduk-renk-red"');
      expect(kart(ejder, 'young-red-dragon')).toContain('aria-disabled="false"');
      expect(kart(ejder, 'adult-red-dragon')).toContain(D.engel.seviye(15));
      expect(kart(ejder, 'adult-red-dragon')).toContain('kapali');
    }
  });
  it('izin gereken oyunda verilmeyen yaratık görünmez; hiç izin yoksa nedeni yazar', () => {
    const c = ile(5, 'diamond-whistle');
    expect(pencere(c, true)).toContain(t().duduk.izinsizDuduk);
    const v = pencere(izinYaz(c, { canavarlar: ['wolf'] }), true);
    expect(v.match(/data-testid="duduk-kart"/g)).toHaveLength(1);
    expect(kart(v, 'wolf')).toContain('aria-disabled="false"');
  });
  it('buraya sığmayan nedeniyle soluk; adlı yoldaş adıyla; yaralı ve düşmüş özel yaratık hâliyle', () => {
    const c = ile(20, 'sapphire-whistle');
    expect(kart(pencere(c, false, (m) => (m.id === 'alphlet' ? { neden: 'Buraya sığmıyor.' } : { boy: 'M' })), 'alphlet')).toContain('Buraya sığmıyor.');
    expect(kart(pencere(dudukDurumYaz(c, 'sapphire-whistle', { canavar: 'alphlet', hp: 3 })), 'alphlet')).toContain('HP 3/');
    expect(kart(pencere(dudukDurumYaz(c, 'sapphire-whistle', { canavar: 'alphlet', dustu: true })), 'alphlet')).toContain(t().duduk.engel.dustu);
    const adli = pencere(izinYaz(sikEkle(ile(5, 'steel-whistle'), 'wolf', 'Boz'), { canavarlar: ['wolf'] }), true);
    expect(kart(adli, 'wolf')).toContain('<strong>Boz</strong>');
    expect(kart(adli, 'wolf')).toContain('★');
  });
});

describe('YOLDAS-DUDUK karakter paneli ve Game Master izni', () => {
  const panel = (c: SavedCharacter) => renderToStaticMarkup(<DudukPaneli c={c} onUpdate={() => {}} />);
  it('düdüksüz karakterde nereden geldiği; düdüklerde sınır ve hâl; sık çağrılanlar adıyla', () => {
    expect(panel(CH)).toContain(t().duduk.bos);
    expect(panel(CH)).not.toContain('duduk-satir');
    const c = dudukDurumYaz(sikEkle(ile(20, 'golden-whistle', 'phoenix-whistle'), 'wolf', 'Boz'), 'phoenix-whistle', { canavar: 'kozmik-anka', dustu: true });
    const p = panel(c);
    expect(p.match(/data-testid="duduk-satir"/g)).toHaveLength(2);
    expect(p).toContain(t().duduk.sinir.genel('6'));
    expect(p).toContain(`: ${t().duduk.engel.dustu}`);
    expect(p).toContain('value="Boz"');
  });
  it('izin paneli: 16 düdük, hepsi, 5 hat, 10 renk; verilenler geri alınabilir; özet sayar', () => {
    const izin: YoldasIzni = { hepsi: true, canavarlar: ['tarrasque'], hatlar: ['delta'] };
    const h = renderToStaticMarkup(<DudukIzni c={izinYaz(ile(5, 'wooden-whistle'), izin)} onUpdate={() => {}} />);
    expect(h.match(/data-testid="duduk-ver-/g)).toHaveLength(DUDUK_IDS.length);
    expect(h.match(/data-testid="izin-hat-/g)).toHaveLength(5);
    expect(h.match(/data-testid="izin-renk-/g)).toHaveLength(10);
    expect(h).toContain('Tarrasque ✕');
    expect(izinSayisi(izin)).toBe(3);
    expect(renderToStaticMarkup(<DudukIzni c={CH} onUpdate={() => {}} dudukler={false} />)).not.toContain('duduk-ver-');
    const ozet = renderToStaticMarkup(<DudukIzinleri characters={[CH, ile(5, 'wooden-whistle')]} onUpdate={() => {}} />);
    expect(ozet).toContain(t().duduk.gm.ozet(0, 0));
    expect(ozet).toContain(t().duduk.gm.ozet(1, 0));
  });
  it('tek tek seçim: 156 hayvan, füzyon ve binek, 60 ejderha ve dört özel yaratık; çağıramayacağı nedeniyle; toplu izinli ayrı', () => {
    const c = izinYaz(ile(5, 'steel-whistle'), { canavarlar: ['wolf'], renkler: ['red'] });
    const l = izinSatirlari(c);
    expect(l).toHaveLength(220);
    expect(new Set(l.map((s) => s.m.id)).size).toBe(220);
    expect(l.find((s) => s.m.id === 'wolf')).toMatchObject({ verildi: 'tek', engel: null });
    expect(l.find((s) => s.m.id === 'young-red-dragon')).toMatchObject({ verildi: 'toplu', gereken: 'chromatic-whistle', engel: { kod: 'duduk' } });
    expect(izinSatirlari(c, { yalnizYeten: true }).every((s) => !s.engel)).toBe(true);
    expect(izinSatirlari(ile(5, 'metallic-whistle'), { ara: 'adult gold' })[0]!.engel).toEqual({ kod: 'seviye', seviye: 15 });
    const h = renderToStaticMarkup(<TekTek c={izinYaz(ile(20, 'chromatic-whistle'), { renkler: ['red'] })} onDegis={() => {}} />);
    expect(h).toContain(t().duduk.gm.toplu);
    expect(h).toContain('data-izin="black-dragon-wyrmling"');
    expect(h).not.toContain('data-izin="young-red-dragon"');
  });
});

describe('YOLDAS-DUDUK ekran bağlantıları', () => {
  const T = '2026-12-26T10:00:00.000Z';
  const liste = (c: SavedCharacter) => renderToStaticMarkup(<PlayerScreen characters={[c]} onEdit={() => {}} onDelete={() => {}} onBack={() => {}} onUpdate={() => {}} onKadro={() => {}} />);
  const gm = (c: SavedCharacter, kopya = true) => {
    const o = kopya ? addOnlineCopy(newRoom('o', 'Masa', T), { karakterId: c.id, istemciId: 'p', kopya: c, kopyaZamani: T }) : newRoom('o', 'Masa', T);
    return renderToStaticMarkup(<GmScreen characters={[c]} room={{ ...o, parti: [c.id] }} onRoomChange={() => {}} onUpdateCharacters={() => {}} onStart={() => {}} onBack={() => {}} />);
  };
  it('karakter kartı: "Düdüklerim" katı yalnız düdüğü ya da sık çağırdığı olanda; yaralı özel yaratık dinlenmeyi açar', () => {
    expect(liste(CH)).not.toContain('data-testid="duduk-kati"');
    expect(liste(ile(5, 'steel-whistle'))).toContain(t().duduk.fold(1));
    const dinlen = 'class="rest-fold', c = ile(20, 'ruby-whistle');
    expect(liste(c)).not.toContain(dinlen);
    expect(liste(dudukDurumYaz(c, 'ruby-whistle', { canavar: 'omeglet', dustu: true }))).toContain(dinlen);
  });
  it('Game Master kurulumu: karakterin yanında düdük ve izin sayısı, izin katı, seviye şartı anahtarı; "Savaşa gelir" yok (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      const G = t().duduk.gm, m = gm(izinYaz(ile(5, 'steel-whistle'), { hepsi: true, hatlar: ['alpha'] }));
      expect(m).toContain(G.ozet(1, 2));
      expect(m).toContain('data-testid="gm-duduk"');
      expect(m).toContain('data-testid="gm-seviyesiz"');
      const yok = gm(CH);
      expect(yok).toContain(`+ ${G.dudukVer}`);
      expect(yok).not.toContain('data-testid="gm-seviyesiz"');
    }
  });
});

it('YOLDAS-DUDUK: yoldaşın jetonu canavar boyunda ve kendi renginde (öbür çağrılar gibi soluk değil)', () => {
  const y = { side: 'party' as const, size: 'L' as const, yoldas: { duduk: 'steel-whistle' } as never, conditions: [], life: 'alive' as const, summon: { by: 'pc1' } as never };
  expect(tokenScale(y)).toBe(1.5);
  expect(tokenScale({ ...y, size: 'H', boyutAsil: 'G' })).toBe(2);
  expect(tokenFilters(y)).not.toContain('spirit');
  expect(tokenFilters({ ...y, yoldas: undefined as never })).toContain('spirit');
});
