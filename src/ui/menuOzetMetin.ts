/**
 * Görev MENU-HASAR-HAK (yalnız arayüz): menü özetinin metni ("8d6 ateş · ort. 28 · 20 ft küre · DEX DC 15"). Sayılar `menuOzet.ts`
 * (motorun kuru çalıştırması) ve `menuHak.ts`'ten; burada yalnız yazım. Sayı yoksa kısa açıklama.
 */
import type { Spell } from '../data';
import type { BattleState, Combatant, Command } from '../battle';
import { spellAreaAt } from '../battle/spellVersion';
import { getLang, t } from '../i18n';
import { buyuOzeti, ortalama, type MenuOzet, type Parca } from './menuOzet';
import { dolum, kaynakHaki, sekmeHaklari, sinirsiz, slotsuzHak, type Hak } from './menuHak';
import { describeTr } from './trDesc';

const M = () => t().battle.menuOzet;
const tur = (x: string): string => (t().dex.pro.dmg as Record<string, string>)[x.toLowerCase()] ?? x;
/** En çok bir ondalık ("28", "10,8"); ondalık ayracı oyuncunun dilinde. */
export const sayi = (n: number): string => { const s = String(Math.round(n * 10) / 10); return getLang() === 'tr' ? s.replace('.', ',') : s; };
export const isaretli = (n: number): string => (n >= 0 ? `+${n}` : `${n}`);

/** "8d6+5", "2 × 1d4+1"; zar ifadesi bilinmeyende null (yalnız ortalama yazılır). */
function zar(p: Parca): string | null {
  const s = p.sayi > 0 ? `${p.sayi}d${p.yuz}${p.sabit ? isaretli(p.sabit) : ''}` : p.sabit || !p.ort ? String(p.sabit) : null;
  return s === null ? null : p.kat > 1 ? `${p.kat} × ${s}` : s;
}
/** Parçalar: aynı türde ardışık olanlarda tür bir kez ("1d8+4 + 1d6 delici"). */
function parcalar(list: Parca[], ad: (p: Parca) => string): string {
  return list.map((p, i) => { const z = zar(p) ?? sayi(p.kat * p.ort); const a = ad(p); return a && (i + 1 >= list.length || ad(list[i + 1] as Parca) !== a) ? `${z} ${a}` : z; }).join(' + ');
}
const zarli = (list: Parca[]): boolean => list.some((p) => p.sayi > 0 && zar(p) !== null);

/** Hasar, can ve koşullu ek ("8d6 ateş", "ort. 28", "+3d6 koşullu"). `adli`: koşullu ekin adı da yazılır. */
export function sayiMetinleri(o: MenuOzet, adli = false): string[] {
  const out: string[] = [];
  const ekle = (list: Parca[], ad: (p: Parca) => string) => {
    if (!list.length) return;
    out.push(parcalar(list, ad));
    if (zarli(list)) out.push(M().ort(sayi(ortalama(list))));
  };
  ekle(o.hasar, (p) => tur(p.tur));
  ekle(o.can, () => M().can);
  ekle(o.geciciCan, () => M().gecici);
  for (const p of o.kosullu) out.push(M().kosullu(`+${zar(p) ?? sayi(p.kat * p.ort)}`, adli ? p.etiket : undefined));
  if (o.herTur && o.hasar.length) out.push(M().herTur);
  return out;
}
export const isabetMetni = (o: MenuOzet): string[] => (o.isabet !== undefined ? [M().isabet(isaretli(o.isabet))] : []);
const dcMetni = (o: MenuOzet): string[] => (o.dc ? [M().dc(o.dc.yetenek.toUpperCase(), o.dc.dc)] : []);
const birlestir = (list: string[]): string => list.filter(Boolean).join(' · ');

/** Bir metnin ilk cümlesi (kısa satır; tamamı ipucunda). */
export const ilkCumle = (s: string): string => (/^.*?[.!?](?=\s|$)/s.exec(s.trim())?.[0] ?? s.trim()).replace(/\.$/, '');

export interface SatirMetni { kisa: string; /** İpucu ve ekran okuyucu: kısaltılmamış hâli. */ tam: string }

