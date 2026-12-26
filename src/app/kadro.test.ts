/** UNUTULANLAR-1: seçicinin kâğıt bossları, Mahşer kadroları (oyun = ölçüm) ve kadronun hayvanları. */
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import kadro from '../../data/mahser-kadro.json';
import kagit from '../../data/kagit-dusmanlar.json';
import simBoss from '../../data/sim-boss.json';
import { combatantFromMonster } from '../battle';
import { getMonster, monsters } from '../data';
import { bossSatirlari } from '../sim/bossSatir';
import { getLang, loadLang, setLang } from '../i18n';
import { gorunenAd } from '../ui/reasons';
import '../ui/veriAdlari';
import { moteKindOf, swarmKind } from '../ui/swarmView';
import { KAGIT_GRUPLARI, kagitBosslar, kagitSheet } from './sheetFoe';
import { HAYVAN_PREFIX, kadroHayvanlari, kadroSayaclari, kadroSecimi, mahserKadrosu, tekBasina, VARSAYILAN_KAGIT, VARSAYILAN_SECIM } from './kadro';

const IBLIS = ['hodbin', 'haris', 'hasid', 'gazab', 'atalet', 'semiz', 'fettan', 'cebin'];
const MELEK = ['yavuz', 'yalin', 'armagan', 'candan', 'rafet', 'mahir', 'mutedil', 'duru'];
const grup = (g: string) => kagitBosslar().filter((b) => b.grup === g).map((b) => b.id.slice('kagit:'.length));

describe('kâğıt boss grupları', () => {
  it('kayıttaki her boss tam bir grupta; dört grup, Hex uyarılı', () => {
    expect(kagitBosslar().map((b) => b.id)).toEqual(Object.keys(kagit.kagitlar).map((k) => `kagit:${k}`));
    for (const b of kagitBosslar()) expect(KAGIT_GRUPLARI, b.id).toContain(b.grup);
    expect(grup('ana').sort()).toEqual(['hex', 'mora', 'tarvok']);
    expect(grup('malek')).toHaveLength(7);
    expect(grup('iblis').sort()).toEqual([...IBLIS].sort());
    expect(grup('melek').sort()).toEqual([...MELEK].sort());
    expect(kagitBosslar().filter((b) => b.uyari).map((b) => [b.id, b.uyari])).toEqual([['kagit:hex', 'yenilmez']]);
  });
});

