/**
 * Görev BOSS-ATOLYESI (B): kayıtlı canavar modeli (şablondan kayıt, motor kaydı, CR, paket) ve depolama (localStorage + görsel
 * deposu). Motor bağı kural sürümü 122+: savaşçının `monsterId`'si şablon, kapatılan yetenekler süzülür.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { getMonster } from '../data';
import { combatantFromMonster, startBattle } from '../battle/create';
import { legendaryOf } from '../battle/boss';
import { abilitiesOf, passiveOf } from '../battle/monsterAbilities';
import { mk } from '../battle/fixtures';
import type { BattleState, Combatant } from '../battle/types';
import {
  ATOLYE_HP_MAX, PAKET_CANAVAR_MAX, PAKET_TUR, bosKayit, formdanKayit, kayitCr, kayitSorunlari, kayittanCanavar, kopyala, paketOku, paketYaz,
  sablondanKayit, sablonlar, sablonYetenekleri, type KayitliCanavar,
} from './bossAtolye';
import {
  CANAVARLARIM_KEY, bellekGorselDeposu, canavarKaydet, canavarlarimKimlikleri, canavarlarimYukle, canavarSil, setGorselDeposu,
} from './bossAtolyeStore';
import { customMonster } from './setup';
import { CR_STEPS } from '../rules/crEstimate';

const IMG = 'data:image/webp;base64,AAAA';
const battle = (k: KayitliCanavar, v = 122): { s: BattleState; c: Combatant } => {
  const c0 = combatantFromMonster(kayittanCanavar(k), { id: 'B', kuralSurumu: v });
  const s = startBattle('w', 'd-z-zemin', [mk('A', { ownerId: 'p1', hp: 30, maxHp: 30 }), c0], () => 0.5, { map: { id: 'col' }, kuralSurumu: v }).state;
  return { s, c: s.combatants.B as Combatant };
};

describe('BOSS-ATOLYESI B: şablondan kayıt', () => {
  it('şablon listesi SRD + özgün, kâğıt düşman yok; şablon değerleri aynen', () => {
    const list = sablonlar();
    expect(list.some((m) => m.id === 'lich')).toBe(true);
    expect(list.some((m) => m.kaynak)).toBe(true);
    const k = sablondanKayit(getMonster('lich'), 'ozel-1');
    expect(kayitSorunlari(k)).toEqual([]);
    expect(k).toMatchObject({ sablon: 'lich', ad: 'Lich', lr: 4, kapali: [] });
    expect(k.durumBagisiklik).toContain('Frightened');
    expect(k.saldirilar[0]?.tekrar).toBe(3);
  });

  it('şablonun özel yetenekleri adlarıyla listede (LR ayrı alan)', () => {
    const keys = sablonYetenekleri('lich').map((y) => y.anahtar);
    expect(keys).toEqual(expect.arrayContaining(['trait:Spirit Jar', 'efsanevi:deathly-teleport', 'tepki:lich:protective-magic-shield', 'buyu']));
    expect(keys.some((k) => k.includes('Legendary Resistance'))).toBe(false);
    expect(sablonYetenekleri('tarrasque').map((y) => y.anahtar)).toEqual(expect.arrayContaining(['yetenek:swallow', 'pasif', 'efsanevi:onslaught']));
  });

  it('can üst sınırı 2500; saldırısız ya da bozuk kayıt sorunlu', () => {
    const k = sablondanKayit(getMonster('wolf'), 'ozel-2');
    expect(kayitSorunlari({ ...k, hp: ATOLYE_HP_MAX })).toEqual([]);
    expect(kayitSorunlari({ ...k, hp: ATOLYE_HP_MAX + 1 }).map((x) => x.k)).toContain('hp');
    expect(kayitSorunlari({ ...k, saldirilar: [] }).map((x) => x.k)).toContain('saldiriYok');
    expect(kayitSorunlari({ ...k, gorsel: 'http://x/y.png' }).map((x) => x.k)).toContain('gorsel');
  });

  it('canlı CR Multiattack\'i sayar', () => {
    const k = bosKayit('ozel-3', 'Vuruş');
    const tek = kayitCr({ ...k, hp: 150, ac: 16, saldirilar: [{ ...k.saldirilar[0]!, bonus: 7, hasar: '2d8+4', tekrar: 1 }] })!;
    const uc = kayitCr({ ...k, hp: 150, ac: 16, saldirilar: [{ ...k.saldirilar[0]!, bonus: 7, hasar: '2d8+4', tekrar: 3 }] })!;
    expect(CR_STEPS.indexOf(uc.cr)).toBeGreaterThan(CR_STEPS.indexOf(tek.cr));
  });

  it('eski "sıfırdan" formu aynı motor kaydına çevrilir', () => {
    const input = { name: 'Gölge', ac: 13, hp: 40, speed: 30, attackName: 'Pençe', attackBonus: 5, damage: '2d6+2', damageType: 'slashing', ranged: false };
    const a = customMonster(input, 'ozel-4');
    const b = kayittanCanavar(formdanKayit(input, 'ozel-4'));
    expect({ ...b, traits: '', saves: undefined, multiattack: undefined, resistances: undefined, immunities: undefined, vulnerabilities: undefined, unsupported: undefined, size: undefined })
      .toMatchObject({ ...a, traits: '' });
    expect(b.attacks[0]).toMatchObject(a.attacks[0]!);
  });
});

describe('BOSS-ATOLYESI B: motor bağı (122+)', () => {
  it('şablonun kimliğiyle savaşır; değerler kayıttan, savunmalar ve fazlar kopya', () => {
    const k = { ...sablondanKayit(getMonster('lich'), 'ozel-5'), ad: 'Kara Büyücü', hp: 999, ac: 19, buyusuzSilah: 'bagisik' as const,
      fazlar: [{ esik: 0.5, ac: 1, gorsel: IMG }] };
    const { c } = battle(k);
    expect(c).toMatchObject({ monsterId: 'lich', name: 'Kara Büyücü', hp: 999, ac: 19, buyusuzSilah: 'bagisik', ozel: { id: 'ozel-5' } });
    expect(c.fazlar?.[0]?.gorsel).toBe(IMG);
    expect(c.reactions?.length).toBeGreaterThan(0);
    expect(c.spellNames.length).toBeGreaterThan(0);
  });

  it('kapatılan yetenekler savaşta yok (efsanevi, tepki, büyü, yetenek, pasif, özellik)', () => {
    const k0 = sablondanKayit(getMonster('lich'), 'ozel-6');
    const acik = battle(k0);
    expect(legendaryOf(acik.s, acik.c)?.actions.map((a) => a.id)).toContain('deathly-teleport');
    const k = { ...k0, kapali: ['efsanevi:deathly-teleport', 'tepki:lich:protective-magic-shield', 'buyu', 'trait:Spirit Jar'] };
    const { s, c } = battle(k);
    expect(legendaryOf(s, c)?.actions.map((a) => a.id)).not.toContain('deathly-teleport');
    expect(legendaryOf(s, c)?.actions.length).toBe(2);
    expect(c.reactions?.map((r) => r.id)).not.toContain('lich:protective-magic-shield');
    expect(c.spellNames).toEqual([]);
    expect(kayittanCanavar(k).unsupported).not.toContain('Trait: Spirit Jar');
    // Bütün efsanevi eylemler kapalı: efsanevi yok.
    const hepsi = battle({ ...k0, kapali: ['efsanevi:deathly-teleport', 'efsanevi:disrupt-life', 'efsanevi:frightening-gaze'] });
    expect(legendaryOf(hepsi.s, hepsi.c)).toBeNull();
    const t0 = sablondanKayit(getMonster('tarrasque'), 'ozel-7');
    const t = battle({ ...t0, kapali: ['yetenek:swallow', 'pasif'] });
    expect(abilitiesOf(t.s, t.c).map((a) => a.id)).not.toContain('swallow');
    expect(passiveOf(t.s, t.c)).toBeUndefined();
    const ta = battle(t0);
    expect(abilitiesOf(ta.s, ta.c).map((a) => a.id)).toContain('swallow');
    expect(passiveOf(ta.s, ta.c)).toBeDefined();
  });

  it('kaydın kendi notları: hız ve durum bağışıklığı şablonunkinin yerine', () => {
    const k = { ...sablondanKayit(getMonster('lich'), 'ozel-8'), durumBagisiklik: ['Prone'], hiz: { yurume: 40, ucus: 0, yuzme: 0, tirmanma: 20, kazma: 0 } };
    const { c } = battle(k);
    const imm = (c.effects ?? []).flatMap((e) => e.immune ?? []);
    expect(imm).toContain('Prone');
    expect(imm).not.toContain('Frightened');
    expect((c.effects ?? []).some((e) => e.climb)).toBe(true);
    expect(c.speed).toBe(40);
  });

  it('121 savaşında kayıtlı canavar kendi kimliğiyle (şablon verisi yok)', () => {
    const { c } = battle(sablondanKayit(getMonster('lich'), 'ozel-9'), 121);
    expect(c.monsterId).toBe('ozel-9');
    expect(c.ozel).toBeUndefined();
  });
});

describe('BOSS-ATOLYESI B: paket', () => {
  const k = { ...sablondanKayit(getMonster('wolf'), 'ozel-p1'), gorsel: IMG };
  let n = 0;
  const yeni = () => `y${++n}`;

  it('dışa → içe: aynı kayıt; çakışan kimliğe yeni kimlik', () => {
    const text = paketYaz('Paketim', [k]);
    const a = paketOku(text, new Set(), yeni);
    expect(a.ok).toBe(true);
    expect(a.kayitlar[0]).toMatchObject({ id: 'ozel-p1', ad: 'Wolf', gorsel: IMG });
    expect(a.kayitlar[0]?.saldirilar[0]?.kaynak?.name).toBe(k.saldirilar[0]?.kaynak?.name);
    const b = paketOku(text, new Set(['ozel-p1']), yeni);
    expect(b.kayitlar[0]?.id).toMatch(/^ozel-y\d+$/);
    expect(b.yeniKimlik).toBe(1);
  });

  it('hatalı kayıt atlanır ve bildirilir; biçim, sürüm, adet, boyut hataları', () => {
    const bad = JSON.parse(paketYaz('P', [k, { ...k, id: 'ozel-p2', hp: 0 }]));
    const r = paketOku(JSON.stringify(bad), new Set(), yeni);
    expect(r.kayitlar.length).toBe(1);
    expect(r.atlanan[0]).toMatchObject({ sira: 2 });
    expect(paketOku('{', new Set(), yeni).hata).toBe('json');
    expect(paketOku(JSON.stringify({ tur: 'baska' }), new Set(), yeni).hata).toBe('tur');
    expect(paketOku(JSON.stringify({ tur: PAKET_TUR, surum: 99, canavarlar: [k] }), new Set(), yeni).hata).toBe('surum');
    expect(paketOku(JSON.stringify({ tur: PAKET_TUR, surum: 1, canavarlar: Array(PAKET_CANAVAR_MAX + 1).fill(k) }), new Set(), yeni).hata).toBe('adet');
    expect(paketOku('x'.repeat(20_000_001), new Set(), yeni).hata).toBe('boyut');
  });

  it('dosyadaki saldırı kaynağı alınmaz: şablonun aynı adlı saldırısı', () => {
    const raw = JSON.parse(paketYaz('P', [k]));
    raw.canavarlar[0].saldirilar[0].kaynak = { name: k.saldirilar[0]!.kaynak!.name, bonus: 99, damage: 'x', save: { ability: 'cha', dc: 99 } };
    const r = paketOku(JSON.stringify(raw), new Set(), yeni);
    expect(r.kayitlar[0]?.saldirilar[0]?.kaynak).toEqual(getMonster('wolf').attacks[0]);
  });
});

/** Bellek içi localStorage (Node test ortamında yok); `dolu` true iken yazma QuotaExceededError. */
const mem = new Map<string, string>();
let dolu = false;
const g = globalThis as { localStorage?: unknown };
const eski = g.localStorage;
const store = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => { if (dolu) throw Object.assign(new Error('dolu'), { name: 'QuotaExceededError' }); mem.set(k, v); },
  removeItem: (k: string) => { mem.delete(k); },
};

