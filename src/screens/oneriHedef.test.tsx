/** HARITA-HEDEF: kurulumda "Bu haritanın hedefi" düğmesi, öneri taslağı, harita değişince düşmesi ve oda kaydı. */
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GmScreen } from './GmScreen';
import { demoCharacters } from './fixtures';
import { goalsFromData } from '../battle/goals';
import { getLang, setLang } from '../i18n';
import { getMap } from '../map/maps';
import { addDraftGoal, draftFromGoals, isPending, normalizeDraft, oneriSecili, oneriTaslagi, resetForMap, resolveDraft } from '../oda/hedef';
import { newRoom, normalizeRoom } from '../oda/model';
import { OneriHedef } from '../ui/gm/GoalsPanel';

const chars = demoCharacters();
const goalsOf = (id: string) => goalsFromData(getMap(id).oneriHedef!.goals)!;
const ekran = (mapId: string, hedefler?: ReturnType<typeof oneriTaslagi>) => {
  const o = newRoom('a', 'Masa', 'now');
  const room = hedefler ? { ...o, ayarlar: { ...o.ayarlar, hedefler } } : o;
  return renderToStaticMarkup(<GmScreen characters={chars} room={room} onStart={() => {}} onBack={() => {}}
    initial={{ mapId, variantId: getMap(mapId).variants[0]!.id } as never} />);
};
const lang = getLang();
afterEach(async () => { await setLang(lang); });

describe('HARITA-HEDEF taslak', () => {
  it('öneri tamamlanmış taslak olur; VEYA seçenekleri ve başarısızlık koşulu kaybolmaz', () => {
    for (const id of ['bataklik', 'dag-kopru', 'dag-karakol', 'orman', 'sehir-meydani', 'dungeon']) {
      const g = goalsOf(id), d = oneriTaslagi(g, id);
      expect(d.list.some(isPending), id).toBe(false);
      expect(resolveDraft(d).goals, id).toEqual({ mode: g.mode, list: g.list, ...(g.fail?.length ? { fail: g.fail } : {}) });
    }
  });
  it('harita değişince öneri düşer ve varsayılana dönülür; aynı haritada altıgenleriyle kalır', () => {
    const d = oneriTaslagi(goalsOf('orman'), 'orman');
    expect(oneriSecili(d, 'orman')).toBe(true);
    expect(oneriSecili(d, 'dag')).toBe(false);
    expect(resetForMap(d, 'orman')).toEqual(d);
    expect(resetForMap(d, 'dag')).toBeUndefined();
    const kendi = addDraftGoal(d, 'survive', { rounds: 5 });
    expect(resetForMap(kendi, 'dag')?.list.map((g) => g.kind)).toEqual(['survive']);
  });
  it('oda kaydında gidip gelir; bozuk VEYA atılır', () => {
    const r = newRoom('a', 'Masa', 'now');
    const d = oneriTaslagi(goalsOf('bataklik'), 'bataklik');
    expect(normalizeRoom(JSON.parse(JSON.stringify({ ...r, ayarlar: { ...r.ayarlar, hedefler: d } })))?.ayarlar.hedefler).toEqual(d);
    expect(normalizeDraft({ mode: 'all', list: [{ id: 'x', kind: 'veya' }] })?.list).toEqual([]);
    expect(draftFromGoals(null)).toBeNull();
  });
});

describe('HARITA-HEDEF kurulum', () => {
  it('düğme öneriyi adıyla gösterir, varsayılan kapalıdır; seçilince basılı', () => {
    const kapali = ekran('volkan');
    expect(kapali).toMatch(/data-testid="oneri-hedef"><button type="button" aria-pressed="false">◎ Bu haritanın hedefi: <b>Püskürmeye dayan<\/b>/);
    expect(kapali).toContain('Kapalıyken hedef bütün düşmanları yenmek.');
    const acik = ekran('volkan', oneriTaslagi(goalsOf('volkan'), 'volkan'));
    expect(acik).toMatch(/aria-pressed="true">✓ Bu haritanın hedefi/);
    expect(acik).toContain('Bütün düşmanlar yenilirse savaş yine kazanılır.');
  });
  it('aynı nesneden birkaçı tek satırda adediyle', () => {
    expect(ekran('kale-onu')).toContain('Barut fıçısı yok et ×2.');
  });
  it('kendi hedefi olan haritada düğme yok', () => {
    expect(getMap('lav-tapinagi').goals).toBeTruthy();
    expect(ekran('lav-tapinagi')).not.toContain('oneri-hedef');
  });
  it('masum isteyen öneri seçiliyken masumlar açılır ve kilitlenir; seçili değilken kapalı', () => {
    expect(ekran('taverna')).not.toContain('masum sayısı');
    const m = ekran('taverna', oneriTaslagi(goalsOf('taverna'), 'taverna'));
    expect(m).toMatch(/<input type="checkbox" disabled="" checked=""\/>|<input type="checkbox" checked="" disabled=""\/>/);
  });
  it('ikinci dokunuş varsayılana döner; ilk dokunuş öneriyi yazar; EN adı ve açıklaması var', async () => {
    const o = getMap('orman').oneriHedef!;
    const el = (acik: boolean, onChange: (d: unknown) => void) => OneriHedef({ oneri: o, mapId: 'orman', objects: [], acik, onChange });
    const bas = (acik: boolean): unknown => { let son: unknown = 'yok'; const x = el(acik, (d) => { son = d; }) as { props: { children: Array<{ props: { onClick: () => void } }> } }; x.props.children[0]!.props.onClick(); return son; };
    expect(bas(false)).toEqual(oneriTaslagi(goalsOf('orman'), 'orman'));
    expect(bas(true)).toBeUndefined();
    await setLang('en');
    const html = renderToStaticMarkup(<OneriHedef oneri={o} mapId="orman" objects={[]} acik={false} onChange={() => {}} />);
    expect(html).toContain("This map&#x27;s objective");
    expect(html).toContain(o.ad.en);
  });
});