describe('Mahşer kadroları', () => {
  // Taşımadan önceki data/sim-boss.json `mahser-<ad>` listeleri (Normal = Kolay): ölçülmüş sayılar.
  const ESKI: Record<string, string[]> = {
    hodbin: [], haris: ['glabrezu', 'horned-devil', 'balor', 'griffon'], hasid: ['spirit-naga', 'rakshasa', 'balor', 'swarm-of-venomous-snakes'],
    gazab: ['vrock', 'horned-devil', 'balor', 'minotaur-of-baphomet'], atalet: ['oni', 'ice-devil', 'balor', 'werebear'], semiz: ['hezrou', 'nalfeshnee', 'balor', 'wereboar'],
    fettan: ['chain-devil', 'erinyes', 'balor', 'harpy'], cebin: ['barbed-devil', 'bone-devil', 'balor', 'bulette'],
    yavuz: ['couatl', 'sphinx-of-lore', 'sphinx-of-valor'], yalin: ['unicorn', 'deva', 'sphinx-of-lore'], armagan: ['unicorn', 'sphinx-of-lore', 'deva'],
    candan: ['couatl', 'deva', 'planetar'], rafet: ['unicorn', 'deva', 'sphinx-of-lore'], mahir: ['couatl', 'deva', 'sphinx-of-valor'],
    mutedil: ['couatl', 'sphinx-of-lore', 'planetar'], duru: ['unicorn', 'guardian-naga', 'planetar'],
  };
  it('ölçüm satırı ile oyunun kadrosu aynı liste; sayılar taşımadan öncekiyle birebir (sırası dahil)', () => {
    expect(Object.keys(kadro.kadrolar).sort()).toEqual([...IBLIS, ...MELEK].sort());
    for (const id of [...IBLIS, ...MELEK]) {
      const beklenen = [[`kagit:${id}`, 1], ...ESKI[id]!.map((m) => [m, 1])];
      const row = bossSatirlari.find((b) => b.id === `mahser-${id}`)!;
      expect(Object.entries(row.normal), id).toEqual(beklenen);
      expect(Object.entries(row.kolay), id).toEqual(beklenen);
      expect(Object.entries(mahserKadrosu(`kagit:${id}`)!.dusmanlar), id).toEqual(beklenen);
    }
    // Öbür satırlar olduğu gibi.
    for (const b of simBoss.bosslar as Array<{ id: string; kadro?: string; normal?: unknown }>) if (!b.kadro) expect(bossSatirlari.find((x) => x.id === b.id)).toBe(b);
    for (const b of bossSatirlari) expect(b.normal && b.kolay, b.id).toBeTruthy();
  });
  it('kimlikler var; Hodbin tek başına, ana boss ve Malek kadrosuz', () => {
    for (const [id, k] of Object.entries(kadro.kadrolar)) for (const m of Object.keys(k.dusmanlar)) expect(m.startsWith('kagit:') ? kagitSheet(m) : getMonster(m), `${id}/${m}`).toBeTruthy();
    expect(Object.keys(kadro.kadrolar).filter((id) => tekBasina(mahserKadrosu(`kagit:${id}`)!))).toEqual(['hodbin']);
    for (const id of [...grup('ana'), ...grup('malek')]) expect(mahserKadrosu(`kagit:${id}`), id).toBeUndefined();
  });
  it('hayvan: yedi iblise birer sunak çizimi, stat canavarın aynısı, canavar kaydı değişmez', async () => {
    const h = kadroHayvanlari(monsters);
    expect(Object.fromEntries(h.map((x) => [x.key.slice(`${HAYVAN_PREFIX}kagit:`.length), [x.monster.id, x.monster.avatar, x.ad.tr, x.ad.en]]))).toEqual({
      haris: ['griffon', 'boss/sunak-kuzgun.webp', "Haris'in Kuzgunu", "Haris's Raven"], hasid: ['swarm-of-venomous-snakes', 'boss/sunak-yilan.webp', "Hasid'in Yılanı", "Hasid's Serpent"],
      gazab: ['minotaur-of-baphomet', 'boss/sunak-minotor.webp', "Gazab'ın Minotoru", "Gazab's Minotaur"], atalet: ['werebear', 'boss/sunak-panda.webp', "Atalet'in Pandası", "Atalet's Panda"],
      semiz: ['wereboar', 'boss/sunak-domuz.webp', "Semiz'in Domuzu", "Semiz's Boar"], fettan: ['harpy', 'boss/sunak-siren.webp', "Fettan'ın Sireni", "Fettan's Siren"],
      cebin: ['bulette', 'boss/sunak-armadillo.webp', "Cebin'in Armadillosu", "Cebin's Armadillo"],
    });
    for (const x of h) {
      expect(fs.existsSync(`public/${x.monster.avatar}`), x.key).toBe(true);
      const asil = getMonster(x.monster.id)!;
      const { avatar: _a, name: _n, ...ozel } = combatantFromMonster(x.monster, { id: 'foe1', name: x.ad.tr });
      const { avatar, name, ...duz } = combatantFromMonster(asil, { id: 'foe1' });
      expect(ozel, x.key).toEqual(duz);
      expect(_n, x.key).toBe(x.ad.tr);
      expect([name, avatar?.src], x.key).toEqual([asil.name, `monsters/${asil.id}.webp`]);
    }
    const yilan = combatantFromMonster(h.find((x) => x.monster.id === 'swarm-of-venomous-snakes')!.monster, { id: 'foe1' });
    expect([moteKindOf(yilan), swarmKind(yilan)]).toEqual([null, swarmKind(combatantFromMonster(getMonster('swarm-of-venomous-snakes')!, { id: 'foe2' }))]);
    expect(moteKindOf(combatantFromMonster(getMonster('swarm-of-venomous-snakes')!, { id: 'foe2' }))).not.toBeNull();
    // Kâğıt bossun kimliği tabanında (`tabanId`): sürü tabanlı olsa da kendi çiziminin üstüne parçacık çizilmez.
    expect(moteKindOf({ ...yilan, monsterId: undefined, tabanId: 'swarm-of-venomous-snakes' })).toBeNull();
    // Savaşta ad Türkçe yazılır; EN arayüzde çevrilir (numaralı ikincisi de), öbür adlar aynı.
    const once = getLang();
    await loadLang('en'); setLang('en');
    try {
      for (const x of h) expect([gorunenAd({ name: x.ad.tr, monsterId: x.monster.id }), gorunenAd({ name: `${x.ad.tr} 2`, monsterId: x.monster.id })]).toEqual([x.ad.en, `${x.ad.en} 2`]);
      expect(gorunenAd({ name: 'Griffon 2', monsterId: 'griffon' })).toBe('Griffon 2');
    } finally { setLang(once); }
  });
  it('"Kadrosuyla ekle": dokunulmamış açılış seçiminin yerine gelir, kullanıcının seçimine eklenir', () => {
    const k = mahserKadrosu('kagit:haris')!, id = 'kagit:haris', kadro = kadroSayaclari(k, id);
    const ilk = kadroSecimi({ canavar: VARSAYILAN_SECIM, kagit: VARSAYILAN_KAGIT }, k, id);
    expect(ilk).toEqual(kadro);
    expect([VARSAYILAN_SECIM, VARSAYILAN_KAGIT]).toEqual([{ wolf: 2 }, {}]);
    // Elle değiştirilip aynı sayıya dönmüş seçim ve elle eklenmiş boss da kullanıcının seçimidir.
    expect(kadroSecimi({ canavar: { wolf: 2 }, kagit: VARSAYILAN_KAGIT }, k, id).canavar).toEqual({ wolf: 2, ...kadro.canavar });
    expect(kadroSecimi({ canavar: VARSAYILAN_SECIM, kagit: { [id]: 1 } }, k, id)).toEqual({ canavar: { wolf: 2, ...kadro.canavar }, kagit: { [id]: 1 } });
    // İkinci kadro ilkinin üstüne eklenir (ortak Balor 2 olur).
    const iki = kadroSecimi(ilk, mahserKadrosu('kagit:hasid')!, 'kagit:hasid');
    expect(iki.kagit).toEqual({ 'kagit:haris': 1, 'kagit:hasid': 1 });
    expect([iki.canavar.balor, iki.canavar.wolf]).toEqual([2, undefined]);
  });
  it('"Kadrosuyla ekle" sayaçları: boss kâğıtta, hayvan kendi anahtarında, öbürleri canavar sayacında', () => {
    expect(kadroSayaclari(mahserKadrosu('kagit:haris')!, 'kagit:haris')).toEqual({ kagit: { 'kagit:haris': 1 }, canavar: { glabrezu: 1, 'horned-devil': 1, balor: 1, 'hayvan:kagit:haris': 1 } });
    expect(kadroSayaclari(mahserKadrosu('kagit:duru')!, 'kagit:duru')).toEqual({ kagit: { 'kagit:duru': 1 }, canavar: { unicorn: 1, 'guardian-naga': 1, planetar: 1 } });
  });
});
