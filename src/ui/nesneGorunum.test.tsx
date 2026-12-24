/**
 * Görev NESNE-GORUNUM (yalnız görünüm): v2 haritada resimde çizili nesne simgeyle, kapı/kol hep simgeyle, kapalı kapıda geçidi
 * kesen engel, kalanı gerçek boyunda sprite; gizli nesne bulunmadan iz yok; v1 çizimi aynı; karar savaş durumuna girmez.
 */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { Battle } from '../MapBattle';
import { createMapBattle, planParticipants } from '../app/setup';
import { OBJECTS, objectHexes } from '../battle/objectData';
import type { MapObject, ObjectKind, ObjectState } from '../battle/types';
import { getMonster } from '../data';
import { setLang } from '../i18n';
import { getMap, setVarsayilanIzgara, V2_FILES } from '../map/maps';
import { hexKey } from '../rules/hex';
import { demoCharacters } from '../screens/fixtures';
import { MapObjectV2 } from './MapObjectV2';
import { kapiEngeli, NESNE_AYAR, nesneAdi, nesneCizimi, nesneDurumu, spriteBoyu } from './mapObjectLook';
import { hexCenter, VIEW } from './mapView';
import { CIZIMLI } from './objectGlyph';
import { dispatch, GM_CONTEXT, type Session } from './session';

const g = globalThis as unknown as { window?: unknown };
const had = 'window' in g, old = g.window;
beforeAll(() => setVarsayilanIzgara(2));
afterEach(() => { setLang('tr'); setVarsayilanIzgara(2); });
afterAll(() => { setVarsayilanIzgara(1); if (had) g.window = old; else delete g.window; });

const HEX_H = VIEW.h / 7.5;
const V2 = Object.values(V2_FILES).map((m) => m.id).sort().map((id) => getMap(id, { izgara: 2 }));
const savas = (mapId: string, variantId = getMap(mapId).variants[0]!.id): Session => {
  const chars = demoCharacters().slice(0, 2);
  const plan = { party: chars.map((c) => ({ id: c.id, sheet: c.sheet })), enemies: [{ monster: getMonster('goblin-warrior'), count: 1 }], mapId, variantId } as never;
  const s = dispatch(createMapBattle(planParticipants(plan), plan, () => 0.5), { type: 'start_battle' }, () => 0.5);
  if (s.error) throw new Error(s.error);
  return s;
};
function ekran(s: Session): string {
  g.window = { innerWidth: 1280, innerHeight: 800, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }) };
  return renderToStaticMarkup(<Battle initial={s} onExit={() => undefined} />);
}
const nesne = (kind: ObjectKind, at = { col: 3, row: 3 }, ek: Partial<MapObject> = {}): MapObject => ({ id: `${kind}:t`, kind, at, hp: OBJECTS[kind].hp, ac: OBJECTS[kind].ac, ...ek } as MapObject);
const ciz = (ob: MapObject, map: { id: string; variantId?: string; tiles?: readonly string[] }): string => {
  const m = getMap(map.id);
  return renderToStaticMarkup(<svg><MapObjectV2 ob={ob} map={{ tiles: m.tiles, izgara: 2, ...map } as never} soluk={false} base="/" birim={HEX_H} hexCenter={hexCenter} /></svg>);
};

