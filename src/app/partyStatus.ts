/**
 * Savaşlar arası karakter durumu (Görev N): savaş bitince oyuncu karakterlerinin kalan HP'si, kaynakları ve
 * slotları kayıtlı karaktere yazılır; bir sonraki savaş bu durumla başlar (dinlenmezse yaralı). Dinlenme
 * `rules/characterRest.ts`.
 */
import type { ActiveEffect, BattleEvent, BattleState, Combatant } from '../battle';
import { olumNedeni } from '../battle/olumNedeni';
import { dudukSonucu } from './yoldasSonuc';
import { kadroYaz } from '../rules/kadro';
import type { SavedCharacter } from '../rules/builder';
import { currentStatus, type CharacterStatus } from '../rules/characterRest';
import { resourceDef } from '../rules/classFeatures';
import { isItemResource } from '../rules/itemCharges';
import { mcImpl } from '../rules/mcHook';
import { HEROIC_RESOURCE } from '../rules/heroicInspiration';

/** Görev TE99: savaşçıda bulunmayınca sıfırlanmayan kaynaklar (eşya yükü, tür kaynağı). */
const keepWhenAbsent = (id: string): boolean => isItemResource(id) || !!resourceDef(id)?.race;

/** Savaşçıyı kayıtlı durumla başlatır (HP, kaynaklar, slotlar); durum yoksa olduğu gibi (dinlenmiş). */
export function withStatus(c: Combatant, ch: Pick<SavedCharacter, 'sheet' | 'status'>): Combatant {
  if (!ch.status) return c;
  const s = currentStatus(ch.sheet, ch.status);
  // Görev TE99: durumda olmayan savaşçı kaynakları (yeni eşya, kayıt öncesi kaynak) korunur; eskiden hepsi siliniyordu
  // (yüklü eşya ikinci savaşta yüksüz kalıyordu: TUR-FEAT-ESYA-DENETIM D33).
  return { ...c, hp: Math.max(1, s.hp), resources: { ...c.resources, ...s.resources }, spellSlots: [...s.slots], ...(s.exhaustion ? { exhaustion: s.exhaustion } : {}),
    // Görev KARAR104-KALAN: likantrop laneti savaşa taşınır (savaşta 104+ dönüşüm; 103'te etkisiz işaret).
    ...(s.lanet?.likantrop && !c.effects?.some((e) => e.lycanthropy) ? { effects: [...(c.effects ?? []), { id: 'likantropi', name: `Likantropi (${s.lanet.likantrop})`, sourceId: '', until: 1_000_000, lycanthropy: s.lanet.likantrop }] } : {}),
    // Görev YAKINDA-SIFIR (136): dinlenme laneti ve hastalık savaşa etki olarak taşınır (Remove Curse / zehir iyileştirmesi kaldırır).
    ...carriedCurse(c, s),
    // Kuyruk K48: kayıtlı Moral (savaş başında kural kapalıysa `withMorale` siler).
    ...(s.moral !== undefined ? { moral: s.moral } : {}),
    // Görev UC-ALT-SINIF (Hazım): kısa dinlenmede kazanılan geçici HP.
    ...(s.geciciHp && s.geciciHp > (c.tempHp ?? 0) ? { tempHp: s.geciciHp } : {}),
    // Görev SAKATLIK-S2: kayıtlı sakatlıklar savaşçıya (etkileri savaş başında `withSakatlikMarks`; kural kapalıyken etkisiz durur).
    ...(s.sakatliklar?.length ? { sakatliklar: s.sakatliklar.map((r) => ({ ...r })) } : {}),
    // Kuyruk 19: savaşta harcanan HP zarı (Lifedrinker) kayıtlı durumdan.
    // Görev MC4: çoklu sınıf havuzu zar türü başına (`hitDiceSpentBy`).
    ...(c.hitDice ? { hitDice: c.hitDice.pool ? mcImpl().battleHitDice(ch.sheet, s) : { ...c.hitDice, left: Math.max(0, ch.sheet.level - s.hitDiceSpent) } } : {}),
    // Görev MC3: çoklu sınıfın ayrı Pact havuzu kayıtlı durumdan.
    ...(c.pactSlots ? { pactSlots: { ...c.pactSlots, left: Math.min(c.pactSlots.max, s.pactSlots ?? c.pactSlots.max) } } : {}) };
}

