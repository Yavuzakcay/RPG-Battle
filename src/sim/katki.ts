/**
 * MAHSER-YOL-A pilot: boss kadrosunda birim başına katkı (`npm run sim:boss -- … --katki`). Partiye verilen hasar (`appliedDamage`;
 * süregelen hasar etkinin, alan hasarı alanın sahibine yazılır) ve birimin ayakta kaldığı tur. Yalnız ölçüm.
 */
import { items } from '../data';
import { isItemResource } from '../rules/itemCharges';
import type { BattleEvent, BattleState } from '../battle';

type Birim = { hasar: number; tur: number; dusen: number };

/**
 * HARIS-ESYA: bossun sihirli eşyasının kullanımı (satır `ESYA <eşya>: <iş>|<savaş>|<kez>`): harcanan yük, eşyanın verdiği etki ve
 * avantaj/dezavantaj nedeni eşyanın adını taşıyan zar; düz bonuslu eşya (kurtarma +N) için atılan kurtarma ve bonusun çevirdiği.
 */
function esyaKullanimi(boss: BattleState['combatants'][string], e: BattleEvent): string[] {
  const x = e as Record<string, unknown>; const out: string[] = [];
  const ad = (id: string) => items.find((i) => i.id === id)?.name ?? id;
  if (e.type === 'feature_used' && e.actorId === boss.id && isItemResource(e.feature)) {
    const id = e.feature.startsWith('item:') ? e.feature.slice(5) : items.filter((i) => e.feature.startsWith(`pk-esya-${i.aile ?? i.id}-`)).sort((a, b) => b.id.length - a.id.length)[0]?.id ?? e.feature;
    out.push(`${ad(id)}: yük`);
  }
  if (e.type === 'effect_added' && e.effect.id.startsWith('pk:esya:') && e.effect.sourceId === boss.id) out.push(`${ad(e.effect.id.slice(8).split(/[/#]/)[0]!)}: ${e.effect.name}`);
  if (e.type === 'map_note' && e.text.includes('Use Magic Device')) out.push('Use Magic Device: yük harcanmadı');
  const kurtarma = x.targetId === boss.id && typeof x.dc === 'number' && typeof x.natural === 'number' && typeof x.total === 'number' && 'success' in x;
  for (const o of boss.paket?.ozellikler ?? []) {
    if (!o.key.startsWith('esya:')) continue;
    const it = ad(o.key.slice(5).split('/')[0]!);
    const neden = ((x.reasons as string[] | undefined) ?? []).some((r) => r.includes(o.ad));
    if (neden && e.type === 'attack_resolved' && e.actorId === boss.id) out.push(`${it}: saldırı zarı`);
    if (neden && kurtarma) out.push(`${it}: kurtarma zarı`);
  }
  if (kurtarma) for (const i of items) {
    const n = i.effects?.saveBonus;
    if (!n || !boss.paket?.ozellikler.some((o) => o.key.startsWith(`esya:${i.id}`))) continue;
    out.push(`${i.name}: kurtarma +${n}`);
    if (x.success && (x.total as number) >= (x.dc as number) && (x.total as number) - n < (x.dc as number)) out.push(`${i.name}: kurtarmayı çevirdi`);
  }
  return out;
}

