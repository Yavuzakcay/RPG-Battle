/** Görev KUSANMA PR 2: büyülü silah, zırh ve kalkan oluşturucuda, kartta, Akın'da ve savaşta kendi adı ve ikonuyla; çantadan kuşan / çıkar. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { startBattle } from '../battle';
import { combatantFromSheet } from '../battle/create';
import { mk } from '../battle/fixtures';
import { items, loadMonsters } from '../data';
import { hasarMetni, itemSummary } from '../ui/equipmentText';
import { setLang, t } from '../i18n';
import { executeJourney, replayJourney } from '../journey/engine';
import type { JourneyCommand, JourneyEvent, JourneyState } from '../journey/types';
import { akinBaslat } from '../app/akinBattle';
import { characterIssues, newCharacter, type SavedCharacter } from '../rules/builder';
import { cikar, kusan, kusanmaSatirlari, kusanmaTuru, uyumDolu } from '../rules/kusanma';
import { deriveStats, type CharacterSheet } from '../rules/stats';
import { seededRng } from '../rules/dice';
import { attackChoices } from '../ui/mapView';
import { KusanmaPaneli } from '../ui/KusanmaPaneli';
import { Builder } from './Builder';
import { BuyuluListe } from './builder/Buyulu';

afterEach(() => setLang('tr'));
const kayit = (patch: Partial<CharacterSheet>): SavedCharacter => { const c = newCharacter('kus'); return { ...c, sheet: { ...c.sheet, name: 'Kuşanan', classId: 'fighter', raceId: 'human', lineageId: undefined, level: 5, armorName: 'Chain Mail', shield: false, weapons: [{ name: 'Longsword' }], itemNames: [], ...patch } }; };
const adim = (c: SavedCharacter) => renderToStaticMarkup(<Builder initial={c} taslak={{ c, adim: 'equipment', hizli: false }} onSave={() => {}} onCancel={() => {}} />).replaceAll('&#x27;', "'");
const satir = (h: string, id: string) => new RegExp(`<li class="eq-row[^"]*" data-esya="${id}">.*?</li>`, 's').exec(h)?.[0] ?? '';
const donanimli = (): SavedCharacter => { const c = kayit({}); return { ...c, sheet: ['Starcleave', 'Shadowknight Half Plate', 'Ring of Protection'].reduce((s, n) => kusan(s, n, { duzSakla: true }), c.sheet) }; };

describe('oluşturucu Donanım', () => {
  it('kuşanılan büyülü parça kendi bölümünde: ikon, değer, Çıkar; "Eşyalar"da ve "Eşya ekle"de yok', () => {
    const h = adim(donanimli());
    expect(satir(h, 'starcleave')).toContain('esya/kucuk/starcleave.webp');
    expect(satir(h, 'starcleave')).toContain('2d6 +2 kesici');
    expect(satir(h, 'shadowknight-half-plate')).toContain('AC 16 + DEX');
    expect(satir(h, 'chain-mail')).toContain('Kuşan');
    const ekle = h.slice(h.indexOf(t().builder.wiz.addItem));
    for (const it of items.filter((i) => kusanmaTuru(i))) expect(ekle.includes(`<b>${it.name}<`), it.id).toBe(false);
    for (const n of ['Cloak of Protection', 'Robe of Supreme Focus', 'Ammunition, +1']) expect(ekle, n).toContain(`<b>${n}<`);
    expect(ekle).not.toContain('<b>Barding<');
    for (const k of ['silah', 'zirh', 'kalkan']) expect(ekle).not.toContain(`>${t().builder.wiz.itemKinds[k]}<`);
  });
  it('türü seçilen eşyanın taban seçicisi satırında; uyum sayacı ortak (3/3 dolunca yenisi kapalı, nedeniyle)', () => {
    const s = ['Weapon, +1', 'Starcleave', 'Shadowknight Half Plate', 'Ring of Protection'].reduce((x, n) => kusan(x, n), kayit({}).sheet);
    expect(satir(adim({ ...kayit({}), sheet: s }), 'weapon-1')).toMatch(/<select aria-label="Weapon, \+1: Türü">.*<option value="Longsword" selected="">/s);
    expect(uyumDolu(s, 'Flame Tongue')).toBe(true);
    // Yerine geçen zırhın uyumu boşalır.
    expect(uyumDolu(s, 'Hellforge Plate')).toBe(false);
    const liste = renderToStaticMarkup(<BuyuluListe ilkArama="Flame Tongue" sheet={s} tur="silah" yalnizYetkin engel={() => null} onSec={() => {}} />);
    expect(liste).toMatch(/data-esya="flame-tongue" disabled=""/);
    // Şu an takılabilenler önce: ilk sayfada kapalı kart yok.
    expect(renderToStaticMarkup(<BuyuluListe ilkArama="" sheet={s} tur="silah" yalnizYetkin engel={() => null} onSec={() => {}} />)).not.toContain('disabled=""');
    expect(liste).toContain(t().builder.wiz.attuneFull(3));
  });
  it('büyülü liste: yetkinlik süzgeci büyülülere de işler; en çok 24 kart; gizli ve sahip olunan yok', () => {
    const say = (s: CharacterSheet, tur: 'silah' | 'zirh', y: boolean) => { const h = renderToStaticMarkup(<BuyuluListe ilkArama="" sheet={s} tur={tur} yalnizYetkin={y} engel={() => null} onSec={() => {}} />); return [Number(/fold-sum"> \((\d+)\)/.exec(h)![1]), (h.match(/data-esya=/g) ?? []).length] as const; };
    const w = kayit({ classId: 'wizard', armorName: 'Zırhsız' }).sheet;
    expect(say(w, 'silah', true)[0]).toBeLessThan(say(w, 'silah', false)[0]);
    expect(say(w, 'zirh', true)[0]).toBeLessThan(say(w, 'zirh', false)[0]);
    expect(say(w, 'silah', false)[1]).toBe(24);
    const hepsi = items.filter((i) => ['silah', 'odak', 'eldiven'].includes(kusanmaTuru(i)!) && !i.gizli).length;
    expect(say(w, 'silah', false)[0]).toBe(hepsi);
    expect(say(kusan(w, 'Starcleave'), 'silah', false)[0]).toBe(hepsi - 1);
  });
  it('EN: Türkçe etiket kalmaz', () => {
    setLang('en');
    const h = renderToStaticMarkup(<BuyuluListe ilkArama="" sheet={kayit({}).sheet} tur="silah" yalnizYetkin engel={() => null} onSec={() => {}} />);
    expect(h).toContain('Swords'); expect(h).toContain('Show more');
    expect(h).not.toMatch(/Kılıç|Yay|Hepsi|Nadirlik/);
  });
  it('kuşanılan sayfa eksiksiz: yeni sorun çıkmaz', () => {
    const once = characterIssues(kayit({})).map((x) => x.text);
    expect(characterIssues(donanimli()).map((x) => x.text).filter((x) => !once.includes(x))).toEqual([]);
  });
});

describe('kart paneli ve Akın', () => {
  it('panel üstündekileri ve çantayı ikonuyla yazar; kapalıyken düğmeler basılmaz', () => {
    const s = donanimli().sheet;
    expect(kusanmaSatirlari(s)).toMatchObject({ ustunde: [{ id: 'shadowknight-half-plate' }, { id: 'longsword' }, { id: 'starcleave' }], canta: [{ id: 'chain-mail' }] });
    const h = renderToStaticMarkup(<KusanmaPaneli sheet={s} onIslem={() => {}} />);
    expect(h.match(/data-testid="cikar"/g)).toHaveLength(3); expect(h.match(/data-testid="kusan"/g)).toHaveLength(1);
    const k = renderToStaticMarkup(<KusanmaPaneli sheet={s} onIslem={() => {}} kapali="şimdi olmaz" />);
    expect(k.match(/disabled=""/g)).toHaveLength(4);
  });
  it('çıkar ve geri kuşan: eşya kaybolmaz, AC geri gelir', () => {
    const s = donanimli().sheet, c = cikar(s, 'Shadowknight Half Plate');
    expect(c).toMatchObject({ armorName: 'Zırhsız', canta: ['Chain Mail', 'Shadowknight Half Plate'] });
    expect(deriveStats(kusan(c, 'Shadowknight Half Plate')).ac).toBe(deriveStats(s).ac);
  });
  it('Akın: savaş arasında kuşanılır, savaş sürerken reddedilir; kayıt baştan oynatılınca aynı', () => {
    const olaylar: JourneyEvent[] = [];
    let j: JourneyState | null = null;
    const yap = (c: JourneyCommand) => { const r = executeJourney(j, c, seededRng(3)); if (r.ok) { j = r.state; olaylar.push(...r.events); } return r; };
    const simdi = () => j as unknown as JourneyState;
    expect(yap(akinBaslat([donanimli()], { tur: 'karisik', zorluk: 'normal', uzunluk: 5 }, 42)).ok).toBe(true);
    const m = simdi().party[0]!;
    const giy = { type: 'equip_item', memberId: m.id, item: 'Chain Mail', giy: true } as const;
    expect(yap(giy).ok).toBe(false);
    expect(yap({ type: 'battle_result', outcome: 'won', xp: 0, statuses: { [m.id]: m.status } }).ok).toBe(true);
    const r = yap(giy);
    expect(r.ok && r.events).toEqual([{ type: 'item_equipped', memberId: m.id, item: 'Chain Mail', giy: true }]);
    expect(simdi().party[0]!.sheet).toMatchObject({ armorName: 'Chain Mail', canta: ['Shadowknight Half Plate'] });
    // Çantada olmayan yeniden kuşanılmaz.
    expect(yap(giy).ok).toBe(false);
    expect(replayJourney(olaylar)).toEqual(simdi());
  });
});

describe('hasar türü oyuncunun dilinde', () => {
  const TUR = /\b(slashing|piercing|bludgeoning|fire|cold|acid|poison|lightning|thunder|necrotic|radiant|force|psychic)( damage)?\b/i;
  it('eşya özeti ve canavar saldırısı Türkçede çevrili, İngilizcede aynen', async () => {
    const saldirilar = (await loadMonsters()).flatMap((m) => m.attacks.map((a) => a.damage)).filter((d) => / damage\b/.test(d));
    expect(saldirilar.length).toBeGreaterThan(300);
    expect(hasarMetni('7 (2d6) Fire damage plus 3 (1d6) Slashing damage.')).toBe('7 (2d6) ateş hasarı artı 3 (1d6) kesici hasar.');
    expect(hasarMetni('5 (1d10) Cold, Fire, or Lightning damage.')).toBe('5 (1d10) soğuk, ateş ya da yıldırım hasarı.');
    expect(saldirilar.map(hasarMetni).filter((x) => new RegExp(TUR.source.replace('( damage)?', ' damage'), 'i').test(x))).toEqual([]);
    for (const it of items.filter((i) => i.onHit && i.onHit.dice !== '0')) expect(itemSummary(it).split(' · ').filter((x) => /^(isabette|\+\d|hasar türü)/.test(x)).join(' · '), it.id).not.toMatch(TUR);
    setLang('en');
    expect(saldirilar.map(hasarMetni)).toEqual(saldirilar);
  });
});

describe('savaş ekranı', () => {
  it('hedef menüsünde büyülü ve düz silah ayrı, ikonlarıyla; giyilen büyülü zırh savaşçıda yazar', () => {
    const c = combatantFromSheet(donanimli().sheet, { id: 'A', ownerId: 'p1' });
    expect(c.giyilen).toEqual([{ id: 'shadowknight-half-plate', ad: 'Shadowknight Half Plate' }]);
    expect(combatantFromSheet(kayit({}).sheet, { id: 'A', ownerId: 'p1' }).giyilen).toBeUndefined();
    const s = startBattle('kus', 'd', [{ ...c, pos: null }, { ...mk('B', { side: 'enemies' }), pos: null }], () => 0.5).state;
    const l = attackChoices(s, 'A', 'B').filter((x) => x.id.startsWith('w'));
    expect(l.map((x) => [x.label, x.ikon])).toEqual(expect.arrayContaining([['Starcleave', 'starcleave'], ['Longsword', 'longsword']]));
    expect(l.find((x) => x.label.startsWith('Unarmed'))?.ikon).toBeUndefined();
  });
});