describe('BOSS-ATOLYESI B: depolama', () => {
  beforeEach(() => { mem.clear(); dolu = false; g.localStorage = store; });
  afterEach(() => { setGorselDeposu(undefined); g.localStorage = eski; });
  const k = { ...sablondanKayit(getMonster('wolf'), 'ozel-d1'), gorsel: IMG, fazlar: [{ esik: 0.5, gorsel: IMG }] };

  it('görsel deposuyla: kayıtta başvuru, yüklemede görsel; silince görseller de', async () => {
    const d = bellekGorselDeposu();
    setGorselDeposu(d);
    expect(await canavarKaydet(k, 't')).toBeNull();
    const raw = mem.get(CANAVARLARIM_KEY) ?? '';
    expect(raw).not.toContain('base64');
    expect(d.veri.size).toBe(2);
    const list = await canavarlarimYukle();
    expect(list[0]).toMatchObject({ id: 'ozel-d1', gorsel: IMG, kaydedildi: 't' });
    expect(list[0]?.fazlar[0]?.gorsel).toBe(IMG);
    // Faz görseli kaldırılınca eski görsel silinir.
    expect(await canavarKaydet({ ...k, fazlar: [{ esik: 0.5 }] })).toBeNull();
    expect(d.veri.size).toBe(1);
    expect(canavarlarimKimlikleri().has('ozel-d1')).toBe(true);
    expect(await canavarSil('ozel-d1')).toBeNull();
    expect(d.veri.size).toBe(0);
    expect(await canavarlarimYukle()).toEqual([]);
  });

  it('görsel deposu yoksa gömülü; geçersiz kayıt yazılmaz; depolama doluysa hata', async () => {
    setGorselDeposu(null);
    expect(await canavarKaydet(k)).toBeNull();
    expect(mem.get(CANAVARLARIM_KEY)).toContain('base64');
    expect((await canavarlarimYukle())[0]?.gorsel).toBe(IMG);
    expect(await canavarKaydet({ ...k, hp: 0 })).toBe('gecersiz');
    dolu = true;
    expect(await canavarKaydet({ ...k, id: 'ozel-d2' })).toBe('dolu');
    dolu = false;
    expect((await canavarlarimYukle()).map((x) => x.id)).toEqual(['ozel-d1']);
  });

  it('kopya yeni kimlikle bağımsız', () => {
    const c = kopyala(k, 'ozel-d3', 'Wolf (kopya)');
    c.saldirilar[0]!.bonus = 9;
    expect(k.saldirilar[0]?.bonus).not.toBe(9);
    expect(c).toMatchObject({ id: 'ozel-d3', ad: 'Wolf (kopya)' });
  });
});
