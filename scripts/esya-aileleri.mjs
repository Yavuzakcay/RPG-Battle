#!/usr/bin/env node
/**
 * Görev SILAH-AILELERI (PR 3a; harita/belgeler/BUMERANG-PLAN.md §5.1): yuvalı silah ailelerinin üreticisi. Tek kaynak
 * `data/esya-aileleri.json` (elle). İdempotent: her çalıştırma aile satırlarını silip yeniden yazar, ikinci çalıştırma dosyaları
 * değiştirmez.
 *
 * Yazdıkları:
 * - data/items-katalog.json: aile eşyaları (kimlik `<aile>-l<evre>`, `aile`, `evre`, `yer`, `uyumSinif`, `bonus.weapon`, `paket.s154`),
 *   30 element taşında (Çatlak, Uyanmış, boss) "Silah yuvasında", "Kalkan yuvasında" ve "Değnek yuvasında" satırları;
 * - data/esya-silah-bagi.json: aile eşyası → taban silah;
 * - data/yuva-kurallari.json: `konak.aile` (aile → `true` silah / `"zirh"` / `"odak"` / `"eldiven"`);
 * - data/yerlesim.json: dükkân satırları (L7 dükkânda yok, plan §9 karar 6);
 * - data/esya-ikonsuz-izin.json: ikonu henüz kesilmemiş aile eşyaları (grup `silah-aileleri-154`).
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
const zarIki = (z) => z.replace(/^(\d+)d/, (_m, n) => `${Number(n) * 2}d`);

/** Taşın takılabileceği yuva (kademe nadirlikten: data/yuva-kademe.json). */
const YUVA_METNI = { 1: 'Sv.1, Sv.2 ya da Sv.3', 2: 'Sv.2 ya da Sv.3', 3: 'Sv.3' };
const IZIN = { 1: 'Sv.1 (Çatlak Element Taşı)', 2: 'Sv.1 ya da Sv.2 (Çatlak/Uyanmış Element Taşı)', 3: 'Sv.1, Sv.2 ya da Sv.3 (boss taşı)' };
const BUYU_SILAHI = 'Büyü silahında (Asa, Göz Madalyonu, Yelpaze, Pakt Kılıcı, Uçan Kılıç)';
const SANAT = " Taşın Savaş Sanatı yalnız Hex'in Paladin Zırhı'nda ve Koruyucu Ejderha Mührü'nde açılır; burada taş savaş dışında sökülebilir.";
/** Taşın "Silah yuvasında" satırı (kademe 1/2/3). */
function silahYuvasiSatiri(kademe, tur) {
  const z = A.tasHasari[String(kademe)];
  const turTr = EL[tur].tr.toLocaleLowerCase('tr');
  const turda = A.tasTurdaBir.includes(kademe);
  return {
    ad: 'Silah yuvasında',
    metin: `${YUVA_METNI[kademe]} element yuvası olan her silaha takılabilir. Silah yuvasında zırhtaki koruma işlemez; bunun yerine yalnız o silahın ${turda ? 'isabetine turda bir kez' : 'her isabetine'} +${z} ${turTr} hasarı ekler (kritikte ${zarIki(z)}). ${BUYU_SILAHI} silahın kendi hasarı da ${turTr} türüne döner.${kademe === 3 ? SANAT : ''}`,
    durum: 'calisir',
    not: `SILAH-AILELERI (kural sürümü ${SURUM}): aile yuvası src/rules/sockets.ts, ek hasar bağlı silahın isabet eki (create.ts withSockets).`,
  };
}
/** Boss taşının zırh yerindeki satırı (yuva 17. seviyede büyür: `data/alt-sinif-esya.json` `govdeEvresi`). */
const zirhYuvasiSatiri = (tur) => ({
  ad: 'Zırh yuvasında',
  metin: `Sv.3 element yuvası olan zırhına, cübbene ya da kıyafetine de takılabilir (efsanevi zırhta baştan, ötekilerde 17. seviyeden başlayarak): ${EL[tur].tr.toLocaleLowerCase('tr')} hasarına bağışık olursun.${SANAT}`,
  durum: 'calisir',
  not: 'TAS-VE-DORT-YER (kural sürümü 217): zırh yeri (src/rules/sockets.ts).',
});
/** Taşın "Değnek yuvasında" satırı (küçük asa, wand, rod). */
function odakYuvasiSatiri(kademe, tur) {
  const z = A.tasHasari[String(kademe)], turTr = EL[tur].tr.toLocaleLowerCase('tr');
  return {
    ad: 'Değnek yuvasında',
    metin: `${YUVA_METNI[kademe]} element yuvası olan küçük asaya ya da büyü değneğine takılabilir: büyü saldırısı isabetine turda bir kez +${z} ${turTr} hasarı ekler (kritikte ${zarIki(z)}).${kademe === 3 ? SANAT : ''}`,
    durum: 'calisir',
    not: 'TAS-VE-DORT-YER (kural sürümü 217): `odakTasi` (src/rules/sockets.ts), ek hasar `ekHasar` ilkeli (create.ts).',
  };
}

