/** Görev KARADUL-ADLARI: ad ve unvan verisi, dönüşüm düğmesinin yazısı, eski adla kaydedilmiş savaş. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Rng } from '../rules/dice';
import { execute, startBattle, type BattleState } from '../battle';
import { combatantFromSheet } from '../battle/create';
import { mk } from '../battle/fixtures';
import { ANA_KEY, GAZE_KEY, KARADUL_ID, SPIDER_KEY } from '../battle/karadul';
import { KARADUL_ANA, KARADUL_BICIMLERI } from '../battle/karadulBicim';
import { CURRENT_RULES } from '../battle/ruleVersion';
import { subclassDefs } from '../rules/subclasses';
import { blankCharacter } from '../rules/builder';
import { setLang, t } from '../i18n';
import { karadulDugmeAdi } from '../ui/karadulAdi';
import { createSession, dispatch, type Session } from '../ui/session';
import { restoreSession, serializeSession } from './battleSave';
import { SAVE_VERSION } from './saveKey';

const rng: Rng = () => 0.5;
const ESKI = ['Genç Karadul', 'Dikenli Karadul', 'Hayalet Karadul', 'Karadul Ana'];
const druid = (level: number, name = 'Lilith') => combatantFromSheet({ ...blankCharacter('kd').sheet, name, raceId: 'human', classId: 'druid', subclassId: KARADUL_ID, gender: 'kadin', level }, { id: 'A', ownerId: 'p1' });
const savas = (level: number, ver?: number, name?: string): BattleState => {
  const s = startBattle('k', 'k', [druid(level, name), mk('B', { side: 'enemies' })], rng, { map: { id: 'col' }, ...(ver ? { kuralSurumu: ver } : {}) } as never).state;
  return { ...s, status: 'active', order: ['A', 'B'], turnIndex: 0, combatants: { ...s.combatants, A: { ...s.combatants.A!, pos: { col: 3, row: 3 } }, B: { ...s.combatants.B!, pos: { col: 12, row: 3 } } } };
};
const oturum = (state: BattleState): Session => createSession(state, [{ type: 'battle_started', state }]);
const guc = (s: BattleState, key: string) => s.combatants.A!.features!.find((f) => f.key === key)!;
afterEach(() => setLang('tr'));

describe('KARADUL-ADLARI', () => {
  it('dört ad iki dilde aynı, unvan dile göre; 14. seviye özelliği aynı adla', () => {
    expect(KARADUL_BICIMLERI.map((b) => [b.id, b.tr, b.en, b.unvan.tr, b.unvan.en])).toEqual([
      ['karadul-genc', 'Vesh', 'Vesh', 'İlk Fısıltı', 'First Whisper'], ['karadul-dikenli', 'Veshra', 'Veshra', 'Bin Diken', 'Thousand Thorns'],
      ['karadul-hayalet', 'Veshrath', 'Veshrath', 'Yarısı Burada Olmayan', 'The Half-Absent'], ['karadul-ana', 'Veshrathul Vidua', 'Veshrathul Vidua', 'Ölü Yıldızların Dulu', 'Widow of Dead Stars'],
    ]);
    const oz = subclassDefs('druid').find((x) => x.id === KARADUL_ID)!.features;
    expect(oz.find((f) => f.id === 'widow-matriarch')?.name).toEqual({ tr: KARADUL_ANA.tr, en: KARADUL_ANA.en });
    const metin = JSON.stringify(oz);
    for (const e of [...ESKI, 'Young Widow', 'Thorned Widow', 'Phase Widow', 'Widow Matriarch']) expect(metin).not.toContain(e);
    expect(oz.find((f) => f.id === 'spider-shape')?.description.tr).toMatch(/^Örümceğe dönüşmezsin; öbür taraftaki bir şey senin bedeninden geçer, sen güçlendikçe daha çoğu gelir ve adı tamamlanır\. /);
  });
  it('dönüşüm düğmesi ad + unvan yazar (TR ve EN); başka düğme ve 220 altı eskisi gibi', async () => {
    const yazi = (level: number, key: string, ver?: number) => { const s = savas(level, ver); return karadulDugmeAdi(s, s.combatants.A!, guc(s, key)); };
    expect([3, 6, 10].map((l) => yazi(l, SPIDER_KEY))).toEqual(['Örümcek Biçimi: Vesh, İlk Fısıltı', 'Örümcek Biçimi: Veshra, Bin Diken', 'Örümcek Biçimi: Veshrath, Yarısı Burada Olmayan']);
    expect(yazi(14, ANA_KEY)).toBe('Veshrathul Vidua, Ölü Yıldızların Dulu');
    expect([yazi(3, GAZE_KEY), yazi(3, SPIDER_KEY, 220)]).toEqual([null, null]);
    await setLang('en');
    expect([yazi(10, SPIDER_KEY), yazi(14, ANA_KEY)]).toEqual(['Spider Shape: Veshrath, The Half-Absent', 'Veshrathul Vidua, Widow of Dead Stars']);
    expect(t().battle.label.featureName[ANA_KEY]).toBe(KARADUL_ANA.en);
  });
  for (const [level, key, eski] of [[3, SPIDER_KEY, ESKI[0]], [6, SPIDER_KEY, ESKI[1]], [10, SPIDER_KEY, ESKI[2]], [14, ANA_KEY, ESKI[3]]] as const) {
    it(`eski adla (${eski}) kaydedilmiş savaş yeni adla açılır, başka fark yok, sürer`, () => {
      let s: Session = oturum(savas(level));
      s = dispatch(s, { type: 'use_feature', actorId: 'A', feature: key }, rng);
      expect(s.error ?? null).toBeNull();
      const yeni = s.state.combatants.A!.shape!.name, metin = serializeSession(s);
      const eskiMetin = metin.replaceAll(`"${KARADUL_ANA.tr}"`, `"${ESKI[3]}"`).replaceAll(`"${yeni}"`, `"${eski}"`);
      expect(eskiMetin).not.toBe(metin);
      expect(JSON.parse(eskiMetin).version).toBe(SAVE_VERSION);
      const r = restoreSession(eskiMetin);
      if (!r.ok) throw new Error(r.error);
      expect(JSON.stringify(r.session.events)).toBe(JSON.stringify(s.events));
      expect(r.session.state).toEqual(s.state);
      expect(r.session.state.kuralSurumu).toBe(CURRENT_RULES);
      expect(execute(r.session.state, { type: 'end_turn', actorId: 'A' }, { playerId: 'p1' } as never, rng).ok).toBe(true);
    });
  }
  it('karakterin kendi adı eski ada eşitse değişmez', () => {
    const r = restoreSession(serializeSession(oturum(savas(14, undefined, ESKI[3]))));
    expect(r.ok && r.session.state.combatants.A!.name).toBe(ESKI[3]);
  });
});