describe('resimde çizili mi (haritanın `resimde` kararı)', () => {
  it('karar nesne başına: aynı tür bir haritada simge, öbüründe sprite; köprüde hiç çizim yok', () => {
    const cizim = (id: string, kind: string) => { const m = getMap(id); return m.objects.filter((o) => o.kind === kind).map((o) => nesneCizimi({ id, izgara: 2, variantId: m.variants[0]!.id } as never, o as never)); };
    expect(cizim('buzul-tapinak', 'brazier')).toEqual(['simge', 'simge', 'simge', 'simge', 'sprite', 'sprite']);
    expect(cizim('derinlikler-magara-karakol', 'brazier')).toEqual(['sprite']);
    expect(cizim('isinlanma-salonu', 'chest')).toEqual(['simge', 'simge', 'simge']);
    expect(cizim('volkanik-demirhane', 'chest').every((x) => x === 'sprite')).toBe(true);
    for (const id of ['batak-adalar', 'dag-kopru', 'orman-oduncu-kampi']) expect(new Set(cizim(id, 'bridge')), id).toEqual(new Set(['yok']));
  });
  it('gece resminde de aynı karar; yalnız yazılı varyantta geçerli karar öbür varyanta taşmaz', () => {
    for (const m of V2) for (const o of m.objects) for (const v of m.variants) {
      const beklenen = o.resimde === true || (Array.isArray(o.resimde) && o.resimde.includes(v.id));
      const c = nesneCizimi({ id: m.id, izgara: 2, variantId: v.id } as never, o as never);
      expect(c === 'simge', `${m.id}/${v.id} ${o.id}`).toBe(o.kind !== 'bridge' && (beklenen || (NESNE_AYAR.hepSimge as string[]).includes(o.kind)));
    }
  });
  it('karar motora girmez: savaş durumunda ve kayıtta `resimde` yok', () => {
    expect(JSON.stringify(savas('buzul-tapinak').state)).not.toContain('resimde');
  });
  it('yeri değişen, taşınan ve Game Master\'ın sonradan koyduğu nesne sprite ile çizilir', () => {
    const m = { id: 'isinlanma-salonu', izgara: 2 as const, variantId: 'varsayilan' };
    const sandik = getMap(m.id).objects.find((o) => o.kind === 'chest')!;
    expect(nesneCizimi(m, { kind: 'chest', at: sandik.at })).toBe('simge');
    expect(nesneCizimi(m, { kind: 'chest', at: { col: sandik.at.col + 1, row: sandik.at.row } })).toBe('sprite');
    expect(nesneCizimi(m, { kind: 'chest', at: sandik.at, carriedBy: 'A' })).toBe('sprite');
    let s = savas(m.id);
    s = dispatch(s, { type: 'place_object', kind: 'oilBarrel', at: { col: 14, row: 12 } }, () => 0.5, GM_CONTEXT);
    expect(s.error).toBeFalsy();
    const ob = s.state.map!.objects!.at(-1)!;
    expect(ekran(s)).toMatch(new RegExp(`data-nesne="${ob.id}" data-cizim="sprite"[^>]*aria-label="Yağ fıçısı"`));
  });
});

