/**
 * Görev P0: ek paket alt sınıfının savaşçıya gömülen verisi (`Combatant.paket`). Karakter oluşturulurken alt sınıf
 * kaydından kopyalanır: seviyeye göre kazanılmış özelliklerin ilkelleri ve paketin çağrı yaratıkları. Savaş durumu
 * (ve `battle_started` olayı) veriyi taşıdığından paket sonradan silinse de kayıt/replay aynı çalışır. Saf.
 */
import { BOSS_ESYA113_VERSION } from '../bossEsya113Surum';
import { YZ114_VERSION } from '../yz114Surum';
import { YZ119_VERSION } from '../yz119Surum';
import { KANCA122_VERSION } from '../kanca122Surum';
import { getProgression, items } from '../../data';
import { findSubclass } from '../../rules/subclasses';
import { ILKELLER, kullanimKaynak, paketKaynakId } from '../../content/ilkelSema';
import { KATALOG110_VERSION } from '../katalog110Surum';
import type { CharacterSheet } from '../../rules/stats';

export type Ilkel = Record<string, unknown> & { tur: string };
export interface PaketOzellik {
  /** `<alt sınıf>/<özellik>`. */
  key: string;
  ad: string;
  ilkeller: Ilkel[];
  /**
   * KANCA-122 (A1b): eşya özelliğinin bağlı olduğu silah (KARAR104 bağı, `rules/itemBinding.ts`): silah kimliği, `null` uygun silah yok;
   * yoksa (alt sınıf ya da silaha bağlanmayan eşya) süzgeç yok. 122+ savaşta isabet ilkelleri yalnız bu silahla (`featWeaponOk`).
   */
  silah?: string | null;
}
export interface PaketBag {
  altSinif: string;
  ozellikler: PaketOzellik[];
  /** Paket yaratıkları (kimlik → tanım). */
  yaratiklar?: Record<string, Record<string, unknown>>;
  /** Yerel kaynak kimliği → sınıf kaynakları anahtarı (`pk-<alt sınıf>-<id>`). */
  kaynaklar?: Record<string, string>;
  /** Karakter zırhsız (koşul `zirhsiz`). */
  zirhsiz?: boolean;
  /** Görev P7: savaş başındaki kaynak değerleri (`kaynakYenile` üst sınırı; `withPaket` yazar). */
  kaynakBas?: Record<string, number>;
  /** Kuyruk P11: savaş kural sürümü 42+ (durumsuz okuyan yollar için; `damageExpr`). */
  v42?: boolean;
  /** Kuyruk P12: savaş kural sürümü 43+ (durumsuz okuyan yollar: havuz zarı patlaması). */
  v43?: boolean;
}

/** Kuyruk P12: rastgele listenin seçimleri (boşlar ve yinelenenler düşer). */
export const wishPickKey = (featureKey: string, n: number): string => `${featureKey}/dilek${n}`;
export function wishPicks(choices: Record<string, string> | undefined, featureKey: string, count: number): string[] {
  const out: string[] = [];
  for (let n = 1; n <= count; n++) { const v = choices?.[wishPickKey(featureKey, n)]; if (v && !out.includes(v)) out.push(v); }
  return out;
}