/** Büyü satırının özeti (seçilen slotla). Hasarı ya da iyileştirmesi yoksa verdiği durum ve ne yaptığı. */
export function buyuSatiri(state: BattleState, actorId: string, sp: Spell, slot: Partial<Extract<Command, { type: 'cast_spell' }>> = {}, choice?: string | null): SatirMetni {
  const o = buyuOzeti(state, actorId, sp, slot, choice);
  const a = spellAreaAt(state, sp);
  const alan = a ? [M().alan(a.sizeFt, t().log.shapeName[a.shape] ?? a.shape)] : [];
  const sayilar = o ? sayiMetinleri(o) : [];
  const son = o ? [...dcMetni(o), ...isabetMetni(o)] : [];
  const acik = describeTr('buyu', sp.id) ?? '';
  if (sayilar.length) { const m = birlestir([...sayilar, ...alan, ...son, ...(o?.durumlar ?? [])]); return { kisa: m, tam: acik ? `${m}. ${acik}` : m }; }
  const m = birlestir([...(o?.durumlar ?? []), ...alan, ...son]);
  return { kisa: birlestir([m, ...(o?.durumlar.length ? [] : [ilkCumle(acik)])]), tam: birlestir([m, acik]) };
}

/** Silah ve canavar saldırısı satırı: isabet, zar + tür, ortalama, menzil, DC, durum, en sonda koşullu ek (adıyla). */
export const saldiriMetni = (o: MenuOzet | null, menzil: string): string => (!o ? menzil
  : birlestir([...isabetMetni(o), ...sayiMetinleri({ ...o, kosullu: [] }), menzil, ...dcMetni(o), ...o.durumlar, ...sayiMetinleri({ ...o, hasar: [], can: [], geciciCan: [] }, true)]));
/** Güç ve eşya satırı; `ara` (dolduğu dinlenme) sayıların hemen ardında, dar ekranda görünür kalsın. */
export const gucMetni = (o: MenuOzet | null, ara = ''): string => (o ? birlestir([...sayiMetinleri(o), ara, ...isabetMetni(o), ...(o.hasar.length || o.durumlar.length ? dcMetni(o) : []), ...o.durumlar]) : ara);

// --- Hak ---

/** "2/3"; toplam bilinmiyorsa "2 kaldı"; yer tutucu değerde "sınırsız". */
export const hakMetni = (h: Hak): string => (sinirsiz(h) ? M().sinirsiz : h.toplam !== undefined ? `${h.kalan}/${h.toplam}` : M().kaldi(h.kalan));
/** Beşe kadar olan hakta dolu/boş noktalar (süs; sayı hep yanında). */
export const noktalar = (h: Hak): string => (h.toplam !== undefined && h.toplam <= 5 ? '●'.repeat(h.kalan) + '○'.repeat(h.toplam - h.kalan) : '');

/** Sekmenin hak satırları: `metin` görünen, `tam` ekran okuyucuya. Cantrip'te "sınırsız". */
export function sekmeMetni(c: Combatant, seviye: number): { metin: string; tam: string } {
  if (seviye === 0) return { metin: M().sinirsiz, tam: M().sinirsiz };
  const l = sekmeHaklari(c, seviye).map((h) => {
    const ad = h.tur === 'pact' ? M().pact(h.seviye !== seviye ? h.seviye : undefined) : h.tur === 'arcanum' ? M().arcanum : '';
    return { metin: [ad, noktalar(h), hakMetni(h)].filter(Boolean).join(' '), tam: [ad, M().hakTam(hakMetni(h))].filter(Boolean).join(' ') };
  });
  return { metin: l.map((x) => x.metin).join(' · '), tam: l.map((x) => x.tam).join(', ') };
}
/** Slotsuz kullanım: "bedava 1/1", eşyada "yük 3/7"; yoksa boş. */
export function slotsuzMetni(c: Combatant, sp: Spell): string {
  if (sp.level > 0 && c.atWill?.[sp.name]) return M().bedava(M().sinirsiz);
  const h = slotsuzHak(c, sp);
  return !h ? '' : h.esya ? M().yuk(hakMetni(h), h.bedel) : M().bedava(hakMetni(h));
}
/** Gücün hakkı ("2/3") ve ne zaman dolduğu ("kısa dinlenme +1, uzun hepsi"). */
export function kaynakMetni(c: Combatant, id: string): { hak: string; dolum: string } {
  const h = kaynakHaki(c, id);
  const d = sinirsiz(h) ? null : dolum(c, id);
  return { hak: hakMetni(h), dolum: d ? M().dolum(d.kisa, d.uzun) : '' };
}