// ——— Aile eşyaları ———
const SILAHLAR = JSON.parse(oku('data/weapons.json'));
const SILAH_ADI = Object.fromEntries((Array.isArray(SILAHLAR) ? SILAHLAR : SILAHLAR.weapons).map((w) => [w.id, w.name]));
// METIN-DUZELT PR B: sınıfında Weapon Mastery olmayan ailede kart, yazan ustalığın ne zaman işlediğini söyler (SRD sınıf tablosundan).
const USTALIKLI = new Set(JSON.parse(oku('data/srd/progression.json')).classes.filter((c) => JSON.stringify(c.rows).includes('weapon-mastery')).map((c) => c.id));
/** Ailenin sınıfları ([kimlik, ad]); çoğunda bir tane (`sinif`), ortak ailede `siniflar`. */
const siniflar = (f) => f.siniflar ?? [[f.sinif, f.sinifAd]];
/**
 * TAS-VE-DORT-YER: takım eşlemesinde (`data/alt-sinif-esya.json` `takim`) ailenin silahı verilen ama tabanında kendiliğinden yetkin
 * olmayan sınıflar: yalnız bu ailenin eşyasında yetkin sayılırlar (`Item.yetkinSinif`). Koşullu ailede (Pakt Kılıcı) yetkinlik koşuldan gelir.
 */
