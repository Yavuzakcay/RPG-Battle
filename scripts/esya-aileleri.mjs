#!/usr/bin/env node
/**
 * Görev SILAH-AILELERI (PR 3a; harita/belgeler/BUMERANG-PLAN.md §5.1): yuvalı silah ailelerinin üreticisi. Tek kaynak
 * `data/esya-aileleri.json` (elle). İdempotent: her çalıştırma aile satırlarını silip yeniden yazar, ikinci çalıştırma dosyaları
 * değiştirmez.
 *
 * Yazdıkları:
 * - data/items-katalog.json: aile eşyaları (kimlik `<aile>-l<evre>`, `aile`, `evre`, `uyumSinif`, `bonus.weapon`, `paket.s154`),
 *   10 İlkel Element Taşı (`primal-elemental-stone-<tür>`), Çatlak/Uyanmış taşlarda "Silah yuvasında" satırı;
 * - data/esya-silah-bagi.json: aile eşyası → taban silah;
 * - data/yuva-kurallari.json: `konak.aile` (aile → `true` silah / `"zirh"`) ve İlkel taş kayıtları;
 * - data/yerlesim.json: dükkân satırları (L7 dükkânda yok, plan §9 karar 6);
 * - data/bosslar-muhur.json: Sv.3 Mühür Ruhlarına `ganimetEk` (İlkel taş);
 * - data/esya-ikonsuz-izin.json: ikonu henüz kesilmemiş aile eşyaları ve İlkel taşlar (grup `silah-aileleri-154`).
 *
 * Biçim korunur: sayılar kaynak metinleriyle (`6.0`), girinti ve satır sonu her dosyanın kendi biçimi.
 * Kullanım: node scripts/esya-aileleri.mjs [--kuru]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KURU = process.argv.includes('--kuru');
const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const yol = (p) => path.join(kok, p);
const oku = (p) => fs.readFileSync(yol(p), 'utf8');
/** Sayıların kaynak metnini koruyan okuma (`6.0` → `6.0`). */
const coz = (s) => JSON.parse(s, (_k, v, c) => (typeof v === 'number' && c && c.source !== String(v) ? JSON.rawJSON(c.source) : v));
const degisen = [];
function yaz(p, metin) {
  if (oku(p) === metin) return;
  degisen.push(p);
  if (!KURU) fs.writeFileSync(yol(p), metin);
}

const A = JSON.parse(oku('data/esya-aileleri.json'));
const SURUM = A.surum;
const EL = A.elementler;
const evreKimlik = (aile, n) => `${aile}-l${n}`;
const ilkelKimlik = (tur) => `primal-elemental-stone-${tur}`;
const TURLER = Object.keys(EL);
const SV = { 1: 'Sv.1', 2: 'Sv.2', 3: 'Sv.3' };
const zarIki = (z) => z.replace(/^(\d+)d/, (_m, n) => `${Number(n) * 2}d`);

/** Taşın "Silah yuvasında" satırı (kademe 1/2/3). */
function silahYuvasiSatiri(kademe, tur) {
  const z = A.tasHasari[String(kademe)];
  const turTr = EL[tur].tr.toLocaleLowerCase('tr');
  const evre = kademe === 1 ? 'L3 ve üstü' : kademe === 2 ? 'L5 ve üstü' : 'L7';
  const turda = A.tasTurdaBir.includes(kademe);
  const savunma = kademe === 1 ? 'zırhtaki −3 azaltma' : kademe === 2 ? 'zırhtaki direnç ve +1d4' : 'zırhtaki koruma';
  return {
    ad: 'Silah yuvasında',
    metin: `Sınıf silahı ailesinin ${evre} evresindeki element yuvasına takılabilir. Silah yuvasında ${savunma} işlemez; bunun yerine o silahın ${turda ? 'isabetine turda bir kez' : 'her isabetine'} +${z} ${turTr} hasarı ekler (kritikte ${zarIki(z)}). Büyü silahında (Asa, Göz Madalyonu, Yelpaze, Pakt Kılıcı, Uçan Kılıç) silahın kendi hasarı da ${turTr} türüne döner.`,
    durum: 'calisir',
    not: `SILAH-AILELERI (kural sürümü ${SURUM}): aile yuvası src/rules/sockets.ts, ek hasar bağlı silahın isabet eki (create.ts withSockets).`,
  };
}

