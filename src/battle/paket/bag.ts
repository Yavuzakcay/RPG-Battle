/**
 * Görev P0: ek paket alt sınıfının savaşçıya gömülen verisi (`Combatant.paket`). Karakter oluşturulurken alt sınıf
 * kaydından kopyalanır: seviyeye göre kazanılmış özelliklerin ilkelleri ve paketin çağrı yaratıkları. Savaş durumu
 * (ve `battle_started` olayı) veriyi taşıdığından paket sonradan silinse de kayıt/replay aynı çalışır. Saf.
 */
import { yukSahibi } from '../../rules/esyaYuk';
import { BOSS_ESYA113_VERSION } from '../bossEsya113Surum';
import { YZ114_VERSION } from '../yz114Surum';
import { YZ119_VERSION } from '../yz119Surum';
import { KANCA122_VERSION } from '../kanca122Surum';
import { getProgression, items } from '../../data';
import { findSubclass } from '../../rules/subclasses';
import { ILKELLER, kullanimKaynak, paketKaynakId } from '../../content/ilkelSema';
import { KATALOG110_VERSION } from '../katalog110Surum';
import { TEMIZLIK_VERSION } from '../temizlikSurum';
import { YAKINDA_VERSION } from '../yakindaSurum';
import { BUMERANG_VERSION } from '../bumerangSurum';
import { SILAH_AILE_VERSION } from '../silahAileSurum';
import { ESYA180_VERSION } from '../esya180Surum';
import { KATALOG_GUC_VERSION } from '../katalogGucSurum';
import type { CharacterSheet } from '../../rules/stats';

