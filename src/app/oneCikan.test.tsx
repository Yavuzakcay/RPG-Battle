/** Görev SAVAS-SONU: öne çıkan kartlar ve titreşim (yalnız görünüm). */
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import cfg from '../../data/savas-sonu.json';
import { mk } from '../battle/fixtures';
import type { BattleEvent, BattleState, Combatant } from '../battle/types';
import { setLang, t } from '../i18n';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SavasKartlari } from '../ui/SavasKartlari';
import { saveTitresim, storedTitresim, titresimOf, titret } from '../ui/titresim';
import { oneCikanlar } from './oneCikan';
import { battleSummary } from './setup';

const durum = (cs: Combatant[]) => ({ id: 's', status: 'finished', winner: 'party', round: 4, combatants: Object.fromEntries(cs.map((c) => [c.id, c])), order: cs.map((c) => c.id), turnIndex: 0 }) as unknown as BattleState;
const ev = (e: Record<string, unknown>) => e as unknown as BattleEvent;
const vur = (actorId: string, targetId: string, n: number, hp: number, x: Record<string, unknown> = {}) => ev({ type: 'attack_resolved', actorId, targetId, label: 'Kılıç', hit: true, critical: false, appliedDamage: n, targetHpAfter: hp, effects: [], ...x });
const iyi = (actorId: string, targetId: string, n: number) => ev({ type: 'healed', actorId, targetId, label: 'Cure Wounds', amount: n, targetHpAfter: n });
const dustu = (targetId: string) => vur('O', targetId, 9, 0, { effects: [{ kind: 'dying' }] });
const S = durum([mk('Ada', { ownerId: 'p1', hp: 5, maxHp: 30 }), mk('Can', { ownerId: 'p2', hp: 20, maxHp: 20 }), mk('Ece', { ownerId: 'p3', hp: 10, maxHp: 10 }), mk('O', { side: 'enemies', hp: 0 }), mk('G', { side: 'enemies', hp: 0 }), mk('M', { civilian: true })]);
const tur = (events: BattleEvent[], s = S) => oneCikanlar(events, s).map((k) => k.tur);

afterEach(() => { vi.unstubAllGlobals(); setLang('tr'); });

describe('SAVAS-SONU: kartlar', () => {
  it('hiçbir şey olmadıysa kart yok; düşmanın yaptığı kart olmaz', () => {
    expect(tur([])).toEqual([]);
    expect(tur([vur('O', 'Can', 5, 15), iyi('O', 'G', 9)])).toEqual([]);
  });

  it('en büyük vuruş: ayrı eklenen hasar (Smite) aynı vuruşa sayılır, dosta vurulan sayılmaz, eşitlikte ilk', () => {
    const smite = ev({ type: 'extra_damage', actorId: 'Ada', targetId: 'O', label: 'Eldritch Smite', rolls: [], raw: 12, applied: 12, targetHpAfter: 3, effects: [] });
    const [k] = oneCikanlar([vur('Can', 'O', 20, 30), vur('Ada', 'O', 10, 20, { critical: true }), smite, vur('Can', 'Ece', 99, 0), vur('Can', 'O', 22, 1)], S);
    expect(k).toEqual({ tur: 'vurus', actorId: 'Ada', hedefId: 'O', deger: 22, kritik: true });
  });

  it('son anda kurtaran: 0 HP\'deki dostu kaldıran; birden çoksa ölüme en yakın olan; kendini iyileştiren ve ayaktakini iyileştiren değil', () => {
    const basarisiz = (id: string, n: number) => ev({ type: 'death_save', actorId: id, natural: 4, successes: 0, failures: n, outcome: 'failure' });
    expect(tur([iyi('Ada', 'Can', 8)])).toEqual(['iyilestiren']);
    const ks = oneCikanlar([dustu('Can'), iyi('Ada', 'Can', 8), dustu('Ece'), basarisiz('Ece', 1), basarisiz('Ece', 2), ev({ type: 'stabilized', actorId: 'Can', targetId: 'Ece', natural: 15, success: true })], S);
    expect(ks[0]).toEqual({ tur: 'kurtaran', actorId: 'Can', hedefId: 'Ece', deger: 2 });
    expect(tur([dustu('Can'), ev({ type: 'healed', actorId: 'Can', targetId: 'Can', label: 'x', amount: 1, targetHpAfter: 1 })])).not.toContain('kurtaran');
    expect(tur([dustu('Can'), ev({ type: 'death_save', actorId: 'Can', natural: 20, successes: 0, failures: 0, outcome: 'revived' }), iyi('Ada', 'Can', 8)])).not.toContain('kurtaran');
  });

  it('en çok deviren en az iki düşman ister; sayı sonuç tablosundakiyle aynı', () => {
    expect(tur([vur('Ada', 'O', 5, 0)])).toEqual(['vurus']);
    const es = [vur('Ada', 'O', 5, 0), vur('Ada', 'G', 6, 0)];
    const k = oneCikanlar(es, S).find((x) => x.tur === 'deviren')!;
    expect([k.actorId, k.deger]).toEqual(['Ada', battleSummary(es, S).rows.find((r) => r.id === 'Ada')!.downed]);
  });

  it('göğüsleyen: en az azami canı kadar hasar alıp ayakta kalan', () => {
    expect(tur([vur('O', 'Ece', 9, 1)])).toEqual([]);
    expect(tur([vur('O', 'Ece', 6, 4), iyi('Ece', 'Ece', 6), vur('O', 'Ece', 5, 5)])).toEqual(['iyilestiren', 'goguslenen']);
    const yerde = durum([mk('Ece', { ownerId: 'p3', hp: 0, maxHp: 10, life: 'dying' }), mk('O', { side: 'enemies' })]);
    expect(tur([vur('O', 'Ece', 12, 0)], yerde)).toEqual([]);
  });

  it('en çok üç kart, sıra veriden', () => {
    const es = [dustu('Can'), iyi('Ada', 'Can', 8), vur('Ada', 'O', 5, 0), vur('Ada', 'G', 6, 0), vur('O', 'Ece', 12, 1)];
    expect(tur(es)).toEqual(cfg.kartlar.sira.slice(0, 3));
  });

  it('ekranda TR ve EN; kart yoksa hiçbir şey çizilmez', () => {
    const es = [dustu('Can'), iyi('Ada', 'Can', 8), vur('Ada', 'O', 31, 0, { critical: true })];
    const tr = renderToStaticMarkup(<SavasKartlari events={es} state={S} />);
    expect(tr).toContain('Son anda kurtaran');
    expect(tr).toContain('O: 31 hasar (kritik)');
    setLang('en');
    expect(renderToStaticMarkup(<SavasKartlari events={es} state={S} />)).toContain('Biggest hit');
    expect(renderToStaticMarkup(<SavasKartlari events={[]} state={S} />)).toBe('');
  });
});

