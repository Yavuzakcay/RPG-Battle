/**
 * Görev AKIN-BIYOM: biyom koşusunun üreteci (harita sırası, biyom havuzu, liderlik sınırı, boss, final) ve Karışık koşunun
 * biyomlardan önceki üreteçle aynı kalması.
 */
import { describe, expect, it } from 'vitest';
import data from '../../data/akin.json';
import { getMonster, katalogEnvs, selectableKatalogMonsters } from '../data';
import { MONSTER_ENVS, monsterEnv } from '../data/monsterEnv';
import { RAW_MAPS, V2_FILES } from '../map/maps';
import { encounterBudget } from '../rules/budget';
import { seededRng, type Rng } from '../rules/dice';
import { AKIN_BOSSLAR, AKIN_BUTUN_HARITALAR, AKIN_HARITALAR, AKIN_UZUNLUKLAR, AKIN_ZORLUKLAR, akinCarpani, akinKapali, akinRotasi, akinSeviyeCarpani, seviyeDegeri, uygunBosslar, type AkinSecim } from './akin';
import { AKIN_BIYOMLAR, LIDER_SINIRI, akinBiyomu, biyomBosslari, biyomHavuzu, biyomRotasi, haritadaYasar, lideri, seyrelt } from './akinBiyom';
import { crXp, regionEncounter, regionMonsters } from './encounter';

/** Kullanıcının listesi: biyom → haritalar, final. */
const LISTE: Record<string, [string[], string]> = {
  orman: [['orman-heykel-golu', 'orman-kemik-acikligi', 'orman-oduncu-kampi', 'orman-ork-kampi', 'orman'], 'orman-aciklik'],
  buzul: [['buzul-acik', 'buzul-kamp', 'buzul-kayalik'], 'buzul-tapinak'],
  dag: [['dag-kayalik', 'dag-kopru', 'dag-nobetci', 'dag-arena'], 'dag-karakol'],
  bataklik: [['batak-adalar', 'batak-cukur', 'batak-kamp'], 'batak-kale'],
  col: [['col-gemi-enkazi', 'col-kanyon-nehri', 'col-sutun-harabesi', 'col-vaha'], 'col-ejder-mezari'],
  yeralti: [['derinlikler-lav-salonu', 'derinlikler-magara-karakol', 'derinlikler-mantar-magarasi', 'orman-heykel-magarasi', 'yeralti-nehri'], 'derinlikler-buyuk-magara'],
  volkan: [['isinlanma-salonu', 'kanyon-koprusu', 'volkan', 'volkanik-demirhane', 'volkan-hazine'], 'lav-tapinagi'],
  yerlesim: [['kale-ic-avlu', 'kale-onu', 'kasaba-demirci-tapinak', 'kasaba-han', 'kale-esas-kare', 'kale-esas-altigen'], 'beyaz-sehir-saray-avlusu'],
};
const dort = (lv: number) => [lv, lv, lv, lv];
const secim = (lv: number, zorluk: AkinSecim['zorluk'] = 'normal', uzunluk: AkinSecim['uzunluk'] = 5): AkinSecim => ({ zorluk, uzunluk, levels: dort(lv) });
const bossButce = (lv: number) => encounterBudget(dort(lv), 'moderate') * akinSeviyeCarpani(lv, 'normal') * akinCarpani('normal', 5, 4);

describe('biyom verisi', () => {
  it('sekiz biyom, haritaları ve finalleri; haritaların hepsi kayıtlı, varyantları var; iki tur 7 savaşa yeter', () => {
    expect(Object.fromEntries(AKIN_BIYOMLAR.map((b) => [b.id, [b.haritalar, b.final]]))).toEqual(LISTE);
    const v2 = Object.values(V2_FILES);
    for (const b of AKIN_BIYOMLAR) {
      expect(b.haritalar).not.toContain(b.final);
      expect(b.haritalar.length * 2).toBeGreaterThanOrEqual(Math.max(...AKIN_UZUNLUKLAR) - 1);
      for (const id of [...b.haritalar, b.final, b.kapak]) {
        const h = AKIN_BUTUN_HARITALAR.filter((x) => x.mapId === id);
        expect(h.length, id).toBe(1);
        const m = [...v2, ...RAW_MAPS].find((x) => x.id === id);
        for (const v of h[0]!.varyantlar) expect(m!.variants.map((x) => x.id), `${id} ${v}`).toContain(v);
      }
    }
  });
  it('kapak görselleri hazır (dosya adı)', () => {
    const adlar = Object.keys(import.meta.glob('/public/akin/*.webp')).map((f) => f.replace(/^.*\/|\.webp$/g, ''));
    expect(adlar.sort()).toEqual(['karisik', 'malek', ...Object.keys(LISTE)].sort());
  });
  it('yeni haritalarda Game Master isteyen ya da düşman ekleyen kural kapalı; kapatılan her kural haritada var', () => {
    const GM = ['eruption', 'lavaRise', 'swell', 'avalanche', 'flashFlood', 'floorLink', 'waterfall', 'boneRise', 'wormAmbush', 'iceSeal', 'hornAlarm', 'hornReinforce', 'sleepingDragon', 'lairEruption'];
    for (const h of data.ekHaritalar) {
      const m = Object.values(V2_FILES).find((x) => x.id === h.mapId)!;
      const kurallar = new Set(m.variants.filter((v) => h.varyantlar.includes(v.id)).flatMap((v) => v.rules.map((r) => r.id)));
      expect(Object.keys(akinKapali(h.mapId)).sort(), h.mapId).toEqual(GM.filter((id) => kurallar.has(id)).sort());
      expect(m.groups ?? [], h.mapId).toEqual([]);
    }
  });
  it('Yeraltı\'nın iki haritası seçicide gizli kalır', () => {
    for (const id of ['orman-heykel-magarasi', 'yeralti-nehri']) expect(RAW_MAPS.find((m) => m.id === id)!.gizli).toBe(true);
  });
});