// ——— Aile eşyaları ———
const SILAHLAR = JSON.parse(oku('data/weapons.json'));
const SILAH_ADI = Object.fromEntries((Array.isArray(SILAHLAR) ? SILAHLAR : SILAHLAR.weapons).map((w) => [w.id, w.name]));
// METIN-DUZELT PR B: sınıfında Weapon Mastery olmayan ailede kart, yazan ustalığın ne zaman işlediğini söyler (SRD sınıf tablosundan).
const USTALIKLI = new Set(JSON.parse(oku('data/srd/progression.json')).classes.filter((c) => JSON.stringify(c.rows).includes('weapon-mastery')).map((c) => c.id));
/** Ailenin sınıfları ([kimlik, ad]); çoğunda bir tane (`sinif`), ortak ailede `siniflar`. */
const siniflar = (f) => f.siniflar ?? [[f.sinif, f.sinifAd]];
const liste = (l, bag) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${bag} ${l[l.length - 1]}`);
const ustalikNotu = (f) => { const l = siniflar(f).filter(([id]) => !USTALIKLI.has(id)).map(([, ad]) => ad); return l.length ? ` Bu ustalık yalnız Weapon Mastery özelliği olan karakterde işler; ${liste(l, 've')} sınıfında o özellik yoktur (çoklu sınıfla gelir).` : ''; };
function aileEsyalari(f) {
  const adlar = siniflar(f).map(([, ad]) => ad), kim = liste(adlar, 'ya da'), biri = adlar.length > 1 ? 'bu sınıflardan biri yeter' : `${kim} sınıfı yeter`;
  return A.evreler.map((e) => {
    const ad = f.evreler[e.evre - 1];
    const id = evreKimlik(f.id, e.evre);
    const bonus = e.bonus;
    const taban = SILAH_ADI[f.taban] ?? f.taban;
    const ozellikler = [{
      ad: 'Silah',
      metin: `${f.turMetni ?? `Taban ${taban}`}: ${[f.hasar, f.silahOzellikleri.join(', '), f.menzil ? `menzil ${f.menzil}` : ''].filter(Boolean).join('; ')}; ustalığı ${f.ustalik}.${ustalikNotu(f)}${bonus ? ` Saldırı ve hasar zarlarına +${bonus} (yalnız bu silahla).` : ''}`,
      durum: 'calisir',
      not: `SILAH-AILELERI (kural sürümü ${SURUM}): taban silah \`${f.taban}\` (data/esya-silah-bagi.json)${bonus ? ', büyülü bonus `bonus.weapon`' : ''}.`,
    }];
    if (f.guc) ozellikler.push({ ad: f.guc.ad, metin: f.guc.metin, durum: 'calisir', not: f.guc.not });
    if (e.yuva > 0) {
      const izin = e.yuva === 1 ? 'Sv.1 (Çatlak Element Taşı)' : e.yuva === 2 ? 'Sv.1 ya da Sv.2 (Çatlak/Uyanmış Element Taşı)' : 'Sv.1, Sv.2 ya da Sv.3 (İlkel Element Taşı)';
      ozellikler.push({
        ad: 'Element yuvası',
        metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${izin}. Taş bu silahın isabetine kendi türünden ek hasar verir: Sv.1 +${A.tasHasari['1']}, Sv.2 +${A.tasHasari['2']}, Sv.3 +${A.tasHasari['3']} (turda bir kez); kritikte zarlar iki katına çıkar. Taşın zırhtaki savunma etkisi silah yuvasında işlemez.${f.buyuSilahi ? ' Taş takılıyken silahın kendi hasarı da taşın türüne döner.' : ''}`,
        durum: 'calisir',
        not: `SILAH-AILELERI (kural sürümü ${SURUM}): aile konağı (yuva anahtarı \`${f.id}\`, kademe evreden), src/rules/sockets.ts.`,
      });
    }
    ozellikler.push({
      ad: 'Sınıf uyumu',
      metin: `Yalnız ${kim} uyumlanabilir (çoklu sınıfta ${biri})${f.uyumKosulMetni ? `; ${f.uyumKosulMetni}` : ''}. Koşul karşılanmazsa eşyanın hiçbir etkisi uygulanmaz.`,
      durum: 'calisir',
      not: 'SILAH-AILELERI: `Item.uyumSinif` (src/rules/stats.ts activeItemNames).',
    });
    const katalog = {
      ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'silah', yuva: f.yuvaMetni, uyumKosulu: adlar.join(', '), fiyatGp: e.fiyatGp,
      taban: f.taban, ...(f.tabanFarki ? { tabanFarki: f.tabanFarki } : {}), hasar: f.hasar, ustalik: f.ustalik, silahOzellikleri: f.silahOzellikleri,
      ...(f.menzil ? { menzil: f.menzil } : {}), ...(bonus ? { bonus: `+${bonus}` } : {}),
      ozet: `${f.ozet} Evre ${e.evre}/7${ad.kol ? ` (${ad.kol} kanat)` : ''}.`,
      ozellikler,
      riskler: `${f.riskler ? `${f.riskler} ` : ''}Uyum gerektirir (en çok 3 uyumlu eşya).`,
      kimlerKullanamaz: `${kim} sınıfı olmayan karakter uyumlanamaz.${f.yetkinlikMetni ? ` ${f.yetkinlikMetni}` : ''}`,
    };
    const paket = f.ilkeller?.length ? { [`s${SURUM}`]: { ozellikler: [{ id: 'o1', ad: f.guc?.ad ?? ad.en, ilkeller: f.ilkeller }] } } : undefined;
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: true, text: f.ozet, weight: f.agirlik, effects: {},
      ...(bonus ? { bonus: { weapon: bonus } } : {}),
      aile: f.id, evre: e.evre, uyumSinif: siniflar(f).map(([id]) => id), ...(f.altSinif ? { uyumAltSinif: f.altSinif } : {}), ...(f.uyumKosul ? { uyumKosul: f.uyumKosul } : {}),
      katalog, ...(paket ? { paket } : {}),
    };
  });
}

