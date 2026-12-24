/**
 * Görev ODA-8f-2: oyuncunun `kendime` notları (yalnız bu cihaz; hiç gönderilmez). `rpg-battle-notlarim`
 * (`{ surum: 1, kampanyalar: { <kampanyaId>: Not[] } }`), en çok {@link KENDI_KAMPANYA_AZAMI} kampanya (en eski düşer).
 * Game Master'ın `kendime` notları kampanyasında durur; burası yalnız oyuncu cihazı.
 */
import { jsonOku, yaz as depoyaYaz, yerelDepo, type Depo } from '../app/depo';
import { kampanyaIdMi } from '../room/masa/kampanya';
import { notlarNormal, notSil, notYaz, type Not, type NotGirdisi, type NotRedNedeni } from '../room/masa/notlar';

export const NOTLARIM_KEY = 'rpg-battle-notlarim';
export const KENDI_KAMPANYA_AZAMI = 20;

function oku(d: Depo | null): Record<string, Not[]> {
  const v = jsonOku<{ kampanyalar?: unknown }>(NOTLARIM_KEY, d);
  const k = v?.kampanyalar && typeof v.kampanyalar === 'object' ? v.kampanyalar as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(k).filter(([id]) => kampanyaIdMi(id)).map(([id, l]) => [id, notlarNormal(l)]));
}

function yaz(all: Record<string, Not[]>, kid: string, d: Depo | null): void {
  // Son değişen kampanya sona; sınır aşılınca baştakiler düşer.
  const { [kid]: bu, ...kalan } = all;
  const sirali = Object.entries(kalan).slice(-(KENDI_KAMPANYA_AZAMI - 1));
  const out = Object.fromEntries([...sirali, ...(bu?.length ? [[kid, bu] as const] : [])]);
  depoyaYaz(NOTLARIM_KEY, JSON.stringify({ surum: 1, kampanyalar: out }), d);
}

export const kendiNotlarim = (kid: string | null, d: Depo | null = yerelDepo()): Not[] => (kid ? oku(d)[kid] ?? [] : []);

export function kendiNotYaz(kid: string, girdi: NotGirdisi, ad: string, d: Depo | null = yerelDepo()): NotRedNedeni | null {
  const all = oku(d);
  const r = notYaz(all[kid] ?? [], { ...girdi, gorunurluk: 'kendime' }, { oyuncuId: null, ad, gm: true }, new Date().toISOString(), `k${Date.now().toString(36)}-${(all[kid]?.length ?? 0).toString(36)}`);
  if ('hata' in r) return r.hata;
  yaz({ ...all, [kid]: r.notlar }, kid, d);
  return null;
}

export function kendiNotSil(kid: string, id: string, d: Depo | null = yerelDepo()): void {
  const all = oku(d);
  const r = notSil(all[kid] ?? [], id, { oyuncuId: null, ad: '', gm: true });
  if (!('hata' in r)) yaz({ ...all, [kid]: r.notlar }, kid, d);
}