describe('biyom koşusu', () => {
  const tara = (f: (r: ReturnType<typeof biyomRotasi>, b: (typeof AKIN_BIYOMLAR)[number], ad: string) => void) => {
    for (const b of AKIN_BIYOMLAR) for (const uz of AKIN_UZUNLUKLAR) for (const lv of [1, 5, 13, 20]) for (let seed = 1; seed <= 5; seed++) f(biyomRotasi(b, secim(lv, AKIN_ZORLUKLAR[seed % 3], uz), seed), b, `${b.id} ${uz} sv${lv} #${seed}`);
  };
  it('önce her harita bir kez, sonra en çok bir kez daha; art arda gelmez, gecesi olan ikinci gelişte gece ve başka düşmanla; final yalnız boss\'ta', () => {
    tara((r, b, ad) => {
      expect(r.kosu?.biyom).toBe(b.id);
      const yer = r.stops.map((s) => s.harita!);
      const once = yer.slice(0, -1).map((y) => y.mapId);
      expect(yer.at(-1)!.mapId, ad).toBe(b.final);
      expect(once, ad).not.toContain(b.final);
      expect(new Set(once.slice(0, b.haritalar.length)).size, ad).toBe(Math.min(once.length, b.haritalar.length));
      once.forEach((id, i) => {
        if (i) expect(id, ad).not.toBe(once[i - 1]);
        const ilk = once.indexOf(id);
        if (ilk === i) return;
        expect(once.filter((x) => x === id).length, ad).toBe(2);
        const [gunduz, gece] = AKIN_BUTUN_HARITALAR.find((h) => h.mapId === id)!.varyantlar;
        expect([yer[ilk]!.variantId, yer[i]!.variantId], ad).toEqual([gunduz, gece ?? gunduz]);
        const eski = Object.keys(r.stops[ilk]!.enemies!);
        expect(Object.keys(r.stops[i]!.enemies!).filter((x) => eski.includes(x)), ad).toEqual([]);
      });
    });
  });
  it('düşmanlar biyomun ortamından; aynı tür en çok iki savaşta lider; yalnız suda yaşayan yok; son savaş boss', () => {
    tara((r, b, ad) => {
      const orada = [...b.haritalar, b.final];
      const lider: Record<string, number> = {};
      r.stops.forEach((s, i) => {
        expect(Object.keys(s.enemies!).length, ad).toBeGreaterThan(0);
        for (const id of Object.keys(s.enemies!)) {
          expect(monsterEnv(id)!.ortam.some((o) => orada.includes(o)), `${ad} ${id}`).toBe(true);
          expect(haritadaYasar(id, s.harita!.mapId), `${ad} ${id}`).toBe(true);
        }
        const l = lideri(s)!;
        lider[l] = (lider[l] ?? 0) + 1;
        expect(s.boss, ad).toBe(i === r.stops.length - 1 ? l : undefined);
      });
      expect(Math.max(...Object.values(lider)), ad).toBeLessThanOrEqual(LIDER_SINIRI);
    });
  });
  it('aynı tohum aynı koşu; tohum değişince değişir', () => {
    for (const b of AKIN_BIYOMLAR) {
      const f = (seed: number) => JSON.stringify(biyomRotasi(b, secim(9, 'normal', 7), seed));
      expect(f(3)).toBe(f(3));
      expect(new Set([1, 2, 3, 4, 5].map(f)).size, b.id).toBe(5);
    }
  });
  it('havuz: SRD ortamı ve seçilebilir katalog canavarları; ortamı olmayan katalog canavarı girmez', () => {
    const secilebilir = new Set(selectableKatalogMonsters().map((m) => m.id));
    for (const b of AKIN_BIYOMLAR) {
      const h = biyomHavuzu(b).map((m) => m.id);
      expect(new Set(h).size).toBe(h.length);
      for (const y of b.haritalar) for (const m of regionMonsters({ id: y, ad: { tr: y, en: y }, harita: { mapId: y, variantId: '' }, carpan: 1 })) expect(h, `${b.id} ${m.id}`).toContain(m.id);
      const bizim = h.filter((id) => katalogEnvs.has(id));
      expect(bizim.length, b.id).toBeGreaterThan(5);
      for (const id of bizim) expect(secilebilir.has(id), id).toBe(true);
      for (const id of h) expect(MONSTER_ENVS.some((m) => m.id === id) || katalogEnvs.has(id)).toBe(true);
    }
  });
  it('yaşama ölçütü: suya bağlı olan hiçbir haritada, yerinden kımıldamayan yalnız kendi haritasında', () => {
    for (const id of ['aboleth', 'swarm-of-piranhas', 'lanternfin', 'reef-shark']) expect(haritadaYasar(id, 'orman-heykel-golu'), id).toBe(false);
    for (const id of ['crocodile', 'water-elemental', 'bat', 'ghost', 'roper', 'wolf']) expect(haritadaYasar(id, 'orman-heykel-golu'), id).toBe(true);
    expect([haritadaYasar('han-i-yagma', 'kasaba-han'), haritadaYasar('han-i-yagma', 'kale-onu')]).toEqual([true, false]);
  });
  it('boss biyomdan; ortamı olmayan bosslar yalnız Karışık\'ta; uyan üçten azsa en yakın CR\'li yaratıklarla üç aday', () => {
    const ortamsiz = AKIN_BOSSLAR.filter((id) => !monsterEnv(id));
    expect(ortamsiz.length).toBeGreaterThan(20);
    for (const b of AKIN_BIYOMLAR) for (let lv = 1; lv <= 20; lv++) {
      const { liste, ek } = biyomBosslari(b, bossButce(lv), lv);
      expect(liste.length, `${b.id} ${lv}`).toBeGreaterThanOrEqual(3);
      expect(new Set(liste).size).toBe(liste.length);
      expect(liste.filter((id) => ortamsiz.includes(id))).toEqual([]);
      if (ek.length) expect(liste.length).toBe(3);
      for (const id of liste) expect(crXp(getMonster(id).cr), `${b.id} ${lv} ${id}`).toBeLessThanOrEqual(bossButce(lv) * data.bossPay.enCok);
    }
    // Bataklık 2. seviyede listeden uyan boss yok: üçü de biyomun CR 2 yaratıkları.
    const batak = biyomBosslari(akinBiyomu('bataklik')!, bossButce(2), 2);
    expect(batak.ek).toEqual(batak.liste);
    expect(batak.liste.map((id) => getMonster(id).cr)).toEqual(['2', '2', '2']);
  });
  it('biyom çarpanları ölçülen seviyelerde (5 ve 13) ve ölçülü; çarpanla bütçe yine doluyor', () => {
    for (const b of AKIN_BIYOMLAR) {
      for (const [lv, k] of Object.entries(b.carpan ?? {})) { expect(['5', '13'], b.id).toContain(lv); expect(k, b.id).toBeGreaterThanOrEqual(0.6); expect(k, b.id).toBeLessThanOrEqual(1.5); }
      for (const lv of [3, 5, 13, 20]) {
        let xp = 0; let butce = 0;
        for (let seed = 1; seed <= 5; seed++) biyomRotasi(b, secim(lv), seed).stops.forEach((s, i) => {
          butce += encounterBudget(dort(lv), 'moderate') * akinSeviyeCarpani(lv, 'normal') * akinCarpani('normal', 5, i) * seviyeDegeri(b.carpan ?? {}, lv);
          xp += Object.entries(s.enemies!).reduce((n, [id, k]) => n + k * crXp(getMonster(id).cr), 0);
        });
        expect(xp / butce, `${b.id} sv${lv}`).toBeGreaterThan(0.9);
        expect(xp / butce, `${b.id} sv${lv}`).toBeLessThanOrEqual(1);
      }
    }
  });
  it('haritaya sığmayan canavar süzülür; biyom çarpanı bütçeyi değiştirir', () => {
    const b = akinBiyomu('dag')!;
    const r = biyomRotasi(b, { ...secim(13), uygun: () => (id) => !['H', 'G'].includes(getMonster(id).size ?? '') }, 4);
    for (const s of r.stops) for (const id of Object.keys(s.enemies!)) expect(['H', 'G']).not.toContain(getMonster(id).size);
    const xp = (carpan?: Record<string, number>) => [1, 2, 3, 4, 5, 6].flatMap((seed) => biyomRotasi({ ...b, carpan }, secim(9), seed).stops).reduce((n, s) => n + Object.entries(s.enemies!).reduce((a, [id, k]) => a + k * crXp(getMonster(id).cr), 0), 0);
    expect(xp({ 5: 0.6 })).toBeLessThan(xp() * 0.75);
    expect(xp({ 5: 1 })).toBe(xp());
  });
  it('seyreltme yardımcıların en irisinden başlar, lideri bırakır', () => {
    let l: Record<string, number> | null = { behir: 1, 'stone-golem': 2, 'purple-worm': 1, wolf: 1 };
    const adimlar: string[] = [];
    for (l = seyrelt(l); l; l = seyrelt(l)) adimlar.push(Object.entries(l).map(([k, n]) => `${n}${k}`).join('+'));
    expect(adimlar).toEqual(['1behir+2stone-golem+1wolf', '1behir+1stone-golem+1wolf', '1behir+1wolf', '1behir']);
    expect(seyrelt({ behir: 2 })).toEqual({ behir: 1 });
  });
});

