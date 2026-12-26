/** Saldırı ve save çözümleme. Zarlar dışarıdan verilen rastgele üreticiyle atılır. */
import { rollD20, rollDice, rollExploding, rollTag, type D20Result, type DiceResult, type Rng, type RollKind, type RollMode } from './dice';
import { askReaction } from './reactionChoice';

/**
 * Zar eklentisi (Görev R2; Bless +1d4, Bane −1d4): d20'nin ardından atılır, toplama eklenir (doğal 20/1 değişmez).
 * `label` günlükte görünen kaynak (büyü adı); `effectId`/`holderId` tek kullanımlık etkinin tüketilmesi için.
 */
/** "NdM" (+ sabit) zar ifadesinin en büyük değeri; çözülemezse 0. */
function diceMax(expr: string): number {
  const m = /^(\d*)d(\d+)\s*([+-]\s*\d+)?$/.exec(expr.replace(/\s+/g, ''));
  return m ? Number(m[1] || 1) * Number(m[2]) + Number((m[3] ?? '0').replace(/\s+/g, '')) : 0;
}

export interface ExtraDie {
  label: string; die: string; sign: 1 | -1; effectId?: string; holderId?: string; single?: boolean;
  /** Görev B98 (sürüm 98+, Bardic Inspiration): zarı kullanmadan önce taşıyana sorulur (`askReaction`, tetik `inspire`; öneri: kullan). */
  ask?: boolean;
  /** Görev TE99: kararın tetiği (yoksa `inspire`); `boon`: Peerless Aim, Improve Fate, Heroic Inspiration (her ikinci şans türünde). */
  askTrigger?: 'boon';
  /**
   * Görev F: başarısız zarın ardından (eklenti olarak atılmaz). `d20`: yeniden at, `rerollBonus` ekle (Indomitable);
   * `twenty`: zar 20 sayılır (Stroke of Luck); `onFail`: `die` kadar ekle, tutarsa harca (Tactical Mind). Kullanılınca
   * `resource` harcanır (reducer, `holderId`).
   */
  /** Kuyruk 43: `success`: başarısız save başarıya döner (Legendary Resistance). */
  /** Kuyruk 19: `floor`: toplam `rerollBonus`'tan küçükse o sayılır (Indomitable Might: STR skoru); diğer ikinci şanslardan önce. */
  /** Kuyruk 19: `onSuccess`: başarılı zardan `die` düşülür, sonucu bozarsa harcanır (Improve Fate, düşmana). */
  /** Kuyruk K48: `worse` (Moral ≤ üçte bir): `against` durumlarına karşı başarılı save'de d20 yeniden, küçüğü (dezavantaj). */
  reroll?: 'd20' | 'twenty' | 'onFail' | 'success' | 'floor' | 'onSuccess' | 'plus' | 'worse'
    /** Görev P6 (ek paket): `set` doğal zar `rerollBonus` sayılır (zar mührü; başarıya çevirecekse), `natFloor` doğal zar en az
     * `rerollBonus` (d20 alt sınırı; başarıya çevirecekse), `setSpoil` başarılı zarın doğalı `rerollBonus` olur (düşmana mühür;
     * bozacaksa), `forceFail` başarılı test başarısız sayılır (zorla sonuç). */
    | 'set' | 'natFloor' | 'setSpoil' | 'forceFail'
    /** Görev KUCUK-MOTOR 1 (198): düşmanın tutan zarı yeniden atılır, yeni zar geçerli (sahibine sorulur). */ | 'rerollSpoil'
    /** Görev METIN-DUZELT PR G (211): tutan, kritik olmayan saldırı kritiğe çevrilir (sahibine sorulur; yük harcar). */ | 'kritik';
  /** 211 `kritik`: çevrilen vuruşa ek zar (dirençleri yok sayar) ve ardından kırılan silahın kimliği. */
  kritikEk?: { zar: string; tur: string }; kirilan?: string; /** 211 `kritik`: öneri "çevirme" (tek kullanımlık güç, hedef az canlı). */ onerme?: true;
  /** Kuyruk 19 (`plus`): sahibinin tepki havuzu ve kalan (kullanılınca bir azalır). */
  pool?: { id: string; remaining: number };
  /** Kuyruk 19 (Halfling Luck): yalnızca doğal 1'de. */
  onNatural1?: boolean;
  /** Görev METIN-DUZELT (Omuz Ver, saldırıda): doğal 1'de seçilmez (doğal 1 sabit ekle de ıska kalır; tepki boşa gitmesin). */
  dogal1Yok?: boolean;
  rerollBonus?: number;
  /** Görev B95-B (97+): `d20` yeniden atışı en iyi zarla (20) bile başarıya yetmiyorsa seçilmez (kaynak harcanmaz; Indomitable). */
  skipHopeless?: boolean;
  /** Görev KARAR104-KALAN A6 (Dark One's Own Luck, SRD 5.2.1 s. 76 "add 1d10 to your roll"): `onFail` zarı tutmasa da kaynak
   * harcanır (eskiden yalnız tutarsa); `skipHopeless` ile zarın en büyüğü bile yetmiyorsa sunulmaz. */
  spendAlways?: boolean;
  resource?: string;
  /** Kuyruk 18 H3: yalnızca bu durumlara karşı save'de (Countercharm: Charmed, Frightened). */
  against?: string[];
  /** Kuyruk 18 H3: yeniden atış bu kipte (Countercharm: avantajlı). */
  rerollMode?: RollMode;
  /** Kuyruk 18 H3: kullanılınca sahibinin tepkisi harcanır (Countercharm). */
  reaction?: boolean;
  /** Kuyruk P11 (paket ilham iadesi): zar başarıyı getirmezse etki kalır (`target`) ya da kaynak `refundTo`'ya döner (`source`). */
  keepOnFail?: 'target' | 'source';
  refundTo?: string;
  refundRes?: string;
  /**
   * Kuyruk K48 (kural sürümü 19): ilk ikinci şans (Indomitable, Luck, Tactical Mind…) sonucu yine başarısızsa bu giriş
   * ayrıca denenir (Bardic Inspiration: "when the creature fails a D20 Test").
   */
  chain?: boolean;
  /** Kuyruk P12 (paket `zarHavuzu.patlar`): `onFail` zarı patlar (en yüksek yüz bir zar daha; zincir en çok 10). */
  explode?: boolean;
}
/** Atılmış eklenti zarı: işaretli değer (−1d4 ise negatif). `resource`: kullanılan kaynak (Görev F). */
export interface RolledExtra { label: string; die: string; value: number; effectId?: string; holderId?: string; single?: boolean; resource?: string; /** Kuyruk 18 H3: sahibinin tepkisi harcandı. */ reaction?: boolean;
  /** Kuyruk 19: sahibinin tepki havuzu (Burst of Ingenuity 2/Day): kalan. */ pool?: { id: string; remaining: number };
  /** Kuyruk P11: başarısız ilham zarı Bard'a iade (kaynak +1). */ refund?: { holderId: string; resource: string };
  /** METIN-DUZELT PR G (211): kritiğe çevrilen vuruşun ek zarı ve kırılan silah. */ kritikEk?: { zar: string; tur: string }; kirilan?: string }

