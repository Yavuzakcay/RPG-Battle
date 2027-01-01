/** HEX-TAKIM D: kullanılamayan silah seçilemez: 12 sınıf × 12 aile, çoklu sınıf, pakt kılıcı, Akın ödülü, çanta, eski kayıt; "Kullanabildiklerim" ve "Hepsi" (TR ve EN). */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { hazirParti, HAZIR_SEVIYELER } from '../app/akinHazir';
import { alabilenler, akinOdulleri, esyaUygun, odulHavuzu } from '../app/akinOdul';
import { classes, items } from '../data';
import { setLang } from '../i18n';
import { executeJourney } from '../journey/engine';
import type { JourneyMember, JourneyState } from '../journey/types';
import { characterIssues, newCharacter, type SavedCharacter } from '../rules/builder';
import { esyaKazan, kilitliyiCantaya, kullanabilir, kusan, kusanmaTuru } from '../rules/kusanma';
import type { CharacterSheet } from '../rules/stats';
import { takmaEngeli } from '../rules/takmaKosulu';
import { KusanmaPaneli } from '../ui/KusanmaPaneli';
import { kapsamMetni, takmaMetni } from '../ui/takmaMetni';
import { Builder } from './Builder';
import { BuyuluListe } from './builder/Buyulu';

const esya = (id: string) => items.find((x) => x.id === id)!;
const kayit = (patch: Partial<CharacterSheet>): SavedCharacter => { const c = newCharacter('kul'); return { ...c, sheet: { ...c.sheet, raceId: 'human', lineageId: undefined, level: 5, itemNames: [], weapons: [], shield: false, ...patch } }; };
const PAKT = { classId: 'warlock', invocations: ['pact-of-the-blade'] };
const aileler = [...new Set(items.filter((i) => i.aile && i.uyumSinif).map((i) => i.aile!))];
const liste = (s: CharacterSheet, ilkArama: string, yalnizYetkin: boolean, tur: 'silah' | 'zirh' = 'silah') => renderToStaticMarkup(<BuyuluListe ilkArama={ilkArama} sheet={s} tur={tur} yalnizYetkin={yalnizYetkin}
  engel={(it) => { const e = takmaEngeli(s, it); return e ? takmaMetni(e) : null; }} onSec={() => {}} />);
