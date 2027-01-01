/**
 * Görev UC-ALT-SINIF (228+): Dipsiz Mide'nin olay süzgeci. Boss'un büyü bağışıklığı süzgecinin (`bossSavunma.ts` `spellImmuneFilter`)
 * ardından aynı olay listesinde çalışır: yapanı kendisi olmayan büyünün Glargin'e dokunan olayları düşer, yerine yutma olayları gelir;
 * sığmayan büyü olduğu gibi kalır, ardından bayılma. Taraf farkı yok. Komut, Hazırla salınımı ve eylemsiz büyü aynı süzgeçten. Saf.
 */
import { buyuBilgisi, KEEP, touches } from './bossSavunma';
import { applyEvents } from './reduce';
import { alanIzi, buyuIzi, HAZIM, islemediNotu, surenYutuldu, yut, yutmaSiniri } from './glarginCore';
// GLARGIN-MIDE (229+): büyünün bağışıklık/direnç sorgusu (yaprak `glarginCore.ts`'e kaydolur).
import './glarginProfil';
import { ucOn } from './ucAltSinifSurum';
import { mideOn } from './mideSurum';
import { heldFollow } from './spellVersion';
import type { BattleEvent, BattleState, Combatant, Command } from './types';

/** Komutun büyüsünün adı: yapımda komuttaki, sürdürmede tutulan ya da konsantrasyondaki (saklı büyüde olayın etiketi). */
function buyuAdi(before: BattleState, cmd: Extract<Command, { type: 'cast_spell' | 'spell_followup' }>, b: { caster: Combatant; label: string }): string {
  if (cmd.type === 'cast_spell') return cmd.spellName;
  if (cmd.choice === 'sakli') return b.label;
  return (heldFollow(before, b.caster) ?? b.caster.concentration)?.spell ?? b.label;
}

export function yutmaSuzgeci(before: BattleState, cmd: Command, events: readonly BattleEvent[]): BattleEvent[] | null {
  if (!ucOn(before) || (cmd.type !== 'cast_spell' && cmd.type !== 'spell_followup')) return null;
  const adaylar = Object.values(before.combatants).filter((c) => yutmaSiniri(before, c) !== null && c.id !== cmd.actorId);
  if (!adaylar.length) return null;
  const b = buyuBilgisi(before, cmd, events);
  if (!b) return null;
  let out: BattleEvent[] = [...events];
  let degisti = false;
  for (const c of adaylar) {
    const dokunan = (e: BattleEvent) => touches(e, c.id, b.caster.id) && !KEEP.has(e.type) && !(e.type === 'temp_hp' && e.label === HAZIM);
    // Yapımın kendi alanı onu zaten yakaladıysa (alan tetiği `zones.ts`): yutma ya da taşma orada yazıldı.
    const izli = out.some((e) => e.type === 'trait_turn' && e.actorId === c.id && e.trait.startsWith('glargin:alan:'));
    const tasti = out.some((e) => e.type === 'feature_used' && e.actorId === c.id && e.feature === 'imzaMideKilit');
    if (tasti || !out.some(dokunan)) continue;
    // GLARGIN-MIDE (229+): yapım olayın etiketiyle ("… (tekrar)") değil büyünün adıyla tanınır; iz de adla yazılır.
    const adli = mideOn(before) ? buyuAdi(before, cmd, b) : b.label;
    // Sürdürülen büyünün sonraki vuruşu: aynı yapım bir kez doldurur, işlemez.
    const suren = cmd.type === 'spell_followup' && surenYutuldu(before.combatants[c.id], b.caster.id, adli);
    // 229+: seçilen tür komuttan (sürdürmede olaylardan): olayların bu yaratığa getirdiği türler de büyünün türü.
    const ek = out.flatMap((e) => (dokunan(e) && 'damageType' in e && typeof e.damageType === 'string' && e.damageType ? [e.damageType] : []));
    const secim = cmd.type === 'cast_spell' ? cmd.choice : undefined;
    const ad = buyuAdi(before, cmd, b);
    const r = izli || suren ? { tasti: false, events: [] as BattleEvent[] } : yut(before, c, b.caster.id, b.level, adli, buyuIzi(b.caster.id), { ad, ek, ...(secim ? { secim } : {}) });
    if (!r) continue;
    degisti = true;
    if (r.tasti) {
      const son = applyEvents(before, out).combatants[c.id];
      out = [...out, ...r.events.filter((e) => e.type !== 'effect_added' || (son?.hp ?? 0) > 0)];
      continue;
    }
    const yeni: BattleEvent[] = [];
    for (const e of out) {
      if (!dokunan(e)) { yeni.push(e); continue; }
      if (e.type === 'retreated') { const kalan = e.ids.filter((x) => x !== c.id); if (kalan.length) yeni.push({ ...e, ids: kalan }); continue; }
      // Büyü saldırısı ıskaya çevrilir (hasar ve etki yok); günlükte zar görünür.
      if (e.type === 'attack_resolved' && e.actorId === b.caster.id) yeni.push({ ...e, hit: false, critical: false, damageRolls: [], rawDamage: 0, appliedDamage: 0, damageNote: 'immune', targetHpAfter: before.combatants[c.id]?.hp ?? 0, effects: [], extra: undefined });
    }
    // Yapımda kurulan alanlar da artık ona işlemez.
    const alanlar = izli || suren || ('bagisik' in r && r.bagisik) ? [] : out.flatMap((e): BattleEvent[] => (e.type === 'zone_created' ? [{ type: 'trait_turn', actorId: c.id, trait: alanIzi(e.zone.id), key: adli }] : []));
    const at = b.cast ? yeni.findIndex((e) => e === b.cast) : -1;
    // Yapımın alan tetiği "işlemedi" notunu zaten yazdıysa yinelenmez.
    const notVar = 'bagisik' in r && r.bagisik && yeni.some((e) => e.type === 'map_note' && e.text === islemediNotu(c, adli));
    out = [...yeni.slice(0, at + 1), ...(notVar ? [] : r.events), ...alanlar, ...yeni.slice(at + 1)];
  }
  return degisti ? out : null;
}