/** Görev YAKINDA-SIFIR (136): kayıtlı lanet/hastalık → savaşçı etkisi (zehir: Poisoned) ve hastalığın azalttığı azami HP. */
export const CURSE_EFFECT = 'lanet:dinlenme';
export const DISEASE_EFFECT = 'hastalik';
function carriedCurse(c: Combatant, s: CharacterStatus): Partial<Combatant> {
  const out: Partial<Combatant> = {};
  const fx = [...(c.effects ?? [])];
  if (s.dinlenmeLaneti && !fx.some((e) => e.restCurse)) {
    fx.push({ id: CURSE_EFFECT, name: `Lanet: dinlenme yok (${s.dinlenmeLaneti.kaynak})`, sourceId: '', until: 1_000_000, curse: true,
      restCurse: { ...(s.dinlenmeLaneti.kisa ? { kisa: true } : {}), ...(s.dinlenmeLaneti.uzun ? { uzun: true } : {}) } });
  }
  if (s.hastalik && !fx.some((e) => e.hastalik)) {
    const { ad, dc, zar } = s.hastalik;
    fx.push({ id: DISEASE_EFFECT, name: `${ad}: zehir`, sourceId: '', until: 1_000_000, hastalik: { ad, dc, zar } });
    if (!c.conditions.includes('Poisoned')) out.conditions = [...c.conditions, 'Poisoned'];
    if (s.hastalik.hpAzalma > 0) out.maxHp = Math.max(1, c.maxHp - s.hastalik.hpAzalma);
  }
  // Tur 5 (136): içilmiş eliksir süren etkisiyle (biçim kimliği savaşçıya göre; `bicim:<id>` koşulu) ve sonraki savaşın inisiyatifi.
  if (s.eliksir && !fx.some((e) => e.eliksir136)) {
    const g = s.eliksir.govde as Partial<ActiveEffect>;
    fx.push({ ...g, id: `pk-bicim:${s.eliksir.bicim}:${c.id}`, name: s.eliksir.ad, sourceId: c.id, eliksir136: s.eliksir.esya, icon: '⚗' } as ActiveEffect);
    if (typeof g.init136 === 'number' && g.init136) out.initiativeBonus = c.initiativeBonus + g.init136;
  }
  if (fx.length !== (c.effects ?? []).length) out.effects = fx;
  return out;
}

/** Savaşa girebilir mi: ölü ya da 0 HP'deki karakter önce dinlenmeli (ölü diriltilmeli). */
export function statusBlock(ch: Pick<SavedCharacter, 'sheet' | 'status'>): 'dead' | 'down' | null {
  if (!ch.status) return null;
  if (ch.status.dead) return 'dead';
  return currentStatus(ch.sheet, ch.status).hp <= 0 ? 'down' : null;
}

/**
 * Kuyruk K48: Moral. Tam modda (savaşçıda `moralMax`) zafer ödülü savaş biterken motorda verilir (`moraleAfterEvents`);
 * burada yalnızca yazılır: 0'da kalan (yenilgi/kaçış) savaş dışı kuralla ölür (Moral ölümü). Tam mod yoksa kayıtlı
 * değer olduğu gibi.
 */
function moralResult(c: Combatant, prev: CharacterStatus): Pick<CharacterStatus, 'moral' | 'moralOlum' | 'dead'> {
  if (c.moralMax === undefined) return prev.moral !== undefined ? { moral: prev.moral, ...(prev.moralOlum ? { moralOlum: true } : {}) } : {};
  const moral = Math.max(0, c.moral ?? 0);
  return { moral, ...(moral <= 0 && c.life !== 'dead' ? { dead: true, moralOlum: true } : {}) };
}

