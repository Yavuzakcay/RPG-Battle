/** Kuyruk 14 SP1: sprite eşlemesi. Görsel dosyası okunmaz; yalnızca adlar ve seçim kuralı. */
import { describe, expect, it } from 'vitest';
import esleme from '../../data/sprite-esleme.json';
import mevcut from '../../data/sprite-mevcut.json';
import nesneler from '../../data/nesneler.json';
import sayfalar from '../../data/nesne-sayfalar.json';
import { SURFACE_PRIORITY, surfaceOwners, burstSprite, gasPieceOf, hexHash, mappedSpriteNames, objectSprite, objectStateHint, pickWeighted, resolveSprite, variantsOf, zoneKey, zoneLook, zoneSprite } from './sprites';

describe('sprite eşlemesi', () => {
  it('zorunlu yüzeyler ve nesneler eşlemede; adlar kurala uyuyor', () => {
    const z = Object.values(esleme.zones).map((e) => e.tr);
    for (const need of ['sis', 'ağ', 'gres', 'yağ', 'alev', 'buhar', 'buz', 'su', 'zehir bulutu']) expect(z).toContain(need);
    expect(esleme.effects.patlama.sprites).toEqual(['yuzey-patlama']);
    // Görev NESNE-SPRITE: iki fıçı + iki sayfanın 32 nesnesi (data/nesne-sayfalar.json); her nesne türü data/nesneler.json'da.
    expect(Object.keys(esleme.objects).slice(0, 2)).toEqual(['oilBarrel', 'powderKeg']);
    expect(Object.keys(esleme.objects)).toHaveLength(34);
    for (const k of Object.keys(esleme.objects)) expect(Object.keys(nesneler.kinds), k).toContain(k);
    // Görev E1: efekt şeritleri ve durum ikonları `efekt-` önekli (sprite-ice --efekt).
    for (const n of mappedSpriteNames()) expect(n).toMatch(/^(yuzey|nesne|efekt)-[a-z0-9]+(-[a-z0-9]+)*$/);
  });
  it('K15C: depodaki her sprite eşlemede; zorunlu türlerin hepsi gerçek dosyaya çözülür', () => {
    const have = new Set(mevcut.sprites);
    const mapped = new Set(mappedSpriteNames().map((n) => resolveSprite(n, have)).filter(Boolean));
    for (const n of mevcut.sprites) expect(mapped.has(n), n).toBe(true);
    for (const key of ['spells:fog-cloud', 'spells:web', 'spells:grease', 'surface:oil', 'surface:fire', 'surface:steam', 'surface:ice', 'surface:water', 'surface:poison'])
      expect(zoneLook(key.startsWith('surface:') ? { spellId: key, surface: key.slice(8) as 'oil' } : { spellId: key }, [{ col: 1, row: 1 }]), key).not.toBeNull();
    // NESNE-DURUM-BAGLA: fıçılar sayfa 3'ün üslup birliği çizimine geçti (eski 96 px dosyalar silindi).
    expect(objectSprite('oilBarrel', { col: 1, row: 1 })?.name).toBe('nesne-oil-barrel');
    expect(objectSprite('powderKeg', { col: 1, row: 1 })?.name).toBe('nesne-powder-keg');
    expect(burstSprite()?.name).toBe('yuzey-patlama');
  });
  it('K15C: eksiz ad ile -1 aynı varyant; dosya yoksa null (yer tutucu)', () => {
    expect(resolveSprite('yuzey-sis', new Set(['yuzey-sis-1']))).toBe('yuzey-sis-1');
    expect(resolveSprite('yuzey-sis-1', new Set(['yuzey-sis']))).toBe('yuzey-sis');
    expect(resolveSprite('yuzey-sis-2', new Set(['yuzey-sis']))).toBeNull();
    expect(zoneSprite({ spellId: 'surface:oil', surface: 'oil' }, { col: 1, row: 1 }, new Set())).toBeNull();
    // YZ1: sprite yoksa eşlemesi olan alan düz renk dolgu yedeğiyle çizilir (yama yok); eşlemesiz alan hâlâ yer tutucuda.
    const flat = zoneLook({ spellId: 'fog-cloud' }, [{ col: 0, row: 0 }], new Set());
    expect(flat?.patches).toEqual([]); expect(flat?.style.renk).toBeTruthy();
    expect(zoneLook({ spellId: 'yok-buyu' }, [{ col: 0, row: 0 }], new Set())).toBeNull();
    expect(objectSprite('oilBarrel', { col: 1, row: 1 }, new Set())).toBeNull();
  });
  it('K15C: ağırlıklı seçim deterministik; su-3 ağırlığı 0,3 (≈%13)', () => {
    const water = variantsOf((esleme.zones as Record<string, Parameters<typeof variantsOf>[0]>)['surface:water'], new Set(mevcut.sprites));
    expect(water.find((v) => v.name === 'yuzey-su-3')?.weight).toBe(0.3);
    const counts: Record<string, number> = {};
    for (let c = 0; c < 60; c++) for (let r = 0; r < 40; r++) {
      const n = zoneSprite({ spellId: 'surface:water', surface: 'water' }, { col: c, row: r })!.name;
      counts[n] = (counts[n] ?? 0) + 1;
    }
    const share = (counts['yuzey-su-3'] ?? 0) / 2400;
    expect(share).toBeGreaterThan(0.08);
    expect(share).toBeLessThan(0.19);
    expect(pickWeighted([{ name: 'a', weight: 1 }, { name: 'b', weight: 0 }], 99999)).toBe('a');
    expect(pickWeighted([], 1)).toBeNull();
  });
  it('K15C: alan düzeni altıgen başına deterministik; alev dik durur ve varyant döngüsü taşır (YUZEY-GAZ-DOKU: gazlar yamasız)', () => {
    const hexes = Array.from({ length: 12 }, (_, i) => ({ col: i, row: i % 5 }));
    const fire = zoneLook({ spellId: 'surface:fire', surface: 'fire' }, hexes)!;
    expect(fire).toEqual(zoneLook({ spellId: 'surface:fire', surface: 'fire' }, hexes));
    expect(fire.anim).toBe('flicker');
    for (const p of fire.patches) { expect(p.rot).toBe(0); expect(p.cycle.length).toBe(3); expect(p.cycle[0]).toBe(p.name); }
    // Görev YUZEY-GAZ-DOKU: gazlarda kök sprite yok (eski yuzey-sis/buhar/zehir silindi); çizim doku parçalarıyla.
    const fog = zoneLook({ spellId: 'fog-cloud' }, hexes)!;
    expect(fog.soft).toBe(true);
    expect(fog.patches).toEqual([]);
    expect(zoneLook({ spellId: 'surface:steam', surface: 'steam' }, hexes)!.patches).toEqual([]);
  });
  it('varsa ayarlarıyla; varyant altıgen başına deterministik, yalnızca mevcut varyantlar', () => {
    const have = new Set(['yuzey-gres-1', 'yuzey-gres-3', 'nesne-oil-barrel']);
    expect(zoneKey({ spellId: 'grease' })).toBe('spells:grease');
    const a = zoneSprite({ spellId: 'grease' }, { col: 4, row: 2 }, have);
    expect(a && ['yuzey-gres-1', 'yuzey-gres-3'].includes(a.name)).toBe(true);
    expect(zoneSprite({ spellId: 'grease' }, { col: 4, row: 2 }, have)).toEqual(a);
    const names = new Set(Array.from({ length: 40 }, (_, i) => zoneSprite({ spellId: 'grease' }, { col: i, row: i % 7 }, have)?.name));
    expect(names).toEqual(new Set(['yuzey-gres-1', 'yuzey-gres-3']));
    // YUZEY-GAZ-DOKU: gazın sprite listesi boş; eski dosya listede olsa da seçilmez.
    expect(zoneSprite({ spellId: 'fog-cloud' }, { col: 0, row: 0 }, new Set(['yuzey-sis']))).toBeNull();
    expect(objectSprite('oilBarrel', { col: 0, row: 0 }, have)?.name).toBe('nesne-oil-barrel');
    expect(hexHash({ col: 3, row: 5 })).toBe(hexHash({ col: 3, row: 5 }));
  });
  it('K16A: öncelik sırası; çakışan altıgen yalnızca yüksek öncelikli türün; sıvı/katı taban opak, yağ ≥ 0,92 ve koyu', () => {
    expect(SURFACE_PRIORITY).toEqual(['alev', 'patlama', /** METIN-DUZELT PR H */ 'asit', 'yag', 'gres', 'buz', 'su', 'zehir', 'buhar', 'sis', 'ag']);
    const a = { col: 3, row: 3 }, b = { col: 4, row: 3 };
    const own = surfaceOwners([{ id: 'sis', kind: 'sis', hexes: [a, b] }, { id: 'su', kind: 'su', hexes: [b] }, { id: 'ag', kind: 'ag', hexes: [a] }]);
    expect(own.get('3,3')).toBe('sis');
    expect(own.get('4,3')).toBe('su');
    const look = (spellId: string, surface?: string) => zoneLook(surface ? { spellId, surface: surface as 'oil' } : { spellId }, [a])!;
    for (const [id, srf] of [['surface:water', 'water'], ['surface:ice', 'ice'], ['surface:oil', 'oil'], ['spells:grease', undefined], ['surface:slick', 'slick']] as const) {
      const l = look(id, srf);
      expect(l.solid, id).toBe(true);
      expect(l.baseAlpha, id).toBeGreaterThanOrEqual(0.92);
      expect(l.edgeLine, id).toMatch(/^#[0-9a-f]{6}$/);
    }
    const oil = look('surface:oil', 'oil');
    const lum = (hex: string) => [1, 3, 5].reduce((n, i) => n + parseInt(hex.slice(i, i + 2), 16), 0) / 3;
    expect(lum(oil.color)).toBeLessThan(40);
    for (const [id, srf] of [['spells:fog-cloud', undefined], ['surface:steam', 'steam'], ['surface:poison', 'poison']] as const) {
      const l = look(id, srf);
      expect(l.solid, id).toBe(false);
      expect(l.baseAlpha, id).toBeLessThan(0.7);
    }
  });

  it('YUZEY-GAZ-DOKU: gazlar doku parçalarıyla (4 seyrek + 4 yoğun kesim); iç altıgen yoğun, kenar seyrek, deterministik; dosyası olmayan parça atlanır', () => {
    const have = new Set(mevcut.doku);
    for (const [key, gaz] of [['spells:fog-cloud', 'sis'], ['surface:steam', 'buhar'], ['surface:poison', 'zehir'], ['spells:stinking-cloud', 'zehir']] as const) {
      const z = key.startsWith('surface:') ? { spellId: key, surface: key.slice(8) as 'steam' } : { spellId: key };
      const tex = zoneLook(z, [{ col: 0, row: 0 }])!.texture!;
      expect(tex.kind, key).toBe('parca');
      if (tex.kind !== 'parca') continue;
      expect(tex.files).toEqual([...['seyrek', 'yogun'].flatMap((y) => [1, 2, 3, 4].map((n) => `sprites/doku/gaz-${gaz}-${y}-${n}.webp`))]);
      expect(tex.dense).toBe(4);
      for (const f of tex.files) expect(have.has(f.slice('sprites/'.length, -'.webp'.length)), f).toBe(true);
    }
    // Yüzey tablosunda duman/smoke türü yok; dokusu da yok.
    expect(Object.values(esleme.zones).some((e) => JSON.stringify(e).includes('gaz-duman'))).toBe(false);
    expect(mevcut.doku.some((n) => n.includes('gaz-duman'))).toBe(false);
    // Parça seçimi: 7 altıgenlik çiçekte merkez yoğun, halka seyrek; bütün kesimler büyük alanda kullanılır.
    const tex = zoneLook({ spellId: 'fog-cloud' }, [{ col: 0, row: 0 }])!.texture;
    const nb = (h: { col: number; row: number }) => [[1, 0], [-1, 0], [0, 1], [0, -1], [1, h.col % 2 ? 1 : -1], [-1, h.col % 2 ? 1 : -1]].map(([dc, dr]) => ({ col: h.col + dc!, row: h.row + dr! }));
    const c = { col: 4, row: 4 };
    const flower = [c, ...nb(c)];
    const keys = new Set(flower.map((h) => `${h.col},${h.row}`));
    expect(gasPieceOf(tex, c, keys, nb)).toBeGreaterThanOrEqual(4);
    for (const h of nb(c)) expect(gasPieceOf(tex, h, keys, nb)).toBeLessThan(4);
    expect(gasPieceOf(tex, c, keys, nb)).toBe(gasPieceOf(tex, c, keys, nb));
    const used = new Set(Array.from({ length: 200 }, (_, i) => gasPieceOf(tex, { col: i % 20, row: Math.floor(i / 20) }, new Set(), nb)));
    expect(used).toEqual(new Set([0, 1, 2, 3]));
    expect(gasPieceOf(zoneLook({ spellId: 'surface:water', surface: 'water' }, [c])!.texture, c, keys, nb)).toBe(-1);
    // Yalnız seyrek-1 varsa: tek parça; seyrek hiç yoksa doku yok (düz renk).
    const one = zoneLook({ spellId: 'fog-cloud' }, [c], new Set(), new Set(['doku/gaz-sis-seyrek-1', 'doku/gaz-sis-yogun-2']))!.texture;
    expect(one).toEqual({ kind: 'parca', files: ['sprites/doku/gaz-sis-seyrek-1.webp', 'sprites/doku/gaz-sis-yogun-2.webp'], dense: 1, tileHex: 4 });
    expect(zoneLook({ spellId: 'fog-cloud' }, [c], new Set(), new Set(['doku/gaz-sis-yogun-1']))!.texture).toBeNull();
  });

  it('NESNE-SPRITE: durum sprite\'ı varsa o, yoksa taban + ipucu, o da yoksa null (emoji)', () => {
    const at = { col: 2, row: 3 };
    const both = new Set(['nesne-door', 'nesne-door-open']);
    const open = objectSprite('door', at, both, 'open');
    expect(open).toMatchObject({ name: 'nesne-door-open', state: 'open', scale: 0.85 });
    expect(objectStateHint('open', open)).toBeNull();
    // Durum sprite'ı yok: taban sprite, ipucu çizimde (açık kesik çizgi, kilit 🔒, devrik dönüş).
    const baseOnly = new Set(['nesne-door']);
    const locked = objectSprite('door', at, baseOnly, 'locked');
    expect(locked?.name).toBe('nesne-door'); expect(locked?.state).toBeUndefined();
    expect(objectStateHint('locked', locked)).toBe('locked');
    expect(objectStateHint('open', objectSprite('door', at, baseOnly, 'open'))).toBe('open');
    expect(objectStateHint('tipped', objectSprite('table', at, new Set(['nesne-table']), 'tipped'))).toBe('tipped');
    // Varsayılan durum (kapalı) ve ipucu olmayan durum (yanan çadır) taban sprite'la, ipucusuz.
    expect(objectStateHint('closed', objectSprite('door', at, baseOnly, 'closed'))).toBeNull();
    expect(objectSprite('door', at, baseOnly)?.name).toBe('nesne-door');
    expect(objectStateHint('burning', objectSprite('tent', at, new Set(['nesne-tent']), 'burning'))).toBeNull();
    // Sprite yok: null, emoji yolu (bugünkü davranış); eşlemesi olmayan tür de null.
    expect(objectSprite('door', at, new Set(), 'open')).toBeNull();
    expect(objectStateHint('locked', null)).toBeNull();
    expect(objectSprite('yok-nesne', at, both, 'open')).toBeNull();
    // NESNE-DURUM-BAGLA: fıçılar yeni üslupta, ölçek aynı.
    expect(objectSprite('oilBarrel', at)).toEqual({ name: 'nesne-oil-barrel', opacity: 1, scale: 0.85 });
    // Eşlemede listelenmeyen durum dosyası aranmaz (kapının `closed` hâli taban).
    expect(objectSprite('door', at, new Set(['nesne-door', 'nesne-door-closed']), 'closed')?.name).toBe('nesne-door');
  });
  // NESNE-KAZAN-YANAN: dördüncü sayfa tek görsel (yanan kazan); sayfa 1'deki ateşsiz kazan hücresi artık kesilmez (`ad: null`).
  it('NESNE-SPRITE: kesim tablosu 16 + 16 + 16 + 1 hücre, adlar eşlemeyle aynı, kesilen her sprite depoda', () => {
    const have = new Set(mevcut.sprites);
    const objs = esleme.objects as Record<string, { sprites: string[]; durumlar?: string[] }>;
    type Oge = { kind: string; ad: string | null; durum?: string };
    const ogeler = (sayfalar.sayfalar as Array<{ ogeler: Oge[] }>).flatMap((s) => s.ogeler);
    expect(sayfalar.sayfalar.map((s) => s.ogeler.length)).toEqual([16, 16, 16, 1]);
    for (const o of ogeler) {
      if (!o.ad) continue;
      if (o.durum) {
        // NESNE-DURUM-BAGLA: durum karesi `<taban>-<durum>`, durum eşlemede listeli.
        expect(o.ad, o.kind).toBe(`${objs[o.kind]?.sprites[0]}-${o.durum}`);
        expect(objs[o.kind]?.durumlar, o.ad).toContain(o.durum);
        expect(objectSprite(o.kind, { col: 0, row: 0 }, undefined, o.durum)?.name, o.ad).toBe(o.ad);
      } else expect(objs[o.kind]?.sprites, o.kind).toEqual([o.ad]);
      expect(have.has(o.ad), o.ad).toBe(true);
    }
    // Eşlemedeki her durum bir kesimden gelir; durum ipucu olan durumların hepsi çizili.
    const cut = new Set(ogeler.map((o) => o.ad));
    for (const [kind, e] of Object.entries(objs)) for (const d of e.durumlar ?? []) expect(cut.has(`${e.sprites[0]}-${d}`), `${kind}/${d}`).toBe(true);
    // Her ad tek hücreden kesilir (aynı dosyayı iki sayfa yazmaz).
    const names = ogeler.map((o) => o.ad).filter(Boolean);
    expect(new Set(names).size).toBe(names.length);
  });
  it('NESNE-KAZAN-YANAN: kazanın varsayılan hâli yanan kazan, sönük (`out`) ateşsiz kazan', () => {
    const at = { col: 4, row: 2 };
    expect(objectSprite('cauldron', at)).toEqual({ name: 'nesne-cauldron', opacity: 1, scale: 0.85 });
    const out = objectSprite('cauldron', at, undefined, 'out');
    expect(out).toMatchObject({ name: 'nesne-cauldron-out', state: 'out', scale: 0.85 });
    expect(objectStateHint('out', out)).toBeNull();
    const yanan = (sayfalar.sayfalar as Array<{ dosya: string; ogeler: Array<{ ad: string | null }> }>).find((s) => s.dosya === 'nesne-cadi-kazani.jpg');
    expect(yanan?.ogeler.map((o) => o.ad)).toEqual(['nesne-cauldron']);
  });
});
