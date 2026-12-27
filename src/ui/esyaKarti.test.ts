/** HEX-TAKIM C: büyülü eşya kartı: tür adı, gerçek menzil ve yetenek, işleyen güçler, koşullu hasar (TR ve EN). Sayıların savaşla eşitliği `battle/kartSavas.test.ts`. */
import { afterAll, describe, expect, it } from 'vitest';
import { items, weapons, type Item } from '../data';
import { loadDescriptions } from '../data';
import { loadLang, setLang, t } from '../i18n';
import { kusanmaTuru, tabanAdaylari } from '../rules/kusanma';
import { gucYeri, ozelTurAdi } from '../rules/turAdi';
import { gucAdlari, itemDetail, itemSummary, KART_GUC } from './equipmentText';
import { kusanmaDegeri } from './kusanmaMetni';

const by = (id: string): Item => items.find((i) => i.id === id)!;
const kart = (id: string): string => { const i = by(id); return `${kusanmaDegeri(i, tabanAdaylari(i)[0] ?? null)} | ${itemSummary(i, true)}`; };
const dil = async (l: 'tr' | 'en') => { await loadLang(l); await loadDescriptions(l); await setLang(l); };
afterAll(() => dil('tr'));

describe('kart metni', () => {
  it('tür adı, menzil, yetenek, koşullu hasar (TR)', async () => {
    await dil('tr');
    expect(kart('boomerang')).toMatch(/^Boomerang · 1d8 ezici · 20\/60 ft, geri döner · Sv\.1 taş yuvası \| Geri Dönüş/);
    expect(kart('boomerang-l7')).toMatch(/^Boomerang · 1d8 \+3 ezici · 20\/60 ft, geri döner · Sv\.3 taş yuvası \| Geri Dönüş · Element yuvası/);
    expect(kart('war-fan-l7')).toMatch(/^War Fan · 1d6 \+3 gök gürültüsü · yakın dövüş ya da 30\/60 ft · CHA · Sv\.\d taş yuvası \|/);
    expect(kart('arcane-staff-l7')).toMatch(/^Quarterstaff · 1d8 \+3 kuvvet · yakın dövüş ya da 60\/120 ft, geri döner · büyü yeteneğiyle · Sv\.\d taş yuvası \|/);
    expect(kart('eye-medallion-l7')).toMatch(/^Medallion · 1d8 \+3 ışıltı · 60\/120 ft · CHA · Sv\.\d taş yuvası \|/);
    expect(kart('chakram-l7')).toMatch(/^Chakram · 1d6 \+3 kesici · yakın dövüş ya da 20\/60 ft/);
    expect(kart('whirlwind-katana')).toMatch(/^Katana · 1d8 \(1d10\) \+3 kesici · erişim 10 ft · STR ya da DEX · Sv\.\d taş yuvası \|/);
    expect(kart('under-flame')).toMatch(/^Longsword · 1d8 \(1d10\) \+3 nekrotik · yakın dövüş · Sv\.\d taş yuvası \| Kara Ateş · Söndüren Yara · Kapanmayan Yara · \+1 güç/);
    expect(kart('under-flame')).not.toContain('isabette');
    expect(kart('sacred-yataghan')).toMatch(/^Yataghan · 1d8 \(1d10\) \+3 ışıltı · yakın dövüş · STR ya da DEX · Sv\.\d taş yuvası \| \+2d10 ışıltı \(Fiend, Undead\)/);
    expect(kart('battering-ram-staff')).toContain('1d6 (1d8) +2 ezici');
    // Savaşta 2d6 ve 5 ft (oyuncu notu yazılı): kart sözünü tutar, oyun KATALOG-TAM'da karta uydurulur.
    expect(kart('mountain-crushers-chained-monolith')).toMatch(/^Maul · 2d8 \+3 ezici · erişim 10 ft/);
    expect(kart('kaltakkirans-maw-chain-greatsword')).toMatch(/^Greatsword · 1d6 kesici \+ 1d6 ezici \+ 1d6 delici \+3 · yakın dövüş ya da erişim 15 ft/);
    expect(itemDetail(by('boomerang-l1'))).toContain('Dart yetkinliği ve ustalığıyla kullanılır.');
  });
  it('EN', async () => {
    await dil('en');
    expect(kart('boomerang-l7')).toMatch(/^Boomerang · 1d8 \+3 bludgeoning · 20\/60 ft, returns · level 3 stone socket \| Return/);
    expect(kart('sacred-yataghan')).toMatch(/^Yataghan · 1d8 \(1d10\) \+3 radiant · melee · STR or DEX · level \d stone socket \| \+2d10 radiant \(Fiend, Undead\)/);
    expect(itemDetail(by('boomerang-l1'))).toContain('Used with Dart proficiency and mastery.');
  });
  it('tür adları istenen yirmi bir ad; ailelerin yedi evresinde', () => {
    expect([...new Set(items.map(ozelTurAdi).filter(Boolean))].sort()).toEqual(['Axe', 'Boomerang', 'Censer', 'Chakram', 'Crystal Dagger', 'Flying Sword', 'Footwraps', 'Handwraps', 'Harpoon', 'Harpoon Gun', 'Kanabo', 'Katana', 'Khopesh', 'Medallion', 'Perfume Bottle', 'Staff', 'Throwing Star', 'War Fan', 'War Scythe', 'Wrist Blade', 'Yataghan']);
    for (const a of ['boomerang', 'eye-medallion', 'war-fan', 'chakram', 'censer-mace', 'throwing-star', 'wrist-blade', 'crystal-dagger', 'war-yataghan', 'headsman-axe', 'harpoon-gun', 'wayfarer-staff', 'flying-sword', 'katana']) expect(items.filter((i) => i.aile === a && ozelTurAdi(i)).length, a).toBe(7);
    // Kendi tür adı olan silahın tabanı ayrıntıda yazılabilsin.
    for (const i of items.filter(ozelTurAdi)) expect(weapons.some((w) => w.id === i.katalog?.taban), i.id).toBe(true);
  });
  for (const l of ['tr', 'en'] as const) it(`${l}: işleyen gücü olan her eşya kartında en az birini gösterir; tamamı ⓘ kutusunda; üst satırdaki +N yinelenmez`, async () => {
    await dil(l);
    const bos: string[] = [];
    for (const i of items) {
      const o = itemSummary(i, !!kusanmaTuru(i)), d = itemDetail(i), g = gucAdlari(i);
      const guclu = (i.katalog?.ozellikler ?? []).some((x) => (x.durum === 'calisir' || x.durum === 'kismi') && gucYeri(x.ad, i.id) !== 'gizli');
      if (guclu && !g.slice(0, KART_GUC).every((x) => o.includes(x))) bos.push(`${i.id}: ${o}`);
      if (g.length > KART_GUC && !o.includes(t().equip.gucFazla(g.length - KART_GUC))) bos.push(`${i.id}: fazla yok`);
      // SRD eşyası: mekaniği olup özeti boş kalan yok.
      if (!i.katalog && !o.trim()) bos.push(`${i.id}: boş`);
      if (!d.trim() || /undefined|NaN/.test(o + d)) bos.push(`${i.id}: ${d}`);
      if (kusanmaTuru(i) === 'silah' && i.bonus?.weapon && o.includes(t().equip.itemEffect.weapon(i.bonus.weapon))) bos.push(`${i.id}: yinelenen bonus`);
      for (const x of i.katalog?.ozellikler ?? []) if (!d.includes((l === 'en' && x.en ? x.en : x).metin)) bos.push(`${i.id}: ⓘ kutusunda yok: ${x.ad}`);
    }
    expect(bos).toEqual([]);
  });
});