/** Karakterin paket verisi (ilkelli özelliği yoksa undefined). */
export function paketBag(sheet: Pick<CharacterSheet, 'classId' | 'subclassId' | 'level' | 'armorName'> & Partial<Pick<CharacterSheet, 'featureChoices'>>): PaketBag | undefined {
  const sub = findSubclass(sheet.classId, sheet.subclassId);
  if (!sub?.pack) return undefined;
  const at = getProgression(sheet.classId).subclassLevel ?? 3;
  if (sheet.level < at) return undefined;
  const ozellikler = sub.features.filter((f) => Math.max(f.level, at) <= sheet.level && f.ilkeller?.length)
    .map((f) => ({ key: `${sub.id}/${f.id}`, ad: f.name.tr || f.name.en, ilkeller: (f.ilkeller ?? []).filter((p) => !!ILKELLER[p.tur as string])
      // Kuyruk P12: rastgele büyü listesi: oluşturucuda seçilen büyüler (`featureChoices["<özellik>/dilek<n>"]`) ilkele gömülür.
      .map((p) => (p.tur === 'buyuVer' && p.rastgeleListe ? { ...p, secilenler: wishPicks(sheet.featureChoices, `${sheet.classId}/${sub.id}:${f.id}`, (p.rastgeleListe as { sayi?: number }).sayi ?? 8) } : p)) as Ilkel[] }))
    .filter((f) => f.ilkeller.length > 0);
  if (!ozellikler.length) return undefined;
  const kaynaklar: Record<string, string> = {};
  for (const f of sub.features) for (const p of f.ilkeller ?? []) {
    if (p.tur === 'kaynak' && typeof p.id === 'string') kaynaklar[p.id] = paketKaynakId(sub.id, p.id);
    // Kuyruk U1a: `ucus.kullanim` örtük kaynağı.
    const k = kullanimKaynak(p);
    if (k) kaynaklar[k.id] = paketKaynakId(sub.id, k.id);
  }
  const refs = new Set(ozellikler.flatMap((f) => f.ilkeller.filter((p) => p.tur === 'cagir').map((p) => p.yaratik as string)));
  const yaratiklar = Object.fromEntries((sub.yaratiklar ?? []).filter((y) => refs.has(y.id as string)).map((y) => [y.id as string, y]));
  return {
    altSinif: sub.id, ozellikler,
    ...(Object.keys(yaratiklar).length ? { yaratiklar } : {}),
    ...(Object.keys(kaynaklar).length ? { kaynaklar } : {}),
    ...(sheet.armorName === 'Zırhsız' || !sheet.armorName ? { zirhsiz: true } : {}),
  };
}

/**
 * Görev P7: eşya kancaları. Eşyanın `paket` verisi (ilkeller + yaratıklar; ör. Staff of the Python → `cagir`, Scimitar of
 * Speed → `ekSaldiri`) savaşçının paketine eklenir. Özellik anahtarı `esya:<eşya>`, yaratık ve kaynak kimlikleri eşya
 * kimliğiyle öneklenir (çakışmaz); kaynaklar sınıf tablosunda değil, savaşçıda başlar (her savaş dolu; dinlenme takibi yok).
 */
