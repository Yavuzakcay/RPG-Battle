/**
 * Görev METIN-SON kilit testi: oyuncunun okuduğu hiçbir yazıda görev adı, sürüm numarası ya da dosya adı yok. Taranan: arayüz metinleri
 * (TR ve EN), verideki iki dilli yazılar (Game Master kural paneli, ev kuralları, Serüven anahtarları, haritalar…), açıklamalar, eşya
 * yazıları, motorun metinleri. Kartlar ayrıca `dungeondex/kartIzi.test.ts`'te.
 */
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { izBul, KODLAR } from '../data/gelistiriciIzi';
import { motorMetinleri, taranir } from '../ui/motorMetinTara';

const oku = (f: string): string => readFileSync(f, 'utf8');
/** Klasördeki dosyalar (alt klasörlerle), `re`ye uyanlar. */
const ara = (dir: string, re: RegExp): string[] => (readdirSync(dir, { recursive: true }) as string[]).map((f) => `${dir}/${f.replace(/\\/g, '/')}`).filter((f) => re.test(f)).sort();
/** Geliştirici ekranları (Ayarlar ▸ Geliştirici'den açılan durum sayfası, düğüm aracı) ve oda kodu örneği. */
const IZINLI = [/GOREV\.md/, /seruven\.json/, /ABCD-EFGH/];
const kirli = (l: Array<[string, string]>): string[] => l.flatMap(([yer, s]) => { const ne = IZINLI.some((re) => re.test(s)) ? null : izBul(s, KODLAR); return ne ? [`${yer} (${ne}): ${s.slice(0, 200)}`] : []; });

/** Kaynak dosyadaki bütün yazılar (içe aktarma yolları hariç). */
function yazilar(dosya: string): Array<[string, string]> {
  const sf = ts.createSourceFile(dosya, oku(dosya), ts.ScriptTarget.ESNext, true), out: Array<[string, string]> = [];
  const gez = (n: ts.Node): void => {
    if (ts.isImportDeclaration(n) || ts.isTypeNode(n) || (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword)) return;
    if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) out.push([`${dosya}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`, n.text]);
    ts.forEachChild(n, gez);
  };
  gez(sf);
  return out;
}
/** JSON'daki yazılar; `sec`: yalnız bu anahtarların altındakiler. */
function veri(dosya: string, sec: RegExp | null): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const gez = (v: unknown, yer: string, al: boolean): void => {
    if (typeof v === 'string') { if (al) out.push([`${dosya} ${yer}`, v]); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (!k.startsWith('_') && !/^not$|Not$|_$/.test(k)) gez(x, `${yer}.${k}`, al || !!sec?.test(k));
  };
  gez(JSON.parse(oku(dosya)), '', !sec);
  return out;
}

describe('METIN-SON kilit: oyuncu yazılarında geliştirici izi yok', () => {
  it('ölçüt: eski yazılar yakalanır, oyun yazıları yakalanmaz', () => {
    for (const s of ['(U1a süzülme kuralı: zorlu zemin)', 'girişi çalışır (Kuyruk K53)', 'fireFog (Queue 18b surface interaction)', '(data/moral.json; kural sürümü 20)', '(ft; rule version 9)', 'Yere yatma komutu 101+ savaşta.',
      '(K47; zamana göre)', 'Normal’den güçlü (K59: +5 puan)', 'Görev WIZARD']) expect(izBul(s, KODLAR), s).not.toBeNull();
    for (const s of ['STR 15 ve AC 17+', 'Sv.3 Mühür Taşı', 'Görevler', 'Görev: Kapıyı tut', 'uygulama sürümü', '2d6 + 3 kesici', 'L7 yuvası', 'SRD 5.2.1', 'CR 1/4', '+1 AC', '100+ GP değerinde']) expect(izBul(s, KODLAR), s).toBeNull();
  });
  it('arayüz metinleri (TR, EN)', () => {
    const l = ['strings.ts', 'strings.tr2.ts', 'strings.en.ts'].flatMap((f) => yazilar(`src/i18n/${f}`));
    expect(l.length).toBeGreaterThan(8000);
    expect(kirli(l)).toEqual([]);
  });
  it('verideki iki dilli yazılar, açıklamalar, eşya yazıları', () => {
    const iki = [...ara('data', /^data\/((harita|yolculuk)\/)?[^/]+\.json$/), ...ara('harita', /^harita\/(?!belgeler|_ortak)[^/]+\/(izgara\/)?[^/]+\.json$/)].flatMap((f) => veri(f, /^(tr|en)$/));
    const tam = ara('data', /^data\/(aciklamalar|neden-metinleri|katalog-en|buyu-betimleme)[^/]*\.json$/).flatMap((f) => veri(f, null));
    const esya = ara('data', /^data\/items[^/]*\.json$/).flatMap((f) => veri(f, /^(name|text|metin|ozet|oyuncuNotu|riskler|kimlerKullanamaz|uyumKosulu)$/));
    expect(iki.length).toBeGreaterThan(3000);
    expect(kirli([...iki, ...tam, ...esya])).toEqual([]);
  });
  it('motorun metinleri', () => {
    const src = Object.fromEntries(['src/battle', 'src/rules', 'src/map', 'src/journey'].flatMap((d) => ara(d, /\.ts$/)).filter(taranir).map((f) => [f, oku(f)]));
    const l = motorMetinleri(src).map((m): [string, string] => [`${m.dosya}:${m.satir}`, m.metin]);
    expect(l.length).toBeGreaterThan(1500);
    expect(kirli(l)).toEqual([]);
  });
});
