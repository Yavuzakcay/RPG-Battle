/** Görev UC-ALT-SINIF: üç alt sınıfın menüsü: her gücün, kaynağın ve etkinin iki dilde adı var; hak ve özet satırı motordan gelir. */
import { afterAll, describe, expect, it } from 'vitest';
import { ensureLang, setLang } from '../i18n';
import { secenek, ucSahne } from '../battle/ucKit';
import imza from '../../data/imza.json';
import { imzaAlani } from '../battle/imza';
import { resourceLabel } from './classLabel';
import { areaActCommand, areaActPreview } from './hud';
import { hakliOgeler, ogeOzeti } from './menuOge';
import { motorText } from './motorText';
import './reasons';
import { costOfKey } from './actionMenu';
import { ogeAciklamasi } from './bilgi/aciklama';
import './veriAdlari';

const ALT = [['bard', 'imza_dans'], ['warlock', 'imza_binbir_suret'], ['warlock', 'imza_glargin']] as const;
const EYLEM = Object.entries(imza.eylemler as Record<string, { etki?: { name: string }; kendiEtki?: { name: string } }>);
afterAll(async () => { await setLang('tr'); });

describe('UC-ALT-SINIF: savaş menüsü', () => {
  it('güç, kaynak ve etki adlarının İngilizcesi var', async () => {
    await setLang('en'); await ensureLang();
    const kalan: string[] = [];
    let n = 0;
    for (const [cls, sub] of ALT) {
      const c = ucSahne(cls, sub, 14).c('A');
      const adlar = [...(c.features ?? []).filter((f) => f.key.startsWith('imza:')).map((f) => f.name), ...Object.keys(c.resources).filter((id) => id.startsWith('imza')).map((id) => resourceLabel(id)),
        ...EYLEM.filter(([k]) => k.startsWith(`imza:${sub}/`)).flatMap(([, v]) => [v.etki?.name, v.kendiEtki?.name].filter((x): x is string => !!x))];
      n += adlar.length;
      for (const a of [...adlar, 'Ritim', 'Tıka Basa', 'Hazım', 'Yanlış Kişi', 'Kimliksiz']) if (motorText(a) === a) kalan.push(`${sub}: ${a}`);
    }
    expect(n).toBeGreaterThan(20);
    expect(kalan).toEqual([]);
  });
  it('hak satırı ve özet: Büyük Final Ritim kadar zar, Gerçek Suret 8d10; hakkı biten güç "Hak kalmadı"', async () => {
    await setLang('tr');
    const d = ucSahne('bard', 'imza_dans', 14);
    d.koy('A', { effects: [{ id: 'imza:imza_dans/rhythm:A', name: 'Ritim', sourceId: 'A', ritim: 3 } as never] });
    expect(ogeOzeti(d.state, d.c('A'), 'imza:imza_dans/grand-finale')).toContain('6d8');
    const s = ucSahne('warlock', 'imza_binbir_suret', 14);
    expect(ogeOzeti(s.state, s.c('A'), 'imza:imza_binbir_suret/true-visage')).toContain('8d10');
    s.koy('A', { resources: { ...s.c('A').resources, imzaGercekSuret: 0 } });
    const [o] = hakliOgeler(s.state, s.c('A'), [{ key: 'imza:imza_binbir_suret/true-visage', label: 'x', reason: 'x', act: () => undefined }]);
    expect(o).toMatchObject({ bitti: true, reason: 'Hak kalmadı' });
  });
  it('Aç El vuruşu: bonus eylem öğesi, sayısı motordan, açıklaması iki dilde', async () => {
    const r = ucSahne('warlock', 'imza_glargin', 5);
    r.do({ type: 'attack', actorId: 'A', targetId: 'B', option: secenek(r.c('A'), 'unarmed-strike') });
    // GLARGIN-MIDE (229): 5. seviye, elde Dagger: 1d8.
    expect(ogeOzeti(r.state, r.c('A'), 'ac-el')).toContain('1d8');
    expect(costOfKey('ac-el')).toBe('bonus');
    await setLang('tr');
    expect(ogeAciklamasi(r.state, r.c('A'), 'ac-el').join(' ')).toMatch(/bonus eylemle bir silahsız vuruş daha/);
    await setLang('en'); await ensureLang();
    expect(ogeAciklamasi(r.state, r.c('A'), 'ac-el').join(' ')).toMatch(/one more unarmed strike as a bonus action/);
    expect(motorText('Aç El: önce Attack eylemini yapmalısın.')).toBe('Hungry Hand: take the Attack action first.');
    await setLang('tr');
  });
  it('Geri Kusma yön seçiciyle açılır: önizleme motorun vurduklarını gösterir, komut o yönle gider', () => {
    const key = 'imza:imza_glargin/regurgitate', spec = imzaAlani(key)!;
    expect(spec).toMatchObject({ shape: 'cone', sizeFt: 30, origin: 'self' });
    expect(imzaAlani('imza:imza_glargin/hunger-frenzy')).toBeNull();
    const r = ucSahne('warlock', 'imza_glargin', 14, { yer: { A: { col: 5, row: 3 }, B: { col: 7, row: 3 }, C: { col: 1, row: 3 } } });
    r.koy('A', { resources: { ...r.c('A').resources, imzaMide: 4 } });
    const act = { kind: 'feature', key, label: 'Geri Kusma', spec } as const, aim = { col: 7, row: 3 };
    const p = areaActPreview(r.state, r.c('A'), act, aim);
    expect([p.error, p.foes.map((c) => c.id), p.friends.map((c) => c.id)]).toEqual([null, ['B'], []]);
    const evs = r.do(areaActCommand('A', act, aim));
    expect(evs.flatMap((e) => (e.type === 'save_resolved' ? [e.targetId] : []))).toEqual(['B']);
  });
});
