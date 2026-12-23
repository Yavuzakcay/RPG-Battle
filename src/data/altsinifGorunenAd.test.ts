/**
 * Alt sınıfın oyuncuya görünen adı tek yerden gelir: alt sınıf kaydının `name.tr` / `name.en`'i (`icerik/ek-*.json`).
 * Oyuncu metinlerinde (arayüz, Dungeondex, Game Master paneli, paket metni) görünen adı farklı olan SRD alt sınıf adı
 * ("Champion" → Gladyatör / Gladiator) alt sınıf adı olarak geçmez. İzinli ifadeler `data/altsinif-ad-istisna.json`.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import srd from '../../data/srd/subclasses.json';
import cfg from '../../data/altsinif-ad-istisna.json';
import kural from '../../data/kural-kontrol.json';
import sinif from '../../data/prospektus/sinif-ozellik.json';
import { classes } from '.';
import { setLang, t } from '../i18n';

type Lang = 'tr' | 'en';
type Hit = { yer: string; text: string };
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8')) as unknown;
const jsonIn = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.json') && !cfg.haric.includes(f)).map((f) => `${dir}/${f}`);
const PACKS = readdirSync('icerik').filter((f) => /^ek-.*\.json$/.test(f)).map((f) => `icerik/${f}`);
// Denge ve sahne verisi oyuncuya gösterilmez; SRD'nin kendi kayıtları (`data/srd/`) kaynak.
const FILES = [...jsonIn('data'), ...jsonIn('data/prospektus'), ...PACKS].filter((f) => !/\/sim-/.test(f));

/** Kimlik → görünen ad (paket kaydı). */
const shown = new Map(PACKS.flatMap((f) => (read(f) as { subclasses?: Array<{ id: string; name: Record<Lang, string> }> }).subclasses ?? []).map((s) => [s.id, s.name]));
const SRD = srd.subclasses.map((s) => ({ id: s.id, srd: s.name, name: shown.get(s.id)! }));

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const word = (s: string, flags = 'gu') => new RegExp(`(?<![\\p{L}\\p{N}])(?:${s})(?![\\p{L}\\p{N}])`, flags);
const CLASS_NAMES = classes.map((c) => esc(c.name)).join('|');
const patterns = (lang: Lang) => SRD.flatMap(({ id, srd: full, name }) => {
  const kisa = (cfg.kisa as Record<string, string[]>)[id]!.map(esc).join('|');
  return [
    ...(name[lang] === full ? [] : [word(esc(full), 'u')]),
    word(`(?:${kisa}) (?:\\d{1,2}|${CLASS_NAMES}|alt sınıf[\\p{L}]*|subclass)`, 'u'),
  ];
});
const PATTERNS = { tr: patterns('tr'), en: patterns('en') };
const strip = (lang: Lang) => word([...cfg.istisna.map((x) => x.ifade), ...SRD.map((s) => s.name[lang])].sort((a, b) => b.length - a.length).map(esc).join('|'));
const STRIP = { tr: strip('tr'), en: strip('en') };

/** Metinde alt sınıf adı olarak geçen SRD adı var mı? Önce izinli ifadeler ve görünen adlar çıkarılır. */
export function srdSubclassName(text: string, lang: Lang): string | undefined {
  const rest = text.replace(/’/g, "'").replace(STRIP[lang], '·');
  for (const re of PATTERNS[lang]) { const m = re.exec(rest); if (m) return m[0]; }
  return undefined;
}

