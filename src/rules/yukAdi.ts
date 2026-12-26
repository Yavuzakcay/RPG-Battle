/**
 * Görev METIN-DUZELT PR D: karakterde kalan eşya yükünün okunur adı (`item:<eşya>`, `pk-esya-<eşya>-<havuz>`). Yük sınıf kaynağı
 * olmadığından kartta ham kimliği yazıyordu. Ad eşyanın adıdır; birden çok havuzu olan eşyada yükü harcayan güç de yazılır
 * ("Robe of the Blindspot: Zihin Perdesi"). Tembel parça (`sockets.ts` ile gelir, `socketHook.ts` üzerinden okunur). Saf.
 */
import { items, type Item } from '../data';

type Ilkel = Record<string, unknown>;
interface Grup { ad?: string; ilkeller: Ilkel[] }
/** Eşyanın bütün katmanlarındaki güçler (taban ve `s<N>`; adsız katmanda ad yok). */
function gruplar(it: Item): Grup[] {
  const paket = (it.paket ?? {}) as Record<string, unknown>;
  const katman = (v: unknown): Grup[] => {
    const k = (Array.isArray(v) ? { ilkeller: v } : v ?? {}) as { ilkeller?: Ilkel[]; ozellikler?: Grup[] };
    return [...(k.ilkeller ? [{ ilkeller: k.ilkeller }] : []), ...(k.ozellikler ?? [])];
  };
  return Object.entries(paket).filter(([k]) => k === 'ilkeller' || /^s\d+$/.test(k)).flatMap(([, v]) => katman(v));
}
const havuzu = (p: Ilkel): string[] => ['kaynak', 'yenile', 'ekKaynak'].flatMap((k) => { const r = p[k] as { id?: string } | undefined; return r && typeof r.id === 'string' ? [r.id] : []; });

export function yukAdi(id: string): string | undefined {
  const [on, kalan] = id.startsWith('item:') ? ['item:', id.slice(5)] : id.startsWith('pk-esya-') ? ['pk-esya-', id.slice(8)] : ['', ''];
  // Eşya kimliği de havuz kimliği de tire taşır: en uzun eşleşen eşya.
  const it = on && items.filter((i) => kalan === i.id || (on !== 'item:' && kalan.startsWith(`${i.id}-`))).sort((a, b) => b.id.length - a.id.length)[0];
  if (!it) {
    // Evreli ailenin yükü aile anahtarlı: evrenin adı bilinmez, gücün adı yazılır.
    const g = items.filter((i) => i.aile && kalan.startsWith(`${i.aile}-`)).flatMap((i) => gruplar(i).filter((x) => x.ilkeller.some((p) => p.tur === 'kaynak' && kalan === `${i.aile}-${p.id as string}`)))[0];
    return g?.ad?.replace(/ \([^)]*\)$/, '');
  }
  const gr = gruplar(it);
  const havuzlar = new Set([...gr.flatMap((g) => g.ilkeller).filter((p) => p.tur === 'kaynak').map((p) => p.id as string), ...(it.spells?.length ? ['item:'] : [])]);
  if (on === 'item:' || havuzlar.size < 2) return it.name;
  const havuz = kalan.slice(it.id.length + 1);
  const harcayan = gr.flatMap((g) => g.ilkeller.filter((p) => p.tur !== 'kaynak' && havuzu(p).includes(havuz)).map((p) => (p.ad as string | undefined) ?? g.ad)).find((x) => !!x);
  // Güç başlığındaki bedel yazılmaz ("Gök İvmesi (1 yük, uzun dinlenme)").
  return harcayan ? `${it.name}: ${harcayan.replace(/ \([^)]*\)$/, '')}` : it.name;
}
