/**
 * Görev YAKINDA-SIFIR: oyunda "göstermelik" (kartta/listede görünüp oyunda çalışmayan) kayıtların tek denetimi. Arayüzün
 * "yakında", "planlı", "çalışmıyor", "Yalnız açıklama", "Game Master işler" ve günlükteki "ek etki uygulanmadı" yollarının
 * aynı ölçütleri burada: envanter betiği (`scripts/yakinda-envanter.ts` → harita/belgeler/YAKINDA-ENVANTER.md) ve kilit testi
 * (`src/data/gostermelikYok.test.ts`) bunu çağırır. Uygulama içe aktarmaz (ana parçaya girmez). Veri yüklenmiş olmalı
 * (`loadClassData`, `loadMonsters`, alt sınıf paketleri).
 *
 * Durumlar: `yok` (göstermelik: oyunda karşılığı yok), `kismi` (bir parçası çalışır; serbest, bitiş raporunda listelenir),
 * `hikaye` / `savas-disi` (savaşla ilgisiz, kartta öyle yazar; göstermelik sayılmaz).
 */
import { classData, classes, items, katalogMonsters, monsters, races, spells } from './index';
import type { Item } from './types';
import siniflandirma from '../../data/esya-siniflandirma.json';
import monsterReactions from '../../data/monster-reactions.json';
import yeniCanavarlar from '../../data/canavarlar-yeni.json';
import { gainedFeatures } from '../rules/classFeatures';
import { visibleSubclasses } from '../rules/subclasses';
import { allInvocations } from '../rules/invocations';
import { masteryWorks } from '../rules/mastery';
import { allRiders } from '../battle/riders';
import { a2Of, riderHandled } from '../battle/ridersA2';
import { mechanicsAt } from '../battle/spellVersion';
import { CURRENT_RULES } from '../battle/ruleVersion';
import type { MasteryId } from './types';

export type GDurum = 'yok' | 'kismi' | 'hikaye' | 'savas-disi';
export type GKategori = 'sinif' | 'altsinif' | 'feat' | 'invocation' | 'ustalik' | 'buyu' | 'esya' | 'katalog-esya' | 'canavar-eki' | 'canavar-tepki' | 'canavar-imza' | 'soy' | 'altsoy';
export interface GKayit {
  kategori: GKategori;
  /** Kaynak (sınıf, alt sınıf, eşya, canavar kimliği). */
  kaynak: string;
  /** Kayıt kimliği (özellik anahtarı, büyü/eşya kimliği, `<canavar>:<saldırı>`). */
  kimlik: string;
  ad: string;
  seviye?: number;
  durum: GDurum;
  /** Neden çalışmıyor / neden kısmi (verideki not). */
  neden?: string;
}

const GM = (siniflandirma as unknown as { gm: Record<string, string> }).gm;
/** Kodla çalışan eşyalar (ör. Poisoner's Kit: Cunning Strike Poison seçeneği; `esya-siniflandirma.json` `kod`). */
const KOD = (siniflandirma as unknown as { kod?: Record<string, string> }).kod ?? {};

/** Eşyanın veride mekaniği var mı (Dungeondex prospektüsünün ölçütü, `prospektus/esya.ts`). */
export function itemHasMechanic(it: Item): boolean {
  const e = it.effects ?? {};
  return Object.keys(e).length > 0 || !!(it.use || it.spells?.length || it.bonus || it.onHit || it.attack || it.paket || (it.passive && Object.keys(it.passive).length));
}

