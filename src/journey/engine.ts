/**
 * Yolculuk motoru (Görev Y0/Y1): saf `executeJourney` (doğrular, olay üretir) + `reduceJourney` (durumu değiştiren tek
 * yer) + `replayJourney`. Zar atan her adım `rng` alır (`rollTag` ile; elle zar defteri savaştakiyle aynı yol).
 * Kurallar `data/yolculuk/ayarlar.json`: saat sayacı, kısa/uzun dinlenme (SRD 5.2.1 Resting), kısa dinlenme sınırı ve
 * Kolay'da 1 HP ile kalkma (ev kuralları), ganimet (altın + iksir), kilometre taşı ya da XP ile seviye.
 */
import { esyaKazan, esyasiVar, kusanmaIsle, kusanmaSatirlari, uyumDolu } from '../rules/kusanma';
import { takmaEngeli } from '../rules/takmaKosulu';
import ayar from '../../data/yolculuk/ayarlar.json';
import { rollDice, rollTag, type Rng } from '../rules/dice';
import { getClass, items } from '../data';
import { currentStatus, fullStatus, longRestStatus, shortRestStatus, type CharacterStatus, type ZeroHpRest, zeroHpWakeHours } from '../rules/characterRest';
import { dirilenDurum } from '../rules/kadro';
import { hazimla } from '../rules/hazim';
import type { DudukDurumu } from '../rules/duduk';
import { dirilenYoldas, type Yoldas } from '../rules/yoldas';
import { deneme, dirilisHp, dirilterekDinlen, diriltenler, kosuKisaKalan, kosuOdulleri, kosuUzunKalan, duduklerleDinlen, yuvaHarca } from './kosu';
import type { JourneyCommand, JourneyEvent, JourneyMember, JourneyResult, JourneyState, JourneyStop } from './types';

export const JOURNEY_RULES = ayar as {
  startHour: number; shortRestHours: number; longRestHours: number; longRestGapHours: number;
  shortRestLimit: Record<string, number | null>; reviveOneHp: Record<string, boolean>;
  /** Görev KARAR104 (A11): 0 HP'de uzun dinlenme zorluğa göre (Kolay ev kuralı, Normal/Zor SRD). */
  zeroHpLongRest: Record<string, ZeroHpRest>;
  altinKatsayi: number; iksir: { dice: string; bonus: number }; xpEsikleri: number[];
};

const fail = (error: string): JourneyResult => ({ ok: false, error });
const done = (state: JourneyState, events: JourneyEvent[]): JourneyResult => ({ ok: true, state: applyJourneyEvents(state, events), events });
const alive = (m: JourneyMember) => !m.status.dead;

/** Bulunulan durak. */
export const currentStop = (s: JourneyState) => s.route.stops[s.stop];

/** Kuyruk 21 D3: bulunulan durak güzergâhın sonu mu (dallanan: `next` boş; doğrusal: son sıra). */
export function isFinalStop(s: JourneyState): boolean {
  const stop = currentStop(s);
  return stop?.next ? stop.next.length === 0 : s.stop === s.route.stops.length - 1;
}

/** Kuyruk 21 D3: sonraki durak seçenekleri (kimlik); doğrusal güzergâhta sıradaki tek durak. */
export function nextStopIds(s: JourneyState): string[] {
  const stop = currentStop(s);
  if (stop?.next) return [...stop.next];
  const n = s.route.stops[s.stop + 1];
  return n ? [n.id] : [];
}

/** Varınca işi bitmiş sayılan durak (dinlenme yeri, anlatım durağı). */
const settledOnArrival = (s: JourneyStop | undefined) => s?.kind === 'rest' || (s?.kind === 'event' && !s.teklif);

/**
 * Uzun dinlenme yapılabilir mi (dinlenme yeri + son uzun dinlenmeden en az 16 saat); değilse nedeni. Görev AKIN: koşuda yer ve
 * saat aranmaz, yalnız koşunun hakkı (`spent`: bitti).
 */
