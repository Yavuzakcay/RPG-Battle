/**
 * Görev GEM-DEX (kural sürümü değişmedi; yalnız Dungeondex kartı): taş ejderha hatlarının imza güçleri kartta ayrı bölüm.
 * Değerler motorun kullandığı veriden (`gem-imza.json` `gemSpec`/`gemLineOf`, `gem-tam2.json` `GEM2`, `dalis.json` `dalisSpec`),
 * güncel kurallarla; sayılar taban değer, savaşta evre ayarı (`gem-tam3.json`) uygulanır (kartta not).
 */
import { gemImzaName, gemLineOf, gemSpec, type GemLine } from '../battle/gemImzaCore';
import { GEM2, gemHatOf } from '../battle/gemTam2Core';
import { dalisSpec } from '../battle/dalisCore';
import { t } from '../i18n';
import type { DexRow } from './catalog';

/** Güncel kurallar: bütün sürüm kapıları "en az N" olduğundan en yüksek sürüm güncel kuralı verir. */
const SON = { kuralSurumu: 1_000_000 };

/** Savaştaki 💎 satırının metni (arayüz dili). */
export function gemLineText(g: GemLine): string {
  const G = t().battle.drawer.gemImza;
  return g.hat === 'omegaSig' ? G.omegaSig : g.hat === 'omegaDerin' ? G.omegaDerin(g.ft, g.zorunlu, g.tekTur) : g.hat === 'sigma' ? G.sigma(g.pct, g.gizli, g.prizma)
    : g.hat === 'delta' ? G.delta(g.ft, g.yariFt, g.zar, g.dc) : G.gamma(g.shield, g.aura, g.recharge);
}

/** Omega derin kazı hızı (ft; yoksa null): Dungeondex hız satırı. */
export const gemBurrowFt = (monsterId: string): number | null => {
  const s = gemSpec(SON, { monsterId });
  return s?.hat === 'omega' && s.kazi === 'derin' ? s.kazmaFt ?? null : null;
};

/** Taş ejderha kartının imza bölümü (yoksa null). */
export function gemDexSection(monsterId: string, lang: 'tr' | 'en'): { title: string; rows: DexRow[] } | null {
  const h = gemHatOf(monsterId);
  if (!h) return null;
  const K = t().dex.kat.gem;
  const rows: DexRow[] = [];
  const line = gemLineOf(SON, { monsterId });
  if (line) {
    const n = gemImzaName(line.hat === 'omegaSig' || line.hat === 'omegaDerin' ? 'omega' : line.hat);
    rows.push({ name: n[lang], tag: K.bonus, text: { ui: gemLineText(line) } });
  }
  if (h.hat === 'gamma') rows.push({ name: 'Frozen Dread', tag: K.pasif, text: { ui: K.korku(GEM2.korku.menzilFt[h.evre] ?? 0) } });
  if (h.hat === 'delta') rows.push({ name: 'Storm Veil', tag: K.pasif, text: { ui: K.ortu(GEM2.ortu.yaricapFt[h.evre] ?? 0, GEM2.ortu.algiCeza) } });
  if (h.hat === 'omega') {
    const boyut = GEM2.yut.boyut[h.evre];
    const zar = GEM2.yut.zar[h.evre];
    if (boyut && zar) rows.push({ name: 'Swallow', tag: K.ek, text: { ui: K.yut(t().dex.size[boyut] ?? boyut, zar, Math.round(GEM2.yut.kusmaOran * 100)) } });
  }
  const d = dalisSpec(SON, { monsterId });
  if (d) rows.push({ name: K.dalisAd, tag: K.bonus, text: { ui: K.dalis(d.dc, d.yakalamaDurumu ?? null, !!d.zorunluDalis) } });
  if (!rows.length) return null;
  rows.push({ name: K.notAd, text: { ui: K.not } });
  return { title: K.title, rows };
}