/** Bütün kayıtlar (yalnız göstermelik + kısmi + hikâye/savaş dışı; tam çalışanlar listelenmez). */
export function gostermelikEnvanter(): GKayit[] {
  const out: GKayit[] = [];
  const seen = new Set<string>();
  const push = (k: GKayit) => {
    const key = `${k.kategori}|${k.kimlik}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push(k);
  };

  // 1) Sınıf ve alt sınıf özellikleri (oluşturucunun "Sınıf güçlerin" listesi: `gainedFeatures`, "yakında" = mekanik yok).
  for (const c of classes) {
    for (const f of gainedFeatures(c.id, 20)) {
      const m = f.mechanic;
      if (!m || m.status === 'missing') push({ kategori: 'sinif', kaynak: c.id, kimlik: f.key, ad: f.name, seviye: f.level, durum: 'yok', neden: 'class-features.json kaydı yok' });
      else if (m.status === 'partial') push({ kategori: 'sinif', kaynak: c.id, kimlik: f.key, ad: f.name, seviye: f.level, durum: 'kismi', neden: m.note });
      else if (m.status === 'none') push({ kategori: 'sinif', kaynak: c.id, kimlik: f.key, ad: f.name, seviye: f.level, durum: m.story ? 'hikaye' : 'yok', neden: m.note });
    }
    for (const sub of visibleSubclasses(c.id)) {
      const lvl = new Map(sub.features.map((x) => [`${c.id}/${sub.id}:${x.id}`, x]));
      for (const f of gainedFeatures(c.id, 20, sub.id).filter((x) => x.from === 'subclass')) {
        const def = lvl.get(f.key);
        const m = f.mechanic;
        const st = def?.status;
        const base = { kategori: 'altsinif' as const, kaynak: `${c.id}/${sub.id}`, kimlik: f.key, ad: f.name, seviye: f.level };
        if (st === 'planli' || st === 'calismiyor') push({ ...base, durum: 'yok', neden: `durum: ${st}` });
        else if (st === 'hikaye' || m?.story) push({ ...base, durum: 'hikaye' });
        else if (!m || m.status === 'missing') push({ ...base, durum: 'yok', neden: 'oluşturucu "yakında" (özellikte mekanik/ilkel yok)' });
        else if (m.status === 'none') push({ ...base, durum: 'yok', neden: 'mekanik durumu none' });
        else if (st === 'kismi' || m.status === 'partial') push({ ...base, durum: 'kismi', neden: m.note });
      }
    }
  }

  // 2) Feat'ler (SRD feat listesi; mekanik `class-features.json` `feats`).
  const feats = classData.mechanics.feats as Record<string, { status: string; note?: string; story?: boolean }>;
  for (const f of classData.feats) {
    const m = feats[f.id];
    if (!m || m.status === 'missing') push({ kategori: 'feat', kaynak: f.category ?? 'feat', kimlik: f.id, ad: f.name, durum: 'yok', neden: 'feats kaydı yok' });
    else if (m.status === 'partial') push({ kategori: 'feat', kaynak: f.category ?? 'feat', kimlik: f.id, ad: f.name, durum: 'kismi', neden: m.note });
    else if (m.status === 'none') push({ kategori: 'feat', kaynak: f.category ?? 'feat', kimlik: f.id, ad: f.name, durum: m.story ? 'hikaye' : 'yok', neden: m.note });
  }

  // 3) Invocation ve silah ustalıkları.
  for (const inv of allInvocations()) {
    const story = (inv as { story?: boolean }).story;
    const note = (inv as { note?: string }).note;
    if (inv.status === 'missing') push({ kategori: 'invocation', kaynak: 'warlock', kimlik: inv.id, ad: inv.name, seviye: inv.minLevel, durum: 'yok', neden: note });
    else if (inv.status === 'none') push({ kategori: 'invocation', kaynak: 'warlock', kimlik: inv.id, ad: inv.name, seviye: inv.minLevel, durum: story ? 'hikaye' : 'yok', neden: note });
    else if (inv.status === 'partial') push({ kategori: 'invocation', kaynak: 'warlock', kimlik: inv.id, ad: inv.name, seviye: inv.minLevel, durum: 'kismi', neden: note });
  }
  for (const m of classData.masteries) if (!masteryWorks(m.id as MasteryId)) push({ kategori: 'ustalik', kaynak: 'mastery', kimlik: m.id, ad: m.name, durum: 'yok' });

  // 4) Büyüler (güncel kural sürümünde `unsupported`: kart ve savaş "Yakında: oyunda henüz çalışmıyor").
  for (const s of spells) {
    const m = mechanicsAt({ kuralSurumu: CURRENT_RULES }, s);
    if (m.unsupported) push({ kategori: 'buyu', kaynak: `sv${s.level}`, kimlik: s.id, ad: s.name, seviye: s.level, durum: 'yok', neden: String(m.unsupported) });
    else if (m.approx) push({ kategori: 'buyu', kaynak: `sv${s.level}`, kimlik: s.id, ad: s.name, seviye: s.level, durum: 'kismi', neden: String(m.approx) });
  }

  // 5) Eşyalar: katalog eşyasının özellikleri (`katalog.ozellikler[].durum`), diğer eşyalarda prospektüs rozeti.
  for (const it of items) {
    const k = (it as Item & { katalog?: { ozellikler?: Array<{ ad: string; durum: string; not?: string }> } }).katalog;
    if (k?.ozellikler) {
      k.ozellikler.forEach((o, i) => {
        const base = { kategori: 'katalog-esya' as const, kaynak: it.id, kimlik: `${it.id}#${i}`, ad: `${it.name}: ${o.ad}` };
        if (o.durum === 'planli' || o.durum === 'calismiyor') push({ ...base, durum: 'yok', neden: o.not ?? o.durum });
        else if (o.durum === 'kismi') push({ ...base, durum: 'kismi', neden: o.not });
        // Görev YAKINDA-SIFIR Tur 5: savaş dışı anlatı (Serüven/Game Master) açıkça etiketli.
        else if (o.durum === 'hikaye' || o.durum === 'savas-disi') push({ ...base, durum: o.durum, neden: o.not });
      });
      continue;
    }
    if (it.offCombat) { push({ kategori: 'esya', kaynak: 'esya', kimlik: it.id, ad: it.name, durum: 'savas-disi', neden: it.offCombat }); continue; }
    if (GM[it.id]) { push({ kategori: 'esya', kaynak: 'esya', kimlik: it.id, ad: it.name, durum: 'yok', neden: GM[it.id] }); continue; }
    if (KOD[it.id]) continue;
    if (!itemHasMechanic(it)) push({ kategori: 'esya', kaynak: 'esya', kimlik: it.id, ad: it.name, durum: 'yok', neden: 'veride mekanik yok ("Yalnız açıklama")' });
  }

  // 6) Canavar saldırı ekleri: günlükte "ek etki uygulanmadı" (attack-riders `unsupported`; A2 bağladıysa göstermelik değil).
  // Bağlı (A2/katalog eki, alan bırakma, save eki: `riderHandled`) ek günlükte "uygulanmadı" demez; verisinde `kalan` varsa kısmi.
  const now = { kuralSurumu: CURRENT_RULES };
  const R = allRiders();
  const rows: Array<[string, string | undefined]> = Object.entries(R).filter(([, sp]) => !!(sp as { unsupported?: string }).unsupported)
    .map(([k, sp]) => [k, (sp as { unsupported?: string }).unsupported]);
  // Saldırı metninde ek var ama ek kaydı yok (günlükte "ek etki (uygulanmadı)").
  for (const m of [...monsters, ...katalogMonsters]) for (const at of (m.attacks ?? []) as Array<{ name: string; rider?: string }>) {
    if (at.rider && !R[`${m.id}:${at.name}`]) rows.push([`${m.id}:${at.name}`, 'ek kaydı yok']);
  }
  const known = new Set([...monsters, ...katalogMonsters].map((m) => m.id));
  for (const [key, why] of rows) {
    const mid = key.split(':')[0] ?? '';
    if (!known.has(mid)) continue;
    const name = key.split(':').slice(1).join(':');
    const ad = { kategori: 'canavar-eki' as const, kaynak: mid, kimlik: key, ad: name };
    if (!riderHandled(now, mid, name)) { push({ ...ad, durum: 'yok', neden: why }); continue; }
    const kalan = a2Of(now, mid, name)?.kalan;
    if (kalan) push({ ...ad, durum: 'kismi', neden: kalan });
  }
  // Tepki listesinde `none`: başka yoldan çalışan (`baskaYol`: canavar yeteneği, alarm) göstermelik değil.
  const mr = (monsterReactions as unknown as { monsters: Record<string, Array<{ id: string; name: string; status: string; note?: string; baskaYol?: string }>> }).monsters;
  for (const [mid, list] of Object.entries(mr)) for (const r of list) {
    if (r.status === 'none' && !r.baskaYol) push({ kategori: 'canavar-tepki', kaynak: mid, kimlik: r.id, ad: r.name, durum: 'yok', neden: r.note });
  }

  // 6b) YAKINDA-SIFIR Tur 7: canavar imza özellikleri. Dungeondex özellik listesinde "(planlı)" satırı ya da stat bloğu izinde
  // "Planlı:" göstermeliktir; yaklaşık uygulananlar (`canavarlar-yeni.json` `kismi`) kısmi.
  const yeni = yeniCanavarlar as unknown as { ozellikler: Record<string, Array<{ anahtar: string; ad: string }>>; kismi?: Record<string, Record<string, string>> };
  for (const [mid, list] of Object.entries(yeni.ozellikler)) for (const f of list) {
    if (/\(planl[ıi]\)|\(planned\)/i.test(f.ad) || /\/[a-z]+:planli-/.test(f.anahtar)) push({ kategori: 'canavar-imza', kaynak: mid, kimlik: f.anahtar, ad: f.ad, durum: 'yok', neden: 'imza özelliği planlı' });
    const k = yeni.kismi?.[mid]?.[f.ad];
    if (k) push({ kategori: 'canavar-imza', kaynak: mid, kimlik: f.anahtar, ad: f.ad, durum: 'kismi', neden: k });
  }
  for (const m of [...monsters, ...katalogMonsters]) for (const u of (m.unsupported ?? []) as string[]) {
    if (/^(Planlı|Planned)\b/i.test(u)) push({ kategori: 'canavar-imza', kaynak: m.id, kimlik: `${m.id}:${u}`, ad: u, durum: 'yok', neden: 'stat bloğu izi planlı' });
  }

  // 7) Tür soyları: ⓘ ipucundaki "henüz oyunda yok" ekleri ve planlı soy etkisi.
  for (const r of races) for (const l of r.lineages ?? []) {
    for (const x of l.extras ?? []) {
      const base = { kategori: 'soy' as const, kaynak: `${r.id}/${l.id}`, kimlik: `${r.id}/${l.id}:${x.name.en}`, ad: x.name.tr, neden: x.note.tr };
      // Tip artık `none` almaz; veri JSON olduğundan denetim düz metinle (yeni göstermelik soy eki kilit testinde kırmızı).
      if ((x.status as string) === 'none') push({ ...base, durum: 'yok' });
      else if (x.status === 'off') push({ ...base, durum: 'savas-disi' });
      else if (x.status === 'partial') push({ ...base, durum: 'kismi' });
    }
    const d = (l as { durum?: string }).durum;
    if (d === 'planli') push({ kategori: 'altsoy', kaynak: r.id, kimlik: `${r.id}/${l.id}`, ad: l.name, durum: 'yok', neden: 'alt soy etkisi planlı' });
  }
  return out;
}

/** Yalnız göstermelik olanlar (`yok`). */
export const gostermelikler = (list = gostermelikEnvanter()): GKayit[] => list.filter((k) => k.durum === 'yok');