// ——— Kalkan ailesi (Görev ALT-SINIF-ESYA) ———
/** Taşın "Kalkan yuvasında" satırı. */
function kalkanYuvasiSatiri(kademe, tur) {
  const turTr = EL[tur].tr.toLocaleLowerCase('tr');
  const [evre, etki] = kademe === 1 ? ['L3 ve üstü', `aldığın her ${turTr} hasarı 3 azalır`] : kademe === 2 ? ['L5 ve üstü', `${turTr} hasarına direnç kazanırsın ve turda ilk silah isabetin +1d4 ${turTr} hasarı verir`] : ['L7', `${turTr} hasarına bağışık olursun`];
  return { ad: 'Kalkan yuvasında', metin: `Kalkan ailesinin ve Katlanır Kalkan'ın ${evre} evresindeki element yuvasına takılabilir: ${etki}.`, durum: 'calisir', not: 'ALT-SINIF-ESYA: aile yuvası `knight-shield`, `folding-buckler` (data/yuva-kurallari.json, src/rules/sockets.ts).' };
}
function kalkanEsyalari(f) {
  return A.evreler.map((e) => {
    const n = e.evre, ad = f.evreler[n - 1], id = evreKimlik(f.id, n), ac = f.ac[n - 1], uyum = n >= f.uyumEvre, guc = f.gucler.filter((g) => g.evreler.includes(n));
    const ozellikler = f.kol ? [
      { ad: 'Kol kalkanı', metin: `Kola takılır, iki elin de boş kalır: iki elli silah, yan el silahı ve büyü hareketleri serbesttir. Kalkan sayılmaz: kalkan eğitimi istemez, zırhsızken ya da kalkansızken işleyen özelliklerin sürer. Kalkanla birlikte takılmaz.${ac ? ` AC'ne +${ac} ekler.` : ' Bu evre AC vermez.'}`, durum: 'calisir', not: 'ALT-SINIF-ESYA (kural sürümü 216): `Item.kolKalkani` (src/rules/kusanma.ts), `effects.acBonus`.' },
    ] : [
      { ad: 'Kalkan', metin: ac ? `Kalkanın kendi +2'sine ek olarak +${ac} AC sağlar (toplam +${2 + ac}).` : 'Kalkanın kendi +2 AC değerini sağlar; ek bonusu yoktur.', durum: 'calisir', not: 'ALT-SINIF-ESYA: kendi başına kalkandır (KUSANMA), `effects.shieldAcBonus`.' },
      ...guc.map((g) => ({ ad: g.ad, metin: g.metin, durum: 'calisir', not: 'ALT-SINIF-ESYA: var olan katalog kalkanının gücü (`paket.s136`).' })),
    ];
    if (e.yuva > 0) {
      const izin = e.yuva === 1 ? 'Sv.1 (Çatlak Element Taşı)' : e.yuva === 2 ? 'Sv.1 ya da Sv.2 (Çatlak/Uyanmış Element Taşı)' : 'Sv.1, Sv.2 ya da Sv.3 (İlkel Element Taşı)';
      const etki = ['Sv.1 taşın türünden aldığın hasarı 3 azaltır', ...(e.yuva > 1 ? ['Sv.2 o türe direnç ve turda ilk silah isabetine +1d4 verir'] : []), ...(e.yuva > 2 ? ['Sv.3 o türe bağışıklık verir'] : [])];
      ozellikler.push({ ad: 'Element yuvası', metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${izin}. ${etki.join('; ')}.`, durum: 'calisir', not: `ALT-SINIF-ESYA: aile konağı (yuva anahtarı \`${f.id}\`, kademe evreden), src/rules/sockets.ts.` });
    }
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: uyum, text: f.ozet, weight: f.agirlik, effects: ac ? { [f.kol ? 'acBonus' : 'shieldAcBonus']: ac } : {}, aile: f.id, evre: n, ...(f.kol ? { kolKalkani: true } : {}),
      katalog: {
        ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'kalkan', yuva: f.kol ? 'kol' : 'kalkan', fiyatGp: e.fiyatGp, taban: f.taban, ...(ac ? { bonus: `AC: +${ac}` } : {}), ozet: `${f.ozet} Evre ${n}/7.`, ozellikler,
        riskler: uyum ? 'Uyum gerektirir (en çok 3 uyumlu eşya).' : f.kol ? 'Kalkanla birlikte takılmaz.' : 'Kalkan taşıyan el boş sayılmaz; iki elli silahla birlikte kullanılamaz.',
        kimlerKullanamaz: f.kol ? `Herkes takabilir; eğitim ya da sınıf istemez${uyum ? '; uyum yapmayan AC ekini alamaz' : ''}.` : `Kalkan eğitimi olmayan kalkanın AC'sini alamaz${uyum ? '; uyum yapmayan güçlerini ve büyülü bonusunu kullanamaz' : ''}.`,
      },
      // `o<n>` katalog gücünün sırası (data/yuk-koruma.json üreticisi okur).
      ...(guc.length ? { paket: { s136: { ozellikler: guc.map((g, k) => ({ id: `o${k + 1}`, ad: g.ad, ilkeller: g.ilkeller })) } } } : {}),
    };
  });
}

// ——— İlkel Element Taşları ———
function ilkelTas(tur) {
  const t = A.ilkelTaslar.taban;
  return {
    id: ilkelKimlik(tur), name: `${t.en} (${EL[tur].en})`, kaynak: 'katalog-1', attunement: false,
    text: `Sınıf silahının ya da kalkanın yedinci evresindeki yuvaya takılan Seviye 3 element taşı: ${EL[tur].tr.toLocaleLowerCase('tr')} gücünü silahın isabetine ya da kalkanın korumasına yükler.`,
    weight: 0.5, effects: {},
    katalog: {
      ref: `AILE#ilkel-${tur}`, tr: `${t.tr} (${EL[tur].tr})`, nadirlik: 'efsanevi', tur: 'sihirli', yuva: 'Seviye 3 taş (sınıf silahı ya da kalkan L7 yuvası)', fiyatGp: A.ilkelTaslar.fiyatGp,
      ozet: `Mühür Ruhlarının özünden damıtılmış Seviye 3 element taşı. Hex'in zırhına kaynaşan benzersiz taşların aksine sınıf silahının ya da kalkanın yedinci evresine takılır ve çıkarılabilir.`,
      ozellikler: [silahYuvasiSatiri(3, tur), kalkanYuvasiSatiri(3, tur)],
      riskler: "Yalnız sınıf silahının, kalkan ailesinin ya da Katlanır Kalkan'ın L7 yuvasına takılır; Hex'in Paladin Zırhı'na, Koruyucu Ejderha Mührü'ne, zırha, öbür kalkanlara ve cübbeye takılmaz.",
      kimlerKullanamaz: 'L7 sınıf silahı ya da L7 kalkanı taşımayan karakter kullanamaz.',
    },
  };
}

const aileler = A.silah;
const silahEsya = aileler.flatMap(aileEsyalari);
const aileEsya = [...silahEsya, ...A.zirh.flatMap(kalkanEsyalari)];
const ilkeller = TURLER.map(ilkelTas);
const uretilen = new Set([...aileEsya, ...ilkeller].map((x) => x.id));

// 1) Eşya kataloğu.
{
  const s = oku('data/items-katalog.json');
  const j = coz(s);
  const tasKademe = (id) => (id.startsWith('cracked-elemental-stone-') ? 1 : id.startsWith('awakened-elemental-stone-') ? 2 : 0);
  const uretilmis = (x) => !!x.aile || String(x.id).startsWith('primal-elemental-stone-') || uretilen.has(x.id);
  // Üretilen blok dosyadaki yerinde kalır: ardına eklenen eşyalar (çalgılar) sırasını korur.
  const ilk = j.esyalar.findIndex(uretilmis), once = ilk < 0 ? j.esyalar.length : ilk;
  const kalan = j.esyalar.filter((x) => !uretilmis(x)).map((x) => {
    const k = tasKademe(x.id);
    if (!k || !x.katalog) return x;
    const tur = x.id.replace(/^(cracked|awakened)-elemental-stone-/, '');
    const satir = silahYuvasiSatiri(k, tur);
    const kal = kalkanYuvasiSatiri(k, tur), oz = x.katalog.ozellikler.filter((o) => o.ad !== satir.ad && o.ad !== kal.ad);
    return { ...x, katalog: { ...x.katalog, ozellikler: [...oz, satir, kal] } };
  });
  j.esyalar = [...kalan.slice(0, once), ...aileEsya, ...ilkeller, ...kalan.slice(once)];
  yaz('data/items-katalog.json', JSON.stringify(j, null, 1));
}

// 2) Silah bağı (kendi satır biçimi).
{
  const j = JSON.parse(oku('data/esya-silah-bagi.json'));
  const e = Object.fromEntries(Object.entries(j.esyalar).filter(([k]) => !uretilen.has(k)));
  for (const x of silahEsya) e[x.id] = [x.katalog.taban];
  const v = (x) => (Array.isArray(x) ? `[${x.map((y) => JSON.stringify(y)).join(', ')}]` : JSON.stringify(x));
  yaz('data/esya-silah-bagi.json', `{\n  "_not": ${JSON.stringify(j._not)},\n  "esyalar": {\n${Object.entries(e).map(([k, x]) => `    ${JSON.stringify(k)}: ${v(x)}`).join(',\n')}\n  }\n}\n`);
}

// 3) Yuva kuralları.
{
  const j = coz(oku('data/yuva-kurallari.json'));
  j.konak.aile = Object.fromEntries([...A.silah.map((f) => [f.id, true]), ...A.zirh.map((f) => [f.id, 'zirh'])]);
  for (const tur of TURLER) j.taslar[ilkelKimlik(tur)] = { kademe: 3, tur, ilkel: true, etki: { immuneDamage: [tur] } };
  yaz('data/yuva-kurallari.json', JSON.stringify(j, null, 1));
}

// 4) Dükkân (L7 yok).
{
  const j = coz(oku('data/yerlesim.json'));
  const kalan = j.dukkan.filter((u) => !uretilen.has(u.id));
  const yeni = aileEsya.filter((x) => x.katalog.fiyatGp !== null).map((x) => ({ id: x.id, tr: x.katalog.tr, en: x.name, fiyat: x.katalog.fiyatGp }));
  j.dukkan = [...kalan, ...yeni];
  yaz('data/yerlesim.json', `${JSON.stringify(j, null, 1)}\n`);
}

// 5) Sv.3 Mühür Ruhlarına İlkel taş ganimeti.
{
  const j = coz(oku('data/bosslar-muhur.json'));
  const kurallar = JSON.parse(oku('data/yuva-kurallari.json')).taslar;
  j.canavarlar = j.canavarlar.map((b) => {
    const st = b.ganimet ? kurallar[b.ganimet] : undefined;
    const { ganimetEk: _g, ...rest } = b;
    if (b.kademe !== 3 || !st || st.kademe !== 3) return rest;
    const out = {};
    for (const [k, v] of Object.entries(rest)) { out[k] = v; if (k === 'ganimet') out.ganimetEk = ilkelKimlik(st.tur); }
    return out;
  });
  yaz('data/bosslar-muhur.json', `${JSON.stringify(j, null, 2)}\n`);
}

// 6) İkonsuz izin listesi (ikonunu başka aileden alan, `ikonAile`, dahil): ikonu kesilmemiş üretilen eşyalar.
{
  const j = JSON.parse(oku('data/esya-ikonsuz-izin.json'));
  const eksik = [...uretilen].filter((id) => !fs.existsSync(yol(`public/esya/${id}.webp`)));
  const g = { ...j.gruplar };
  delete g[`silah-aileleri-${SURUM}`];
  if (eksik.length) g[`silah-aileleri-${SURUM}`] = eksik;
  j.gruplar = g;
  yaz('data/esya-ikonsuz-izin.json', `${JSON.stringify(j, null, 1)}\n`);
}

console.log(`${aileler.length} silah ve ${A.zirh.length} kalkan ailesi, ${aileEsya.length} aile eşyası, ${ilkeller.length} İlkel taş.`);
console.log(degisen.length ? `${KURU ? 'Değişecek' : 'Yazıldı'}: ${degisen.join(', ')}` : 'Değişiklik yok.');
