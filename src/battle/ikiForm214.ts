/**
 * Görev HEX-TAKIM (kural sürümü 214; eşya verisi `Item.ikiForm`): iki formlu silah (Kaltakkıran). Savaş kurulumunda bağlı silahın
 * seçeneği iki satıra ayrılır (kılıç, zincir); satırı seçmek saldırıdan önceki serbest form geçişidir. Seçenekler yalnız 214+
 * kurulumda oluşur: alanı olmayan seçenekte buradaki hiçbir yol çalışmaz. Etkin form süren etkide (`ikiForm`; yoksa kılıç),
 * sarmal hedefte (`sarmal214`). Saf; zar ve soru `rng` ile. Kıskaç ve düğmeler `paket/p214.ts`.
 */
import { askChoice } from '../rules/choice';
import { adjustDamage, type DamageProfile } from '../rules/damage';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { hexToFt } from '../rules/hexScale';
import type { Item } from '../data/types';
import { gap64 } from './adjacency';
import type { ActiveEffect, AttackOption, BattleEvent, BattleState, Combatant, ExtraDamage, IkiFormSecenek } from './types';

export type SilahFormu = IkiFormSecenek['form'];
/** Adaptif zarın hasar satırı: kıskaç, saldırıda seçilen türü bu etiketten okur. */
export const ADAPTIF = 'Adaptif darbe';
export const TAS_YANKISI = 'Adaptif darbe (Taş Yankısı)';

const ORT = (dice: string): number => { const m = /^(\d+)d(\d+)$/.exec(dice); return m ? Number(m[1]) * (Number(m[2]) + 1) / 2 : 0; };

// ------------------------------------------------------------------ kurulum

export interface IkiFormKurulum { veri: NonNullable<Item['ikiForm']>; esya: string; silah: string; kilitli: boolean; zirh: string; taslar: string[] }

const zarla = (damage: string, zar: string): string => damage.replace(/^\s*\d+d\d+/, zar);

/** Bağlı silahın yakın dövüş seçeneği iki forma ayrılır; şart koşulan zırh yoksa ikisi de seçeneklerden çıkar (`kilitliSilah`). */
export function ikiFormKur(c: Combatant, k: IkiFormKurulum, arti: (o: AttackOption, n: number) => AttackOption): Combatant {
  const benim = (o: AttackOption) => o.weaponId === k.silah && !o.ranged && !o.spell;
  const formlar = c.weaponOptions.filter(benim).flatMap((o) => (['kilic', 'zincir'] as const).map((form): AttackOption => {
    const f = k.veri[form];
    const { mastery, ...rest } = arti({ ...o, damage: zarla(o.damage, k.veri.zar), ...(o.weaponDamage ? { weaponDamage: zarla(o.weaponDamage, k.veri.zar) } : {}) }, k.veri.bonus);
    return { ...rest, label: `${k.esya} (${f.ad})`, reachFt: f.erisimFt, ...(mastery ? { mastery: f.ustalik as AttackOption['mastery'] } : {}),
      ikiForm: { form, zar: k.veri.zar, fiziksel: k.veri.fiziksel, turler: k.veri.turler, taslar: k.taslar, adaptif: f.adaptif, ...(f.tasAdaptif ? { tasAdaptif: f.tasAdaptif } : {}),
        ...(f.sarmal ? { sarmal: f.sarmal } : {}), ...(f.tasSarmal ? { tasSarmal: f.tasSarmal } : {}), ...(f.cekFt ? { cekFt: f.cekFt } : {}) } };
  }));
  if (!formlar.length) return c;
  const once = c.weaponOptions.findIndex(benim);
  const kalan = c.weaponOptions.filter((o) => !benim(o));
  return k.kilitli ? { ...c, weaponOptions: kalan, kilitliSilah: { silah: k.silah, esya: k.esya, zirh: k.zirh, secenekler: formlar } }
    : { ...c, weaponOptions: [...kalan.slice(0, once), ...formlar, ...kalan.slice(once)] };
}

/** Kilitli silahın (Hex'in Paladin Zırhı yok) gerekçesi. */
export const kilitNedeni = (k: NonNullable<Combatant['kilitliSilah']>): string => `${k.esya}: yalnız ${k.zirh} giyiliyken kullanılır.`;

// ------------------------------------------------------------------ form ve sarmal