describe('SAVAS-SONU: titreşim', () => {
  const dunya = (o: { ayar?: string; azalt?: boolean; vibrate?: unknown }) => {
    const depo = new Map(o.ayar ? [['rpg-battle-titresim', o.ayar]] : []);
    vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => { depo.set(k, v); } });
    vi.stubGlobal('window', { matchMedia: () => ({ matches: !!o.azalt }) });
    vi.stubGlobal('navigator', 'vibrate' in o ? { vibrate: o.vibrate } : {});
  };
  const zafer = ev({ type: 'battle_finished', winner: 'party' }), bozgun = ev({ type: 'battle_finished', winner: 'enemies' });

  it('zafer, sonra kahramanın düşmesi, sonra kritik; düşmanın düşmesi ve ıska değil', () => {
    const krit = vur('Ada', 'O', 5, 0, { critical: true });
    expect(titresimOf([krit, dustu('Can'), zafer], S)).toBe('zafer');
    expect(titresimOf([krit, dustu('Can'), bozgun], S)).toBe('dusme');
    expect(titresimOf([krit], S)).toBe('kritik');
    expect(titresimOf([vur('Ada', 'O', 5, 0), dustu('M')], S)).toBeNull();
  });

  it('varsayılan açık; kapalıyken, hareket azaltılmışken ve desteklemeyen cihazda sessizce atlanır', () => {
    const vibrate = vi.fn(() => true);
    dunya({ vibrate });
    expect(titret('kritik')).toBe(true);
    expect(vibrate).toHaveBeenCalledWith(cfg.titresim.kritik);
    saveTitresim(false);
    expect([storedTitresim(), titret('zafer')]).toEqual([false, false]);
    dunya({ vibrate, azalt: true });
    expect(titret('zafer')).toBe(false);
    dunya({});
    expect(titret('zafer')).toBe(false);
    dunya({ vibrate: () => { throw new Error('yasak'); } });
    expect(titret('zafer')).toBe(false);
    expect(vibrate).toHaveBeenCalledTimes(1);
  });

  it('Ayarlar\'da satırı var', () => {
    expect(renderToStaticMarkup(<SettingsScreen onBack={() => undefined} />)).toContain(t().settingsUi.titresim);
  });
});
