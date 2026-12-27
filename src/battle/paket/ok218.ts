/**
 * Görev KATALOG-GUC (kural sürümü 218): atışın içinde seçilen özel ok (`bicim` tetik `atista`). Yay ya da arbaletle (cephanesi ok ya
 * da arbalet oku olan silah) saldırırken, zar atılmadan önce sahibine sorulur ("Kullanma" = düz ok); seçilen ok isabette de ıskada da
 * harcanır. Yapay zekâ ve kancasız Rng öneriyi kullanır. Ok başına kural verinin kendisinde (isabet ve ıska ilkelleri `bicim:<ok>`
 * koşuluyla). 217 ve altı savaşta veri yoktur (oku düğmesinden takma). Saf.
 */
import { items as allItems } from '../../data';
import type { Rng } from '../../rules/dice';
import { ftToHex } from '../../rules/hexScale';
import { cmpCode } from '../../rules/order';
import { askReaction } from '../../rules/reactionChoice';
import { damageProfile } from '../common';
import { uzak166 } from '../mesafe166';
import type { AttackOption, BattleEvent, BattleState, Combatant } from '../types';
import { canPay, costOf, kosulOk, tetikOf, usedKey, type Ilkel, type PaketOzellik } from './core';

interface Ok { feat: PaketOzellik; p: Ilkel; i: number }

/** Atılan silahın cephanesi ok ya da arbalet oku mu (yay ve arbalet; sapan, üfleme borusu ve fırlatılan silah değil). */
const yayli = (o: AttackOption): boolean => !o.spell && o.ranged && (o.ammo === 'arrow' || o.ammo === 'bolt');
/** Şu an seçilebilecek oklar; takılı bir ok varken (düğmeden takılan) yenisi seçilmez. */
export function atistaOklar(state: BattleState, a: Combatant, option: AttackOption): Ok[] {
  if (!a.paket || !yayli(option) || a.effects?.some((e) => e.endsOnAttack136 === 'menzilli')) return [];
  return a.paket.ozellikler.flatMap((feat) => feat.ilkeller.flatMap((p, i) => (p.tur === 'bicim' && tetikOf(p) === 'atista' && canPay(a, p) && kosulOk(state, a, p) ? [{ feat, p, i }] : [])));
}

const zarOrt = (z: unknown): number => { const m = /^(\d+)d(\d+)([+-]\d+)?/.exec(String(z ?? '')); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 + Number(m[3] ?? 0) : 0; };
/** Okun beklenen ek hasarı; alanı ya da itmesi kendi tarafına değecekse 0 (öneri olmaz). */
function deger(state: BattleState, a: Combatant, t: Combatant, ok: Ok): number {
  const yakin = (ft: number, dost: boolean) => Object.values(state.combatants).filter((x) => x.id !== t.id && x.pos && x.hp > 0 && (x.side === a.side) === dost && uzak166(state, x, t) <= Math.floor(ftToHex(ft, state)));
  let v = 0;
  for (const p of ok.feat.ilkeller) {
    if (!(p.kosul as string[] | undefined)?.includes(`bicim:${ok.p.id as string}`)) continue;
    if ((p.tur === 'yuzeyOlustur' || p.herkes === true) && yakin(Number(p.yaricapFt ?? 5), true).length) return 0;
    if (p.tur !== 'ekHasar' && p.tur !== 'hasar') continue;
    const pr = damageProfile(t), tur = p.hasarTuru as string;
    const kat = pr.immunities.includes(tur) ? 0 : pr.resistances.includes(tur) ? 0.5 : pr.vulnerabilities.includes(tur) ? 2 : 1;
    v += p.tur === 'ekHasar' ? zarOrt(p.zar) * kat : zarOrt(p.zar) * 0.75 * Math.min(Number(p.enCok ?? 1), yakin(Number(p.yaricapFt ?? 5), false).length);
  }
  return v;
}
/** Öneri: silahın ortalama hasarıyla düşmeyecek hedefe en çok hasar ekleyen ok. */
function oneri(state: BattleState, a: Combatant, t: Combatant, option: AttackOption, oklar: Ok[]): Ok | null {
  if (t.side === a.side || t.hp <= zarOrt(option.damage)) return null;
  return oklar.map((ok) => ({ ok, v: deger(state, a, t, ok) })).filter((x) => x.v > 0).sort((x, y) => y.v - x.v || cmpCode(x.ok.feat.key, y.ok.feat.key))[0]?.ok ?? null;
}

/** Atıştan önce: seçilen okun bedeli ve takılması; düz okta boş. */
export function atistaOkEvents(state: BattleState, a: Combatant, t: Combatant, option: AttackOption, rng: Rng, tak: (ok: Ok) => BattleEvent[]): BattleEvent[] {
  const oklar = atistaOklar(state, a, option);
  if (!oklar.length) return [];
  const id = (ok: Ok) => usedKey(ok.feat.key, ok.i);
  const esya = (ok: Ok) => { const k = ok.feat.key.slice('esya:'.length).split('/')[0]; return allItems.find((x) => x.id === k)?.name ?? ok.feat.ad; };
  const on = oneri(state, a, t, option, oklar);
  const cevap = askReaction(rng, { reactorId: a.id, trigger: 'ammo', sourceId: t.id, info: { label: option.label },
    options: oklar.map((ok) => ({ id: id(ok), name: esya(ok) })), suggested: on ? { option: id(on) } : null });
  const secilen = cevap && oklar.find((ok) => id(ok) === cevap.option);
  if (!secilen) return [];
  const c = costOf(a, secilen.p);
  return [...(c ? [{ type: 'feature_used' as const, actorId: a.id, feature: c.id, remaining: (a.resources[c.id] ?? 0) - c.cost }] : []), ...tak(secilen)];
}