export type Ilkel = Record<string, unknown> & { tur: string };
export interface PaketOzellik {
  /** `<alt sınıf>/<özellik>`. */
  key: string;
  ad: string;
  ilkeller: Ilkel[];
  /**
   * PAKET-DUZELT-155: özelliğin alt sınıfı (çoklu sınıfta birleşen torbada `$lvl` bu alt sınıfın sınıf seviyesiyle; savaş başında
   * `paket/paket155.ts` çözer). Eşya özelliğinde yok.
   */
  altSinif?: string;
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
    .map((f) => ({ key: `${sub.id}/${f.id}`, ad: f.name.tr || f.name.en, altSinif: sub.id, ilkeller: (f.ilkeller ?? []).filter((p) => !!ILKELLER[p.tur as string])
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
  /** KANCA-122: eşyanın bağlı silahı (`undefined` bağlanmayan tür, `null` uygun silah yok); özelliğe `silah` olarak yazılır. */ bind: (itemName: string) => string | null | undefined = () => undefined,
  /**
   * Görev YAKINDA-SIFIR Tur 5 (136+): Mühür Taşının yuvası (`undefined` yuvasız eşya). Tılsım dışı yuvada taban ilkeller yüklenmez;
   * `s136.ozellikler[].yuva` yalnız aynı yuvada.
   */ slotOf: (itemName: string) => 'silah' | 'zirh' | 'tilsim' | undefined = () => undefined): { bag: PaketBag; resources: Record<string, number> } | undefined {
  const ozellikler: PaketOzellik[] = [];
  const yaratiklar: Record<string, Record<string, unknown>> = {};
  const kaynaklar: Record<string, string> = {};
  const resources: Record<string, number> = {};
  for (const n of names) {
    const it = items.find((i) => i.name === n) as ({ id: string; name: string; paket?: { ilkeller?: Ilkel[]; yaratiklar?: Array<Record<string, unknown>>; s110?: { ilkeller: Ilkel[] };
      s113?: { ilkeller?: Ilkel[]; ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[] }> }; s114?: { ilkeller?: Ilkel[] }; s119?: { ilkeller?: Ilkel[] }; s122?: { ilkeller?: Ilkel[] };
      s136?: { ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[]; bag?: 'yok' | 'silahsiz'; /** Tur 5 */ yuva?: 'silah' | 'zirh' | 'tilsim' }> };
      /** Görev TEMIZLIK-DND D (137): aynı kimlikli s136 özelliğinin yerine geçer. */
      s137?: { ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[]; bag?: 'yok' | 'silahsiz'; yuva?: 'silah' | 'zirh' | 'tilsim' }> };
      /** Görev HARIS-ESYA (180): aynı kimlikli gücün yerine geçer (Shadowstep Cloak: varış loş, parlakta yük harcanmaz). */
      s180?: { ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[]; bag?: 'yok' | 'silahsiz'; yuva?: 'silah' | 'zirh' | 'tilsim' }> };
      /** Görev BUMERANG PR 1 (147): bumerang eşyalarının gücü (s136 biçimi; 146 ve altında yüklenmez, eşya taban silah gibi). */
      s147?: { ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[]; bag?: 'yok' | 'silahsiz'; yuva?: 'silah' | 'zirh' | 'tilsim' }> };
      /** Görev SILAH-AILELERI (154): sınıf silahı ailesinin gücü (s136 biçimi; 153 ve altında yüklenmez, eşya taban silah + bonus gibi). */
      s154?: { ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[]; bag?: 'yok' | 'silahsiz'; yuva?: 'silah' | 'zirh' | 'tilsim' }> } } } | undefined);
    // GECE-KATALOG-KALAN (kural sürümü 110): katalog kanca listesinin 2. turu `paket.s110` (109 ve altında yüklenmez).
    // Görev BOSS-ESYA-KANCA (113): `paket.s113` (ilkeller eşyanın özelliğine; `ozellikler` ayrı düğmeli özellikler, kaynaklar ortak).
    const s113 = ruleVersion >= BOSS_ESYA113_VERSION ? it?.paket?.s113 : undefined;
    // Görev YZ-DUZELT (114): `paket.s114` (Kör Nokta Cübbesi Yüzyıllık Nöbet).
    const s114 = ruleVersion >= YZ114_VERSION ? it?.paket?.s114?.ilkeller ?? [] : [];
    // Görev MORA-GUC-BAGLA B4 (119): `paket.s119` (Filakteri Sarkacı Korku Beslemesi).
    const s119 = ruleVersion >= YZ119_VERSION ? it?.paket?.s119?.ilkeller ?? [] : [];
    // Görev KANCA-122 D (122): `paket.s122` (KESIM-VE-EKLEME silahlarının A alanlarıyla bağlanan güçleri; 121 ve altında yüklenmez).
    const s122 = ruleVersion >= KANCA122_VERSION ? it?.paket?.s122?.ilkeller ?? [] : [];
    // Tur 5 (136+): yuvaya takılı taşın taban ilkelleri yalnız tılsım yuvasında.
    const slot = ruleVersion >= YAKINDA_VERSION && it ? slotOf(it.name) : undefined;
    const baseOn = slot === undefined || slot === 'tilsim';
    const all = !baseOn ? [] : [...(it?.paket?.ilkeller ?? []), ...(ruleVersion >= KATALOG110_VERSION ? it?.paket?.s110?.ilkeller ?? [] : []), ...(s113?.ilkeller ?? []), ...s114, ...s119, ...s122];
    // Görev YAKINDA-SIFIR (136): katalog eşya güçleri `paket.s136.ozellikler` (güç başına ayrı özellik; kaynak kimlikleri eşyaya
    // öneklenir, yük `pk-esya-<eşya>-<id>` dinlenmede `itemCharges.ts` kuralıyla). 135 ve altında yüklenmez.
    // Görev TEMIZLIK-DND D (137): `paket.s137` aynı kimlikli s136 gücünün yerine geçer (alan/hedefleme düzeltmeleri; 136 ve altı aynen).
    const s137 = ruleVersion >= TEMIZLIK_VERSION ? it?.paket?.s137?.ozellikler ?? [] : [];
    const s180 = ruleVersion >= ESYA180_VERSION ? it?.paket?.s180?.ozellikler ?? [] : [];
    const s136 = (ruleVersion >= YAKINDA_VERSION ? it?.paket?.s136?.ozellikler ?? [] : []).map((o) => s180.find((x) => x.id === o.id) ?? s137.find((x) => x.id === o.id) ?? o)
      .concat(ruleVersion >= BUMERANG_VERSION ? it?.paket?.s147?.ozellikler ?? [] : [])
      .concat(ruleVersion >= SILAH_AILE_VERSION ? it?.paket?.s154?.ozellikler ?? [] : [])
      .filter((o) => !o.yuva || o.yuva === (slot ?? 'tilsim'));
    if (!it || (!all.length && !s113?.ozellikler?.length && !s136.length)) continue;
    const ref = (id: string) => `${it.id}-${id}`;
    for (const y of it.paket?.yaratiklar ?? []) yaratiklar[ref(y.id as string)] = { ...y, id: ref(y.id as string) };
    const ilkeller = all.filter((p) => !!ILKELLER[p.tur]).map((p) => {
      const q: Ilkel = { ...p };
      if (typeof q.yaratik === 'string') q.yaratik = ref(q.yaratik);
      if (Array.isArray(q.rastgele)) q.rastgele = (q.rastgele as string[]).map(ref);
      if (q.tur === 'kaynak' && typeof q.id === 'string') {
        const key = `pk-esya-${yukSahibi(it)}-${q.id}`;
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
        if (p.tur === 'kaynak' && typeof p.id === 'string') { const key = `pk-esya-${yukSahibi(it)}-${p.id}`; kaynaklar[p.id] = key; resources[key] = typeof p.sayi === 'number' ? p.sayi : 1; }
        return { ...p };
      });
      ozellikler.push({ key: `esya:${it.id}/${o.id}`, ad: o.ad, ilkeller: list, ...bound });
    }
    // Yalnız s136'da tanımlı kaynaklar öneklenir; başka katmanın kaynağına (taban `paket.ilkeller`) başvuru olduğu gibi kalır.
    const own136 = new Set(s136.flatMap((o) => o.ilkeller.filter((p) => p.tur === 'kaynak' && typeof p.id === 'string').map((p) => p.id as string)));
    for (const o of s136) {
      const g = (id: string) => (own136.has(id) ? `${it.id}.${id}` : id);
      const list = o.ilkeller.filter((p) => !!ILKELLER[p.tur]).map((p) => {
        const q: Ilkel = { ...p };
        // KATALOG-GUC (218 verisi): silahın kendisi bağlı mı (`bagliBuSilah` → `bagliSilah:<silah>`).
        const katman = q.s218 as { kosul?: string[] } | undefined;
        if (katman?.kosul?.includes('bagliBuSilah')) q.s218 = { ...katman, kosul: katman.kosul.map((x) => (x === 'bagliBuSilah' ? `bagliSilah:${bound.silah ?? ''}` : x)) };
        // 218'in yeni kaynağı daha eski savaşçıya yazılmaz.
        if (q.tur === 'kaynak' && typeof q.id === 'string' && !(typeof q.surumMin === 'number' && q.surumMin >= KATALOG_GUC_VERSION && ruleVersion < q.surumMin)) {
          const key = `pk-esya-${yukSahibi(it)}-${q.id}`;
          kaynaklar[g(q.id)] = key;
          // Depo kaynağı (`yenilenme: depo`) savaş başında boş; olaylarla dolar (`kaynakYenile`), karaktere yazılmaz.
          resources[key] = q.yenilenme === 'depo' ? 0 : typeof q.sayi === 'number' ? q.sayi : 1;
          q.id = g(q.id);
        }
        const k = q.kaynak as { id?: string } | undefined;
        if (k && typeof k.id === 'string') q.kaynak = { ...k, id: g(k.id) };
        // Tur 5: diğer kaynak başvuruları da (buyuVer `bedava`, gucDeposu `depo`, tepki `depoyaEkle`).
        for (const f of ['yenile', 'bedava', 'depo', 'depoyaEkle'] as const) {
          const y = q[f] as { id?: string } | undefined;
          if (y && typeof y === 'object' && typeof y.id === 'string') q[f] = { ...y, id: g(y.id) };
        }
        if (typeof q.yaratik === 'string') q.yaratik = ref(q.yaratik);
        return q;
      });
      // Silah bağı: `bag: yok` bağsız (her saldırı/büyü), `silahsiz` yalnız Unarmed Strike (silahsız eşyada da: eldiven); yoksa eşyanın silahı.
      const bag136 = o.bag === 'yok' ? {} : o.bag === 'silahsiz' ? { silah: 'unarmed-strike' } : bound;
      if (list.length) ozellikler.push({ key: `esya:${it.id}/${o.id}`, ad: o.ad, ilkeller: list, ...bag136 });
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

/**
 * Görev YAKINDA-SIFIR (136): eşya güçlerinin savaşçı kurulumunda yazılan sabit ekleri: büyü DC'si ve büyü saldırısı (`buyuGucu`).
 * Yalnız koşulsuz pasif ilkeller; çağıran 136+ savaşta uygular (`create.ts`). Beceri bonusu ve avantajı (`beceriBonusu`) süren etkiyle
 * (`paket/core.ts` `passiveBody`: koşullu ve koşulsuz aynı yoldan).
 */
export function itemStat136(bag: PaketBag | undefined): { dc: number; atk: number; offhand: boolean } {
  const out = { dc: 0, atk: 0, offhand: false };
  for (const f of bag?.ozellikler ?? []) for (const p of f.ilkeller) {
    if (p.kosul || (p.tetik !== undefined && p.tetik !== 'pasif')) continue;
    if (p.tur === 'buyuGucu' && p.yalnizMenzilli !== true) { out.dc += typeof p.dcBonusu === 'number' ? p.dcBonusu : 0; out.atk += typeof p.saldiriBonusu === 'number' ? p.saldiriBonusu : 0; }
    // Tur 4: yan el saldırısına yetenek değiştiricisi (İkiz El Eldivenleri; savaşçı kurulurken seçeneğe yazılır).
    if (p.tur === 'zarEtkisi' && p.yanElDegistirici === true) out.offhand = true;
  }
  return out;
}

/** Görev YAKINDA-SIFIR (136): eşya güçlerinin verdiği büyüler (`buyuVer.buyular`), bilinenlerde olmayanlar. */
export function itemSpells136(bag: PaketBag | undefined, known: readonly string[]): string[] {
  const out: string[] = [];
  for (const f of bag?.ozellikler ?? []) for (const p of f.ilkeller) {
    if (p.tur !== 'buyuVer' || !Array.isArray(p.buyular)) continue;
    for (const n of p.buyular as string[]) if (!known.includes(n) && !out.includes(n)) out.push(n);
  }
  return out;
}

/**
 * Görev YAKINDA-SIFIR (136): eşya silahının özellik değişimi (`silahOzelligi`): yetenek seçimi, hasar türü, Heavy yok, erişim;
 * kilit turu: hasar zarı (tek el / iki el), ustalık, Light, Two-Handed, menzil (katalog silahının taban silahtan farkı).
 */
export interface WeaponProps136 { yetenek?: string; hasarTuru?: string; agirYok?: boolean; erisimFt?: number; zar?: string; zarIkiEl?: string;
  ustalik?: string; /** KATALOG-GUC (218 verisi): vuruşta bu ustalıklardan biri seçilir. */ ustalikSec?: string[]; hafif?: boolean; ikiEl?: boolean; menzil?: [number, number] }
export function weaponProps136(bag: PaketBag | undefined): Array<{ silah: string | null | undefined; props: WeaponProps136 }> {
  const out: Array<{ silah: string | null | undefined; props: WeaponProps136 }> = [];
  for (const f of bag?.ozellikler ?? []) for (const p of f.ilkeller) {
    if (p.tur !== 'silahOzelligi') continue;
    out.push({ silah: f.silah, props: { ...(typeof p.yetenek === 'string' ? { yetenek: p.yetenek } : {}), ...(typeof p.hasarTuru === 'string' ? { hasarTuru: p.hasarTuru } : {}),
      ...(p.agirYok === true ? { agirYok: true } : {}), ...(typeof p.erisimFt === 'number' ? { erisimFt: p.erisimFt } : {}),
      ...(typeof p.zar === 'string' ? { zar: p.zar } : {}), ...(typeof p.zarIkiEl === 'string' ? { zarIkiEl: p.zarIkiEl } : {}),
      ...(typeof p.ustalik === 'string' ? { ustalik: p.ustalik } : {}), ...(Array.isArray(p.ustalikSec) ? { ustalikSec: p.ustalikSec as string[] } : {}), ...(p.hafif === true ? { hafif: true } : {}), ...(p.ikiEl === true ? { ikiEl: true } : {}),
      ...(Array.isArray(p.menzil) && p.menzil.length === 2 ? { menzil: [Number(p.menzil[0]), Number(p.menzil[1])] as [number, number] } : {}) } });
  }
  return out;
}

/** Görev BUMERANG PR 1 (147): eşya gücünün bumerang kuralı (`bumerang` ilkeli) bağlı silahıyla. */
export function bumerangProps(bag: PaketBag | undefined): Array<{ silah: string | null | undefined; bekleme: number }> {
  const out: Array<{ silah: string | null | undefined; bekleme: number }> = [];
  for (const f of bag?.ozellikler ?? []) for (const p of f.ilkeller) {
    if (p.tur !== 'bumerang') continue;
    out.push({ silah: f.silah, bekleme: typeof p.bekleme === 'number' ? p.bekleme : 1 });
  }
  return out;
}