/** AKIN-BIYOM'dan önceki üreteç (birlesik 6a3a5d1b), aynen: Karışık koşu bununla karşılaştırılır. */
function eskiRota(s: AkinSecim, seed: number) {
  const sec = <T>(list: readonly T[], rng: Rng): T => list[Math.min(list.length - 1, Math.floor(rng() * list.length))] as T;
  const bolge = (mapId: string, variantId: string) => ({ id: mapId, ad: { tr: mapId, en: mapId }, harita: { mapId, variantId }, carpan: 1 });
  const yeterli = (mapId: string, butce: number, level: number) => regionMonsters(bolge(mapId, '')).filter((m) => m.crSayi <= level && crXp(m.cr) <= butce * 0.6 && crXp(m.cr) >= butce * 0.6 * 0.25).length >= 3;
  const rng = seededRng(seed);
  const levels = [...s.levels];
  const level = Math.max(1, Math.round(levels.reduce((a, b) => a + b, 0) / Math.max(1, levels.length)));
  const seviyeCarpani = akinSeviyeCarpani(level, s.zorluk);
  const moderate = encounterBudget(levels, 'moderate') * seviyeCarpani;
  const enCok = Math.min(data.enCokDusman.enCok, data.enCokDusman.taban + levels.length);
  const stops: unknown[] = [];
  const oynanan: string[] = [];
  for (let i = 0; i < s.uzunluk; i++) {
    const multiplier = akinCarpani(s.zorluk, s.uzunluk, i);
    const butce = moderate * multiplier;
    const boss = i === s.uzunluk - 1 ? sec(uygunBosslar(butce, level), rng) : undefined;
    const yeni = AKIN_HARITALAR.filter((h) => !oynanan.includes(h.mapId));
    const ortam = boss ? monsterEnv(boss)?.ortam : undefined;
    const uyan = boss ? yeni.filter((h) => !ortam || ortam.includes(h.mapId)) : yeni.filter((h) => yeterli(h.mapId, butce, level));
    const h = sec(uyan.length ? uyan : yeni, rng);
    const variantId = (rng() < data.geceOrani ? h.varyantlar[1] : undefined) ?? (h.varyantlar[0] as string);
    const { enemies } = regionEncounter(bolge(h.mapId, variantId), levels, rng, { difficulty: 'moderate', multiplier, seviyeCarpani, rules: { enCok }, ...(boss ? { lider: { id: boss, cr: getMonster(boss).cr } } : {}) });
    oynanan.push(h.mapId);
    stops.push({ id: `akin-${i + 1}`, kind: 'battle', name: { tr: h.mapId, en: h.mapId }, travelHours: i === 0 ? 0 : data.yolSaat, harita: { mapId: h.mapId, variantId }, enemies, ...(boss ? { boss } : {}) });
  }
  return { id: `akin:${s.zorluk}:${s.uzunluk}`, name: { tr: 'Akın', en: 'Onslaught' }, level, stops, kosu: { ...data.dinlenme } };
}

describe('Karışık', () => {
  it('biyomlardan önceki üreteçle aynı koşu; yalnız kendi 24 haritası, güzergâhta biyom yok', () => {
    expect(AKIN_HARITALAR.length).toBe(24);
    for (const z of AKIN_ZORLUKLAR) for (const uz of AKIN_UZUNLUKLAR) for (const lv of [1, 5, 9, 13, 20]) for (let seed = 1; seed <= 6; seed++) {
      expect(akinRotasi(secim(lv, z, uz), seed), `${z} ${uz} ${lv} #${seed}`).toEqual(eskiRota(secim(lv, z, uz), seed));
    }
  });
});