const TAKIM = JSON.parse(oku('data/alt-sinif-esya.json')).takim;
const SINIFLAR = JSON.parse(oku('data/classes.json')), TABANLAR = Array.isArray(SILAHLAR) ? SILAHLAR : SILAHLAR.weapons;
function yetkinSiniflar(f) {
  const w = TABANLAR.find((x) => x.id === f.taban);
  if (f.uyumKosul || !w || w.category === 'simple') return [];
  return siniflar(f).filter(([id]) => {
    const t = TAKIM[id], c = (Array.isArray(SINIFLAR) ? SINIFLAR : SINIFLAR.classes).find((x) => x.id === id);
    const verilen = !!t && [t, ...Object.values(t.altSinif ?? {})].some((x) => x.ana === f.id || x.yan === f.id);
    return verilen && c.weaponProficiency !== 'martial' && !(c.martialWeaponProperties ?? []).some((p) => w[p]);
  });
}
const liste = (l, bag) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${bag} ${l[l.length - 1]}`);
const ustalikNotu = (f) => { const l = siniflar(f).filter(([id]) => !USTALIKLI.has(id)).map(([, ad]) => ad); return l.length ? ` Bu ustalık yalnız Weapon Mastery özelliği olan karakterde işler; ${liste(l, 've')} sınıfında o özellik yoktur (çoklu sınıfla gelir).` : ''; };
/** Aynı yerden tek aile eşyası kuşanılır. */
const YER_METNI = { ana: 'Ana silah yerini tutar: aynı anda tek ana aile silahı kuşanılır.', yan: 'Yan silah yerini tutar: aynı anda tek yan aile silahı (ya da küçük asa) kuşanılır; elini doldurmaz, iki elli silahla da kuşanılır.' };
const kilitAlanlari = (f) => ({ uyumSinif: siniflar(f).map(([id]) => id), ...(f.altSinif ? { uyumAltSinif: f.altSinif } : {}), ...(f.yeniAltSinif ? { yeniAltSinif: f.yeniAltSinif } : {}), ...(f.uyumKosul ? { uyumKosul: f.uyumKosul } : {}) });
function aileEsyalari(f) {
  const yetkin = yetkinSiniflar(f);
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
      ozellikler.push({
        ad: 'Element yuvası',
        metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${IZIN[e.yuva]}. Taş yalnız bu silahın her isabetine kendi türünden ek hasar verir: Sv.1 +${A.tasHasari['1']}, Sv.2 +${A.tasHasari['2']}, Sv.3 +${A.tasHasari['3']}; kritikte zarlar iki katına çıkar. Taşın zırhtaki savunma etkisi silah yuvasında işlemez.${f.buyuSilahi ? ' Taş takılıyken silahın kendi hasarı da taşın türüne döner.' : ''}`,
        durum: 'calisir',
        not: `SILAH-AILELERI (kural sürümü ${SURUM}): aile konağı (yuva anahtarı \`${f.id}\`, kademe evreden), src/rules/sockets.ts.`,
      });
    }
    ozellikler.push({
      ad: 'Sınıf şartı',
      metin: `Yalnız ${kim} kullanabilir (çoklu sınıfta ${biri})${f.uyumKosulMetni ? `; ${f.uyumKosulMetni}` : ''}. Uyum hakkı harcamaz. Koşul karşılanmazsa eşyanın hiçbir etkisi uygulanmaz.${f.kapsamMetni ? ` ${f.kapsamMetni}` : ''}`,
      durum: 'calisir',
      not: 'SILAH-AILELERI: `Item.uyumSinif` (src/rules/stats.ts activeItemNames).',
    });
    const katalog = {
      ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'silah', yuva: f.yuvaMetni, uyumKosulu: adlar.join(', '), fiyatGp: e.fiyatGp,
      taban: f.taban, ...(f.tabanFarki ? { tabanFarki: f.tabanFarki } : {}), hasar: f.hasar, ustalik: f.ustalik, silahOzellikleri: f.silahOzellikleri,
      ...(f.menzil ? { menzil: f.menzil } : {}), ...(bonus ? { bonus: `+${bonus}` } : {}),
      ozet: `${f.ozet} Evre ${e.evre}/7${ad.kol ? ` (${ad.kol} kanat)` : ''}.`,
      ozellikler,
      riskler: `${f.riskler ? `${f.riskler} ` : ''}${YER_METNI[f.yer]}`,
      kimlerKullanamaz: `${kim} sınıfı olmayan karakter kullanamaz.${yetkin.length ? ` ${liste(yetkin.map(([, ad]) => ad.replace(/ \(.*\)$/, '')), 've')} bu silahta yetkin sayılır.` : ''}${f.yetkinlikMetni ? ` ${f.yetkinlikMetni}` : ''}`,
    };
    const paket = f.ilkeller?.length ? { [`s${SURUM}`]: { ozellikler: [{ id: 'o1', ad: f.guc?.ad ?? ad.en, ilkeller: f.ilkeller }] } } : undefined;
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: false, text: f.ozet, weight: f.agirlik, effects: {},
      ...(bonus ? { bonus: { weapon: bonus } } : {}),
      aile: f.id, evre: e.evre, yer: f.yer, ...(f.eskiUyum ? { eskiUyum: true } : {}), ...kilitAlanlari(f), ...(yetkin.length ? { yetkinSinif: yetkin.map(([id]) => id) } : {}),
      katalog, ...(paket ? { paket } : {}),
    };
  });
}