const formId214 = (silah: string): string => `iki-form:${silah}`;
export const etkinForm = (c: Pick<Combatant, 'effects'>, silah: string | undefined): SilahFormu => (c.effects?.some((e) => e.ikiForm?.silah === silah) ? 'zincir' : 'kilic');
/** Etkin olmayan formun seçeneği (fırsat saldırısının erişimi yalnız etkin formdan). */
export const pasifForm = (c: Pick<Combatant, 'effects'>, o: AttackOption): boolean => !!o.ikiForm && o.ikiForm.form !== etkinForm(c, o.weaponId);

export function sarmalOf(state: BattleState, actorId: string, silah?: string): { t: Combatant; e: ActiveEffect } | null {
  for (const t of Object.values(state.combatants)) for (const e of t.effects ?? []) if (e.sarmal214 && e.sourceId === actorId && (!silah || e.sarmal214.silah === silah)) return { t, e };
  return null;
}
export const birak = (s: { t: Combatant; e: ActiveEffect }): BattleEvent => ({ type: 'effect_ended', targetId: s.t.id, effectId: s.e.id, name: s.e.name, reason: 'expired' });

/** Forma geçiş: etki eklenir/kalkar; kılıca dönünce sarmal bırakılır. */
export function formGecisi(state: BattleState, a: Combatant, o: Pick<AttackOption, 'weaponId' | 'label'>, form: SilahFormu): BattleEvent[] {
  const silah = o.weaponId as string;
  if (etkinForm(a, silah) === form) return [];
  if (form === 'zincir') return [{ type: 'effect_added', targetId: a.id, effect: { id: formId214(silah), name: o.label, sourceId: a.id, icon: '⛓', ikiForm: { silah } } as ActiveEffect }];
  const s = sarmalOf(state, a.id, silah);
  const e = a.effects?.find((x) => x.ikiForm?.silah === silah) as ActiveEffect;
  return [...(s ? [birak(s)] : []), { type: 'effect_ended', targetId: a.id, effectId: e.id, name: e.name, reason: 'expired' }];
}

/** Saldırıdan önce: seçilen satırın formuna geçilir; sarmaldaki yaratıktan başkasına bu silahla vurmak sarmalı bırakır. */
export function saldiriOncesi214(state: BattleState, a: Combatant, target: Combatant, o: AttackOption): BattleEvent[] {
  if (!o.ikiForm) return [];
  const gecis = formGecisi(state, a, o, o.ikiForm.form);
  const s = o.ikiForm.form === 'zincir' ? sarmalOf(state, a.id, o.weaponId) : null;
  return [...gecis, ...(s && s.t.id !== target.id ? [birak(s)] : [])];
}

// ------------------------------------------------------------------ hasar

/** Taban zarın (ve +3 + STR'nin) türü: hedefe en çok işleyen fiziksel tür; eşitlikte ilki. */
export function fizikselTur(o: AttackOption, prof: DamageProfile): string | undefined {
  if (!o.ikiForm) return o.damageType;
  const puan = (t: string) => adjustDamage(12, t, prof).amount;
  return o.ikiForm.fiziksel.reduce((b, t) => (puan(t) > puan(b) ? t : b));
}

/** Adaptif zar: zincirde sarmaldaki hedefe büyür; 2d6, seçilen tür zırhtaki taşla eşleşince 3d6 (Taş Yankısı). */
function adaptifZar(f: IkiFormSecenek, tur: string, sarmalda: boolean): { zar: string; tas: boolean } {
  const [taban, tasli] = sarmalda && f.sarmal ? [f.sarmal, f.tasSarmal] : [f.adaptif, f.tasAdaptif];
  return tasli && f.taslar.includes(tur) ? { zar: tasli, tas: true } : { zar: taban, tas: false };
}
const beklenen = (f: IkiFormSecenek, tur: string, sarmalda: boolean, prof: DamageProfile): number => {
  const ort = ORT(adaptifZar(f, tur, sarmalda).zar);
  return ort * adjustDamage(12, tur, prof).amount / 12;
};
const enIyiTur = (f: IkiFormSecenek, sarmalda: boolean, prof: DamageProfile): string => f.turler.reduce((b, t) => (beklenen(f, t, sarmalda, prof) > beklenen(f, b, sarmalda, prof) ? t : b));