export function longRestBlock(s: JourneyState): 'notRestStop' | 'tooSoon' | 'spent' | null {
  if (s.route.kosu) return !s.stopDone ? 'notRestStop' : kosuUzunKalan(s) > 0 ? null : 'spent';
  if (currentStop(s)?.kind !== 'rest') return 'notRestStop';
  return s.hour - s.lastLongRest < JOURNEY_RULES.longRestGapHours ? 'tooSoon' : null;
}

/** Kısa dinlenme hakkı kaldı mı (Kolay'da sınır yok). */
/**
 * Kuyruk 19B V6: durağın sınıra sayılmayan kısa dinlenmesi (`kisaDinlenme`; sefer "Dinlenme" düğümü) kullanılmadıysa
 * true. Bayrağı olmayan duraklarda (eski güzergâhlar) hep false.
 */
export function freeShortRest(s: JourneyState): boolean {
  const stop = currentStop(s);
  return !!stop?.kisaDinlenme && s.stopDone && s.freeRestAt !== stop.id;
}

export function shortRestsLeft(s: JourneyState): number | null {
  if (s.route.kosu) return kosuKisaKalan(s);
  if (freeShortRest(s)) return null;
  const lim = JOURNEY_RULES.shortRestLimit[s.difficulty];
  return lim === null || lim === undefined ? null : Math.max(0, lim - s.shortRests);
}

/** XP kipinde bir sonraki seviyenin eşiği (yoksa null). */
export const nextLevelXp = (level: number): number | null => JOURNEY_RULES.xpEsikleri[level] ?? null;

/**
 * Kısa dinlenmede harcanacak HP zarı önerisi (arayüz ve zincir simülasyonu): yaşayan her üye HP'si en çok HP'nin
 * %80'ine yaklaşacak kadar (zar ortalamasıyla), kalan zar kadar.
 */
export function autoShortRestDice(s: JourneyState): Record<string, number> {
  return Object.fromEntries(s.party.filter(alive).map((m) => {
    const max = fullStatus(m.sheet).hp;
    const die = getClass(m.sheet.classId).hitDie;
    const want = Math.ceil(Math.max(0, max * 0.8 - m.status.hp) / (die / 2 + 1));
    return [m.id, Math.max(0, Math.min(want, m.sheet.level - m.status.hitDiceSpent))];
  }));
}