// ——— Kalkan ailesi (Görev ALT-SINIF-ESYA) ———
/** Taşın "Kalkan yuvasında" satırı. */
function kalkanYuvasiSatiri(kademe, tur) {
  const turTr = EL[tur].tr.toLocaleLowerCase('tr');
  const etki = kademe === 1 ? `aldığın her ${turTr} hasarı 3 azalır` : kademe === 2 ? `${turTr} hasarına direnç kazanırsın` : `${turTr} hasarına bağışık olursun`;
  return { ad: 'Kalkan yuvasında', metin: `${YUVA_METNI[kademe]} element yuvası olan kalkana ya da Katlanır Kalkan'a takılabilir: ${etki}.${kademe === 3 ? SANAT : ''}`, durum: 'calisir', not: 'ALT-SINIF-ESYA: aile yuvası `knight-shield`, `folding-buckler` (data/yuva-kurallari.json, src/rules/sockets.ts).' };
}
function kalkanEsyalari(f) {
  return A.evreler.map((e) => {
    const n = e.evre, ad = f.evreler[n - 1], id = evreKimlik(f.id, n), ac = f.ac[n - 1], eskiUyum = n >= f.uyumEvre, guc = f.gucler.filter((g) => g.evreler.includes(n));
    const ozellikler = f.kol ? [
      { ad: 'Kol kalkanı', metin: `Kola takılır, iki elin de boş kalır: iki elli silah, yan el silahı ve büyü hareketleri serbesttir. Kalkan sayılmaz: kalkan eğitimi istemez, zırhsızken ya da kalkansızken işleyen özelliklerin sürer. Kalkanla birlikte takılmaz.${ac ? ` AC'ne +${ac} ekler.` : ' Bu evre AC vermez.'}`, durum: 'calisir', not: 'ALT-SINIF-ESYA (kural sürümü 216): `Item.kolKalkani` (src/rules/kusanma.ts), `effects.acBonus`.' },
    ] : [
      { ad: 'Kalkan', metin: ac ? `Kalkanın kendi +2'sine ek olarak +${ac} AC sağlar (toplam +${2 + ac}).` : 'Kalkanın kendi +2 AC değerini sağlar; ek bonusu yoktur.', durum: 'calisir', not: 'ALT-SINIF-ESYA: kendi başına kalkandır (KUSANMA), `effects.shieldAcBonus`.' },
      ...guc.map((g) => ({ ad: g.ad, metin: g.metin, durum: 'calisir', not: 'ALT-SINIF-ESYA: var olan katalog kalkanının gücü (`paket.s136`).' })),
    ];
    if (e.yuva > 0) {
      const etki = ['Sv.1 taşın türünden aldığın hasarı 3 azaltır', ...(e.yuva > 1 ? ['Sv.2 o türe direnç verir'] : []), ...(e.yuva > 2 ? ['Sv.3 o türe bağışıklık verir'] : [])];
      ozellikler.push({ ad: 'Element yuvası', metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${IZIN[e.yuva]}. ${etki.join('; ')}.`, durum: 'calisir', not: `ALT-SINIF-ESYA: aile konağı (yuva anahtarı \`${f.id}\`, kademe evreden), src/rules/sockets.ts.` });
    }
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: false, text: f.ozet, weight: f.agirlik, effects: ac ? { [f.kol ? 'acBonus' : 'shieldAcBonus']: ac } : {}, aile: f.id, evre: n, yer: f.yer, ...(eskiUyum ? { eskiUyum: true } : {}), ...(f.kol ? { kolKalkani: true } : {}),
      katalog: {
        ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'kalkan', yuva: f.kol ? 'kol' : 'kalkan', fiyatGp: e.fiyatGp, taban: f.taban, ...(ac ? { bonus: `AC: +${ac}` } : {}), ozet: `${f.ozet} Evre ${n}/7.`, ozellikler,
        riskler: f.kol ? 'Kalkanla birlikte takılmaz.' : 'Kalkan taşıyan el boş sayılmaz; iki elli silahla birlikte kullanılamaz.',
        kimlerKullanamaz: f.kol ? `Herkes takabilir; eğitim, sınıf ya da uyum istemez.` : `Kalkan eğitimi olmayan kalkanın AC'sini alamaz. Uyum istemez.`,
      },
      // `o<n>` katalog gücünün sırası (data/yuk-koruma.json üreticisi okur).
      ...(guc.length ? { paket: { s136: { ozellikler: guc.map((g, k) => ({ id: `o${k + 1}`, ad: g.ad, ilkeller: g.ilkeller })) } } } : {}),
    };
  });
}

// ——— Küçük asa (Görev TAS-VE-DORT-YER) ———
function odakEsyalari(f) {
  const kim = liste(siniflar(f).map(([, ad]) => ad), 'ya da');
  return A.evreler.map((e) => {
    const ad = f.evreler[e.evre - 1], id = evreKimlik(f.id, e.evre), bonus = e.bonus;
    const ozellikler = [
      { ad: 'Büyü odağı', metin: `${bonus ? `Büyü saldırısı zarlarına +${bonus}; büyü kurtarma DC'si değişmez. Bu ek, büyü saldırısına bonus veren başka bir eşyanınkiyle toplanmaz: yüksek olan geçerlidir.` : 'Bu evre büyü saldırısına bonus vermez.'}`, durum: 'calisir', not: 'TAS-VE-DORT-YER: `bonus.spellAttack` (en büyüğü geçerli: create.ts).' },
      { ad: f.guc.ad, metin: f.guc.metin, durum: 'calisir', not: f.guc.not },
      ...(e.yuva ? [{ ad: 'Element yuvası', metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${IZIN[e.yuva]}. Taş büyü saldırısı isabetine turda bir kez kendi türünden ek hasar verir: Sv.1 +${A.tasHasari['1']}, Sv.2 +${A.tasHasari['2']}, Sv.3 +${A.tasHasari['3']}; kritikte zarlar iki katına çıkar.`, durum: 'calisir', not: `TAS-VE-DORT-YER: aile konağı (yuva anahtarı \`${f.id}\`), src/rules/sockets.ts \`odakTasi\`.` }] : []),
      { ad: 'Sınıf şartı', metin: `Yalnız büyü yapan sınıflar kullanabilir: ${kim}. Uyum hakkı harcamaz.`, durum: 'calisir', not: 'SILAH-AILELERI: `Item.uyumSinif` (src/rules/stats.ts activeItemNames).' },
    ];
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: false, text: f.ozet, weight: f.agirlik, effects: {}, ...(bonus ? { bonus: { spellAttack: bonus } } : {}),
      aile: f.id, evre: e.evre, yer: f.yer, odak: true, ...kilitAlanlari(f),
      katalog: { ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'sihirli', yuva: f.yuvaMetni, fiyatGp: e.fiyatGp, ...(bonus ? { bonus: `Büyü saldırısı: +${bonus}` } : {}), ozet: `${f.ozet} Evre ${e.evre}/7.`, ozellikler,
        riskler: YER_METNI.yan, kimlerKullanamaz: 'Büyü yapan bir sınıfı olmayan karakter kullanamaz.' },
      paket: { [`s${SURUM}`]: { ozellikler: [{ id: 'o1', ad: f.guc.ad, ilkeller: f.ilkeller }] } },
    };
  });
}

// ——— Dövüş eldiveni (Görev ELDIVEN-AILESI) ———
/** Silah satırı açmaz: bonusu (`bonus.unarmed`) ve taşı silahsız vuruşa işler (src/rules/eldiven.ts, src/battle/eldiven.ts). */
function eldivenEsyalari(f) {
  const adlar = siniflar(f).map(([, ad]) => ad), kim = liste(adlar, 'ya da');
  return A.evreler.map((e) => {
    const ad = f.evreler[e.evre - 1], id = evreKimlik(f.id, e.evre), bonus = e.bonus;
    const ozellikler = [
      { ad: 'Silahsız vuruş', metin: `${bonus ? `Silahsız vuruşlarının saldırı ve hasar zarlarına +${bonus} eklenir ve vuruşların büyülü sayılır. Bu ek, silahsız vuruşa bonus veren başka bir eşyanınkiyle toplanmaz: yüksek olan geçerlidir.` : 'Bu evre silahsız vuruşa bonus vermez.'} Vuruşunun zarı değişmez. Attack eyleminde, bonus eylem vuruşlarında, Flurry of Blows'ta ve fırsat saldırısında işler; Wild Shape ya da Polymorph ile başka biçimdeyken işlemez.`, durum: 'calisir', not: 'ELDIVEN-AILESI (kural sürümü 234): `bonus.unarmed` (src/battle/eldiven.ts).' },
      { ad: 'Boş el', metin: 'Bir çift eldiven tek eşyadır ve ellerini doldurmaz: Grapple, büyü hareketleri ve boş el, zırhsız ya da kalkansız olma isteyen özelliklerin sürer.', durum: 'calisir', not: 'ELDIVEN-AILESI (kural sürümü 234): `weaponOptions` satırı açılmaz; `ellerBos` ve `freeHands` görmez.' },
      ...(e.yuva ? [{ ad: 'Element yuvası', metin: `Savaş dışında bir element taşı takılır ya da çıkarılır: ${IZIN[e.yuva]}. Taş silahsız vuruşunun her isabetine kendi türünden ek hasar verir: Sv.1 +${A.tasHasari['1']}, Sv.2 +${A.tasHasari['2']}, Sv.3 +${A.tasHasari['3']}; kritikte zarlar iki katına çıkar. Taşın zırhtaki savunma etkisi burada işlemez.`, durum: 'calisir', not: `ELDIVEN-AILESI: aile konağı (yuva anahtarı \`${f.id}\`, kademe evreden), src/rules/sockets.ts.` }] : []),
      { ad: 'Sınıf şartı', metin: `Yalnız ${kim} kullanabilir (çoklu sınıfta bu sınıflardan biri yeter). Uyum hakkı harcamaz. Koşul karşılanmazsa eşyanın hiçbir etkisi uygulanmaz.`, durum: 'calisir', not: 'SILAH-AILELERI: `Item.uyumSinif` (src/rules/stats.ts activeItemNames).' },
    ];
    return {
      id, name: ad.en, kaynak: 'katalog-1', attunement: false, text: f.ozet, weight: f.agirlik, effects: {}, ...(bonus ? { bonus: { unarmed: bonus } } : {}),
      aile: f.id, evre: e.evre, yer: f.yer, eldiven: true, ...kilitAlanlari(f),
      katalog: { ref: `AILE#${id}`, tr: ad.tr, nadirlik: e.nadirlik, tur: 'sihirli', yuva: f.yuvaMetni, uyumKosulu: adlar.join(', '), fiyatGp: e.fiyatGp, ...(bonus ? { bonus: `Silahsız vuruş: +${bonus}` } : {}), ozet: `${f.ozet} Evre ${e.evre}/7.`, ozellikler,
        riskler: YER_METNI.ana, kimlerKullanamaz: `${kim} sınıfı olmayan karakter kullanamaz.` },
    };
  });
}

const aileler = A.silah;
const silahEsya = aileler.flatMap(aileEsyalari);
const aileEsya = [...silahEsya, ...A.odak.flatMap(odakEsyalari), ...A.eldiven.flatMap(eldivenEsyalari), ...A.zirh.flatMap(kalkanEsyalari)];
const uretilen = new Set(aileEsya.map((x) => x.id));
/** Element taşı → [kademe, tür] (30 taş). */
const TASLAR = new Map(Object.entries(JSON.parse(oku('data/yuva-kurallari.json')).taslar).map(([id, t]) => [id, [t.kademe, t.tur]]));

// 1) Eşya kataloğu.
{
  const s = oku('data/items-katalog.json');
  const j = coz(s);
  const uretilmis = (x) => !!x.aile || uretilen.has(x.id);
  // Üretilen blok dosyadaki yerinde kalır: ardına eklenen eşyalar (çalgılar) sırasını korur.
  const ilk = j.esyalar.findIndex(uretilmis), once = ilk < 0 ? j.esyalar.length : ilk;
  const kalan = j.esyalar.filter((x) => !uretilmis(x)).map((x) => {
    const [k, tur] = TASLAR.get(x.id) ?? [];
    if (!k || !x.katalog) return x;
    const satirlar = [...(k === 3 ? [zirhYuvasiSatiri(tur)] : []), silahYuvasiSatiri(k, tur), kalkanYuvasiSatiri(k, tur), odakYuvasiSatiri(k, tur)];
    return { ...x, katalog: { ...x.katalog, ozellikler: [...x.katalog.ozellikler.filter((o) => !satirlar.some((y) => y.ad === o.ad) && o.ad !== 'Küçük asa yuvasında'), ...satirlar] } };
  });
  j.esyalar = [...kalan.slice(0, once), ...aileEsya, ...kalan.slice(once)];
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
  j.konak.aile = Object.fromEntries([...A.silah.map((f) => [f.id, true]), ...A.zirh.map((f) => [f.id, 'zirh']), ...A.odak.map((f) => [f.id, 'odak']), ...A.eldiven.map((f) => [f.id, 'eldiven'])]);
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

// 5) İkonsuz izin listesi (ikonunu başka aileden alan, `ikonAile`, dahil): ikonu kesilmemiş üretilen eşyalar.
{
  const j = JSON.parse(oku('data/esya-ikonsuz-izin.json'));
  const eksik = [...uretilen].filter((id) => !fs.existsSync(yol(`public/esya/${id}.webp`)));
  const g = { ...j.gruplar };
  delete g[`silah-aileleri-${SURUM}`];
  if (eksik.length) g[`silah-aileleri-${SURUM}`] = eksik;
  j.gruplar = g;
  yaz('data/esya-ikonsuz-izin.json', `${JSON.stringify(j, null, 1)}\n`);
}

console.log(`${aileler.length} silah, ${A.odak.length} küçük asa, ${A.eldiven.length} eldiven ve ${A.zirh.length} kalkan ailesi, ${aileEsya.length} aile eşyası, ${TASLAR.size} element taşı.`);
console.log(degisen.length ? `${KURU ? 'Değişecek' : 'Yazıldı'}: ${degisen.join(', ')}` : 'Değişiklik yok.');