/** Eklenti zarlarını atar (d20'nin ardından, aynı türde zar isteğiyle). */
export function rollExtras(extra: ExtraDie[] | undefined, kind: RollKind, rng: Rng): RolledExtra[] {
  return (extra ?? []).filter((x) => !x.reroll).map((x) => {
    const v = rollDice(x.die, rollTag(rng, { kind })).total;
    const { sign, ...rest } = x;
    return { ...rest, value: sign * v };
  });
}

/**
 * Başarısız zar sonrası ikinci şans (Görev F; Indomitable, Stroke of Luck, Tactical Mind): ilk uygun giriş kullanılır.
 * Yeni toplam ve günlük girişi (değer: toplamdaki fark; kaynak yalnızca harcandıysa).
 */
export function secondChance(
  extra: ExtraDie[] | undefined, fail: { total: number; natural: number; bonus: number; need: number; mode: RollMode; kind: RollKind; against?: string[] }, rng: Rng,
): { total: number; natural: number; entry: RolledExtra } | null {
  // Kuyruk 19: taban (Indomitable Might): başarıya yetiyorsa yalnızca o; yetmiyorsa öbür ikinci şanslar denenir.
  const floor = (extra ?? []).find((e) => e.reroll === 'floor' && (e.rerollBonus ?? 0) > fail.total);
  if (floor && (floor.rerollBonus ?? 0) >= fail.need) {
    return { total: floor.rerollBonus as number, natural: fail.natural, entry: { label: floor.label, die: 'STR', value: (floor.rerollBonus as number) - fail.total } };
  }
  // Görev P6: doğal zarı değiştiren girişler (d20 alt sınırı, zar mührü) yalnız başarıya çevirecekse; önce alt sınır (bedava).
  for (const kind of ['natFloor', 'set'] as const) {
    for (const e of (extra ?? []).filter((y) => y.reroll === kind)) {
      const nat = e.rerollBonus ?? 0;
      if (kind === 'natFloor' && nat <= fail.natural) continue;
      const total = fail.total - fail.natural + nat;
      const okNow = fail.kind === 'attack' ? nat === 20 || (nat !== 1 && total >= fail.need) : total >= fail.need;
      if (!okNow) continue;
      return { total, natural: nat, entry: { label: e.label, die: kind === 'set' ? `d20=${nat}` : `≥${nat}`, value: total - fail.total,
        ...(e.holderId ? { holderId: e.holderId } : {}), ...(e.single && e.effectId ? { single: true, effectId: e.effectId } : {}), ...(e.resource ? { resource: e.resource } : {}), ...(e.reaction ? { reaction: true } : {}) } };
    }
  }
  // Kuyruk 19 (`plus`, Burst of Ingenuity): sabit ek yalnızca başarıya çevirecekse seçilir.
  const x = (extra ?? []).find((e) => e.reroll && !['floor', 'onSuccess', 'worse', 'set', 'natFloor', 'setSpoil', 'forceFail', 'rerollSpoil'].includes(e.reroll) && (!e.onNatural1 || fail.natural === 1) && !(e.dogal1Yok && fail.natural === 1) && (!e.against || e.against.some((c) => fail.against?.includes(c)))
    && (e.reroll !== 'plus' || fail.total + (e.rerollBonus ?? 0) >= fail.need)
    && !(e.skipHopeless && (e.reroll === 'onFail' ? fail.total + diceMax(e.die) : fail.total - fail.natural + 20 + (e.rerollBonus ?? 0)) < fail.need));
  if (!x) return null;
  // Görev B98 (sürüm 98+, SRD 5.2.1 s. 31 "it can roll the die"): taşıyan d20 sonucunu görünce karar verir; kullanmazsa zar
  // atılmaz, etki kalır ve sıradaki ikinci şans denenir. Öneri (yapay zekâ, kancasız Rng): kullan (eski davranış).
  // Görev TE99 (sürüm 99+, SRD 5.2.1 s. 8, s. 88 "you can"): Peerless Aim, Improve Fate, Heroic Inspiration de sorulur (`boon`).
  if (x.ask && (x.reroll === 'onFail' || x.askTrigger)) {
    const trigger = x.askTrigger ?? 'inspire';
    const id = trigger === 'inspire' ? 'inspire' : 'use';
    const answer = askReaction(rng, { reactorId: x.holderId ?? '', trigger, sourceId: x.holderId,
      info: { label: x.label, total: fail.total, ac: fail.need }, options: [{ id, name: x.label }], suggested: { option: id } });
    if (answer?.option !== id) return secondChance((extra ?? []).filter((e) => e !== x), fail, rng);
  }
  // Görev BARD: tek kullanımlık etkinin zarı (Bardic Inspiration) atılınca etki biter (reducer: `single` + `effectId`).
  const base = { label: x.label, ...(x.holderId ? { holderId: x.holderId } : {}), ...(x.single && x.effectId ? { single: true, effectId: x.effectId } : {}) };
  if (x.reroll === 'plus') {
    const v = x.rerollBonus ?? 0;
    // YAKINDA-SIFIR Tur 4: kaynaklı sabit ek (paket zarYenile `arti`) kaynağı harcar.
    return { total: fail.total + v, natural: fail.natural, entry: { ...base, die: x.die, value: v, ...(x.reaction ? { reaction: true } : {}), ...(x.pool ? { pool: x.pool } : {}), ...(x.resource ? { resource: x.resource } : {}) } };
  }
  if (x.reroll === 'success') {
    return { total: fail.need, natural: fail.natural, entry: { ...base, die: x.die, value: fail.need - fail.total, ...(x.resource ? { resource: x.resource } : {}), ...(x.reaction ? { reaction: true } : {}),
      ...(x.effectId && !x.single ? { effectId: x.effectId } : {}) } };
  }
  if (x.reroll === 'onFail') {
    const v = (x.explode ? rollExploding : rollDice)(x.die, rollTag(rng, { kind: fail.kind })).total;
    const total = fail.total + v;
    // Kuyruk P11: ilham zarı başarıyı getirmediyse etki kalır ya da Bard'a döner.
    const failed = fail.kind === 'attack' ? fail.natural !== 20 && total < fail.need : total < fail.need;
    const kept = failed && x.keepOnFail === 'target' ? (({ single: _s, effectId: _e, ...r }) => r)(base as typeof base & { single?: boolean; effectId?: string }) : base;
    const refund = failed && x.keepOnFail === 'source' && x.refundTo && x.refundRes ? { refund: { holderId: x.refundTo, resource: x.refundRes } } : {};
    return { total, natural: fail.natural, entry: { ...kept, die: x.die, value: v, ...((total >= fail.need || x.spendAlways) && x.resource ? { resource: x.resource } : {}), ...refund } };
  }
  const natural = x.reroll === 'twenty' ? 20 : rollD20(x.rerollMode ?? fail.mode, rollTag(rng, { kind: fail.kind, bonus: fail.bonus })).kept;
  const total = fail.total - fail.natural + natural + (x.rerollBonus ?? 0);
  return { total, natural, entry: { ...base, die: x.reroll === 'twenty' ? '20' : 'd20', value: total - fail.total, ...(x.resource ? { resource: x.resource } : {}), ...(x.reaction ? { reaction: true } : {}) } };
}
/**
 * Kuyruk K48: ikinci şans zinciri. Önce `secondChance`; sonuç yine başarısızsa ve seçilmeyen `chain` girişi (Bardic
 * Inspiration) varsa o da atılır. Girişler sırayla döner (olaydaki `bonusDice`). `chain` yoksa eski davranış (tek giriş).
 */