export function executeJourney(state: JourneyState | null, cmd: JourneyCommand, rng: Rng): JourneyResult {
  if (cmd.type === 'start') {
    if (state && !state.result) return fail('Süren bir yolculuk var.');
    if (!cmd.party.length) return fail('Partide en az bir karakter olmalı.');
    if (!cmd.route.stops.length) return fail('Güzergâhta durak yok.');
    const first = cmd.route.stops[0];
    const s: JourneyState = {
      id: cmd.id, route: cmd.route, seed: cmd.seed, difficulty: cmd.difficulty, progression: cmd.progression,
      stop: 0, stopDone: settledOnArrival(first), hour: JOURNEY_RULES.startHour + (first?.travelHours ?? 0), lastLongRest: JOURNEY_RULES.startHour,
      shortRests: 0, gold: 0, potions: 0, xp: 0, level: cmd.route.level,
      party: cmd.party.map((p) => ({ id: p.id, name: p.name, sheet: p.sheet, status: currentStatus(p.sheet, p.status), ...(cmd.route.kosu && p.sikYoldas?.length ? { sikYoldas: p.sikYoldas } : {}), ...(cmd.route.kosu && p.evreMuaf?.length ? { evreMuaf: p.evreMuaf } : {}) })),
      result: null,
      ...(cmd.route.branching && first ? { path: [first.id] } : {}),
      ...(cmd.route.kosu ? { kosu: { kisaEk: 0, uzun: 0 } } : {}),
    };
    const ev: JourneyEvent = { type: 'journey_started', state: s };
    return { ok: true, state: s, events: [ev] };
  }
  if (!state) return fail('Yolculuk başlamadı.');
  if (state.result) return fail('Yolculuk bitti.');
  const stop = currentStop(state);
  if (!stop) return fail('Durak yok.');
  switch (cmd.type) {
    case 'battle_result': {
      if (stop.kind !== 'battle' || state.stopDone) return fail('Bu durakta sonuçlanacak savaş yok.');
      const won = cmd.outcome === 'won';
      const kosu = !!state.route.kosu;
      // Görev AKIN: kazanılan savaştan sonra baygın üye 1 HP ile ayılır (SRD 5.2.1: Stable yaratık 1d4 saatte 1 HP kazanır).
      const statuses = kosu && won ? Object.fromEntries(Object.entries(cmd.statuses).map(([id, st]) => [id, !st.dead && st.hp <= 0 ? { ...st, hp: 1 } : st])) : cmd.statuses;
      const oduller = kosu && won && !state.route.kosu?.odulsuz && cmd.gorev !== 'basarisiz' && !isFinalStop(state) ? kosuOdulleri(cmd.oduller ?? [], state.party.map((m) => ({ ...m, status: statuses[m.id] ?? m.status }))) : [];
      const events: JourneyEvent[] = [{
        type: 'battle_recorded', stopId: stop.id, outcome: cmd.outcome, statuses, xp: won ? cmd.xp : 0,
        gold: won ? Math.round(cmd.xp * JOURNEY_RULES.altinKatsayi) : 0, potions: won ? stop.potions ?? 0 : 0,
        ...(cmd.flags?.length ? { flags: [...cmd.flags] } : {}),
        ...(kosu && cmd.harcanan && Object.keys(cmd.harcanan).length ? { harcanan: cmd.harcanan } : {}),
        ...(oduller.length ? { oduller } : {}),
        ...(kosu && won && cmd.gorev ? { gorev: cmd.gorev } : {}),
        ...(kosu && cmd.dudukler && Object.keys(cmd.dudukler).length ? { dudukler: cmd.dudukler } : {}),
      }];
      // Kuyruk 21 D3: ödüllü savaş durağı (hazine): kazanınca ganimet.
      if (won && stop.reward) events.push({ type: 'reward_claimed', stopId: stop.id, gold: stop.reward.gold, potions: stop.reward.potions, items: [...stop.reward.items] });
      const after = applyJourneyEvents(state, events);
      if (won && stop.levelUp && state.progression === 'milestone') events.push({ type: 'leveled', level: state.level + 1 });
      const last = isFinalStop(state);
      // Malek Koşusu: son savaşa yenilen parti dinlenmenin sonuna döner.
      const don = stop.yenilince ? state.route.stops.findIndex((s) => s.id === stop.yenilince) : -1;
      if (!won || !after.party.some(alive)) events.push(don >= 0 && state.kosu?.kamp ? { type: 'run_returned', stop: don } : { type: 'journey_finished', result: 'lost' });
      else if (last) events.push({ type: 'journey_finished', result: 'won' });
      return done(state, events);
    }
    case 'short_rest': {
      if (!state.stopDone) return fail('Savaş sürerken dinlenilmez.');
      if (shortRestsLeft(state) === 0) return fail(state.route.kosu ? 'Kısa dinlenme hakkı bitti.' : 'Kısa dinlenme hakkı bitti (iki uzun dinlenme arası en çok 2; ev kuralı).');
      const statuses: Record<string, CharacterStatus> = {};
      const rolls: Record<string, number[]> = {};
      for (const m of state.party.filter(alive)) {
        const r = shortRestStatus(m.sheet, m.status, Math.max(0, cmd.dice[m.id] ?? 0), rng);
        // Görev UC-ALT-SINIF: Glargin'in Hazım'ı bütün ekibe.
        statuses[m.id] = hazimla(r.status, state.party);
        rolls[m.id] = r.rolls;
      }
      const free = freeShortRest(state);
      return done(state, [{ type: 'short_rested', ...duduklerleDinlen(state.party, statuses, 'kisa'), rolls, hour: state.hour + JOURNEY_RULES.shortRestHours, ...(free ? { free: currentStop(state)?.id as string } : {}) }]);
    }
    case 'long_rest': {
      const why = longRestBlock(state);
      if (why === 'spent') return fail('Uzun dinlenme hakkı bitti.');
      if (why === 'notRestStop') return fail('Uzun dinlenme yalnızca dinlenme yerinde.');
      if (why === 'tooSoon') return fail(`Uzun dinlenme için erken (son uzun dinlenmeden ${state.hour - state.lastLongRest} saat geçti; en az ${JOURNEY_RULES.longRestGapHours}).`);
      const mode = JOURNEY_RULES.zeroHpLongRest[state.difficulty] ?? 'srd';
      const statuses = Object.fromEntries(state.party.filter(alive).map((m) => [m.id, longRestStatus(m.sheet, m.status, undefined, mode)]));
      // Görev KARAR104-KALAN (SRD 5.2.1 s. 18): 0 HP'de biri varsa kalkışı 1d4 saat sürer, saate eklenir (SRD kipinde).
      const wake = zeroHpWakeHours(state.party.filter(alive).map((m) => m.status), mode, rng);
      const events: JourneyEvent[] = [{ type: 'long_rested', ...duduklerleDinlen(state.party, statuses, 'uzun'), hour: state.hour + JOURNEY_RULES.longRestHours + wake, ...(wake ? { wakeHours: wake } : {}) }];
      // XP kipinde seviye yalnızca uzun dinlenmede (TASARIM §3).
      const need = nextLevelXp(state.level);
      if (state.progression === 'xp' && need !== null && state.xp >= need) events.push({ type: 'leveled', level: state.level + 1 });
      return done(state, events);
    }
    case 'advance': {
      if (!state.stopDone) return fail('Önce bu duraktaki savaş bitmeli.');
      if (state.kosu?.oduller?.length) return fail('Önce ödül seçilmeli.');
      // Kuyruk 21 D3: dallanan durakta yön seçilir (tek seçenekte kendiliğinden).
      const options = nextStopIds(state);
      if (!options.length) return fail('Son duraktasınız.');
      const toId = cmd.to ?? (options.length === 1 ? options[0] : undefined);
      if (!toId || !options.includes(toId)) return fail(`Yön seçilmeli: ${options.join(', ')}.`);
      const index = stop.next ? state.route.stops.findIndex((s) => s.id === toId) : state.stop + 1;
      const next = state.route.stops[index];
      if (!next) return fail('Son duraktasınız.');
      // Ev kuralı (Kolay): düşen ya da ölen karakter durak sonunda 1 HP ile kalkar.
      // Görev AKIN: koşuda ölü böyle dönmez (baygınlar savaş sonunda ayıldı).
      const revived = !state.route.kosu && JOURNEY_RULES.reviveOneHp[state.difficulty] ? state.party.filter((m) => m.status.dead || m.status.hp <= 0).map((m) => m.id) : [];
      const events: JourneyEvent[] = [{ type: 'advanced', stop: index, hour: state.hour + next.travelHours, revived }];
      if (next.kind === 'rest' && next.levelUp && state.progression === 'milestone') events.push({ type: 'leveled', level: state.level + 1 });
      if (next.dinlenme) events.push({ type: 'long_rested', ...dirilterekDinlen(state.party), hour: state.hour + next.travelHours + JOURNEY_RULES.longRestHours });
      return done(state, events);
    }
    case 'answer_offer': {
      if (!stop.teklif || state.stopDone) return fail('Yanıtlanacak teklif yok.');
      const yanit: JourneyEvent = { type: 'offer_answered', kabul: cmd.kabul };
      if (cmd.kabul) return done(state, [yanit, { type: 'journey_finished', result: 'lost' }]);
      return done(state, [yanit, { type: 'advanced', stop: state.stop + 1, hour: state.hour + (state.route.stops[state.stop + 1]?.travelHours ?? 0), revived: [] }]);
    }
    case 'finish_run': {
      if (!stop.teklif || state.stopDone || deneme(state) < 2) return fail('Koşu burada bitirilemez.');
      return done(state, [{ type: 'journey_finished', result: 'lost' }]);
    }
    case 'claim_reward': {
      if (stop.kind !== 'reward' || state.stopDone || !stop.reward) return fail('Bu durakta alınacak ödül yok.');
      const events: JourneyEvent[] = [{ type: 'reward_claimed', stopId: stop.id, gold: stop.reward.gold, potions: stop.reward.potions, items: [...stop.reward.items] }];
      if (isFinalStop(state)) events.push({ type: 'journey_finished', result: 'won' });
      return done(state, events);
    }
    case 'convert_companions': {
      const uyeler = Object.fromEntries(Object.entries(cmd.uyeler).filter(([id]) => state.party.some((m) => m.id === id && m.yoldas)));
      return Object.keys(uyeler).length ? done(state, [{ type: 'companions_converted', uyeler }]) : fail('Çevrilecek yoldaş yok.');
    }
    case 'equip_item': {
      const m = state.party.find((x) => x.id === cmd.memberId);
      if (!state.kosu || !state.stopDone) return fail('Savaş sürerken kuşanılmaz.');
      const { ustunde, canta } = m ? kusanmaSatirlari(m.sheet) : { ustunde: [], canta: [] };
      if (!m || !(cmd.giy ? canta : ustunde).some((x) => x.ad === cmd.item)) return fail('Bu eşya burada değil.');
      const esya = cmd.giy ? items.find((x) => x.name === cmd.item) : undefined;
      if (esya && takmaEngeli(m.sheet, esya)) return fail('Bu karakter bu eşyayı kuşanamaz.');
      if (cmd.giy && uyumDolu(m.sheet, cmd.item)) return fail('Uyum dolu.');
      return done(state, [{ type: 'item_equipped', memberId: m.id, item: cmd.item, giy: cmd.giy }]);
    }
    case 'drink_potion': {
      const m = state.party.find((x) => x.id === cmd.memberId);
      if (cmd.item) {
        // Görev AKIN: üyenin taşıdığı iyileştirme iksiri (savaştaki zarıyla); içince çantadan düşer.
        const owner = state.party.find((x) => x.id === (cmd.ownerId ?? cmd.memberId));
        const use = items.find((i) => i.name === cmd.item)?.use;
        if (!state.stopDone) return fail('Savaş sürerken içilmez.');
        if (!owner?.sheet.itemNames.includes(cmd.item) || use?.kind !== 'heal') return fail('İksir yok.');
        if (!m || !alive(m)) return fail('Bu karakter iksir içemez.');
        const r = rollDice(use.dice, rollTag(rng, { by: m.id, kind: 'heal' }));
        return done(state, [{ type: 'potion_drunk', memberId: m.id, rolls: r.rolls, hp: Math.min(fullStatus(m.sheet).hp, m.status.hp + r.total), item: cmd.item, ownerId: owner.id }]);
      }
      if (state.potions <= 0) return fail('İksir yok.');
      if (!m || !alive(m)) return fail('Bu karakter iksir içemez.');
      const r = rollDice(JOURNEY_RULES.iksir.dice, rollTag(rng, { by: m.id, kind: 'heal' }));
      const max = fullStatus(m.sheet).hp;
      return done(state, [{ type: 'potion_drunk', memberId: m.id, rolls: r.rolls, hp: Math.min(max, m.status.hp + r.total + JOURNEY_RULES.iksir.bonus) }]);
    }
    case 'pick_prize': {
      const prize = state.kosu?.oduller?.[cmd.index];
      if (!prize) return fail('Seçilecek ödül yok.');
      if (prize.tur === 'kisa') return done(state, [{ type: 'prize_picked', prize }]);
      const m = state.party.find((x) => x.id === cmd.memberId);
      if (!m) return fail('Üye seçilmeli.');
      if (prize.tur === 'diriltme') return alive(m) ? fail('Bu üye ölü değil.') : done(state, [{ type: 'prize_picked', prize, memberId: m.id }]);
      if (!alive(m)) return fail('Ölü üye eşya alamaz.');
      if (esyasiVar(m.sheet, prize.ad)) return fail('Bu üyede bu eşya zaten var.');
      return done(state, [{ type: 'prize_picked', prize, memberId: m.id, ...(prize.tur === 'esya' ? { kusan: true as const } : {}) }]);
    }
    case 'revive_spell': {
      if (!state.route.kosu) return fail('Bu yolculukta savaş arası diriltme yok.');
      if (!state.stopDone) return fail('Savaş sürerken diriltilmez.');
      const m = state.party.find((x) => x.id === cmd.memberId);
      if (!m || alive(m)) return fail('Bu üye ölü değil.');
      const c = diriltenler(state.party).find((x) => x.casterId === cmd.casterId && x.spell === cmd.spell);
      if (!c) return fail('Bu büyüyü hazırlamış ve hakkı kalmış üye yok.');
      return done(state, [{ type: 'member_revived', casterId: c.casterId, memberId: m.id, spell: c.spell, slot: c.slot, ...(c.pact ? { pact: true as const } : {}), hp: dirilisHp(c.spell, m.sheet) }]);
    }
  }
}