export function itemBag(names: string[], /** GECE-KATALOG-KALAN: savaşın kural sürümü (110+ `paket.s110` ilkelleri eklenir). */ ruleVersion = 0,
  /** KANCA-122: eşyanın bağlı silahı (`undefined` bağlanmayan tür, `null` uygun silah yok); özelliğe `silah` olarak yazılır. */ bind: (itemName: string) => string | null | undefined = () => undefined): { bag: PaketBag; resources: Record<string, number> } | undefined {
  const ozellikler: PaketOzellik[] = [];
  const yaratiklar: Record<string, Record<string, unknown>> = {};
  const kaynaklar: Record<string, string> = {};
  const resources: Record<string, number> = {};
  for (const n of names) {
    const it = items.find((i) => i.name === n) as ({ id: string; name: string; paket?: { ilkeller?: Ilkel[]; yaratiklar?: Array<Record<string, unknown>>; s110?: { ilkeller: Ilkel[] };
      s113?: { ilkeller?: Ilkel[]; ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[] }> }; s114?: { ilkeller?: Ilkel[] }; s119?: { ilkeller?: Ilkel[] }; s122?: { ilkeller?: Ilkel[] } } } | undefined);
    // GECE-KATALOG-KALAN (kural sürümü 110): katalog kanca listesinin 2. turu `paket.s110` (109 ve altında yüklenmez).
    // Görev BOSS-ESYA-KANCA (113): `paket.s113` (ilkeller eşyanın özelliğine; `ozellikler` ayrı düğmeli özellikler, kaynaklar ortak).
    const s113 = ruleVersion >= BOSS_ESYA113_VERSION ? it?.paket?.s113 : undefined;
    // Görev YZ-DUZELT (114): `paket.s114` (Kör Nokta Cübbesi Yüzyıllık Nöbet).
    const s114 = ruleVersion >= YZ114_VERSION ? it?.paket?.s114?.ilkeller ?? [] : [];
    // Görev MORA-GUC-BAGLA B4 (119): `paket.s119` (Filakteri Sarkacı Korku Beslemesi).
    const s119 = ruleVersion >= YZ119_VERSION ? it?.paket?.s119?.ilkeller ?? [] : [];
    // Görev KANCA-122 D (122): `paket.s122` (KESIM-VE-EKLEME silahlarının A alanlarıyla bağlanan güçleri; 121 ve altında yüklenmez).
    const s122 = ruleVersion >= KANCA122_VERSION ? it?.paket?.s122?.ilkeller ?? [] : [];
    const all = [...(it?.paket?.ilkeller ?? []), ...(ruleVersion >= KATALOG110_VERSION ? it?.paket?.s110?.ilkeller ?? [] : []), ...(s113?.ilkeller ?? []), ...s114, ...s119, ...s122];
    if (!it || (!all.length && !s113?.ozellikler?.length)) continue;
    const ref = (id: string) => `${it.id}-${id}`;
    for (const y of it.paket?.yaratiklar ?? []) yaratiklar[ref(y.id as string)] = { ...y, id: ref(y.id as string) };
    const ilkeller = all.filter((p) => !!ILKELLER[p.tur]).map((p) => {
      const q: Ilkel = { ...p };
      if (typeof q.yaratik === 'string') q.yaratik = ref(q.yaratik);
      if (Array.isArray(q.rastgele)) q.rastgele = (q.rastgele as string[]).map(ref);
      if (q.tur === 'kaynak' && typeof q.id === 'string') {
        const key = `pk-esya-${it.id}-${q.id}`;
        kaynaklar[q.id] = key;
        resources[key] = typeof q.sayi === 'number' ? q.sayi : 1;
      }
      return q;
    });
    // KANCA-122: bağ yalnız 122+ savaşta yazılır (121 ve altında savaşçı kopyası, kayıt ve replay birebir eski).
    const silah = ruleVersion >= KANCA122_VERSION ? bind(it.name) : undefined;
    const bound = silah !== undefined ? { silah } : {};
    if (ilkeller.length) ozellikler.push({ key: `esya:${it.id}`, ad: it.name, ilkeller, ...bound });
    for (const o of s113?.ozellikler ?? []) {
      const list = o.ilkeller.filter((p) => !!ILKELLER[p.tur]).map((p) => {
        if (p.tur === 'kaynak' && typeof p.id === 'string') { const key = `pk-esya-${it.id}-${p.id}`; kaynaklar[p.id] = key; resources[key] = typeof p.sayi === 'number' ? p.sayi : 1; }
        return { ...p };
      });
      ozellikler.push({ key: `esya:${it.id}/${o.id}`, ad: o.ad, ilkeller: list, ...bound });
    }
  }
  if (!ozellikler.length) return undefined;
  return { bag: { altSinif: 'esya', ozellikler, ...(Object.keys(yaratiklar).length ? { yaratiklar } : {}), ...(Object.keys(kaynaklar).length ? { kaynaklar } : {}) }, resources };
}

/** İki paketi birleştirir (alt sınıf + eşya). */
export function mergeBags(a: PaketBag | undefined, b: PaketBag): PaketBag {
  if (!a) return b;
  return { ...a, ozellikler: [...a.ozellikler, ...b.ozellikler], yaratiklar: { ...a.yaratiklar, ...b.yaratiklar }, kaynaklar: { ...a.kaynaklar, ...b.kaynaklar } };
}