export function secondChanceAll(
  extra: ExtraDie[] | undefined, fail: Parameters<typeof secondChance>[1], rng: Rng,
): { total: number; natural: number; entries: RolledExtra[] } | null {
  const first = secondChance(extra, fail, rng);
  if (!first) return null;
  const entries = [first.entry];
  let { total, natural } = first;
  const ok = () => (fail.kind === 'attack' ? natural === 20 || (natural !== 1 && total >= fail.need) : total >= fail.need);
  if (!ok()) {
    const rest = (extra ?? []).filter((e) => e.chain && !(e.effectId && e.effectId === first.entry.effectId));
    const again = rest.length ? secondChance(rest, { ...fail, total, natural }, rng) : null;
    if (again) { total = again.total; natural = again.natural; entries.push(again.entry); }
  }
  return { total, natural, entries };
}
export const extrasTotal = (xs: RolledExtra[] | undefined): number => (xs ?? []).reduce((n, x) => n + x.value, 0);

export interface AttackInput {
  attackBonus: number;
  targetAc: number;
  mode: RollMode;
  /** Hasar zarı, örneğin "1d8+3". */
  damage: string;
  /** Hedef durumu yüzünden isabet kritik sayılır (Paralyzed gibi). */
  autoCritical?: boolean;
  /** Kuyruk 19 (Adamantine Armor): kritik vuruş normal isabet sayılır. */
  noCrit?: boolean;
  /** Hasar zarında bundan küçük değer bu sayılır (Great Weapon Fighting: 1 ve 2 → 3). */
  minDie?: number;
  /** Saldırı zarına eklenti zarları (Bless, Bane). */
  extra?: ExtraDie[];
  /** Görev F: kritik vuruş eşiği (Improved Critical 19, Superior Critical 18); yoksa 20. */
  critOn?: number;
  /**
   * F1: Savage Attacker (SRD 5.2.1): isabette silahın hasar zarları iki kez atılır, biri kullanılır (yüksek olan).
   * İkinci atış da Rng'den (zar defteri, elle zar ve replay aynı yoldan).
   */
  savage?: boolean;
}

