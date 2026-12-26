/**
 * Görev YOLDAS-DUDUK: hangi düdük hangi yaratığı çağırır, seviye şartı ve Game Master izni (saf). Ekran, motor ve yapay zekâ aynı
 * işlevi (`cagriEngeli`) sorar; canavar verisi çağıranın işidir (`YaratikBilgisi`).
 */
import data from '../../data/duduk.json';
import { DUDUKLER, izinBos, type DudukDurumu, type YoldasIzni } from './duduk';
import { gemYoldasOf, HATLAR } from './gemYoldas';

const EJDER = data.ejder as Record<string, string[]>;
/** Ejderhanın evresi: 0 yavru, 1 genç, 2 yetişkin, 3 kadim. */
export const EVRE_SEVIYE: readonly number[] = data.evreSeviye;
export const CAGRI_MENZIL_FT = data.menzilFt;
export const EJDER_RENKLERI = Object.keys(EJDER);

/** Yaratığın çağrı için gereken bilgisi: CR ve genel düdüklerin sayacağı türü (hayvan/füzyon; ejderha ve özel yaratıkta null). */
export interface YaratikBilgisi { id: string; cr: number; genel: 'hayvan' | 'fuzyon' | null }

/** SRD ejderhasının rengi ve evresi. */
export function ejderOf(id: string): { renk: string; evre: number } | undefined {
  for (const [renk, l] of Object.entries(EJDER)) { const evre = l.indexOf(id); if (evre >= 0) return { renk, evre }; }
  return undefined;
}
export const crSayi = (cr: string): number => { const [a, b] = cr.split('/').map(Number); return b ? (a as number) / b : (a as number); };

/** Özel düdüğün çağırabildiği yaratıklar (evre sırasıyla; genel düdükte boş: liste canavar verisinden). */
export function ozelYaratiklar(duduk: string): string[] {
  const d = DUDUKLER[duduk];
  if (!d) return [];
  return d.tur === 'tek' ? [d.canavar as string] : d.tur === 'tas' ? HATLAR[d.hat as keyof typeof HATLAR] ?? [] : d.tur === 'ejder' ? (d.renkler ?? []).flatMap((r) => EJDER[r] ?? []) : [];
}
/** Yaratık bu düdüğün türünden mi (CR ve seviye ayrı sorulur). */
export const dudukTanir = (duduk: string, y: Pick<YaratikBilgisi, 'id' | 'genel'>): boolean => (DUDUKLER[duduk]?.tur === 'genel' ? y.genel !== null : ozelYaratiklar(duduk).includes(y.id));

/** Yaratığın istediği sahip seviyesi (hayvan ve füzyonda 0). */
export function gerekenSeviye(id: string): number {
  const evre = gemYoldasOf(id)?.evre ?? ejderOf(id)?.evre;
  if (evre !== undefined) return EVRE_SEVIYE[evre] as number;
  return Object.values(DUDUKLER).some((d) => d.canavar === id) ? data.tekSeviye : 0;
}

/** Taş ejderha düdüğünü taşımanın (dinlenme ve zafer gücü) evresi: sahibin seviyesinin yettiği en büyük evre, yoksa −1. */
export function tasinanEvre(hat: string, c: Pick<CagiranBilgisi, 'dudukler' | 'seviye' | 'muaf'>): { evre: number; duduk: string } {
  const duduk = c.dudukler.find((d) => DUDUKLER[d]?.hat === hat);
  if (!duduk) return { evre: -1, duduk: '' };
  return { duduk, evre: ozelYaratiklar(duduk).reduce((e, id, i) => (c.seviye >= (EVRE_SEVIYE[i] as number) || c.muaf?.includes(id) ? i : e), -1) };
}

/** Game Master bu yaratığı verdi mi (tek tek, hattıyla, rengiyle ya da "bütün hayvanlar ve füzyonlar" ile). */
export function izinli(izin: YoldasIzni | undefined, y: Pick<YaratikBilgisi, 'id' | 'genel'>): boolean {
  if (izinBos(izin)) return false;
  const i = izin as YoldasIzni, hat = gemYoldasOf(y.id)?.hat, renk = ejderOf(y.id)?.renk;
  return (!!i.hepsi && y.genel !== null) || !!i.canavarlar?.includes(y.id) || (!!hat && !!i.hatlar?.includes(hat)) || (!!renk && !!i.renkler?.includes(renk));
}

/** Çağıranın durumu. `izin`: Game Master'lı oyunda izin kaydı (boş nesne: hiç izin yok); alan yoksa izin aranmaz (Akın, Game Master'sız savaş). */
export interface CagiranBilgisi {
  dudukler: readonly string[];
  seviye: number;
  izin?: YoldasIzni;
  /** Game Master bu savaşta seviye şartını kaldırdı. */
  seviyesiz?: boolean;
  /** Eski kayıttan gelen, seviye şartı aranmayan yaratıklar. */
  muaf?: readonly string[];
  durum?: Record<string, DudukDurumu>;
}
export type CagriEngeli =
  | { kod: 'duduk' }
  | { kod: 'tur' }
  | { kod: 'izin' }
  | { kod: 'cr'; crEnCok: string }
  | { kod: 'seviye'; seviye: number }
  | { kod: 'dustu' };

/** Bu düdükle bu yaratık çağrılabilir mi; çağrılamıyorsa ilk neden. Yer, eylem ve "savaşta bir kez" savaşın işidir. */
export function cagriEngeli(c: CagiranBilgisi, duduk: string, y: YaratikBilgisi): CagriEngeli | null {
  const d = DUDUKLER[duduk];
  if (!d || !c.dudukler.includes(duduk)) return { kod: 'duduk' };
  if (!dudukTanir(duduk, y)) return { kod: 'tur' };
  if (c.izin && !izinli(c.izin, y)) return { kod: 'izin' };
  if (d.crEnCok !== undefined && y.cr > crSayi(d.crEnCok)) return { kod: 'cr', crEnCok: d.crEnCok };
  const seviye = gerekenSeviye(y.id);
  if (seviye > c.seviye && !c.seviyesiz && !c.muaf?.includes(y.id)) return { kod: 'seviye', seviye };
  if (c.durum?.[duduk]?.dustu) return { kod: 'dustu' };
  return null;
}
/** Bu CR'ye yeten en mütevazı genel düdük. */
export const yetenDuduk = (cr: number): string => Object.entries(DUDUKLER).find(([, d]) => d.tur === 'genel' && (d.crEnCok === undefined || cr <= crSayi(d.crEnCok)))![0];
/** Özel yaratığın düdüğü (hayvan ve füzyonda undefined). */
export const yaratiginDudugu = (id: string): string | undefined => Object.keys(DUDUKLER).find((d) => ozelYaratiklar(d).includes(id));