const setStatuses = (s: JourneyState, statuses: Record<string, CharacterStatus>): JourneyState =>
  ({ ...s, party: s.party.map((m) => (statuses[m.id] ? { ...m, status: statuses[m.id] as CharacterStatus } : m)) });

/** Görev YOLDAS-DUDUK: düdüklerin yeni hâli; `yoldaslar` yalnız eski kaydın olaylarında (AKIN-YOLDAS). */
const setYoldaslar = (s: JourneyState, e: { dudukler?: Record<string, Record<string, DudukDurumu>>; yoldaslar?: Record<string, Yoldas> }): JourneyState =>
  (e.dudukler || e.yoldaslar ? { ...s, party: s.party.map((m) => {
    const d = e.dudukler?.[m.id], y = e.yoldaslar?.[m.id];
    const { dudukDurum: _d, ...r } = m;
    return { ...(d ? { ...r, ...(Object.keys(d).length ? { dudukDurum: d } : {}) } : m), ...(y ? { yoldas: y } : {}) };
  }) } : s);

/** Görev AKIN: harcanan eşyalar üyenin (kopya) çantasından düşer. */
const withoutItems = (s: JourneyState, harcanan: Record<string, string[]>): JourneyState => (Object.keys(harcanan).length === 0 ? s
  : { ...s, party: s.party.map((m) => (harcanan[m.id]?.length ? { ...m, sheet: { ...m.sheet, itemNames: m.sheet.itemNames.filter((n) => !harcanan[m.id]?.includes(n)) } } : m)) });