/** Hasar zarlarında en düşük değer: küçük zarlar `min` sayılır, toplam yeniden hesaplanır. */
export function withMinDie(d: DiceResult, min: number | undefined): DiceResult {
  if (!min) return d;
  const rolls = d.rolls.map((r) => Math.max(r, min));
  return { ...d, rolls, total: rolls.reduce((n, r) => n + r, 0) + d.bonus };
}

export interface AttackResult {
  d20: D20Result;
  total: number;
  hit: boolean;
  critical: boolean;
  /** Doğal 1: her zaman ıska. */
  fumble: boolean;
  damage: DiceResult | null;
  /** Atılan eklenti zarları (toplama dahil). */
  extra?: RolledExtra[];
  /** F1: Savage Attacker'ın iki hasar atışı (zarlar ve toplamlar) ve kullanılan. */
  savage?: { rolls: [number[], number[]]; totals: [number, number]; kept: 0 | 1 };
}

/**
 * Doğal 20 her zaman isabet eder ve kritiktir. Doğal 1 her zaman ıskalar.
 * Diğer durumlarda toplam, hedefin AC'sine eşit veya büyükse isabet olur.
 * Hasar zarları yalnızca isabette atılır.
 */
export function resolveAttack(input: AttackInput, rng: Rng): AttackResult {
  const d20 = rollD20(input.mode, rollTag(rng, { kind: 'attack', bonus: input.attackBonus }));
  let natural = d20.kept;
  const extra = rollExtras(input.extra, 'attack', rng);
  let total = natural + input.attackBonus + extrasTotal(extra);
  const fumble = natural === 1;
  const crit = (n: number) => n >= Math.min(20, input.critOn ?? 20);
  let hit = crit(natural) || (!fumble && total >= input.targetAc);
  // Görev F: ıskada ikinci şans (Stroke of Luck: zar 20 sayılır).
  if (!hit) {
    const again = secondChanceAll(input.extra, { total, natural, bonus: input.attackBonus, need: input.targetAc, mode: input.mode, kind: 'attack' }, rng);
    if (again) { natural = again.natural; total = again.total; extra.push(...again.entries); hit = crit(natural) || (natural !== 1 && total >= input.targetAc); }
  } else if (!crit(natural)) {
    const spoil = spoilChance(input.extra, { total, need: input.targetAc, kind: 'attack', natural }, rng);
    if (spoil) { total = spoil.total; extra.push(spoil.entry); hit = false; }
  }
  // Görev KUCUK-MOTOR 1 (198): tutan zar (kritik dahil) yeniden atılır; yeni zar geçerlidir.
  if (hit) {
    const yeni = yenidenAttir(input.extra, { total, natural, bonus: input.attackBonus, need: input.targetAc, kind: 'attack', mode: input.mode }, rng);
    if (yeni) { natural = yeni.natural; total = yeni.total; extra.push(yeni.entry); hit = crit(natural) || (natural !== 1 && total >= input.targetAc); }
  }
  // Görev METIN-DUZELT PR G (211): tutan vuruş kritiğe çevrilir.
  const cevir = hit && !input.noCrit && !crit(natural) && !input.autoCritical ? kritigeCevir(input.extra, { total, need: input.targetAc }, rng) : null;
  if (cevir) extra.push(cevir);
  const critical = !input.noCrit && (crit(natural) || (hit && !!input.autoCritical) || !!cevir);
  const roll = () => withMinDie(rollDice(input.damage, rollTag(rng, { kind: 'damage' }), critical), input.minDie);
  const first = hit ? roll() : null;
  // F1: Savage Attacker: ikinci atış; büyük olan kullanılır (eşitse ilki).
  const second = first && input.savage ? roll() : null;
  const kept: 0 | 1 = second && first && second.total > first.total ? 1 : 0;
  const damage = kept === 1 ? second : first;
  return {
    d20, total, hit, critical, fumble: fumble && !hit, damage, ...(extra.length ? { extra } : {}),
    ...(first && second ? { savage: { rolls: [first.rolls, second.rolls] as [number[], number[]], totals: [first.total, second.total] as [number, number], kept } } : {}),
  };
}