describe('simge', () => {
  it('altıgenin en çok %60\'ı, halkanın dışı dahil; emoji yok, kendi altıgeninde', () => {
    expect(NESNE_AYAR.simge.cap).toBeLessThanOrEqual(0.6);
    const m = getMap('isinlanma-salonu'), o = m.objects.find((x) => x.kind === 'chest')!;
    const html = ciz(nesne('chest', o.at), { id: m.id, variantId: 'varsayilan' });
    const [, cx, cy, r, w] = /<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" class="zemin" stroke-width="([\d.]+)"/.exec(html)!.map(Number) as [number, number, number, number, number];
    expect({ x: cx, y: cy }).toEqual({ x: hexCenter(o.at).x, y: hexCenter(o.at).y });
    expect(2 * r + w).toBeLessThanOrEqual(HEX_H * 0.6 + 1e-6);
    expect(html).not.toContain('<image');
    expect(html).not.toMatch(/\p{Extended_Pictographic}/u);
  });
  it('v2 haritalardaki her simgeli türün kendi çizimi var, durumlar birbirinden farklı çizilir', () => {
    for (const m of V2) for (const o of m.objects) if (o.resimde || (NESNE_AYAR.hepSimge as string[]).includes(o.kind)) expect(CIZIMLI.has(o.kind), `${m.id} ${o.kind}`).toBe(true);
    const DURUM: Array<[ObjectKind, Array<ObjectState | undefined>]> = [
      ['door', ['open', 'closed', 'locked']], ['gate', ['open', 'closed', 'locked']], ['brazier', [undefined, 'out', 'tipped']], ['cauldron', [undefined, 'out']],
      ['tent', [undefined, 'burning']], ['chest', [undefined, 'open']], ['plaque', [undefined, 'read']], ['lever', [undefined, 'tipped']], ['statueEye', [undefined, 'open']]];
    const map = { id: 'orman-ork-kampi', variantId: 'gunduz' };
    for (const [kind, hal] of DURUM) {
      const simge = hal.map((state) => ciz({ ...nesne(kind), ...(state ? { state } : {}) }, map)).map((h) => h.replace(/ class="map-object[^>]*>/, '>'));
      expect(new Set(simge).size, kind).toBe(hal.length);
    }
  });
  it('kol resimde olmasa da simge; kapı görseli v2\'de hiç kullanılmaz (kapalı, açık, Game Master koyunca da)', () => {
    const map = { id: 'dag-karakol', variantId: 'gunduz' };
    expect(getMap('dag-karakol').objects.find((o) => o.kind === 'lever')!.resimde).toBeUndefined();
    for (const kind of ['door', 'gate', 'lever'] as const) for (const state of ['closed', 'open', 'locked', undefined] as const) {
      const html = ciz({ ...nesne(kind), ...(state ? { state } : {}) }, map);
      expect(html, `${kind} ${state}`).not.toContain('<image');
      expect(html).toContain('object-badge');
    }
  });
  it('ad ve durum iki dilde; her durumun metni var', () => {
    const satir = (): string[] => [nesne('door', undefined, { state: 'locked' }), nesne('brazier'), nesne('brazier', undefined, { state: 'out' }), nesne('tent', undefined, { state: 'burning' }), nesne('plaque', undefined, { state: 'read' }), nesne('lever', undefined, { state: 'tipped' }), nesne('chest', undefined, { state: 'open' }), nesne('cauldron')].map(nesneAdi);
    expect(satir()).toEqual(['Kapı, kilitli', 'Mangal, yanıyor', 'Mangal, sönük', 'Çadır, yanıyor', 'Yazıtlı plaka, okundu', 'Kol, çekildi', 'Sandık, açık', 'Cadı kazanı, yanıyor']);
    setLang('en');
    const en = satir();
    expect(en[0]).toBe('Door, locked');
    expect(en[5]).toMatch(/, pulled$/);
    expect(en.join()).not.toMatch(/[ığşçöü]/i);
    expect(nesneDurumu(nesne('table'))).toBeNull();
  });
});

describe('kapalı kapının engeli', () => {
  const kapilar = V2.flatMap((m) => m.objects.filter((o) => o.kind === 'door' || o.kind === 'gate').map((o) => [m, o] as const));
  it('kapalı ve kilitliyken var, açılınca yok', () => {
    expect(kapilar.length).toBeGreaterThanOrEqual(6);
    for (const [m, o] of kapilar) for (const state of ['closed', 'locked', 'open'] as const)
      expect(ciz(nesne(o.kind as ObjectKind, o.at, { state, ...(o.kaplar ? { kaplar: o.kaplar } : {}) } as never), { id: m.id, variantId: m.variants[0]!.id }).includes('door-bar'), `${m.id} ${o.id} ${state}`).toBe(state !== 'open');
  });
  it('engel kapının altıgenlerini boydan boya keser: bütün merkezler çizgiye yarım altıgenden yakın, uçlar kapının dışına bir altıgenden çok taşmaz', () => {
    for (const [m, o] of kapilar) {
      const e = kapiEngeli(m, o as never, hexCenter, HEX_H), a = (e.aci * Math.PI) / 180;
      for (const h of objectHexes(o as never)) {
        const c = hexCenter(h), dx = c.x - e.x, dy = c.y - e.y;
        expect(Math.abs(dx * Math.cos(a) + dy * Math.sin(a)), `${m.id} ${o.id} ${hexKey(h)} boy`).toBeLessThan(e.boy / 2);
        expect(Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)), `${m.id} ${o.id} ${hexKey(h)} en`).toBeLessThanOrEqual(HEX_H * 0.75);
      }
      expect(e.boy, `${m.id} ${o.id}`).toBeLessThan(HEX_H * (objectHexes(o as never).length + 1));
    }
  });
});