const kartlar = (h: string) => [...h.matchAll(/<button[^>]*class="pick-card buyulu[^>]*data-esya="([^"]+)"[^>]*>/g)].map((m) => ({ id: m[1]!, kapali: m[0].includes('disabled'), soluk: m[0].includes('soluk') }));
afterEach(() => setLang('tr'));

describe('tek kapı', () => {
  it('12 sınıf × 30 aile: yalnız kendi sınıfı; pakt kılıcı ayrıca Pact of the Blade ister', () => {
    expect(aileler).toHaveLength(30); expect(classes).toHaveLength(12);
    const acik: string[] = [];
    for (const k of classes) for (const a of aileler) {
      const evreler = items.filter((i) => i.aile === a);
      const s = kayit(k.id === 'warlock' ? PAKT : { classId: k.id }).sheet;
      const sonuc = new Set(evreler.map((it) => !takmaEngeli(s, it)));
      expect(sonuc.size, `${k.id}/${a}`).toBe(1);
      expect([...sonuc][0], `${k.id}/${a}`).toBe(evreler[0]!.uyumSinif!.includes(k.id) && !(evreler[0]!.uyumAltSinif ?? evreler[0]!.yeniAltSinif)?.[k.id]);
      if ([...sonuc][0]) acik.push(`${k.id}/${a}`);
    }
    // TAS-VE-DORT-YER: küçük asa sekiz büyücü sınıfa, bumerang, çakram, kristal hançer, ninja yıldızı ve fırlatma hançeri birkaç sınıfa açık; bilek bıçağı yalnız Suikastçi'ye; meç ve Uçan Kılıç Wizard'da yalnız Kılıç Şarkısı'na; dövüş eldiveni Monk'a (Warlock'ta yalnız Glargin'e).
    expect(acik).toHaveLength(53);
    expect(takmaEngeli(kayit({ classId: 'warlock' }).sheet, esya('pact-blade-l1'))).toEqual({ neden: 'pakt' });
    expect(takmaEngeli(kayit({ classId: 'bard' }).sheet, esya('pact-blade-l1'))).toMatchObject({ neden: 'sinif', siniflar: ['Warlock'] });
  });
  it('çoklu sınıfta sınıflardan biri yeter; düz Boomerang basit silah yetkinliği olan herkese açık', () => {
    const cok = kayit({ classId: 'bard', classes: [{ classId: 'bard', level: 3 }, { classId: 'ranger', level: 2 }] }).sheet;
    expect(takmaEngeli(cok, esya('boomerang-l1'))).toBeNull(); expect(takmaEngeli(cok, esya('war-fan-l1'))).toBeNull(); expect(takmaEngeli(cok, esya('chakram-l1'))).not.toBeNull();
    for (const k of classes) expect(kullanabilir(kayit({ classId: k.id }).sheet, esya('boomerang')), k.id).toBe(true);
  });
  it('Akın ödülü: kilitli aile silahı yalnız kullanabilene; partide kimse kullanamıyorsa hiç çıkmaz', () => {
    const uye = (id: string, patch: Partial<CharacterSheet>): JourneyMember => ({ id, name: id, sheet: kayit(patch).sheet, status: { hp: 20, slots: [], resources: {}, hitDiceSpent: 0 } } as unknown as JourneyMember);
    const parti = [uye('a', { classId: 'fighter' }), uye('b', { classId: 'cleric' })];
    const kilitli = odulHavuzu().filter((i) => i.uyumSinif && !i.uyumSinif.some((x) => x === 'fighter' || x === 'cleric'));
    expect(kilitli.length).toBeGreaterThan(20);
    expect(kilitli.filter((i) => alabilenler(parti, i).length)).toEqual([]);
    expect(esyaUygun(kayit({ classId: 'warlock' }).sheet, esya('pact-blade-l2'))).toBe(false);
    for (let seed = 1; seed <= 60; seed++) for (const p of akinOdulleri({ seed, stop: 3, level: 9, items: [], party: parti } as unknown as JourneyState, parti)) {
      if (p.tur === 'esya') expect(kilitli.some((k) => k.id === p.id), p.id).toBe(false);
    }
  });
  it('hazır karakterlerde kullanamadıkları eşya yok', () => {
    for (const lv of HAZIR_SEVIYELER) for (const c of hazirParti(lv)) expect(c.sheet.itemNames.filter((n) => takmaEngeli(c.sheet, items.find((i) => i.name === n)!))).toEqual([]);
  });
});

describe('çanta ve eski kayıt', () => {
  const bumerang = esya('boomerang-l3');
  it('kazanılan kilitli silah çantaya; çantadan kuşanılamaz, nedeni yazar', () => {
    const s = esyaKazan(kayit({ classId: 'bard' }).sheet, bumerang.name);
    expect(s.itemNames).not.toContain(bumerang.name); expect(s.canta).toContain(bumerang.name);
    const h = renderToStaticMarkup(<KusanmaPaneli sheet={s} onIslem={() => {}} />);
    expect(h).toMatch(/Yalnız Ranger, Barbarian ya da Fighter<\/small>.*?<button[^>]*data-testid="kusan" disabled=""/s);
    const j = { kosu: {}, stopDone: true, route: { stops: [{ id: 'x', kind: 'battle' }] }, stop: 0, party: [{ id: 'a', name: 'a', sheet: s, status: {} }] } as unknown as JourneyState;
    const r = executeJourney(j, { type: 'equip_item', memberId: 'a', item: bumerang.name, giy: true }, () => 0.5);
    expect(JSON.stringify(r)).toContain('kuşanamaz');
  });
  it('kuşanılı kilitli silah oluşturucuda çantada durur: nedeni ve tek dokunuşla çıkarma; sorun sayılmaz', () => {
    const c = kayit({ classId: 'bard' }); c.sheet = kusan(c.sheet, bumerang.name);
    expect(c.sheet.itemNames).toContain(bumerang.name);
    expect(characterIssues(c).some((x) => x.text.includes(bumerang.name))).toBe(true);
    const s = kilitliyiCantaya(c.sheet);
    expect(s.canta).toContain(bumerang.name); expect(characterIssues({ ...c, sheet: s }).some((x) => x.text.includes(bumerang.name))).toBe(false);
    const ranger = kusan(kayit({ classId: 'ranger' }).sheet, bumerang.name);
    expect(kilitliyiCantaya(ranger)).toBe(ranger);
    const h = renderToStaticMarkup(<Builder initial={c} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
    const satir = h.slice(h.indexOf('eq-bag'), h.indexOf('</ul>', h.indexOf('eq-bag')));
    expect(satir).toContain(bumerang.name); expect(satir).toContain('Yalnız Ranger'); expect(satir).toContain('disabled=""'); expect(satir).toContain('eq-remove');
  });
});

describe('liste', () => {
  const bard = kayit({ classId: 'bard' }).sheet;
  it('Kullanabildiklerim: kendi ailesi üstte, kapalı ya da soluk kart yok; Hepsi: bumerang soluk ve kapalı, yetkinliksiz silah soluk ama açık', () => {
    const benim = kartlar(liste(bard, '', true));
    expect(benim.slice(0, 7).map((x) => esya(x.id).aile)).toEqual(Array(7).fill('war-fan'));
    expect(benim.some((x) => x.kapali || x.soluk || (esya(x.id).uyumSinif && !esya(x.id).uyumSinif!.includes('bard')))).toBe(false);
    expect(kartlar(liste(bard, bumerangAdi(), true))).toEqual([]);
    const h = liste(bard, bumerangAdi(), false);
    expect(kartlar(h)).toEqual([{ id: 'boomerang-l3', kapali: true, soluk: false }]);
    expect(h).toContain('<small class="error">Yalnız Ranger, Barbarian ya da Fighter</small>'); expect(h).not.toContain('buyulu-kapsam');
    const buyuk = liste(bard, 'Under Flame', false);
    expect(kartlar(buyuk)[0]).toEqual({ id: 'under-flame', kapali: false, soluk: true });
    expect(buyuk).toContain('Longsword yetkinliği olan'); expect(buyuk).toContain('Bu silahta yetkinliğin yok');
    expect(liste(kayit({ classId: 'warlock' }).sheet, esya('pact-blade-l1').name, false)).toContain('Pact of the Blade gerekir');
  });
  it('varsayılan görünüm Kullanabildiklerim', () => {
    const h = renderToStaticMarkup(<Builder initial={kayit({ classId: 'bard' })} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
    expect(h).toMatch(/aria-pressed="true"[^>]*>Kullanabildiklerim/); expect(h).toMatch(/aria-pressed="false"[^>]*>Hepsi/);
  });
  it('kapsam satırı her silah, zırh ve kalkanda; TR ve EN', () => {
    const hepsi = items.filter((i) => kusanmaTuru(i));
    for (const l of ['tr', 'en'] as const) { setLang(l); for (const i of hepsi) expect(kapsamMetni(i), i.id).toMatch(/\S/); }
    expect(kapsamMetni(esya('boomerang-l7'))).toBe('Ranger, Barbarian or Fighter only'); expect(kapsamMetni(esya('pact-blade-l1'))).toBe('Warlock only (Pact of the Blade)');
    expect(liste(bard, bumerangAdi(), false)).toContain('Ranger, Barbarian or Fighter only');
    setLang('tr');
    expect(kapsamMetni(esya('boomerang'))).toBe('Dart yetkinliği olan'); expect(kapsamMetni(esya('embercrown-hood'))).toBe('Büyü yapan sınıflar');
    expect(kapsamMetni(esya('kaltakkirans-paladin-armor'))).toBe('Ağır zırh eğitimi olan');
  });
});
function bumerangAdi(): string { return esya('boomerang-l3').name; }