/** METIN-DUZELT PR G (211): yük harcayarak kritiğe çevirme; sahibine sorulur (öneri: çevir). */
function kritigeCevir(extra: ExtraDie[] | undefined, ok: { total: number; need: number }, rng: Rng): RolledExtra | null {
  for (const x of extra ?? []) {
    if (x.reroll !== 'kritik' || !x.holderId) continue;
    const id = `kritik:${x.resource ?? x.label}`;
    if (askReaction(rng, { reactorId: x.holderId, trigger: 'power', sourceId: x.holderId, info: { label: x.label, total: ok.total, ac: ok.need, left: 1, cost: 1 }, options: [{ id, name: x.label }], suggested: x.onerme ? null : { option: id } })?.option !== id) continue;
    const { sign: _s, reroll: _r, onerme: _o, ...rest } = x;
    return { ...rest, value: 0 };
  }
  return null;
}

export interface SaveInput {
  modifier: number;
  dc: number;
  mode: RollMode;
  /** Otomatik başarısız (Paralyzed hedefin STR/DEX save'i gibi). */
  autoFail?: boolean;
  /** Kuyruk K63: save otomatik başarılı (Truesight'ın görsel yanılsamaya karşı save'i). */
  autoSuccess?: boolean;
  /** Save zarına eklenti zarları (Bless, Bane). */
  extra?: ExtraDie[];
  /** Kuyruk 18 H3: save'in karşı koyduğu durumlar (Countercharm yalnızca Charmed/Frightened'a). */
  against?: string[];
}