export function katkiSayaci() {
  const esya = new Map<string, { savas: Set<number>; kez: number }>();
  const birim = new Map<string, Birim>();
  let savas = 0, toplamTur = 0, ilkTur = Infinity, kilit = 0;
  const yarimlar: string[] = [];
  const yenilgiler: number[] = [];
  const bossEylem = new Map<string, { hasar: number; kez: number }>();
  let sahne: { ids: Map<string, { ad: string; son: number; dustu: boolean }>; tur: number; kilit: boolean; yarim: string | null } | null = null;
  const al = (ad: string): Birim => { let b = birim.get(ad); if (!b) { b = { hasar: 0, tur: 0, dusen: 0 }; birim.set(ad, b); } return b; };
  const kapat = () => {
    if (!sahne) return;
    savas++; toplamTur += sahne.tur; if (sahne.kilit) kilit++; if (sahne.yarim) yarimlar.push(sahne.yarim);
    for (const x of sahne.ids.values()) { const b = al(x.ad); b.tur += x.son; if (x.dustu) b.dusen++; }
    sahne = null;
  };
  const gozle = (once: BattleState, olaylar: readonly BattleEvent[], sonra: BattleState): void => {
    if (once.round < ilkTur || (sahne && once.round < sahne.tur)) kapat();
    ilkTur = once.round;
    sahne ??= { ids: new Map(), tur: 1, kilit: false, yarim: null };
    sahne.tur = sonra.round;
    // Bitmemiş savaşta ayaktaki herkes düşman tarafında (son parti üyesi büyülenip taraf değiştirmiş): saldıracak kimse yok.
    sahne.kilit = sonra.status !== 'finished' && !Object.values(sonra.combatants).some((c) => c.hp > 0 && c.side === 'party' && !c.summon);
    // Bitmeyen savaşın son hâli: ayaktaki parti üyesi sayısı ve ayaktaki düşmanlar.
    const ayakta = Object.values(sonra.combatants).filter((c) => c.hp > 0 && !c.summon);
    sahne.yarim = sonra.status === 'finished' ? null : `parti ${ayakta.filter((c) => c.side === 'party').length} / ${ayakta.filter((c) => c.side === 'enemies').map((c) => `${c.name} ${c.hp}`).join(', ')}`;
    for (const c of Object.values(sonra.combatants)) {
      if (c.side !== 'enemies' || c.summon || c.allegiance?.side === 'party') continue;
      const x = sahne.ids.get(c.id) ?? { ad: c.monsterId && !c.bossProfil ? c.monsterId : c.name, son: sonra.round, dustu: false };
      if (c.hp > 0) { x.son = sonra.round; x.dustu = false; } else x.dustu = true;
      sahne.ids.set(c.id, x);
    }
    const boss = Object.values(once.combatants).find((c) => c.bossProfil && c.side === 'enemies');
    if (boss) for (const e of olaylar) for (const k of esyaKullanimi(boss, e)) {
      const b = esya.get(k) ?? { savas: new Set<number>(), kez: 0 }; b.savas.add(savas); b.kez++; esya.set(k, b);
    }
    for (const e of olaylar) {
      if (!('appliedDamage' in e) || !('targetId' in e) || typeof e.appliedDamage !== 'number' || e.appliedDamage <= 0) continue;
      const t = once.combatants[e.targetId as string];
      if (!t || t.side !== 'party') continue;
      const alan = 'zoneId' in e && e.zoneId ? [...(sonra.map?.zones ?? []), ...(once.map?.zones ?? [])].find((z) => z.id === e.zoneId) : undefined;
      const etki = 'effectId' in e ? [...(sonra.combatants[t.id]?.effects ?? []), ...(t.effects ?? [])].find((f) => f.id === e.effectId) : undefined;
      const kim = 'actorId' in e && e.actorId ? e.actorId as string : etki?.sourceId ?? alan?.casterId;
      const src = kim ? sonra.combatants[kim] ?? once.combatants[kim] : undefined;
      // Bossun hasarı eylemine göre (saldırı, büyü, alan, efsanevi): düzeltmenin nereden başlayacağını gösterir.
      if (src?.bossProfil && src.side === 'enemies') {
        const x = e as Record<string, unknown>;
        const ad = `${e.type}:${[x.attackName, x.label, x.spellName, x.name].find((v) => typeof v === 'string') ?? ''}${x.reaction ? ' (tepki)' : ''}`;
        const b = bossEylem.get(ad) ?? { hasar: 0, kez: 0 }; b.hasar += e.appliedDamage; b.kez++; bossEylem.set(ad, b);
      }
      al(src ? (src.side === 'party' ? '(parti kendi)' : src.monsterId && !src.bossProfil ? src.monsterId : src.name) : '(kaynaksız)').hasar += e.appliedDamage;
    }
    // Partinin düştüğü tur (yenilgiyle biten savaşta son tur).
    if (sonra.status === 'finished' && !Object.values(sonra.combatants).some((c) => c.hp > 0 && c.side === 'party' && !c.summon)) yenilgiler.push(sonra.round);
    if (sonra.status === 'finished') { kapat(); ilkTur = Infinity; }
  };
  /** Birim başına satır: `  KATKI <ad>|<toplam hasar>|<ayakta kaldığı tur toplamı>|<düştüğü savaş>|<savaş>|<savaş turu toplamı>` (parçalar toplanabilir); `YENILGI <tur,…>`: partinin düştüğü turlar; `KILIT <n>`: n savaş son parti üyesi taraf değiştirdiği için bitmedi. */
  const satirlar = (): string[] => { kapat(); return [...birim].sort((a, b) => b[1].hasar - a[1].hasar).map(([ad, b]) => `  KATKI ${ad}|${b.hasar}|${b.tur}|${b.dusen}|${savas}|${toplamTur}`)
    .concat([...esya].sort((a, b) => a[0].localeCompare(b[0])).map(([ad, b]) => `  ESYA ${ad}|${b.savas.size}|${b.kez}`))
    .concat([...bossEylem].sort((a, b) => b[1].hasar - a[1].hasar).map(([ad, b]) => `  EYLEM ${ad}|${b.hasar}|${b.kez}`), yenilgiler.length ? [`  YENILGI ${yenilgiler.join(',')}`] : [], kilit ? [`  KILIT ${kilit}`] : [], yarimlar.map((y) => `  YARIM ${y}`)); };
  return { gozle, satirlar };
}