/** `tr`/`en` alanları kendi dilinde; dilsiz cümleler (en az dört sözcük) Türkçe harfe göre. Notlar (`_…`) ve adlar atlanır. */
function walk(x: unknown, yer: string, out: Hit[], lang?: Lang): void {
  if (typeof x === 'function') { walk(String(x), yer, out, lang); return; }
  if (typeof x === 'string') {
    if (!lang && x.trim().split(/\s+/).length < 4) return;
    const bad = srdSubclassName(x, lang ?? (/[çğıöşüÇĞİÖŞÜ]/.test(x) ? 'tr' : 'en'));
    if (bad) out.push({ yer, text: `"${bad}" ← ${x.slice(0, 160)}` });
    return;
  }
  if (Array.isArray(x)) { x.forEach((v, i) => walk(v, `${yer}[${i}]`, out, lang)); return; }
  if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!k.startsWith('_')) walk(v, `${yer}.${k}`, out, k === 'tr' || k === 'en' ? k : lang);
}

describe('alt sınıfın görünen adı', () => {
  it('on iki SRD alt sınıfının kaydı ve kısa adı var', () => {
    expect(SRD).toHaveLength(12);
    for (const s of SRD) expect([s.id, !!s.name?.tr, !!s.name?.en, !!(cfg.kisa as Record<string, string[]>)[s.id]]).toEqual([s.id, true, true, true]);
  });

  it('denetim adı yakalar, izinli ifadeyi ve görünen adı geçer', () => {
    expect(srdSubclassName('Örnek alt sınıf: Champion.', 'tr')).toBe('Champion');
    expect(srdSubclassName("SRD'de örnek alt sınıf Hunter.", 'tr')).toBe('Hunter');
    expect(srdSubclassName('Supreme Sneak (Thief 9: gizli kalır)', 'tr')).toBe('Thief');
    expect(srdSubclassName('Wholeness of Body (Open Hand 6: heal)', 'en')).toBe('Open Hand 6');
    expect(srdSubclassName('Mindless Rage (Berserker 6)', 'en')).toBe('Berserker 6');
    expect(srdSubclassName('Example subclass: Evoker.', 'en')).toBe('Evoker');
    for (const s of SRD) for (const lang of ['tr', 'en'] as const) expect(srdSubclassName(`(${s.name[lang]} 6: …)`, lang)).toBeUndefined();
    for (const x of cfg.istisna) for (const lang of ['tr', 'en'] as const) expect(srdSubclassName(x.ifade, lang)).toBeUndefined();
  });

  it('veri ve paket metinlerinde SRD alt sınıf adı geçmez (TR ve EN)', () => {
    const out: Hit[] = [];
    for (const f of FILES) walk(read(f), f, out, /-tr(-canavar)?\.json$/.test(f) || f.includes('/prospektus/') ? 'tr' : /-en(-canavar)?\.json$/.test(f) ? 'en' : undefined);
    expect(out).toEqual([]);
  });

  it('arayüz metinlerinde SRD alt sınıf adı geçmez (TR ve EN)', () => {
    for (const lang of ['tr', 'en'] as const) {
      setLang(lang);
      try { const out: Hit[] = []; walk(t(), `strings.${lang}`, out, lang); expect(out).toEqual([]); } finally { setLang('tr'); }
    }
  });

  it('adı söyleyen metinler kayıttaki adı yazar (sınıf prospektüsü, Game Master anahtarları)', () => {
    const lines = Object.values(sinif.kayitlar as Record<string, { ne?: string; nasil?: string }>).flatMap((k) => [k.ne, k.nasil]).flatMap((x) => /Örnek alt sınıf: (.+)\.$/.exec(x ?? '')?.[1] ?? []);
    expect(lines.sort()).toEqual(SRD.map((s) => s.name.tr).sort());
    const rules = kural.rules as unknown as Record<string, Record<Lang, string>>;
    for (const [key, id] of [['mindlessRageClear', 'path-of-the-berserker'], ['wholenessOfBody', 'warrior-of-the-open-hand'], ['supremeSneak', 'thief'], ['naturesWard', 'circle-of-the-land'], ['heroicWarrior', 'champion']] as const)
      for (const lang of ['tr', 'en'] as const) expect(rules[key]![lang]).toContain(`(${shown.get(id)![lang]} `);
  });
});