export interface SaveResult {
  d20: D20Result | null;
  total: number | null;
  success: boolean;
  extra?: RolledExtra[];
}

/**
 * Kuyruk 19 (Improve Fate): başarılı zarın ardından ceza zarı (`reroll: 'onSuccess'`); sonucu başarısızlığa çevirirse
 * kullanılır (kaynak harcanır), çevirmezse atılmaz.
 */
export function spoilChance(extra: ExtraDie[] | undefined, ok: { total: number; need: number; kind: RollKind; natural?: number }, rng: Rng): { total: number; entry: RolledExtra } | null {
  // Görev P6: düşmana zar mührü (doğal zar saklı değer) ve zorla sonuç (başarısız say); yalnız sonucu bozacaksa.
  for (const e of (extra ?? []).filter((y) => y.reroll === 'setSpoil' || y.reroll === 'forceFail')) {
    const meta = { label: e.label, ...(e.holderId ? { holderId: e.holderId } : {}), ...(e.effectId ? { effectId: e.effectId } : {}), ...(e.single ? { single: true } : {}), ...(e.resource ? { resource: e.resource } : {}), ...(e.reaction ? { reaction: true } : {}) };
    if (e.reroll === 'forceFail') return { total: ok.need - 1, entry: { ...meta, die: 'x', value: ok.need - 1 - ok.total } };
    if (ok.natural === undefined) continue;
    const total = ok.total - ok.natural + (e.rerollBonus ?? 0);
    if (total < ok.need) return { total, entry: { ...meta, die: `d20=${e.rerollBonus ?? 0}`, value: total - ok.total } };
  }
  const x = (extra ?? []).find((e) => e.reroll === 'onSuccess');
  if (!x) return null;
  const parsed = /^(\d+)d(\d+)$/.exec(x.die);
  // En büyük olası ceza bile bozamıyorsa zar atılmaz (karar: yalnızca sonucu değiştirebilecekse).
  if (parsed && ok.total - Number(parsed[1]) * Number(parsed[2]) >= ok.need) return null;
  // Görev TE99 (sürüm 99+, Improve Fate "you can roll 2d4"): zar atılmadan önce boon sahibine sorulur.
  if (x.ask) {
    const answer = askReaction(rng, { reactorId: x.holderId ?? '', trigger: 'boon', sourceId: x.holderId,
      info: { label: x.label, total: ok.total, ac: ok.need }, options: [{ id: 'use', name: x.label }], suggested: { option: 'use' } });
    if (answer?.option !== 'use') return null;
  }
  const v = rollDice(x.die, rollTag(rng, { kind: ok.kind })).total;
  if (ok.total - v >= ok.need) return null;
  return { total: ok.total - v, entry: { label: x.label, die: x.die, value: -v, ...(x.holderId ? { holderId: x.holderId } : {}), ...(x.resource ? { resource: x.resource } : {}) } };
}

