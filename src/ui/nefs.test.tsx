/** Görev EMMARE-KAMILE: sekiz gücün listesi (açık/kapalı), Teklif istemi ve günlük satırları; Türkçe ve İngilizce. */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { setDefaultRuleVersion } from '../battle/create';
import { yaratikSahnesi, zar } from '../battle/metinKit';
import { NEFS_VERSION } from '../battle/nefsSurum';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { setLang } from '../i18n';
import type { ReactionRequest } from '../rules/reactionChoice';
import { describeEvents } from './log';
import { NefsGucler } from './NefsGucler';
import { ReactionPrompt } from './ReactionPrompt';
import { decideBy } from '../rules/reactionChoice';

afterEach(() => { setLang('tr'); setDefaultRuleVersion(CURRENT_RULES); });
const yar = (id: string) => yaratikSahnesi(id, {}, { surum: NEFS_VERSION });
const indir = (r: ReturnType<typeof yar>, hp: number) => r.yap({ type: 'adjust_hp', targetId: 'X', hp });

describe('sekiz güç', () => {
  for (const lang of ['tr', 'en'] as const) it(`${lang}: açık ve kapalı belli; varlık olmayanda liste yok`, () => {
    setLang(lang);
    const r = yar('nefs-i-emmare'); indir(r, 1200);
    const html = renderToStaticMarkup(<NefsGucler state={r.state} c={r.c('X')} />), metin = html.replace(/<[^>]+>/g, '');
    const hal = [...html.matchAll(/<li class="(\w+)"/g)].map((m) => m[1]);
    expect(hal).toEqual(['kapali', 'kapali', 'acik', 'acik', 'acik', 'acik', 'acik', 'acik']);
    expect(metin).toContain(lang === 'tr' ? 'Atalet açık' : 'Torpor open');
    expect(metin).toContain(lang === 'tr' ? 'Semiz kapalı' : 'Glutton closed');
    expect(renderToStaticMarkup(<NefsGucler state={r.state} c={r.c('A')} />)).toBe('');
  });
});

describe('günlük', () => {
  it('eşikte tek satır; dördüncüsünde ikinci biçim aynı satırda (TR/EN)', () => {
    for (const [lang, a, b] of [['tr', 'Semiz kapandı.', 'Fettan kapandı, ikinci biçimine geçti.'], ['en', 'Glutton closed.', 'Beguiler closed, it takes its second form.']] as const) {
      setLang(lang);
      const r = yar('nefs-i-emmare');
      const satir = (hp: number) => { const once = r.state; return describeEvents(indir(r, hp).events.filter((e) => e.type !== 'hp_adjusted'), once); };
      const ilk = satir(1400); expect(ilk).toHaveLength(1); expect(ilk[0]).toContain(a);
      satir(1000);
      const dort = satir(800); expect(dort).toHaveLength(1); expect(dort[0]).toContain(b);
    }
  });
});

describe('Teklif istemi', () => {
  const istem = (id: string): { req: ReactionRequest; r: ReturnType<typeof yar> } => {
    const r = yar(id), sorulan: ReactionRequest[] = [];
    for (const i of ['A', 'B', 'C']) r.yama(i, { saves: { str: 40, dex: 40, con: 40, int: 40, wis: 40, cha: 40 } });
    indir(r, 0);
    for (let i = 0; i < 4 && !sorulan.some((q) => q.trigger === 'offer'); i++) r.son(zar({ sorulan, tepki: () => null }));
    return { req: sorulan.find((q) => q.trigger === 'offer')!, r };
  };
  it('kabulün ve reddin sonucu düğmede açık yazar', () => {
    for (const [id, lang, kabul, ret] of [
      ['nefs-i-emmare', 'tr', /canın tamamen dolar, bir büyü yuvan geri gelir; o 200 canla döner ve Gazab açılır/, /bedeli yok/],
      ['nefs-i-kamile', 'tr', /onun tarafına geçersin; o 200 canla döner ve Yavuz açılır/, /6d10 Radiant/],
      ['nefs-i-kamile', 'en', /join its side; it returns with 200 HP and Valor opens/, /Refuse: you take 6d10 Radiant/],
    ] as const) {
      setLang(lang);
      const { req, r } = istem(id);
      const dugmeler = [...renderToStaticMarkup(<ReactionPrompt request={req} state={r.state} onAnswer={() => undefined} />).matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => m[1]);
      expect(dugmeler, id).toHaveLength(2);
      expect(dugmeler[0], id).toMatch(kabul);
      expect(dugmeler[1], id).toMatch(ret);
    }
  });
  it('oyuncuya her tepki ayarında sorulur; yapay zekâ reddeder', () => {
    const { req } = istem('nefs-i-emmare');
    for (const p of ['ask', 'always', 'never'] as const) expect(decideBy(p, req)).toBe('ask');
    expect(decideBy('ai', req)).toBeNull();
  });
});
