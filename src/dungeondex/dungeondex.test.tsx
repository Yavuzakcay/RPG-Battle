/**
 * Dungeondex (harita/belgeler/DUNGEONDEX-TASARIM.md): kayıt sayıları, kimlikler = SRD kimlikleri (yeni kimlik yok),
 * Türkçe açıklama kapsamı, SRD ham metni gösterilmez, EN arayüzde Türkçe metin + "yalnız Türkçe" notu, arama/süzgeç
 * ve ekranın sunucu çizimi (kategori, kart, Lisanslar ve atıf).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { armor, classes, cuggulMonsters, fuzyonEk, fuzyonMonsters, items, kadimMonsters, loadMonsters, muhurMonsters, monsters, obtainable, races, spells, weapons, yeniMonsters } from '../data';
import { subclassesOf } from '../rules/classFeatures';
import { looksEnglish } from '../data/aciklamaDil';
import { loadLang, setLang, t } from '../i18n';
import { APP_NAME } from '../app/appName';
import { buildDex, dexFilters, dexSearch, loadDexExtras, loadDexBosses, loadDexBossStubs, shownText, dexVisibleCount, CONDITION_IDS, DEX_CATS, DEX_VISIBLE_FILTERS, type DexCat, type DexEntry, type DexExtras } from './catalog';
import { Dungeondex, type DexView } from '../screens/Dungeondex';
import srdMonsters from '../../data/srd/monsters.json';
import kadimJson from '../../data/canavarlar-kadim.json';
import srdClasses from '../../data/srd/classes.json';
import { allInvocations } from '../rules/invocations';
import { classData } from '../data';
import notice from '../../NOTICE?raw';

let extras: Omit<DexExtras, 'mapNames'>;
let dex: Record<DexCat, DexEntry[]>;
beforeAll(async () => {
  await loadMonsters();
  // DEX-DUZELT: ekran gibi kâğıt bosslar önce taslak (motorsuz); değerleri yalnız boss testinde (`loadDexBosses`).
  extras = { ...(await loadDexExtras()), bosslar: await loadDexBossStubs() };
  setLang('tr');
  dex = buildDex({ ...extras, mapNames: {} });
});
const html = (initial: DexView) => renderToStaticMarkup(<Dungeondex onBack={() => {}} extras={extras} initial={initial} />);

describe('Dungeondex kataloğu', () => {
  it('kategori sayıları ve kimlikler mevcut kayıtlarla aynı', () => {
    // Görev DX-S: Sınıflar kategorisi eklendi (9 → 10); DUNGEONDEX-DUZEN: Eldritch Invocation ve Metamagic ayrı kategori (10 → 12).
    expect(DEX_CATS).toHaveLength(12);
    expect(dex.buyu.map((e) => e.id).sort()).toEqual(spells.map((s) => s.id).sort());
    expect(dex.buyu).toHaveLength(339);
    // Görev KATALOG-F2: 330 SRD canavarı + Dungeondex'teki kadim yaratıklar (`data/canavarlar-kadim.json`; gizli varyantlar yok).
    // KATALOG-DEX-DENGE-HAZIRLIK: + 30 Mühür Ruhu (`data/bosslar-muhur.json`); toplam 382.
    // Görev BOSS-ADLARI-DEX: + 3 kâğıt boss (Hex, Tarvok, Mora; `data/dungeondex-bosslar.json`); toplam 385.
    const gizli = new Set((kadimJson as unknown as { dexGizli: string[] }).dexGizli);
    const kadim = new Set(kadimMonsters().filter((m) => !gizli.has(m.id)).map((m) => m.id));
    const muhur = new Set(muhurMonsters().map((m) => m.id));
    expect(muhur.size).toBe(30);
    // Görev KARA-MALEK-KAGIT: + 7 kâğıt boss (Malek'in yedi hâli).
    const boss = new Set(['hex', 'tarvok', 'mora', 'malek-azurit', 'malek-kizil', 'malek-yesim', 'malek-altin', 'malek-ak', 'malek-mor', 'malek-kara',
      // UNUTULANLAR-1: Mahşer'in sekiz iblisi ve sekiz meleği.
      'hodbin', 'haris', 'hasid', 'gazab', 'atalet', 'semiz', 'fettan', 'cebin', 'yavuz', 'yalin', 'armagan', 'candan', 'rafet', 'mahir', 'mutedil', 'duru']);
    // Görev KESIM-VE-EKLEME: + 35 yeni yaratık (`data/canavarlar-yeni.json`; Kaşgarlı Mamut NPC, kaydı yok).
    // Görev KESIM-VE-EKLEME B: + 26 füzyon, Görev FUZYON-50: + 20 (`data/canavarlar-fuzyon.json`, Görev FUZYON-56: + 6, Görev BINEK-DENIZ-HAVA: + 5 ve iki kuş, Görev BIYOM-BINEK: + 5 ve sekiz yaratık, Görev KOZMIK-BESLI: + 6, Görev KOZMIK-IKI: + 3, Görev EMMARE-KAMILE: + 2 yaratık); hiçbir SRD hayvanı düşmez.
    // Görev CUGGUL-KAYIT: + 36 Cuggul (`data/canavarlar-cuggul.json`).
    // Görev MALEK-CAGIRMA: + Çekirdek Kulu (tek kayıt, altı görünüm; Yankı yok).
    const yeni = new Set([...yeniMonsters(), ...fuzyonMonsters(), ...cuggulMonsters()].map((m) => m.id).concat('cekirdek-kulu'));
    expect(yeni.size).toBe(35 + 26 + 20 + 6 + 36 + 1 + 7 + 13 + 3 + 6 + 2);
    expect(dex.canavar.find((e) => e.id === 'cekirdek-kulu')!.views).toHaveLength(6);
    expect(dex.canavar.some((e) => e.id === 'cekirdek-yankisi')).toBe(false);
    expect(dex.canavar).toHaveLength(330 + muhur.size + kadim.size + boss.size + yeni.size);
    // MONSTER-BOSS-DENGE: + 5 Kadim mücevher evresi; toplam 390. KESIM-VE-EKLEME: + 35.
    expect(dex.canavar).toHaveLength(390 + 35 + 26 + 20 + 6 + 7 + 36 + 1 + 16 + 7 + 13 + 3 + 6 + 2);
    expect(dex.canavar.filter((e) => gizli.has(e.id))).toEqual([]);
    for (const e of dex.canavar) if (!kadim.has(e.id) && !muhur.has(e.id) && !boss.has(e.id) && !yeni.has(e.id)) expect((srdMonsters.monsters as Record<string, unknown>)[e.id], e.id).toBeDefined();
    const armorCount = armor.filter((a) => (a as { srd?: string }).srd).length;
    // KANCA-122 C: ateşli silahlar (Musket, Pistol; `gizli`) Dungeondex'te yok.
    expect(dex.esya).toHaveLength(items.length + weapons.filter(obtainable).length + armorCount);
    expect(dex.tur.map((e) => e.id).sort()).toEqual(races.map((r) => r.id).sort());
    // DUNGEONDEX-CILA K3: Celestial'ın 3 Göksel Uyanış seçeneği alt soy listesinden çıktı, Celestial tür kartında bölüm (41 → 38).
    expect(dex.altsoy).toHaveLength(38);
    expect(dex.feat).toHaveLength(17);
    expect(dex.gecmis).toHaveLength(18); // GECMIS-GUNCELLE: + Korsan; GECMIS-YETIM: + Yetim; GECMIS-SON: + Zanaatkâr, Esnaf, Sanatkâr, Münzevi
    expect(dex.durum.map((e) => e.id).sort()).toEqual([...CONDITION_IDS].sort());
    // Yüklü her alt sınıf görünür (bulutta fikstür + bizim; yerelde 124, UC-ALT-SINIF: + 3).
    expect(dex.altsinif.map((e) => e.id).sort()).toEqual(classes.flatMap((c) => subclassesOf(c.id).map((s) => s.id)).sort());
    for (const c of DEX_CATS) expect(new Set(dex[c].map((e) => e.id)).size, c).toBe(dex[c].length);
  });
  it('Görev ASTROLOG-BURC: Astrolog kartında Burç Ruhu özelliğinin hemen altında 12 burç (ikon, TR ve EN)', () => {
    const rows = dex.altsinif.find((e) => e.id === 'imza_astrolog')!.sections[0]!.rows;
    const i = rows.findIndex((r) => r.name === 'Zodiac Spirit');
    const burc = rows.filter((r) => r.img);
    expect([i >= 0, rows.slice(i + 1, i + 13)]).toEqual([true, burc]);
    expect(burc).toHaveLength(12);
    for (const r of burc) expect([!!r.text?.tr, !!r.text?.en], r.name).toEqual([true, true]);
    expect(html({ cat: 'altsinif', id: 'imza_astrolog' } as DexView).match(/class="dex-burc"/g)).toHaveLength(12);
  });
  it('Türkçe açıklama kapsamı; SRD İngilizce ham metni hiçbir kartta yok', () => {
    for (const c of ['buyu', 'altsoy', 'feat', 'gecmis', 'durum'] as const) for (const e of dex[c]) expect(e.desc?.tr, `${c}/${e.id}`).toBeTruthy();
    for (const e of dex.esya) expect(e.desc?.tr ?? e.desc?.ui, e.id).toBeTruthy();
    for (const e of dex.canavar) expect(e.summary?.ui, e.id).toBeTruthy();
    for (const e of dex.altsinif) for (const r of e.sections[0]!.rows) expect(r.text?.tr, `${e.id}/${r.name}`).toBeTruthy();
    // Katalog eşyasının `text` alanı kendi Türkçe tanıtımıdır, SRD metni değil.
    const raw = new Set([...spells.map((s) => s.text), ...items.filter((i) => !i.katalog).map((i) => i.text)].filter((x) => x && x.length > 30));
    for (const c of DEX_CATS) for (const e of dex[c]) {
      for (const d of [e.desc, e.summary, e.extra, ...e.sections.flatMap((s) => s.rows.map((r) => r.text))]) {
        if (!d?.tr) continue;
        expect(raw.has(d.tr), `${c}/${e.id} ham metin`).toBe(false);
        expect(looksEnglish(d.tr), `${c}/${e.id} İngilizce`).toBe(false);
      }
    }
  });
  // Görev EN-ACIKLAMA: EN karşılığı (data/aciklamalar-en.json) artık var; yoksa Türkçe metin + "yalnız Türkçe" notu.
  it('EN arayüz: EN metni varsa o; yoksa Türkçe metin + "yalnız Türkçe" notu', () => {
    const fb = dex.buyu.find((e) => e.id === 'fireball')!;
    expect(shownText(fb.desc, 'tr')).toEqual({ text: fb.desc!.tr, trOnly: false });
    expect(shownText(fb.desc, 'en')).toEqual({ text: fb.desc!.en, trOnly: false });
    expect(fb.desc!.en).toMatch(/8d6 Fire damage/);
    expect(shownText({ tr: 'a' }, 'en')).toEqual({ text: 'a', trOnly: true });
    expect(shownText({ tr: 'a', en: 'b' }, 'en')).toEqual({ text: 'b', trOnly: false });
  });
  it('arama (TR ve EN ad, aksan duyarsız) ve süzgeçler', () => {
    expect(dexSearch(dex.buyu, 'FIREBALL', {}).map((e) => e.id)).toContain('fireball');
    expect(dexSearch(dex.durum, 'sağır', {}).map((e) => e.id)).toEqual(['deafened']);
    expect(dexSearch(dex.durum, 'SAGIR', {}).map((e) => e.id)).toEqual(['deafened']);
    expect(dexSearch(dex.buyu, '', { level: '3' }).every((e) => e.f.level === '3')).toBe(true);
    // FUZYON-KUYRUK 2: Füzyon sekmesi tek veri işaretinden (`isFusionMonster`): 46 füzyon hayvan (FUZYON-50: + 20) + 6 (FUZYON-56) + FUZYON-EK-4'ün dört yaratığı, arama sekmede de çalışır.
    expect(dexSearch(dex.canavar, '', { grup: 'fuzyon' }).map((e) => e.id).sort()).toEqual([...fuzyonMonsters().map((m) => m.id), ...fuzyonEk].sort());
    expect(dexSearch(dex.canavar, '', { grup: 'fuzyon' })).toHaveLength(66);
    // FUZYON-50: Zırhlı Deve Kuşu da eşleşir.
    expect(dexSearch(dex.canavar, 'deve kusu', { grup: 'fuzyon' }).map((e) => e.id).sort()).toEqual(['armor-ostrich', 'kiwi-camel']);
    expect(dexSearch(dex.canavar, 'wolf', { grup: 'fuzyon' }).every((e) => e.f.grup === 'fuzyon')).toBe(true);
    expect(dexSearch(dex.buyu, '', { cls: 'wizard' }).length).toBeGreaterThan(50);
    expect(dexSearch(dex.canavar, '', { type: 'dragon' }).length).toBeGreaterThan(10);
    expect(dexSearch(dex.esya, '', { kind: 'weapon' })).toHaveLength(weapons.filter(obtainable).length);
    const sf = dexFilters('buyu', dex.buyu);
    expect(sf.map((f) => f.key)).toEqual(['level', 'school', 'cls']);
    expect(sf[0]!.options).toHaveLength(10);
    expect(dexFilters('canavar', dex.canavar).map((f) => f.key)).toEqual(['cr', 'type']);
    for (const c of DEX_CATS) expect(dexFilters(c, dex[c]).length).toBeLessThanOrEqual(DEX_VISIBLE_FILTERS);
  });
  // CANAVAR-ESYA PR 2: üstünde taşıdığı eşyalar.
  it('canavar kartında "Üstünde taşıdığı": ikon, ad, nadirlik; her eşyanın sayfası var; eşyasız canavarda bölüm yok', () => {
    const esya = new Set(dex.esya.map((e) => e.id));
    for (const e of dex.canavar) {
      expect(e.tasinan?.map((x) => x.id), e.id).toEqual(extras.canavarEsya![e.id]);
      for (const x of e.tasinan ?? []) expect(esya.has(x.id), x.id).toBe(true);
    }
    const h = html({ cat: 'canavar', id: 'mummy-lord' });
    expect(h).toContain('data-testid="dex-tasinan"'); expect(h).toContain('Üstünde taşıdığı'); expect(h).toContain('esya/kucuk/khopesh.webp'); expect(h).toContain('Khopesh'); expect(h).toContain('Çok Nadir');
    expect(html({ cat: 'canavar', id: 'wolf' })).not.toContain('dex-tasinan');
  });
  // UNUTULANLAR-1 PR 2: evrim şeridi.
  it('evrim şeridi: 10 Mühür çizgisi, 5 mücevher hattı, 9 Cuggul kabilesi ve Bükrek; CR artar, hatsız kartta şerit yok', () => {
    const hatlar = new Map(dex.canavar.flatMap((e) => (e.evrim ? [[e.evrim.map((v) => v.id).join('>'), e.evrim] as const] : [])));
    expect(hatlar.size).toBe(10 + 5 + 9 + 1);
    for (const [k, l] of hatlar) {
      const cr = l.map((v) => (v.cr.includes('/') ? 0.5 : Number(v.cr)));
      expect([...cr].sort((a, b) => a - b), k).toEqual(cr);
      for (const v of l) expect(dex.canavar.find((e) => e.id === v.id)?.evrim, v.id).toBe(l);
    }
    // Verideki her hat eksiksiz karta geçer (yazım hatalı kimlik burada yakalanır).
    for (const h of extras.evrimHatlari ?? []) expect(hatlar.has(h.join('>')), h.join()).toBe(true);
    expect(dex.canavar.find((e) => e.id === 'gonca-i-bukrek')!.evrim!.map((v) => v.id)).toEqual(['bukrek-yavrusu', 'gonca-i-bukrek']);
    expect(dex.canavar.find((e) => e.id === 'wolf')!.evrim).toBeUndefined();
    const h = html({ cat: 'canavar', id: 'alphyr' });
    expect(h).toContain('data-testid="dex-evrim"'); expect(h.match(/aria-current="true"/g)).toHaveLength(1);
  });
  // KATALOG-DEX-DENGE-HAZIRLIK: Mühür Ruhu kartı: evrim çizgisi Sv.1 → Sv.2 → Sv.3, tür, hasar bağışıklığı/zayıflık, eylemler, Faz 2.
  it('Mühür Ruhu kartı: evrim sırası, savunma satırları, eylemler ve Faz 2 notu', () => {
    const c = dex.canavar.find((e) => e.id === 'cimbombom')!;
    expect(c.header).toMatch(/CR 24/); // DENGE-DEVAM 4: Galathar CR 26 → 24 (data/boss-cr-ayar.json)
    expect(c.header).toContain('İblis'); // DUNGEONDEX-CILA K1: tür etiketi arayüz dilinde (Fiend → İblis)
    const facts = Object.fromEntries(c.facts);
    expect(facts['Evrim']).toBe('Sv.3 · Ateş çizgisi');
    expect(facts['Hasar bağışıklığı']).toBe('ateş');
    expect(facts['Zayıflık']).toBe('soğuk');
    // UNUTULANLAR-1 PR 2: evrim çizgisi bağlantı düğmeleri yerine görselli şerit.
    expect(c.links.filter((l) => l.cat === 'canavar')).toEqual([]);
    expect(c.evrim?.map((v) => [v.id, v.img])).toEqual([['cim', 'boss/cim.webp'], ['cimbom', 'boss/cimbom.webp'], ['cimbombom', 'boss/cimbombom.webp']]);
    const rows = c.sections[0]!.rows;
    expect(rows.map((r) => r.name)).toEqual(expect.arrayContaining(['Bite', 'Claw', 'Hellfire Roar']));
    expect(rows.some((r) => r.tag?.startsWith('Efsanevi'))).toBe(true);
    const f2 = c.sections.find((s) => s.title === 'Faz 2 (yarı can)')!;
    expect(f2.rows[0]!.text?.tr).toContain('Taş Uyanışı');
    expect(dex.canavar.find((e) => e.id === 'cim')!.sections.some((s) => s.title === 'Faz 2 (yarı can)')).toBe(false);
    expect(dex.canavar.find((e) => e.id === 'mirage')!.links.map((l) => l.id)).toEqual(expect.arrayContaining(['charmed', 'frightened']));
  });

  it('BOSS-ADLARI-DEX: Hex, Tarvok, Mora Dungeondex\'te; değerler kâğıttan (savaştaki kâğıt düşmanla aynı), eşyalar katalog kaydına bağlı', async () => {
    const { kagitSheet, sheetFoeCombatant } = await import('../app/sheetFoe');
    const B = t().dex.pro.anaBoss;
    // DEX-DUZELT: tam değerler savaş motoruyla (ekranda liste açıldıktan sonra arka planda).
    const cv = buildDex({ ...extras, bosslar: await loadDexBosses(), mapNames: {} }).canavar;
    for (const id of ['hex', 'tarvok', 'mora']) {
      const e = cv.find((x) => x.id === id)!;
      const sheet = kagitSheet(`kagit:${id}`)!;
      const c = sheetFoeCombatant(sheet, { id });
      expect(e.name, id).toBe(B[id]!.tam);
      expect(e.header, id).toBe(`Orta İnsansı · CR ${sheet.bossProfili!.cr}`);
      const facts = Object.fromEntries(e.facts);
      expect([facts['AC'], facts['HP']], id).toEqual([String(c.ac), String(c.maxHp)]);
      expect(e.img, id).toBe(`boss/${id}.webp`);
      expect(e.desc?.tr && e.desc.en, id).toBeTruthy();
      expect(e.tags, id).toEqual(['Ana boss']);
      expect(e.sections[0]!.rows.some((r) => r.tag?.startsWith('Efsanevi')), id).toBe(true);
      // Savaşta seçilebilen canavar listesine karışmaz.
      expect(monsters.some((m) => m.id === id) || kadimMonsters().some((m) => m.id === id) || muhurMonsters().some((m) => m.id === id), id).toBe(false);
    }
    expect(Object.fromEntries(cv.find((x) => x.id === 'hex')!.facts)['Sınıf']).toBe('Paladin 11 · Warlock 5 · Sorcerer 4');
    // Silahlıyken Unarmed Strike ve fırlatma kopyası yazılmaz.
    expect(Object.fromEntries(cv.find((x) => x.id === 'mora')!.facts)['Saldırılar']).toBe('Abandoned Phylactery Pendulum, Quarterstaff');
    expect(Object.fromEntries(cv.find((x) => x.id === 'tarvok')!.facts)['Saldırılar']).toBe("Mountain-Crusher's Chained Monolith, Maul, Javelin");
    expect(cv.find((x) => x.id === 'mora')!.links.filter((l) => l.cat === 'esya').map((l) => l.id))
      .toEqual(['abandoned-phylactery-pendulum', 'robe-of-the-blindspot']);
    expect(cv.find((x) => x.id === 'hex')!.links.filter((l) => l.cat === 'esya').map((l) => l.id))
      .toEqual(['kaltakkirans-paladin-armor', 'kaltakkirans-maw-chain-greatsword']);
    // Arama ada göre bulur; Mora'nın ışınlanan efsanevi eylemi okunur.
    expect(dexSearch(cv, 'princeps', {}).map((x) => x.id)).toEqual(['hex']);
    expect(cv.find((x) => x.id === 'mora')!.sections[0]!.rows.find((r) => r.name === 'Gölge Kayması')?.text?.ui).toBe('30 ft ışınlanır.');
    // FUZYON-KUYRUK 3: Zihin Bükücü kartta (ad ve değerler boss profilinden); Hex ve Tarvok'ta yok.
    const zihin = cv.find((x) => x.id === 'mora')!.sections[0]!.rows.find((r) => r.name === 'Zihin Bükücü');
    expect(zihin?.text?.ui).toMatch(/WIS DC \d+ kurtarma.*DEX DC 14/);
    for (const id of ['hex', 'tarvok']) expect(cv.find((x) => x.id === id)!.sections[0]!.rows.some((r) => r.name === 'Zihin Bükücü'), id).toBe(false);
  }, 90_000); // Savaş motorunun ilk içe aktarımı paralel koşuda 30 sn'yi aşabiliyor (yalnız bu test motoru yükler).

  it('UNUTULANLAR-1: sekiz iblis ve sekiz melek kartı; etiket, seviye (CR yazmaz) ve değerler kâğıttan, imza silahı iki dilde', async () => {
    const { kagitBosslar, sheetFoeCombatant, sheetFoeCr } = await import('../app/sheetFoe');
    const mahser = kagitBosslar().filter((b) => b.grup === 'iblis' || b.grup === 'melek');
    expect(mahser).toHaveLength(16);
    const cv = buildDex({ ...extras, bosslar: await loadDexBosses(), mapNames: {} }).canavar;
    for (const b of mahser) {
      const id = b.id.slice('kagit:'.length), e = cv.find((x) => x.id === id)!, taslak = dex.canavar.find((x) => x.id === id)!;
      const c = sheetFoeCombatant(b.sheet, { id }), cr = sheetFoeCr(b.sheet).cr;
      const facts = Object.fromEntries(e.facts);
      expect(e.name, id).toBe(b.sheet.name);
      expect(e.header, id).toBe(`Büyük İnsansı · ${b.sheet.level}. seviye`);
      expect(e.sort, id).toBe(`${cr.padStart(6, '0')}${b.sheet.name}`);
      expect([taslak.header, taslak.f.cr, taslak.f.type, taslak.sort], id).toEqual([`${b.sheet.level}. seviye`, e.f.cr, e.f.type, e.sort]);
      expect([facts['AC'], facts['HP']], id).toEqual([String(c.ac), String(c.maxHp)]);
      expect([e.tags, taslak.tags], id).toEqual([[b.grup === 'iblis' ? 'İblis' : 'Melek'], [b.grup === 'iblis' ? 'İblis' : 'Melek']]);
      expect(e.img, id).toMatch(b.grup === 'iblis' ? new RegExp(`^boss/iblis-${id}\\.webp$`) : /^boss\/melek-.+\.webp$/);
      expect(e.desc?.tr && e.desc.en, id).toBeTruthy();
      expect(facts['Saldırılar'], id).toBeTruthy();
    }
    const satir = (list: typeof cv, id: string) => list.find((x) => x.id === id)!.sections[0]!.rows;
    expect(satir(cv, 'hodbin').map((r) => r.name)).toEqual(['Taç Kıran', 'Taç Kıran']);
    expect(satir(cv, 'hodbin')[0]!.text?.ui).toContain('6d6 ışıltı');
    await loadLang('en');
    setLang('en');
    try {
      const en = buildDex({ ...extras, bosslar: await loadDexBosses(), mapNames: {} }).canavar;
      expect(en.find((x) => x.id === 'hodbin')!.tags).toEqual(['Demon']);
      expect(satir(en, 'hodbin').map((r) => r.name)).toEqual(['Crownbreaker', 'Crownbreaker']);
      expect(satir(en, 'hodbin')[1]!.text?.ui).toContain('Crownbreaker');
      for (const b of mahser) for (const r of satir(en, b.id.slice('kagit:'.length))) expect(`${r.name} ${r.text?.ui ?? ''}`, b.id).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
    } finally { setLang('tr'); }
  }, 90_000);

  it('DEX-DUZELT: liste motoru beklemez; boss taslağı ad, CR, portre ve özetle, değerler yerine "yükleniyor"', () => {
    for (const id of ['hex', 'tarvok', 'mora']) {
      const e = dex.canavar.find((x) => x.id === id)!;
      expect(e.name, id).toBe(t().dex.pro.anaBoss[id]!.tam);
      expect([e.summary?.ui, e.img, e.tags], id).toEqual(['Değerler yükleniyor…', `boss/${id}.webp`, ['Ana boss']]);
      expect(e.header, id).toMatch(/^CR \d+$/);
      expect(e.desc?.tr, id).toBeTruthy();
    }
  });

  it('bağlantılar yalnız var olan kayıtlara', () => {
    for (const c of DEX_CATS) for (const e of dex[c]) for (const l of e.links) if (l.id) expect(dex[l.cat].some((x) => x.id === l.id), `${e.id} → ${l.cat}/${l.id}`).toBe(true);
    expect(dex.canavar.find((e) => e.id === 'adult-black-dragon')!.links.some((l) => l.cat === 'buyu')).toBe(true);
    expect(dex.canavar.find((e) => e.id === 'aboleth')!.facts.some(([, v]) => v === 'Lawful Evil')).toBe(true);
  });
});

describe('Dungeondex ekranı', () => {
  it('kategori listesi ve Lisanslar ve atıf', () => {
    const m = html({ cat: null, id: null });
    for (const c of DEX_CATS) expect(m).toContain(`dex-cat-${c}`);
    const lic = html({ cat: 'lisans', id: null });
    expect(lic).toContain('Creative Commons Attribution 4.0');
    expect(lic).toContain(APP_NAME.replace('&', '&amp;'));
    expect(notice).toContain('SRD 5.2.1');
    // Kitap kabuğunda lisans sayfasına iki yol: içindekiler görünümü ve parşömen gezinmesindeki "Lisans / Atıf" düğmesi
    // (her görünümde, lisans sayfasının kendisi hariç; sekme şeridi parşömen gezinmesiyle kalktı, ad137e7c).
    expect(m).toContain('dex-cat-lisans');
    for (const v of [{ cat: null, id: null }, { cat: 'buyu', id: null }, { cat: 'buyu', id: 'fireball' }, { cat: 'altsinif', id: null }] as DexView[]) {
      const h = html(v);
      expect(h, JSON.stringify(v)).toContain('data-testid="dex-nav-lisans"');
      expect(h.slice(h.indexOf('ddk-pagenav'), h.indexOf('</nav>', h.indexOf('ddk-pagenav')))).toContain(t().dex.licenseNav);
    }
    expect(lic).not.toContain('dex-nav-lisans');
    expect(lic).toContain(notice.split(/\r?\n/).slice(1).join('\n').trim().slice(0, 60));
  });
  it('alt sınıf kartı: prospektüs rol ve özellik satırlarını tekrarlamaz, durum sayımını ekler', () => {
    const e = dex.altsinif[0]!;
    const m = html({ cat: 'altsinif', id: e.id });
    expect(m).toContain('data-testid="dex-card"');
    expect(m).toContain('pro-durum');
    expect(m).not.toContain('pro-ne');
    expect(m).not.toContain('pro-etken');
    // Prospektüs bloğu (kartın içinde) rolü ve özellik adlarını yazmaz; bunlar kartın kendi satırlarında.
    const pro = m.slice(m.indexOf('<div class="pro">'), m.indexOf('</div>', m.indexOf('<div class="pro">')));
    if (e.summary?.tr) expect(pro).not.toContain(e.summary.tr.replace(/&/g, '&amp;'));
    for (const r of e.sections[0]!.rows) expect(pro).not.toContain(r.name.replace(/&/g, '&amp;'));
  });
  it('kayıt kartı: ad İngilizce, açıklama Türkçe, bağlantılar; EN arayüzde İngilizce açıklama', () => {
    const m = html({ cat: 'buyu', id: 'fireball' });
    expect(m).toContain('data-testid="dex-card"');
    expect(m).toContain('Fireball');
    expect(m).toContain('8d6');
    expect(m).not.toContain('srdPage');
    setLang('en');
    try {
      dex = buildDex({ ...extras, mapNames: {} });
      const e = html({ cat: 'buyu', id: 'fireball' });
      expect(e).toContain('8d6 Fire damage');
      expect(e).not.toContain(t().common.descTrOnly);
      expect(e).toContain('Spells');
    } finally { setLang('tr'); }
  });
  it('KESIM-VE-EKLEME D: boss giriş görseli Gonca-i Bükrek sayfasının üst bandı; diğer kartlarda bant yok', () => {
    const m = html({ cat: 'canavar', id: 'gonca-i-bukrek' });
    expect(m).toContain('data-testid="dex-banner"');
    expect(m).toContain('boss-giris/gonca-i-bukrek.webp');
    expect(html({ cat: 'canavar', id: 'goblin' })).not.toContain('dex-banner');
  });
  it('alt sınıf listesi: yüklü sayı beklenenin altındaysa "içerik eksik" notu, çökmez', () => {
    const m = html({ cat: 'altsinif', id: null });
    if (dex.altsinif.length < 124) expect(m).toContain('İçerik eksik');
    else expect(m).not.toContain('İçerik eksik');
  });
});

describe('Dungeondex: Sınıflar kategorisi (Görev DX-S)', () => {
  beforeAll(() => { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); });
  const kind = (k: string) => (k === 'class' ? dex.sinif : k === 'invocation' ? dex.invocation : dex.metamagic).filter((e) => e.f.kind === k);
  it('Sınıflar yalnız 12 sınıf; Eldritch Invocation ve Metamagic kendi kategorilerinde (DUNGEONDEX-DUZEN); kimlikler veriden', () => {
    expect(dex.sinif).toHaveLength(12);
    expect(dex.sinif.every((e) => e.f.kind === 'class')).toBe(true);
    expect(dex.sinif.map((e) => e.id).sort()).toEqual(classes.map((c) => c.id).sort());
    expect(dex.invocation.map((e) => e.id).sort()).toEqual(allInvocations().map((v) => v.id).sort());
    const mm = Object.values(classData.mechanics.features).find((m) => m.metamagic)?.metamagic;
    expect(dex.metamagic.map((e) => e.id).sort()).toEqual(Object.keys(mm?.costs ?? {}).sort());
    expect(dexFilters('sinif', dex.sinif)).toEqual([]);
    // Başlıkta kayıt türü tekrarlanmaz (kategori ve plaka söyler); sınıf + seviye / bedel arayüz dilinde.
    expect(dex.invocation.find((e) => e.id === 'devils-sight')!.header).toBe('Warlock · 2. seviyeden');
    for (const e of dex.metamagic) expect(e.header, e.id).toMatch(/^Sorcerer · \d+ SP$/);
    // Başka sınıf özelliği/alt tür yanlış sekmede değil: sınıf seçenekleri yalnız sınıf kartında satır.
    for (const c of DEX_CATS) if (c !== 'invocation') expect(dex[c].some((e) => e.f.kind === 'invocation'), c).toBe(false);
    for (const c of DEX_CATS) if (c !== 'metamagic') expect(dex[c].some((e) => e.f.kind === 'metamagic'), c).toBe(false);
  });
  it('sınıf kartı: zar, birincil yetenek, kurtarma, zırh/silah; seviye 1–20 özellikleri SRD tablosundan; bağlantılar', () => {
    const b = dex.sinif.find((e) => e.id === 'barbarian')!;
    const facts = Object.fromEntries(b.facts);
    expect(facts['Can zarı']).toBe('d12');
    expect(facts['Birincil yetenek']).toBe('Güç (STR)');
    expect(facts['Kurtarma yetkinlikleri']).toBe('Güç (STR), Dayanıklılık (CON)');
    expect(dex.sinif.find((e) => e.id === 'fighter')!.facts.find(([k]) => k === 'Birincil yetenek')?.[1]).toBe('Güç (STR) ya da Çeviklik (DEX)');
    for (const c of classData.progression) {
      const e = dex.sinif.find((x) => x.id === c.id)!;
      const rows = e.sections[0]!.rows;
      expect(rows.length, c.id).toBe(c.rows.reduce((n, r) => n + r.features.length, 0));
      expect(Math.max(...rows.map((r) => r.level ?? 0)), c.id).toBe(20);
      expect(e.links.some((l) => l.cat === 'altsinif' && l.filter?.[1] === c.id), c.id).toBe(true);
    }
    expect(dex.sinif.find((e) => e.id === 'wizard')!.links.some((l) => l.cat === 'buyu')).toBe(true);
    expect(b.links.some((l) => l.cat === 'buyu')).toBe(false);
    expect(dex.sinif.find((e) => e.id === 'fighter')!.links.some((l) => l.cat === 'feat' && l.filter?.[1] === 'Fighting Style')).toBe(true);
    // Warlock → Invocation'lar, Sorcerer → Metamagic (yeni kategorinin listesi); Invocation ön şartı Invocation kategorisinde.
    expect(dex.sinif.find((e) => e.id === 'warlock')!.links.some((l) => l.cat === 'invocation' && !l.id && !l.filter)).toBe(true);
    expect(dex.sinif.find((e) => e.id === 'sorcerer')!.links.some((l) => l.cat === 'metamagic' && !l.id && !l.filter)).toBe(true);
    for (const e of dex.invocation) expect(e.links.some((l) => l.cat === 'sinif' && l.id === 'warlock'), e.id).toBe(true);
    expect(dex.invocation.flatMap((e) => e.links).filter((l) => l.cat !== 'sinif').every((l) => l.cat === 'invocation')).toBe(true);
    // Bağlantılı alt sınıflar: süzgeç o sınıfın yüklü alt sınıflarının hepsini verir.
    expect(dexSearch(dex.altsinif, '', { cls: 'warlock' }).map((e) => e.id).sort()).toEqual(subclassesOf('warlock').map((s) => s.id).sort());
  });
  it('açıklama kapsamı: her özellik satırında Türkçe açıklama ya da "Açıklama yok"; eksikler yalnız genel yer tutucular', () => {
    const missing: string[] = [];
    for (const e of kind('class')) for (const r of e.sections[0]!.rows) {
      expect(r.text?.tr ?? r.text?.ui, `${e.id}/${r.name}`).toBeTruthy();
      if (!r.text?.tr) missing.push(`${e.id}/${r.name}`);
    }
    // 12 sınıf × (alt sınıf seçimi, Ability Score Improvement, alt sınıf özelliği, Epic Boon) = 48; bunlar kartta "Açıklama yok".
    const generic = /Subclass$|Ability Score Improvement|Subclass feature|Epic Boon/;
    expect(missing.filter((m) => !generic.test(m))).toEqual([]);
    console.log(`DX-S sınıf özelliği açıklaması yok: ${missing.length} satır, ${new Set(missing).size} benzersiz özellik`);
    for (const e of kind('invocation')) expect(e.desc?.tr, e.id).toBeTruthy();
    for (const e of kind('metamagic')) expect(e.desc?.ui, e.id).toBeTruthy();
  });
  it('SRD İngilizce ham metni ve sayfa numarası yok', () => {
    const raw = (srdClasses.classes as Array<{ features: Array<{ text?: string }>; source: { page: number } }>).flatMap((c) => c.features.map((f) => f.text ?? ''))
      .filter((x) => x.length > 30).map((x) => x.slice(0, 40));
    // Görev EN-ACIKLAMA: `en` alanı SRD İngilizce metnini taşıyabilir (EN arayüz); Türkçe alanlarda ham metin yok.
    const all = JSON.stringify([...dex.sinif, ...dex.invocation, ...dex.metamagic], (k, v) => (k === 'en' ? undefined : v));
    for (const r of raw) expect(all.includes(r), r).toBe(false);
    expect(all).not.toMatch(/"(page|source|srdPage)"/);
    for (const e of [...dex.sinif, ...dex.invocation, ...dex.metamagic]) for (const d of [e.desc, e.summary, ...e.sections.flatMap((s) => s.rows.map((r) => r.text))]) {
      if (d?.tr) expect(looksEnglish(d.tr), `${e.id} İngilizce`).toBe(false);
    }
    const m = html({ cat: 'sinif', id: 'barbarian' });
    expect(m).toContain('Rage');
    expect(m).not.toMatch(/s\. ?\d{2,3}\b|page \d/i);
  });
  it('EN arayüz: başlıklar İngilizce, açıklamalar İngilizce', () => {
    setLang('en');
    try {
      dex = buildDex({ ...extras, mapNames: {} });
      const m = html({ cat: 'sinif', id: 'barbarian' });
      expect(m).toContain('Hit Point Die');
      expect(m).not.toContain(t().common.descTrOnly);
      expect(m).toContain('Classes');
    } finally { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); }
  });
});

describe('DUNGEONDEX-DUZEN: vitrin logosu, tek yedek, EN rol satırı', () => {
  it('kayıt seçili değilken vitrinde oyunun logosu (kitap simgesi yok); kategoride de', () => {
    for (const v of [{ cat: null, id: null }, { cat: 'buyu', id: null }] as DexView[]) {
      const m = html(v);
      expect(m, JSON.stringify(v)).toContain('data-testid="dex-vitrin-logo"');
      expect(m).toContain('logo/logo-masaustu.webp');
      expect(m).toContain(`alt="${APP_NAME.replace('&', '&amp;')}"`);
      expect(m).not.toContain('ddk-vitrin-ph');
    }
  });
  it('yedek kayıtların hepsinde tür etiketi var; büyü okulunda glif görseli, diğerlerinde yedek glif', async () => {
    const { dexRecord, fallbackOf } = await import('../ui/galeri/Galeri');
    const { hasGlyph } = await import('../ui/glyph/glyphs');
    let n = 0;
    for (const c of DEX_CATS) for (const e of dex[c]) {
      const r = dexRecord(c, e.id);
      if (!r || r.kaynak !== 'yedek') continue;
      n++;
      const fb = fallbackOf(r);
      expect(fb.label, `${c}/${e.id}`).not.toBeNull();
      expect(fb.glyph, `${c}/${e.id}`).not.toBe('?');
      if (c === 'buyu') expect(hasGlyph(fb.glifAd ?? ''), e.id).toBe(true);
    }
    expect(n).toBeGreaterThan(100);
    // DEX-DUZELT: Dancing Lights EFEKT-BAGLA'da gerçek efekt kazandı (yedek değil). Aynı sınama veriden seçilen, hâlâ yedek glif
    // kullanan bir Illusion büyüsüyle: okul glifi ve iki dilde okul adı.
    const ill = spells.filter((s) => s.school === 'Illusion').map((s) => dexRecord('buyu', s.id)).find((r) => r?.kaynak === 'yedek');
    expect(ill, 'yedek glifli Illusion büyüsü').toBeDefined();
    expect(fallbackOf(ill!)).toMatchObject({ glifAd: 'illusion', label: { tr: 'Illusion', en: 'Illusion' } });
  }, 30000); // galeri parçasının ilk içe aktarımı paralel koşuda 5 sn'yi aşabiliyor
  it('alt sınıf başlığındaki rol arayüz dilinde', () => {
    setLang('en');
    try {
      const d = buildDex({ ...extras, mapNames: {} });
      for (const c of classes) for (const s of subclassesOf(c.id)) {
        const e = d.altsinif.find((x) => x.id === s.id)!;
        if (s.role?.en) expect(e.header, s.id).toBe(`${c.name} · ${s.role.en}`);
      }
    } finally { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); }
  });
});

describe('DUNGEONDEX-CILA: K1 canavar türü, K2 feat etiketi, K3 Göksel Uyanış, K4 sayfa eşiği', () => {
  it('K1: canavar başlığında boyut ve tür arayüz dilinde; ad İngilizce', () => {
    const g = () => dex.canavar.find((e) => e.id === 'bandit')!;
    expect(g().header).toBe('Orta İnsansı · CR 1/8');
    expect(g().name).toBe('Bandit');
    const typeOpts = dexFilters('canavar', dex.canavar).find((f) => f.key === 'type')!.options.map((o) => o.label);
    // DEX-TUR-AD: Aberration "Kozmoz Garibesi", Monstrosity "Canavarımsı" (kullanıcı kararı; kimlik aynı).
    expect(typeOpts).toEqual(expect.arrayContaining(['Ejderha', 'Kozmoz Garibesi', 'Canavarımsı']));
    expect(typeOpts).not.toContain('Sapkın');
    expect(dex.canavar.find((e) => e.id === 'aboleth')!.header).toMatch(/^Büyük Kozmoz Garibesi · CR /);
    expect(dex.canavar.find((e) => e.id === 'owlbear')!.header).toMatch(/^Büyük Canavarımsı · CR /);
    setLang('en');
    try {
      dex = buildDex({ ...extras, mapNames: {} });
      expect(g().header).toBe('Medium Humanoid · CR 1/8');
      for (const e of dex.canavar) expect(e.header, e.id).not.toMatch(/[ğüşıöçĞÜŞİÖÇ]/);
    } finally { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); }
    for (const e of dex.canavar) expect(e.header, e.id).not.toMatch(/\b(Humanoid|Beast|Dragon|Fiend|Undead|Monstrosity)\b/);
  });
  it('K2: Fighter bağlantısı ve feat kategorileri arayüz dilinde', () => {
    const link = () => dex.sinif.find((e) => e.id === 'fighter')!.links.find((l) => l.cat === 'feat' && l.filter?.[1] === 'Fighting Style')!;
    expect(link().label).toBe("Dövüş tarzı feat'leri");
    expect(new Set(dex.feat.map((e) => e.header))).toEqual(new Set(['Köken', 'Genel', 'Dövüş tarzı', 'Destansı lütuf']));
    setLang('en');
    try { dex = buildDex({ ...extras, mapNames: {} }); expect(link().label).toBe('Fighting Style feats'); }
    finally { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); }
  });
  it('K3: Göksel Uyanış Celestial tür kartında bölüm, alt soy listesinde yok', () => {
    expect(dex.altsoy.some((e) => e.id.startsWith('celestial/'))).toBe(false);
    const c = dex.tur.find((e) => e.id === 'celestial')!;
    expect(c.links.some((l) => l.cat === 'altsoy')).toBe(false);
    const sec = c.sections.find((x) => x.title.startsWith('Göksel Uyanış'))!;
    expect(sec.rows).toHaveLength(3);
    for (const r of sec.rows) expect(r.text?.tr, r.name).toBeTruthy();
    const m = html({ cat: 'tur', id: 'celestial' });
    expect(m).toContain('Göksel Uyanış (3. seviyeden)');
  });
  it('K4: kalan ≤ 5 ise hepsi, > 5 ise sayfa', () => {
    expect(dexVisibleCount(41, 40)).toBe(41);
    expect(dexVisibleCount(45, 40)).toBe(45);
    expect(dexVisibleCount(46, 40)).toBe(40);
    expect(dexVisibleCount(10, 40)).toBe(10);
    expect(html({ cat: 'buyu', id: null })).toContain('dex-more');
  });
});

describe('Kitap kabuğu: prospektüs sağ sayfada, EN etiketleri', () => {
  it('büyü/eşya/feat kartında prospektüs bölümleri; EN arayüzde yalnız Türkçe satır yok, veri satırları İngilizce', () => {
    const tr = html({ cat: 'buyu', id: 'fireball' });
    expect(tr).toContain('data-key="ne"');
    expect(tr).toContain('data-key="durum"');
    expect(html({ cat: 'esya', id: 'alchemists-fire' })).toContain('class="pro"');
    setLang('en');
    try {
      const en = html({ cat: 'buyu', id: 'fireball' });
      expect(en).toContain('Active ingredients');
      expect(en).toContain('8d6 fire');
      expect(en).not.toContain('data-key="ne"'); // yalnız Türkçe paragraf EN'de gizli
      expect(en).not.toContain(t().common.descTrOnly);
    } finally { setLang('tr'); }
  });
  it('canavar teması ve harita adı EN karşılığıyla (kimlik aynı)', () => {
    setLang('en');
    try {
      const d = buildDex({ ...extras, mapNames: { orman: t().gm.mapInfo['magara']!.name } });
      const g = d.canavar.find((e) => e.id === 'goblin-warrior')!;
      expect(g.tags).toContain('Goblinoids and small folk');
      expect(g.tags.some((x) => /[ğüşıöçĞÜŞİÖÇ]/.test(x))).toBe(false);
      expect(t().gm.mapInfo['magara']!.name).toBe('Cave');
    } finally { setLang('tr'); dex = buildDex({ ...extras, mapNames: {} }); }
  });
});