/**
 * Görev KUCUK-MOTOR 1 (198; paket `zorlaSonuc.yenidenAt`, Vakit Kaydırma): düşmanın tutan zarını sahibi tepkiyle yeniden attırır
 * (kipi aynı); yeni zar geçerlidir (yine tutabilir). Karar sahibine sorulur (tetik `boon`; öneri: kullan).
 */
export function yenidenAttir(extra: ExtraDie[] | undefined, ok: { total: number; natural: number; bonus: number; need: number; kind: RollKind; mode: RollMode }, rng: Rng): { total: number; natural: number; entry: RolledExtra } | null {
  // KUCUK-MOTOR 2: birden çok sahip varsa sırayla sorulur; ilk kabul eden harcar.
  const x = (extra ?? []).filter((e) => e.reroll === 'rerollSpoil').find((e) => askReaction(rng, { reactorId: e.holderId ?? '', trigger: 'boon', sourceId: e.holderId,
    info: { label: e.label, total: ok.total, ac: ok.need }, options: [{ id: 'use', name: e.label }], suggested: { option: 'use' } })?.option === 'use');
  if (!x) return null;
  const natural = rollD20(ok.mode, rollTag(rng, { kind: ok.kind, bonus: ok.bonus })).kept;
  const total = ok.total - ok.natural + natural;
  return { total, natural, entry: { label: x.label, die: 'd20', value: total - ok.total, ...(x.holderId ? { holderId: x.holderId } : {}), ...(x.resource ? { resource: x.resource } : {}), ...(x.reaction ? { reaction: true } : {}) } };
}

/** Save çözümleme: toplam DC'ye eşit veya büyükse başarılı. */
export function resolveSave(input: SaveInput, rng: Rng): SaveResult {
  if (input.autoFail) return { d20: null, total: null, success: false };
  if (input.autoSuccess) return { d20: null, total: null, success: true };
  const d20 = rollD20(input.mode, rollTag(rng, { kind: 'save', bonus: input.modifier }));
  const extra = rollExtras(input.extra, 'save', rng);
  let total = d20.kept + input.modifier + extrasTotal(extra);
  // Görev F: başarısız save'de ikinci şans (Indomitable, Stroke of Luck).
  if (total < input.dc) {
    const again = secondChanceAll(input.extra, { total, natural: d20.kept, bonus: input.modifier, need: input.dc, mode: input.mode, kind: 'save', ...(input.against ? { against: input.against } : {}) }, rng);
    if (again) { total = again.total; extra.push(...again.entries); }
  } else {
    // Kuyruk K48 (Moral): belli durumlara karşı dezavantaj = başarıda ikinci d20, küçüğü sayılır.
    const worse = input.mode !== 'normal' ? undefined : (input.extra ?? []).find((e) => e.reroll === 'worse' && e.against?.some((c) => input.against?.includes(c)));
    if (worse) {
      const again = rollD20('normal', rollTag(rng, { kind: 'save', bonus: input.modifier })).kept;
      if (again < d20.kept) { const v = again - d20.kept; total += v; extra.push({ label: worse.label, die: 'd20', value: v }); }
    }
    const spoil = total >= input.dc ? spoilChance(input.extra, { total, need: input.dc, kind: 'save', natural: d20.kept }, rng) : null;
    if (spoil) { total = spoil.total; extra.push(spoil.entry); }
    const yeni = total >= input.dc ? yenidenAttir(input.extra, { total, natural: d20.kept, bonus: input.modifier, need: input.dc, kind: 'save', mode: input.mode }, rng) : null;
    if (yeni) { total = yeni.total; extra.push(yeni.entry); }
  }
  return { d20, total, success: total >= input.dc, ...(extra.length ? { extra } : {}) };
}