export function reduceJourney(s: JourneyState | null, e: JourneyEvent): JourneyState | null {
  if (e.type === 'journey_started') return e.state;
  if (!s) return s;
  switch (e.type) {
    case 'reward_claimed':
      return { ...s, stopDone: true, gold: s.gold + e.gold, potions: s.potions + e.potions, items: [...(s.items ?? []), ...e.items] };
    case 'battle_recorded':
      return { ...withoutItems(setYoldaslar(setStatuses(s, e.statuses), e), e.harcanan ?? {}), stopDone: true, xp: s.xp + e.xp, gold: s.gold + e.gold, potions: s.potions + e.potions,
        ...((e.oduller?.length || e.gorev) && s.kosu ? { kosu: { ...s.kosu, ...(e.oduller?.length ? { oduller: e.oduller } : {}), ...(e.gorev ? { gorevler: { ...s.kosu.gorevler, [e.stopId]: e.gorev } } : {}) } } : {}),
        ...(e.flags?.length ? { flags: [...new Set([...(s.flags ?? []), ...e.flags])] } : {}) };
    case 'leveled':
      return { ...s, level: e.level, party: s.party.map((m) => (m.sheet.level < e.level ? { ...m, sheet: { ...m.sheet, level: e.level } } : m)) };
    case 'short_rested':
      // V6: durağın serbest kısa dinlenmesi sınıra sayılmaz.
      return e.free ? { ...setYoldaslar(setStatuses(s, e.statuses), e), hour: e.hour, freeRestAt: e.free } : { ...setYoldaslar(setStatuses(s, e.statuses), e), hour: e.hour, shortRests: s.shortRests + 1 };
    case 'long_rested': {
      const dinlenen = setYoldaslar(setStatuses(s, e.statuses), e);
      if (e.dirilen && s.kosu) return { ...dinlenen, hour: e.hour, lastLongRest: e.hour, kosu: { ...s.kosu, kamp: dinlenen.party } };
      return { ...dinlenen, hour: e.hour, lastLongRest: e.hour,
        // Görev AKIN: koşunun hakları bütün güzergâh için; uzun dinlenme kısaları yenilemez.
        ...(s.kosu ? { kosu: { ...s.kosu, uzun: s.kosu.uzun + 1 } } : { shortRests: 0 }) };
    }
    case 'offer_answered':
      return { ...s, stopDone: true, ...(e.kabul && s.kosu ? { kosu: { ...s.kosu, teklif: 'kabul' as const } } : {}) };
    case 'run_returned':
      return s.kosu?.kamp ? { ...s, stop: e.stop, stopDone: false, party: s.kosu.kamp, kosu: { ...s.kosu, deneme: deneme(s) + 1 } } : s;
    case 'advanced': {
      const next = s.route.stops[e.stop];
      const up = (st: CharacterStatus): CharacterStatus => { const { dead: _d, ...rest } = st; return { ...rest, hp: 1 }; };
      const party = s.party.map((m) => (e.revived.includes(m.id) ? { ...m, status: up(m.status) } : m));
      return { ...s, party, stop: e.stop, hour: e.hour, stopDone: settledOnArrival(next), ...(s.path && next ? { path: [...s.path, next.id] } : {}) };
    }
    case 'companions_converted':
      return { ...s, party: s.party.map((m) => { const u = e.uyeler[m.id]; if (!u) return m; const { yoldas: _y, ...r } = m; return { ...r, ...u }; }) };
    case 'item_equipped':
      return { ...s, party: s.party.map((m) => {
        if (m.id !== e.memberId) return m;
        const sheet = kusanmaIsle(m.sheet, e.item, e.giy);
        // Can tavanı düşerse (CON artıran zırh çıkarsa) can da tavana iner.
        return { ...m, sheet, status: { ...m.status, hp: Math.min(m.status.hp, fullStatus(sheet).hp) } };
      }) };
    case 'potion_drunk':
      if (e.item) return withoutItems({ ...s, party: s.party.map((m) => (m.id === e.memberId ? { ...m, status: { ...m.status, hp: e.hp } } : m)) }, { [e.ownerId ?? e.memberId]: [e.item] });
      return { ...s, potions: s.potions - 1, party: s.party.map((m) => (m.id === e.memberId ? { ...m, status: { ...m.status, hp: e.hp } } : m)) };
    case 'prize_picked': {
      const { oduller: _o, ...kosu } = s.kosu ?? { kisaEk: 0, uzun: 0 };
      const p = e.prize;
      if (p.tur === 'kisa') return { ...s, kosu: { ...kosu, kisaEk: kosu.kisaEk + 1 } };
      if (p.tur === 'diriltme' && e.yoldas) return { ...s, kosu, party: s.party.map((m) => (m.id === e.memberId && m.yoldas ? { ...m, yoldas: dirilenYoldas(m.yoldas) } : m)) };
      if (p.tur === 'diriltme') return { ...s, kosu, party: s.party.map((m) => (m.id === e.memberId ? { ...m, status: dirilenDurum(m.status) } : m)) };
      return { ...s, kosu, ...(p.tur === 'esya' ? { items: [...(s.items ?? []), p.id] } : {}),
        party: s.party.map((m) => (m.id === e.memberId ? { ...m, sheet: e.kusan ? esyaKazan(m.sheet, p.ad) : { ...m.sheet, itemNames: [...m.sheet.itemNames, p.ad] } } : m)) };
    }
    case 'member_revived':
      return { ...s, party: s.party.map((m) => {
        const st = m.id === e.casterId ? yuvaHarca(m.status, e.slot, e.pact) : m.status;
        return m.id === e.memberId ? { ...m, status: { ...dirilenDurum(st), hp: e.hp } } : st === m.status ? m : { ...m, status: st };
      }) };
    case 'journey_finished':
      return { ...s, result: e.result };
  }
}

export function applyJourneyEvents(s: JourneyState, events: JourneyEvent[]): JourneyState {
  let out: JourneyState | null = s;
  for (const e of events) out = reduceJourney(out, e);
  return out as JourneyState;
}

/** Olaylar baştan oynatılınca durum (ilk olay `journey_started`). */
export function replayJourney(events: JourneyEvent[]): JourneyState | null {
  let s: JourneyState | null = null;
  for (const e of events) s = reduceJourney(s, e);
  return s;
}
