/**
 * Kuyruk K54b: imza eylemleri için özel yapay zekâ sezgiselleri (`spec.yz`; `imzaAi` çağırır). Büyü slotu dursa da
 * denenir (kontrol ve konum eylemleri büyünün yerine geçebilir). En basit kurallar:
 * - mevzi: düşmana en yakın dostun (2 altıgen içinde düşman varsa) altıgeni işaretlenir; işaret sürerken yenisi yok.
 * - duvar: büyücüye 2–5 altıgen uzaktaki en yakın düşmanla büyücü arasına (düşmanın bir adım önüne) duvar.
 * - zeminDusman: içinde en az 3 düşman olup dost olmayan alan (merkez bir düşman).
 * - cagri: 30 ft içinde en az 2 düşman (Dunganga Çağrısı).
 * - aglaBir: 15 ft içinde en az 2 düşman ya da bir düşman ve yaralı bir dost (Cuggul Korucusu Ağla Bir; KANCA-122).
 * - plan: 60 ft içinde en az 3 dost (kendisi dahil) varken.
 * - kontrol: düşman sayısı en az 2 ise (Ninni); tek hedefli kontrolde en güçlü (en çok canlı) düşman (Sepet).
 * - hukum: hükümlü yokken en düşük canlı görülen düşman.
 * - ovgu / hiciv (Şair Mısra): yarı canın altındaki ya da çökmüş dosta Övgü; en düşük canlı düşmana Hiciv.
 * - fal / falDusman (Astrolog Yıldız Falı): Uğurlu olmayan en çok saldırılı dost; Uğursuz olmayan en canlı düşman.
 * - bag: bağ yokken 2+ dost yakınken; nobet: bağlı dostlardan biri yaralıyken.
 * - halat (Dalgıç Halatı Çek; KANCA-122): zıpkınlı hedef varken her tur (zıpkın isabette kendiliğinden; dalış K73e su kararında).
 * - dansFinal / gercekSuret / kusma (UC-ALT-SINIF): Ritim varken 2+ düşman; en canlı düşman; dostsuz koni, midede en az 6 doluluk.
 * - agAt (Dalgıç Ağ At): 15 ft içinde ağa sığan, ağda olmayan menzilli saldırılı ya da kaçan (canı ≤ %25 ya da Frightened) düşman.
 * Saf.
 */
import { line, type Offset } from '../rules/hex';
import { ftToHex, hexesWithin, withinFt } from '../rules/hexScale';
import { occupantAt, terrainAt } from './movement';
import type { ImzaSpec } from './imza';
import { harpoonedBy } from './imza122';
import { ritimOf } from './imzaDans';
import { kandirilmis } from './imzaSuret';
import { kusmaYonu, kusmaZari } from './imzaGlargin';
import type { BattleState, Combatant, Command } from './types';
import { uzak166 } from './mesafe166';
import { govde169On, uzak169 } from './govde169';

const zonesOf = (s: BattleState, owner: string, spellId: string) => (s.map?.zones ?? []).filter((z) => z.casterId === owner && z.spellId === spellId);