describe('sprite', () => {
  it('gerçek boy: fıçı ve sandık 1 altıgen, balista 1,6, hiçbiri 1,6\'yı geçmez; altında gölge', () => {
    expect([spriteBoyu('oilBarrel'), spriteBoyu('powderKeg'), spriteBoyu('chest'), spriteBoyu('ballista')]).toEqual([1, 1, 1, 1.6]);
    expect(Math.max(...Object.values(NESNE_AYAR.boy))).toBeLessThanOrEqual(1.6);
    const html = ciz(nesne('powderKeg'), { id: 'isinlanma-salonu', variantId: 'varsayilan' });
    expect(Number(/<image[^>]* width="([\d.]+)"/.exec(html)![1])).toBeCloseTo(HEX_H, 5);
    expect(html).toContain('object-shadow');
    expect(html).not.toContain('object-badge');
  });
  it('HP çubuğu yalnız hasar alınca, simgede de', () => {
    const m = getMap('orman-ork-kampi'), o = m.objects.find((x) => x.kind === 'tent')!;
    const map = { id: m.id, variantId: 'gunduz' };
    expect(ciz(nesne('tent', o.at), map)).not.toContain('object-hp');
    expect(ciz(nesne('tent', o.at, { hp: 1 }), map)).toContain('object-hp');
    expect(ciz(nesne('powderKeg', undefined, { hp: 1 }), map)).toContain('object-hp');
  });
});

describe('savaş ekranı', () => {
  it('gizli nesne bulunmadan ne çizimde ne ekran okuyucu listesinde; bulununca ikisinde de', () => {
    const s = savas('orman-heykel-golu'), gizli = s.state.map!.objects!.filter((o) => o.gizli);
    expect(gizli.length).toBeGreaterThan(0);
    const once = ekran(s);
    for (const o of gizli) expect(once).not.toContain(`data-nesne="${o.id}"`);
    expect(once).not.toContain('map-objects-sr');
    const s2 = { ...s, state: { ...s.state, map: { ...s.state.map!, objects: s.state.map!.objects!.map((o) => ({ ...o, found: true })) } } } as Session;
    const sonra = ekran(s2);
    for (const o of gizli) expect(sonra).toContain(`data-nesne="${o.id}"`);
    expect((/<ul class="map-objects-sr"[^>]*aria-label="Haritadaki nesneler">(.*?)<\/ul>/s.exec(sonra)![1]!.match(/<li>/g) ?? []).length).toBe(gizli.length);
  });
  it('v2: her altıgen dokunulabilir kalır, nesne katmanı tıklama almaz; v1 çizimi eski (sprite, simge ve liste yok)', () => {
    const s = savas('dag-karakol'), html = ekran(s);
    expect(html).toContain('data-nesne="kapi" data-cizim="simge"');
    expect(html).toContain('data-nesne="balista" data-cizim="sprite"');
    setVarsayilanIzgara(1);
    const v1 = ekran(savas('dag-karakol'));
    expect(v1).toContain('class="map-object gate');
    expect(v1).toMatch(/sprites\/nesne-[a-z-]+/);
    for (const yok of ['object-badge', 'map-objects-sr', 'door-bar', 'object-shadow', 'map-object v2']) expect(v1).not.toContain(yok);
  });
});
