/** Görev ILK-SAVAS: eğitim savaşı kurulumu, saf adım mantığı, kart kuralı; hiçbir kayda dokunmadığı uçtan uca `scripts/ilk-savas-e2e.mjs`. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import veri from '../../data/ilk-savas.json';
import { movableHexes } from '../ui/mapView';
import type { BattleEvent, Command } from '../battle';
import { spells } from '../data';
import { chooseCommand } from '../battle/ai';
import { seededRng } from '../rules/dice';
import { getMap, setVarsayilanIzgara } from '../map/maps';
import { Home } from '../screens/Screens';
import { EgitimKatmani } from '../ui/egitim/EgitimKatmani';
import { dispatch, type Session } from '../ui/session';
import { t } from '../i18n';
import { ILK_SAVAS_KEY, ilkSavasIsaretle, ilkSavasKarti } from './ilkSavas';
import { ADIMLAR, enYakinDusman, ipucuOf, onerilenHex, siradakiAdim, type EgitimEkrani } from './ilkSavasAdim';
import { KAHRAMAN, ilkSavasOturumu } from './ilkSavasKur';

// ESKI-HARITA: eğitim oyundaki gibi 3 ft ızgarada (Şehir Meydanı v2) oynanır.
beforeAll(() => setVarsayilanIzgara(2));
afterAll(() => setVarsayilanIzgara(1));
const depo = new Map<string, string>();
beforeEach(() => {
  depo.clear();
  vi.stubGlobal('localStorage', { getItem: (k: string) => depo.get(k) ?? null, setItem: (k: string, v: string) => { depo.set(k, v); }, removeItem: (k: string) => { depo.delete(k); } });
});
const onerilen = { buyu: veri.buyu, bonus: veri.bonus };
const ekran = (s: Session, ek: Partial<EgitimEkrani> = {}): EgitimEkrani => ({ mode: 'idle', menuOpen: true, menuPage: 'top', portrait: false, sheetOpen: false, targetId: null, spellId: null,
  movable: new Set(movableHexes(s.state, KAHRAMAN).keys()), secilebilir: new Set(['foe1']), ...ek });
const yap = (s: Session, cmd: Command, rng = seededRng(3)): Session => { const n = dispatch(s, cmd, rng); expect(n.error ?? null).toBeNull(); return n; };
const dusmanlar = (s: Session): Session => { let n = s; const rng = seededRng(9);
  for (let i = 0; i < 60 && n.state.status === 'active' && n.state.order[n.state.turnIndex] !== KAHRAMAN; i++) n = dispatch(n, chooseCommand(n.state), rng); return n; };
const at = (k: string) => { const [col, row] = k.split(',').map(Number); return { col: col as number, row: row as number }; };

describe('ILK-SAVAS kurulum', () => {
  it('3 ft Şehir Meydanı\'nda, kahraman ilk sırada, 2–3 zayıf düşman; kahraman yaralı, yalnız 1. seviye yuva; aynı kurulum her açılışta', () => {
    const s = ilkSavasOturumu();
    const pc = s.state.combatants[KAHRAMAN]!;
    const foes = Object.values(s.state.combatants).filter((c) => c.side === 'enemies');
    expect(s.state.status).toBe('active');
    expect(s.state.order[s.state.turnIndex]).toBe(KAHRAMAN);
    expect([foes.length >= 2 && foes.length <= 3, foes.every((c) => c.maxHp <= 7)]).toEqual([true, true]);
    const m = getMap(veri.harita);
    expect([m.id, m.izgara]).toEqual(['sehir-meydani', 2]);
    // Yakın başlangıç: ilk yürüyüşle Goblin'e yetişilir, en yakın düşman odur.
    expect(enYakinDusman(s.state, pc)?.id).toBe('foe1');
    expect(pc.hp).toBe(pc.maxHp - veri.yara);
    expect(pc.spellSlots.slice(1).every((n) => n === 0)).toBe(true);
    expect(ilkSavasOturumu().state.order).toEqual(s.state.order);
    expect([veri.buyu, veri.bonus].map((id) => spells.find((x) => x.id === id)?.castingTime)).toEqual(['action', 'bonus']);
    expect(depo.size).toBe(0);
  });
});

describe('ILK-SAVAS adımlar', () => {
  it('yürü → saldır → turu bitir → büyü → bonus eylem → turu bitir → serbest; ilk turda parlayan altıgenden vuruş yapılabilir', () => {
    let s = ilkSavasOturumu();
    const adim = () => siradakiAdim(s.events, KAHRAMAN);
    const gorulen = [adim()];
    const hex = onerilenHex(s.state, s.state.combatants[KAHRAMAN]!, ekran(s).movable) as string;
    expect(ipucuOf(s.state, 'yuru', KAHRAMAN, ekran(s), onerilen)).toEqual({ metin: 'yuru', parla: `polygon[data-hex="${hex}"]` });
    s = yap(s, { type: 'move', actorId: KAHRAMAN, to: at(hex) }); gorulen.push(adim());
    const option = s.state.combatants[KAHRAMAN]!.weaponOptions[0]!;
    s = yap(s, { type: 'attack', actorId: KAHRAMAN, targetId: 'foe1', option }); gorulen.push(adim());
    expect(ipucuOf(s.state, adim(), KAHRAMAN, ekran(s), onerilen)).toEqual({ metin: 'bitir', parla: '.radial-btn[data-eylem="end"]' });
    s = yap(s, { type: 'end_turn', actorId: KAHRAMAN }); gorulen.push(adim());
    expect(ipucuOf(s.state, adim(), KAHRAMAN, ekran(s), onerilen).metin).toBe('dusman');
    s = dusmanlar(s);
    const foe = Object.values(s.state.combatants).find((c) => c.side === 'enemies' && c.hp > 0)!;
    s = yap(s, { type: 'cast_spell', actorId: KAHRAMAN, spellName: 'Sacred Flame', targetId: foe.id }); gorulen.push(adim());
    if (s.state.status === 'active') {
      s = yap(s, { type: 'cast_spell', actorId: KAHRAMAN, spellName: 'Healing Word', targetId: KAHRAMAN }); gorulen.push(adim());
      s = yap(s, { type: 'end_turn', actorId: KAHRAMAN }); gorulen.push(adim());
    }
    expect(gorulen).toEqual([...ADIMLAR]);
  });

  it('sıra bozulursa takılmaz: önce büyü yapan bu tur saldıramaz, "turu bitir" parlar; büyü adımı yapılmış sayılır', () => {
    let s = ilkSavasOturumu();
    const hex = onerilenHex(s.state, s.state.combatants[KAHRAMAN]!, ekran(s).movable) as string;
    s = yap(s, { type: 'move', actorId: KAHRAMAN, to: at(hex) });
    s = yap(s, { type: 'cast_spell', actorId: KAHRAMAN, spellName: 'Sacred Flame', targetId: 'foe2' });
    expect(siradakiAdim(s.events, KAHRAMAN)).toBe('saldir');
    expect(ipucuOf(s.state, 'saldir', KAHRAMAN, ekran(s, { attackReason: 'x' }), onerilen)).toEqual({ metin: 'hakBitti', parla: '.radial-btn[data-eylem="end"]' });
    const ev: BattleEvent[] = [...s.events, { type: 'action_used', actorId: KAHRAMAN, kind: 'attack', what: 'x' } as BattleEvent, { type: 'turn_ended', actorId: KAHRAMAN, nextActorId: 'foe1', round: 1 }];
    expect(siradakiAdim(ev, KAHRAMAN)).toBe('bonus');
  });

  it('ekran hâline göre: kapalı menü, alt sayfa, açık başka kip, telefon çekmecesi, seçilen hedef ve büyü sekmesi', () => {
    const s = ilkSavasOturumu();
    const ip = (adim: Parameters<typeof ipucuOf>[1], ek: Partial<EgitimEkrani>) => ipucuOf(s.state, adim, KAHRAMAN, ekran(s, ek), onerilen);
    expect(ip('saldir', { menuOpen: false })).toEqual({ metin: 'menu', parla: 'circle.hit[data-id="pc1"]' });
    expect(ip('saldir', { portrait: true, menuOpen: false })).toEqual({ metin: 'menu', parla: '.pt-handle' });
    expect(ip('saldir', { menuPage: 'move' }).parla).toContain('data-eylem="back"');
    expect(ip('saldir', { mode: 'special' }).metin).toBe('vazgec');
    // Yalnız erişilebilen düşman parlar.
    expect(ip('saldir', { mode: 'attack' }).parla).toBe('circle.hit[data-id="foe1"]');
    expect(ip('saldir', { mode: 'attack', targetId: 'foe1' }).metin).toBe('vur');
    expect(ip('saldir', { attackReason: 'uzak' }).metin).toBe('yaklas');
    expect(ip('buyu', { mode: 'spells' })).toEqual({ metin: 'buyuSec', parla: '.bubble [data-buyu="sacred-flame"], .menu-tabs [data-seviye="0"]:not(.on)' });
    expect(ip('bonus', { mode: 'spells' })).toEqual({ metin: 'bonusSec', parla: '.bubble [data-buyu="healing-word"], .menu-tabs [data-seviye="1"]:not(.on)' });
    expect(ip('bonus', { mode: 'spell', spellId: 'healing-word' })).toEqual({ metin: 'bonusHedef', parla: 'circle.hit[data-id="pc1"]' });
    expect(ip('serbest', {})).toEqual({ metin: 'serbest', parla: '' });
  });
});

describe('ILK-SAVAS arayüz', () => {
  it('kart yalnız yeni oyuncuya: karakter, kayıtlı savaş ya da işaret varsa çıkmaz', () => {
    expect(ilkSavasKarti(0, false)).toBe(true);
    expect([ilkSavasKarti(1, false), ilkSavasKarti(0, true)]).toEqual([false, false]);
    ilkSavasIsaretle('atlandi');
    expect([ilkSavasKarti(0, false), depo.get(ILK_SAVAS_KEY), depo.size]).toEqual([false, 'atlandi', 1]);
    const p = { onPlayer: () => undefined, onGm: () => undefined, onIlkSavas: () => undefined };
    expect(renderToStaticMarkup(<Home {...p} ilkSavas />)).toContain('home-ilk-savas');
    expect(renderToStaticMarkup(<Home {...p} />)).not.toContain('home-ilk-savas');
  });

  it('şerit: tek cümle, parlayan seçici, her adımda "Atla"; zar atılırken parlama yok; bitince Bitir ya da Yeniden dene', () => {
    const s = ilkSavasOturumu();
    const E = t().battle.egitim;
    const ciz = (state = s.state, mesgul = false) => renderToStaticMarkup(<EgitimKatmani state={state} events={s.events} id={KAHRAMAN} ekran={ekran(s)} mesgul={mesgul}
      onAtla={() => undefined} onBitir={() => undefined} onTekrar={() => undefined} />);
    expect(ciz()).toContain(E.ipucu.yuru);
    expect(ciz()).toContain('egitim-atla');
    expect(ciz()).toContain('egitim-parla');
    expect(ciz(s.state, true)).not.toContain('<style>');
    expect(ciz({ ...s.state, status: 'finished', winner: 'party' })).toContain('egitim-bitir');
    expect(ciz({ ...s.state, status: 'finished', winner: 'enemies' })).toContain('egitim-tekrar');
  });
});