/** Denenecek komutlar (sırayla; ilk geçerli olan seçilir). Boş liste: bu tur kullanma. */
export function imzaHintCmds(state: BattleState, actor: Combatant, key: string, spec: ImzaSpec, foes: Combatant[], allies: Combatant[], opts: { gate?: boolean } = {}): Command[] {
  if (!actor.pos) return [];
  const me = actor.pos;
  const cmd = (extra: Partial<Extract<Command, { type: 'use_feature' }>>): Command => ({ type: 'use_feature', actorId: actor.id, feature: key, ...extra });
  const near = (a: Offset, n: number) => foes.filter((f) => f.pos && uzak166(state, a, f) <= n);
  // Eylem harcayan kontrol/zemin ipuçları güçlü büyünün yerine geçmesin: 3.+ seviye slot dururken yalnız çok hedefte.
  const bigSlots = actor.spellSlots.slice(2).some((n) => n > 0);
  // Y1: değerlendirici (`ai/evaluate.ts`) slotla imza eylemini puanla karşılaştırır; kapı yalnız eski kural zincirinde.
  if (opts.gate !== false && spec.tur === 'action' && bigSlots && spec.yz !== 'cagri' && spec.yz !== 'aglaBir' && spec.yz !== 'plan' && spec.yz !== 'nobet') {
    const r = Math.floor(ftToHex(Number(spec.yaricapFt ?? spec.param?.yaricapFt ?? 30), state));
    if (spec.hedef === 'enemy' || spec.yz === 'duvar' || near(me, r).length < 3) return [];
  }
  switch (spec.yz) {
    case 'mevzi': {
      if (zonesOf(state, actor.id, 'imza:mevzi').length) return [];
      return allies.filter((a) => a.pos && withinFt(uzak166(state, actor, a), 60, state) && near(a.pos, hexesWithin(10, state)).length)
        .sort((a, b) => near(b.pos as Offset, hexesWithin(10, state)).length - near(a.pos as Offset, hexesWithin(10, state)).length)
        .map((a) => cmd({ to: a.pos as Offset }));
    }
    case 'duvar': {
      const out: Command[] = [];
      for (const f of foes.filter((x) => x.pos && uzak166(state, actor, x) >= hexesWithin(10, state) && withinFt(uzak166(state, actor, x), 25, state)).sort((a, b) => uzak169(state, actor, a) - uzak169(state, actor, b))) {
        const path = line(f.pos as Offset, me);
        const h = govde169On(state) ? path.find((x) => uzak169(state, f, x) === 1) : path[1];
        if (h && !occupantAt(state, h) && terrainAt(state, h).movement !== 'blocked') out.push(cmd({ to: h }));
      }
      return out.slice(0, 3);
    }
    case 'zeminDusman': {
      const r = Math.floor(ftToHex(Number(spec.param?.yaricapFt ?? 20), state));
      return foes.filter((f) => f.pos && withinFt(uzak166(state, actor, f), 60, state) && near(f.pos, r).length >= 3 && !allies.some((a) => a.pos && uzak166(state, a, f) <= r))
        .map((f) => cmd({ to: f.pos as Offset }));
    }
    case 'cagri':
      return near(me, hexesWithin(30, state)).length >= 2 ? [cmd({})] : [];
    case 'aglaBir': {
      const n = near(me, hexesWithin(15, state)).length;
      const hurt = allies.some((a) => a.pos && withinFt(uzak166(state, actor, a), 15, state) && a.hp <= a.maxHp * 0.6);
      return n >= 2 || (n >= 1 && hurt) ? [cmd({})] : [];
    }
    case 'plan':
      return allies.filter((a) => a.pos && withinFt(uzak166(state, actor, a), 60, state)).length >= 3 ? [cmd({})] : [];
    case 'kontrol': {
      if (spec.hedef === 'enemy') {
        return foes.filter((f) => !f.effects?.some((e) => e.grants?.includes('Incapacitated')) && !f.conditions.includes('Incapacitated'))
          .sort((a, b) => b.hp - a.hp).slice(0, 3).map((f) => cmd({ targetId: f.id }));
      }
      const r = Math.floor(ftToHex(Number(spec.yaricapFt ?? 30), state));
      return near(me, r).length >= 2 ? [cmd({})] : [];
    }
    case 'hukum': {
      const marked = Object.values(state.combatants).some((c) => c.hp > 0 && c.effects?.some((e) => e.id === `${key}:${actor.id}`));
      if (marked) return [];
      return [...foes].sort((a, b) => a.hp - b.hp).slice(0, 4).map((f) => cmd({ targetId: f.id }));
    }
    case 'ovgu': {
      // Övgü: en yaralı (yarı canın altı) ya da çökmüş dost; geçici canı yoksa.
      return allies.filter((a) => a.id !== actor.id && a.pos && withinFt(uzak166(state, actor, a), 60, state) && !(a.tempHp ?? 0)
        && (a.hp <= a.maxHp * 0.5 || a.effects?.some((e) => e.id === 'moral:cokmus')))
        .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 3).map((a) => cmd({ targetId: a.id }));
    }
    case 'hiciv':
      // Hiciv: en düşük canlı görülen düşman (öldürme şansı) ya da hiç ovgu yoksa yakındaki düşman.
      return [...foes].filter((f) => f.pos && withinFt(uzak166(state, actor, f), 60, state)).sort((a, b) => a.hp - b.hp).slice(0, 3).map((f) => cmd({ targetId: f.id }));
    case 'fal': {
      // Yıldız Falı (Uğur): Uğurlu olmayan, en çok saldırılı dost (kendisi dahil).
      return allies.filter((a) => a.pos && withinFt(uzak166(state, actor, a), 60, state) && !a.effects?.some((e) => e.name === 'Uğurlu'))
        .sort((a, b) => b.attacksPerAction - a.attacksPerAction || b.hp - a.hp).slice(0, 2).map((a) => cmd({ targetId: a.id }));
    }
    case 'falDusman':
      return [...foes].filter((f) => f.pos && withinFt(uzak166(state, actor, f), 60, state) && !f.effects?.some((e) => e.name === 'Uğursuz'))
        .sort((a, b) => b.hp - a.hp).slice(0, 2).map((f) => cmd({ targetId: f.id }));
    case 'bag': {
      const bonded = Object.values(state.combatants).some((c) => c.hp > 0 && c.effects?.some((e) => e.id === `${key}:${actor.id}`));
      return !bonded && allies.filter((a) => a.id !== actor.id && a.pos && withinFt(uzak166(state, actor, a), 30, state)).length >= 1 ? [cmd({})] : [];
    }
    case 'nobet': {
      const bonded = allies.filter((c) => c.effects?.some((e) => e.id === `imza:imza_birlik/forge-bond:${actor.id}`));
      return bonded.length >= 2 && bonded.some((c) => c.hp <= c.maxHp * 0.5 && !(c.tempHp ?? 0)) ? [cmd({})] : [];
    }
    case 'halat':
      return harpoonedBy(state, actor.id).length ? [cmd({})] : [];
    case 'agAt': {
      const ranged = (f: Combatant) => !!f.weaponOptions?.some((o) => o.ranged) || f.spellSlots.some((n) => n > 0);
      const fleeing = (f: Combatant) => f.hp <= f.maxHp * 0.25 || f.conditions.includes('Frightened');
      return foes.filter((f) => f.pos && withinFt(uzak166(state, actor, f), 15, state) && !f.conditions.includes('Restrained') && (ranged(f) || fleeing(f)))
        .sort((a, b) => b.hp - a.hp).slice(0, 3).map((f) => cmd({ targetId: f.id }));
    }
    // Görev UC-ALT-SINIF (228+): eylem harcayanlar (bonus/serbest olanlar `ai/uc228.ts`).
    case 'dansFinal': {
      const n = near(me, hexesWithin(30, state)).length;
      return ritimOf(actor) >= 1 && (n >= 2 || ritimOf(actor) >= 3) && n >= 1 ? [cmd({})] : [];
    }
    case 'gercekSuret':
      return foes.filter((f) => f.pos && withinFt(uzak166(state, actor, f), 30, state) && !kandirilmis(f, actor.id)).sort((a, b) => b.hp - a.hp).slice(0, 3).map((f) => cmd({ targetId: f.id }));
    case 'kusma': {
      if (kusmaZari(actor) < 3) return [];
      const y = kusmaYonu(state, actor, spec.param);
      return y?.aim && y.foes >= 1 && y.allies === 0 ? [cmd({ to: y.aim })] : [];
    }
    default:
      return [];
  }
}