/** Ek zarların ortalaması (iki fiziksel + adaptif), hedefe bakmadan; iki formlu değilse 0. */
export const ikiFormOrt = (o: AttackOption): number => (o.ikiForm ? (o.ikiForm.fiziksel.length - 1) * ORT(o.ikiForm.zar) + ORT(o.ikiForm.adaptif) : 0);

/** İsabetin ek zarları: öteki iki fiziksel tür 1d6'şar ve seçilen adaptif tür (kritikte iki kat). */
export function ikiFormEk(state: BattleState, a: Combatant, target: Combatant, o: AttackOption, anaTur: string | undefined, prof: DamageProfile, kritik: boolean, rng: Rng): ExtraDamage[] {
  const f = o.ikiForm;
  if (!f) return [];
  const zar = (label: string, dice: string, type: string): ExtraDamage => {
    const r = rollDice(dice, rollTag(rng, { kind: 'damage', by: a.id }), kritik);
    const x = adjustDamage(r.total, type, prof);
    return { label, rolls: r.rolls, raw: r.total, applied: x.amount, type, note: x.note };
  };
  // Pakt türü seçildiyse kesicinin yerini almıştır: yine iki ek fiziksel zar.
  const ekler = (f.fiziksel.includes(anaTur ?? '') ? f.fiziksel.filter((t) => t !== anaTur) : f.fiziksel.slice(1)).map((t) => zar(o.label, f.zar, t));
  const sarmalda = f.form === 'zincir' && sarmalOf(state, a.id, o.weaponId)?.t.id === target.id;
  const oneri = enIyiTur(f, sarmalda, prof);
  const sec = askChoice(rng, { actorId: a.id, sourceId: target.id, label: `${o.label}: adaptif hasar türü`, options: f.turler.map((t) => ({ id: t, label: t })), suggested: oneri });
  const tur = sec && f.turler.includes(sec) ? sec : oneri;
  const { zar: dice, tas } = adaptifZar(f, tur, sarmalda);
  return [...ekler, zar(tas ? TAS_YANKISI : ADAPTIF, dice, tur)];
}

// ------------------------------------------------------------------ ustalık

/** Zincirin isabeti: Topple (silahın ustalığı seçiliyse) ya da çekme. `null`: seçim yok, seçeneğin kendi ustalığı işler. */
export function zincirSecimi(state: BattleState, a: Combatant, targetId: string, o: AttackOption, hit: boolean, rng: Rng): { ustalik: boolean; cekFt: number } | null {
  const t = state.combatants[targetId];
  if (!hit || !o.ikiForm?.cekFt || !t || t.hp <= 0) return null;
  const uzak = !!state.map && !!a.pos && !!t.pos && hexToFt(gap64(state, a, t), state) > 5;
  if (!uzak) return null;
  const topple = o.mastery === 'topple';
  const options = [...(topple ? [{ id: 'topple', label: 'Topple' }] : []), { id: 'cek', label: `${o.ikiForm.cekFt} ft çek` }, ...(topple ? [] : [{ id: 'yok', label: 'Çekme' }])];
  const suggested = topple && !t.conditions.includes('Prone') ? 'topple' : 'cek';
  const sec = askChoice(rng, { actorId: a.id, sourceId: t.id, label: `${o.label}: zincirin isabeti`, options, suggested }) ?? suggested;
  return { ustalik: sec === 'topple', cekFt: sec === 'cek' ? o.ikiForm.cekFt : 0 };
}

// ------------------------------------------------------------------ yapay zekâ

/** Seçeneğin ek zarlarının beklenen hasarı; sarmalı bırakacak seçenek (`birakma`) geriye düşer. */
export function ikiFormPuani(state: BattleState | undefined, a: Combatant, t: Combatant, o: AttackOption, prof: DamageProfile, birakma: number): number {
  const f = o.ikiForm;
  if (!f || !state) return 0;
  const s = sarmalOf(state, a.id, o.weaponId);
  const ana = fizikselTur(o, prof);
  const sarmalda = f.form === 'zincir' && s?.t.id === t.id;
  const fizik = f.fiziksel.filter((x) => x !== ana).reduce((n, x) => n + ORT(f.zar) * adjustDamage(12, x, prof).amount / 12, 0);
  return fizik + beklenen(f, enIyiTur(f, sarmalda, prof), sarmalda, prof) - (s && !sarmalda ? birakma : 0);
}