/** Görev YAKINDA-SIFIR (136): savaşçının lanet/hastalık etkisi → kayıt (etki kalktıysa kayıttan da kalkar). */
function curseResult(c: Combatant, prev: CharacterStatus): Pick<CharacterStatus, 'dinlenmeLaneti' | 'hastalik' | 'eliksir'> {
  const rc = c.effects?.find((e) => e.restCurse);
  // Tur 5 (136): savaş sonunda süren eliksir etkisi (biçim kimliği `pk-bicim:<id>:<savaşçı>`).
  const ex = c.effects?.find((e) => e.eliksir136 && e.id.startsWith('pk-bicim:'));
  const eliksir = ex && c.life !== 'dead' ? ((): CharacterStatus['eliksir'] => {
    const { id, name, sourceId: _s, until: _u, eliksir136, icon: _i, ...govde } = ex;
    return { esya: eliksir136 as string, bicim: id.split(':')[1] ?? '', ad: name, govde: govde as Record<string, unknown> };
  })() : undefined;
  const hs = c.effects?.find((e) => e.hastalik);
  const sick = hs?.hastalik && c.conditions.includes('Poisoned') && c.life !== 'dead';
  return {
    ...(rc?.restCurse && c.life !== 'dead' ? { dinlenmeLaneti: { ...(rc.restCurse.kisa ? { kisa: true as const } : {}), ...(rc.restCurse.uzun ? { uzun: true as const } : {}),
      kaynak: prev.dinlenmeLaneti?.kaynak ?? rc.name.split(':')[0] ?? rc.name } } : {}),
    ...(sick && hs?.hastalik ? { hastalik: { ...hs.hastalik, hpAzalma: prev.hastalik?.hpAzalma ?? 0 } } : {}),
    ...(eliksir ? { eliksir } : {}),
  };
}

/**
 * Biten savaştan karakterlerin yeni durumu (sahibi karakterin kimliği olan oyuncu savaşçıları). Görev KADRO-YEDEK: ölen karakter
 * Ölü'ye geçer; ölüm kaydı (zaman, harita, tur, neden) `ek`ten: olay günlüğü verilmezse öldüren yazılmaz.
 */
