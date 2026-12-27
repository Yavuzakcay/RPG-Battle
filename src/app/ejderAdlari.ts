/**
 * Görev EJDER-ADLARI: taş ejderhaların görünen adı değişti (Yavru -tiny → -dust, Genç -nair → -shard, Yetişkin -nite → -lith,
 * Kadim -zar → -tain; kimlikler aynı). Eski kayıtta yazılı ad okunurken yeni ada çevrilir; yalnız görünen ad, kural ve kayıt sürümü
 * aynı. EJDERHA-AD-YENILE'den önceki adlar (kimliğin büyük harflisi, kısa süre -zard) da tanınır. Yaprak modül.
 */
const HATLAR: Record<string, readonly [string, string, string, string]> = {
  Alpha: ['alphlet', 'alphyr', 'alphadrake', 'alphawyrm'],
  Omega: ['omeglet', 'omegyr', 'omegadrake', 'omegawyrm'],
  Delta: ['deltlet', 'deltyr', 'deltadrake', 'deltawyrm'],
  Sigma: ['sigmlet', 'sigmyr', 'sigmadrake', 'sigmawyrm'],
  Gamma: ['gamlet', 'gammyr', 'gammadrake', 'gammawyrm'],
};
const YENI = ['dust', 'shard', 'lith', 'tain'] as const;
const ESKI = [['tiny'], ['nair'], ['nite'], ['zar', 'zard']] as const;

/** Eski ad → kimlik ve yeni ad. */
const ADLAR = new Map<string, { id: string; yeni: string }>(Object.entries(HATLAR).flatMap(([hat, idler]) => idler.flatMap((id, i) =>
  [`${id[0]!.toUpperCase()}${id.slice(1)}`, ...ESKI[i]!.map((e) => hat + e)].map((eski) => [eski, { id, yeni: hat + YENI[i]! }] as const))));
/** Savaşçının `casterTag`'i adın küçük harflisi (eski kimlikler küçük harfli olduğu için yalnız EJDERHA-AD-YENILE adları). */
for (const [eski, { id, yeni }] of [...ADLAR]) if (eski.toLowerCase() !== id) ADLAR.set(eski.toLowerCase(), { id, yeni: yeni.toLowerCase() });
/** Ad bütün sözcük olarak (ardından harf gelmez); öncesine bakılmaz, JSON metnindeki `\n` kaçışından sonra da bulunur. */
const DESEN = new RegExp(`(${[...ADLAR.keys()].join('|')})(?!\\p{L})`, 'gu');
const cevir = (metin: string, olur: (eski: string) => boolean): string => metin.replace(DESEN, (eski) => (olur(eski) ? ADLAR.get(eski)!.yeni : eski));

/** Eski ejderha adı, ardında yalnız sıra numarası ya da parantezli ek varsa ("Alphazar 2") yeni adıyla; `id` verilirse yalnız o kimliğin adı. */
export function yeniEjderAdi(ad: string, id?: string | null): string {
  const kok = /^(\p{L}+)(?: \d+)?(?: \(.*\))?$/u.exec(ad)?.[1], a = kok ? ADLAR.get(kok) : undefined;
  return a && (id === undefined || id === a.id) ? a.yeni + ad.slice(kok!.length) : ad;
}

/**
 * Kayıtlı savaşın metni: bu savaştaki taş ejderhaların eski adı her yerde (savaşçı, günlük metinleri, etkiler) yeni adıyla. Adı bir
 * oyuncu karakteri ya da başka bir yaratık da taşıyorsa o ada dokunulmaz.
 */
export function ejderAdlariniYenile(metin: string): string {
  if (metin.search(DESEN) < 0) return metin;
  const ejder = new Set<string>(), baskasi = new Set<string>();
  const gez = (x: unknown): void => {
    if (!x || typeof x !== 'object') return;
    const c = x as { name?: unknown; side?: unknown; monsterId?: unknown };
    if (typeof c.name === 'string' && typeof c.side === 'string') for (const [eski] of c.name.matchAll(DESEN)) (ADLAR.get(eski)!.id === c.monsterId ? ejder : baskasi).add(eski);
    for (const v of Object.values(x)) gez(v);
  };
  gez(JSON.parse(metin));
  return cevir(metin, (eski) => { const ad = eski[0]!.toUpperCase() + eski.slice(1); return ejder.has(ad) && !baskasi.has(ad); });
}