export function applyBattleResult(characters: SavedCharacter[], state: BattleState, ek?: { olaylar?: readonly BattleEvent[]; zaman?: string }): SavedCharacter[] {
  if (state.status !== 'finished') return characters;
  return characters.map((ch0) => {
    // Görev YOLDAS-DUDUK: çağrılan özel yaratığın hâli ve savaşta değişen izin karaktere.
    const ch = dudukSonucu(ch0, state);
    // Karşı tarafın yönetimindeyken biten savaşta (Dominate, zihin atlama) üye asıl tarafı ve sahibiyle bulunur; büyülenmiş düşman sayılmaz.
    const c = Object.values(state.combatants).find((x) => (x.allegiance?.side ?? x.side) === 'party' && !x.civilian && !x.yoldas && (x.allegiance?.ownerId ?? x.ownerId) === ch.id);
    if (!c) return ch;
    const prev = currentStatus(ch.sheet, ch.status);
    const next: CharacterStatus = {
      hp: Math.max(0, c.hp),
      hitDiceSpent: c.hitDice ? Math.max(prev.hitDiceSpent, ch.sheet.level - c.hitDice.left) : prev.hitDiceSpent,
      // Görev MC2/MC4: çoklu sınıfın zar türü başına harcananı (savaşta Lifedrinker havuzundan; yoksa kayıtlı olduğu gibi).
      ...((): Partial<CharacterStatus> => {
        const by = c.hitDice?.pool ? mcImpl().spentFromPool(ch.sheet, c.hitDice.pool) : prev.hitDiceSpentBy;
        return by && Object.keys(by).length ? { hitDiceSpentBy: by } : {};
      })(),
      // Görev TE99: savaşta olmayan eşya/tür kaynağı (ör. anahtar kapalı) kayıtlı değerinde kalır.
      resources: {
        ...Object.fromEntries(Object.keys(prev.resources).map((id) => [id, c.resources[id] ?? (keepWhenAbsent(id) ? prev.resources[id] ?? 0 : 0)])),
        // Görev HEROIC-INSPIRATION-TAM (SRD 5.2.1 s. 7): savaşta kazanılan ya da harcanan Heroic Inspiration her karakterin
        // kâğıdına yazılır (en çok 1; Heroic Warrior'ın savaşta verdiği hak da kalır).
        ...(c.resources[HEROIC_RESOURCE] !== undefined ? { [HEROIC_RESOURCE]: c.resources[HEROIC_RESOURCE]! > 0 ? 1 : 0 } : {}),
      },
      // Görev WS92: savaşta kazanılan slot (Wild Resurgence, Nature Magician, Font of Magic) karaktere yazılır; üst sınır
      // tablonun en çoğu (`slotMax`). Eskiden savaş başındaki kalan slot üst sınırdı (kazanılan slot savaş sonunda kayboluyordu).
      // Görev B93: Font of Magic ile yaratılan slot (önceden kalan fazla dahil) tablonun üstüne çıkabilir; uzun dinlenmede kaybolur.
      slots: prev.slots.map((n, i) => Math.min((prev.slotMax?.[i] ?? n) + Math.max(0, n - (prev.slotMax?.[i] ?? n)) + (c.createdSlots?.[i] ?? 0), c.spellSlots[i] ?? 0)),
      ...(prev.slotMax ? { slotMax: prev.slotMax } : {}),
      // Görev MC3: ayrı Pact havuzu (savaşçıda yoksa yazılmaz: `currentStatus` dolu sayar).
      ...(c.pactSlots ? { pactSlots: c.pactSlots.left } : {}),
      ...(prev.resourceMax ? { resourceMax: prev.resourceMax } : {}),
      ...(prev.hpMax !== undefined ? { hpMax: prev.hpMax } : {}),
      ...(c.life === 'dead' ? { dead: true } : {}),
      ...((c.exhaustion ?? 0) > 0 && c.life !== 'dead' ? { exhaustion: c.exhaustion } : {}),
      // Görev B93: savaşta başlayan bekleme sayacı (`<kaynak>:bekle`; Greater Divine Intervention).
      ...((): Partial<CharacterStatus> => {
        const w = { ...(prev.waits ?? {}) };
        for (const [k, n] of Object.entries(c.resources)) if (k.endsWith(':bekle') && n > 0) w[k.slice(0, -':bekle'.length)] = n;
        return Object.keys(w).length ? { waits: w } : {};
      })(),
      ...moralResult(c, prev),
      // Görev KARAR104 (sürüm 104, A4): savaşta lanetlenen (likantrop) karaktere işaret; önceki işaret kalır.
      ...((): Partial<CharacterStatus> => {
        const kind = c.life !== 'dead' ? c.effects?.find((e) => e.lycanthropy)?.lycanthropy : undefined;
        // KARAR104-KALAN: 0 HP'de canavara dönüşen (savaştan `likantrop` çekilmesi ya da savaşı bitiren düşüş) işaretlenir.
        const turned = !!kind && (c.offFloor === 'likantrop' || c.hp <= 0) ? { donustu: true as const } : {};
        return kind ? { lanet: { likantrop: kind, ...(prev.lanet?.donustu ? { donustu: true as const } : {}), ...turned } } : prev.lanet ? { lanet: { ...prev.lanet } } : {};
      })(),
      // Görev YAKINDA-SIFIR (136): savaş sonunda süren dinlenme laneti ve Poisoned sürdükçe hastalık karaktere yazılır.
      ...curseResult(c, prev),
      // Görev SAKATLIK-S2: savaşta yazılan sakatlıklar kalıcı (ölen, likantrop dönüşen dahil: G10, G11); savaşçıda kayıt yoksa önceki.
      ...((): Partial<CharacterStatus> => {
        const list = c.sakatliklar ?? prev.sakatliklar;
        return list?.length ? { sakatliklar: list.map((r) => ({ ...r })) } : {};
      })(),
    };
    if (!next.dead) return { ...ch, status: next };
    const harita = state.map?.id;
    const olum = { zaman: ek?.zaman ?? new Date().toISOString(), neden: next.moralOlum ? 'moral' as const : 'savas' as const, ...(harita ? { harita } : {}), ...(next.moralOlum ? { tur: state.round } : olumNedeni(state, ek?.olaylar, c.id)) };
    return { ...kadroYaz(ch, true), status: { ...next, olum } };
  });
}
