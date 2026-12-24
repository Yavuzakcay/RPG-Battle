// Görev CUGGUL-KAYIT: 9 Cuggul kabilesi × 4 hâl = 36 savaşabilir kayıt + Dungeondex yan tabloları.
// KAYNAK BELGE: harita/belgeler/CUGGUL-KAYIT.md (kurallar; stat tablosu bu betiğin yazdığı bölümde).
// Çalıştırma: node scripts/cuggul-canavarlar.mjs   (tekrar çalıştırılabilir; aynı çıktıyı üretir)
// Yazar:  data/canavarlar-cuggul.json (Monster kayıtları `kaynak: cuggul`; yan tablolar canavarlar-yeni.json ile aynı biçimde),
//         data/aciklamalar-tr-canavar.json, data/aciklamalar-en-canavar.json, data/efsanevi.json, data/katalog-gucler.json
//         (dördünde de yalnız bu kimliklerin satırları) ve belgenin `<!-- uret:cuggul-stat -->` bölümü.
// Sayılar `scripts/lib/boss-egri.mjs` eğrisinden (yeni yaratıklarla aynı). Davranış (saldırmaz, uzaklaşır, ağıyla savunur)
// `ozel.yeni.savunur` verisinden: `src/battle/cuggul.ts` ve `ai.ts` (kural sürümü 181).
import fs from 'node:fs';
import { lrOf, taban, vurus } from './lib/boss-egri.mjs';
import { EN_TUR, P, aciklamaYaz, avg, belgeBolumu, damageText, efsaneviYaz, featKey, mod, profOf, spaced, TR_TUR, zarYaz } from './lib/katalog-cikti.mjs';

const KAYNAK = 'cuggul';
const BELGE = 'harita/belgeler/CUGGUL-KAYIT.md';

// ------------------------------------------------------------------ kabileler (TEK YER)
// spor: savunma sporu { ad, tr, tur (hasar türü), save, kosul | etki }. ek: dokunaç vuruşundaki ikinci hasar türü. bagisik: Poison dışında.
const KABILE = {
  forest: { tr: 'Orman', en: 'Forest', ek: 'poison', ortam: ['orman', 'orman-yolu', 'orman-oduncu-kampi', 'orman-ork-kampi', 'orman-kemik-acikligi', 'orman-heykel-golu'],
    spor: { ad: 'Choking Spores', tr: 'Boğucu Spor', tur: 'poison', save: 'con', kosul: 'Poisoned' } },
  meadow: { tr: 'Çayır', en: 'Meadow', ek: 'psychic', ortam: ['orman-yolu', 'orman'],
    spor: { ad: 'Soothing Pollen', tr: 'Yatıştıran Polen', tur: 'psychic', save: 'wis', kosul: 'Charmed' } },
  ice: { tr: 'Buz', en: 'Ice', ek: 'cold', bagisik: ['cold'], ortam: ['buzul-kamp', 'buzul-kayalik', 'buzul-acik', 'buzul-tapinak'],
    spor: { ad: 'Rime Spores', tr: 'Kırağı Sporu', tur: 'cold', save: 'con', etki: { name: 'Kırağı', speedFt: -10, sure: 'sourceTurnStart' } } },
  lava: { tr: 'Lav', en: 'Lava', ek: 'fire', bagisik: ['fire'], ortam: ['volkan', 'isinlanma-salonu', 'lav-tapinagi', 'kanyon-koprusu', 'volkanik-demirhane', 'derinlikler-lav-salonu'],
    spor: { ad: 'Cinder Spores', tr: 'Kor Sporu', tur: 'fire', save: 'dex', kosul: 'Frightened' } },
  rock: { tr: 'Kaya', en: 'Rock', ek: 'bludgeoning', ortam: ['dag', 'dag-karakol', 'dag-kayalik', 'dag-kopru', 'dag-nobetci'],
    spor: { ad: 'Grit Burst', tr: 'Taş Tozu', tur: 'bludgeoning', save: 'str', kosul: 'Prone' } },
  // Kök bölgesini savunur (kullanıcı kararı 2026-12-24): uzaklaşmaz, ağa katılmaz; `bolgeFt` içine girene yerinden saldırır, çıkanı kovalamaz.
  root: { tr: 'Kök', en: 'Root', ek: 'necrotic', bolgeFt: 15, ortam: ['derinlikler-mezar-labirenti', 'derinlikler-magara-karakol', 'derinlikler-mantar-magarasi', 'dungeon'],
    spor: { ad: 'Binding Mycelium', tr: 'Bağlayan Kök Ağı', tur: 'necrotic', save: 'str', kosul: 'Restrained' } },
  sand: { tr: 'Kum', en: 'Sand', ek: 'slashing', ortam: ['col', 'col-gemi-enkazi', 'col-sutun-harabesi', 'col-vaha', 'col-kanyon-nehri'],
    spor: { ad: 'Blinding Dust', tr: 'Kör Eden Toz', tur: 'slashing', save: 'con', kosul: 'Blinded' } },
  swamp: { tr: 'Bataklık', en: 'Swamp', ek: 'acid', ortam: ['bataklik', 'batak-kamp', 'batak-kale', 'batak-adalar', 'batak-cukur'],
    spor: { ad: 'Corrosive Spores', tr: 'Aşındıran Spor', tur: 'acid', save: 'con', kosul: 'Poisoned' } },
  light: { tr: 'Nur', en: 'Light', ek: 'radiant', ortam: ['beyaz-sehir-dis-kapi', 'beyaz-sehir-saray-avlusu', 'sehir-meydani'],
    spor: { ad: 'Radiant Spores', tr: 'Nur Sporu', tur: 'radiant', save: 'con', kosul: 'Blinded' } },
};
// ------------------------------------------------------------------ hâller. ab: STR, DEX, CON, INT, WIS, CHA (STR saldırı bonusundan).
const EVRE = {
  1: { tr: 'Filiz', en: (k) => `${k} Cuggul Sprout`, cr: 1, size: 'S', hiz: 20, erisim: 5, zar: 6, sporFt: 10, titresim: 30, ab: [0, 12, 12, 3, 12, 8] },
  2: { tr: 'Yetişkin', en: (k) => `Adult ${k} Cuggul`, cr: 4, size: 'M', hiz: 30, erisim: 10, zar: 12, sporFt: 15, titresim: 60, ab: [0, 12, 14, 6, 14, 10] },
  3: { tr: 'Yaşlı', en: (k) => `Elder ${k} Cuggul`, cr: 9, size: 'M', hiz: 30, erisim: 10, zar: 8, sporFt: 20, titresim: 60, ab: [0, 12, 17, 10, 16, 12] },
  boss: { tr: 'Ulu', en: (k) => `Great ${k} Cuggul`, cr: 15, size: 'L', hiz: 30, erisim: 15, zar: 10, sporFt: 30, titresim: 120, ab: [0, 12, 20, 14, 18, 16], ulu: true },
};
/** Sakin Cuggul bu mesafedeki düşmandan uzaklaşır; ağ bağı da bu kadar (halkalar zincirlenir). */
const KAC_FT = 30, AG_FT = 30;
/** Savunma sporunun hasarı: eğrinin tur hasarı × bu pay (kontrol durumu taşıdığı için düşük); dokunaçta ikinci türün payı. */
const SPOR_PAY = 0.6, EK_PAY = 0.35;

const ABL = ['str', 'dex', 'con', 'int', 'wis', 'cha'];
const ABIL_EN = { str: 'Strength', dex: 'Dexterity', con: 'Constitution', wis: 'Wisdom' };
const ABIL_TR = { str: 'STR', dex: 'DEX', con: 'CON', wis: 'WIS' };
const SAYI_EN = ['zero', 'one', 'two', 'three'], SAYI_TR = ['sıfır', 'bir', 'iki', 'üç'];

function kayit(kab, ev) {
  const K = KABILE[kab], E = EVRE[ev];
  const id = `cuggul-${kab}-${ev}`;
  const T = taban(E.cr, !!E.ulu);
  const pb = profOf(E.cr), am = T.atk - pb, n = vurus(E.cr), lr = lrOf(E.cr);
  const ab = Object.fromEntries(ABL.map((k, i) => [k, E.ab[i]]));
  ab.str = 10 + 2 * am;
  const en = E.en(K.en), tr = `${K.tr} Cuggulu, ${E.tr}`;
  const S = K.spor;
  // Dokunaç: vuruş başına eğri hasarının EK_PAY'i kabilenin türünde.
  const vurusBasina = T.tur / n;
  const ekZar = `${Math.max(1, Math.round((vurusBasina * EK_PAY) / 3.5))}d6`;
  const ekOrt = Number(ekZar.split('d')[0]) * 3.5;
  const dice = zarYaz(Math.max(1, Math.round((vurusBasina - ekOrt - am) / ((E.zar + 1) / 2))), E.zar, am);
  const dokunac = { name: 'Tendril', bonus: T.atk, damage: damageText(dice, 'bludgeoning').replace(/ damage\.$/, ` damage plus ${avg(ekZar)} (${ekZar}) ${EN_TUR(K.ek)} damage.`),
    damageDice: dice, damageType: 'bludgeoning', ranged: false, reachFt: E.erisim, repeat: n };
  // Savunma sporu: kendinden yayılan, yalnız düşmana işleyen alan (Recharge 5–6).
  const sz = `${Math.max(1, Math.round((T.tur * SPOR_PAY) / 4.5))}d8`;
  const etkiEn = S.kosul ? (S.kosul === 'Prone' ? 'the Prone condition' : `the ${S.kosul} condition until the end of its next turn`) : `its Speed is reduced by ${-S.etki.speedFt} feet until the start of the ${en}'s next turn`;
  const etkiTr = S.kosul ? (S.kosul === 'Prone' ? 'Prone olur' : `sonraki turunun sonuna dek ${S.kosul} olur`) : `Cuggul'un sonraki turunun başına dek hızı ${-S.etki.speedFt} ft azalır`;
  const spor = { name: S.ad, bonus: 0,
    damage: `${ABIL_EN[S.save]} Saving Throw: DC ${T.dc}, each enemy in a ${E.sporFt}-foot Emanation originating from it. Failure: ${avg(sz)} (${sz}) ${EN_TUR(S.tur)} damage and ${etkiEn}. Success: Half damage.`,
    save: { ability: S.save, dc: T.dc, halfOnSave: true }, ranged: true, range: [E.sporFt, E.sporFt], damageDice: sz, damageType: S.tur, recharge: 5, repeat: 0,
    area: { shape: 'emanation', sizeFt: E.sporFt, origin: 'self', targets: 'enemies' } };
  const riders = { Tendril: { extra: [{ dice: ekZar, type: K.ek }], status: 'uygulandı' } };
  if (S.kosul) riders[S.ad] = { conditions: [{ condition: S.kosul, owner: 'target', ...(S.kosul === 'Prone' ? {} : { end: 'turnEnd', rounds: 1 }) }], status: 'uygulandı' };
  const bagisik = ['poison', ...(K.bagisik ?? [])];
  const multiEn = `The ${en} makes ${SAYI_EN[n]} Tendril attacks.`;
  const efs = E.ulu ? { uses: 3, srd: 'CUGGUL-KAYIT (harita/belgeler/CUGGUL-KAYIT.md): 3 hak; dokunaç ve savunma sporunun dar biçimi', actions: [
    { id: 'spore-puff', tr: 'Spor Üfleme', en: 'Spore Puff', kind: 'save', oncePerTurn: true, save: S.save, dc: T.dc, area: { shape: 'emanation', sizeFt: 15, origin: 'self' },
      damage: `${Math.max(1, Math.round((T.tur * 0.2) / 4.5))}d8`, damageType: S.tur, half: true, ...(S.kosul ? { conditions: [S.kosul] } : { effect: { speedFt: S.etki.speedFt } }) },
    { id: 'tendril', tr: 'Dokunaç', en: 'Tendril', kind: 'strike', attack: 'Tendril' }] } : undefined;
  const puf = efs?.actions[0];
  const features = [
    ...(K.bolgeFt ? [['trait', 'Territorial', `Bölgesini savunur: yerinden ayrılmaz ve kendiliğinden kimseye gitmez. Yalnız ${K.bolgeFt} ft içine giren düşmana saldırır; düşman uzaklaşınca kovalamaz, bırakır ve fırsat saldırısı yapmaz.`,
      `It defends its territory: it never leaves its place and attacks only enemies that come within ${K.bolgeFt} feet. It doesn't chase enemies that leave and makes no Opportunity Attacks.`]] : [
    ['trait', 'Peaceful', `Saldırmaz: ${KAC_FT} ft içindeki düşmandan uzaklaşır, kendiliğinden saldırmaz ve fırsat saldırısı yapmaz. Hasar alınca ya da kaçacak yeri kalmayınca savunmaya geçer.`,
      `It doesn't attack: it moves away from enemies within ${KAC_FT} feet and makes no Opportunity Attacks. It defends itself once it takes damage or has nowhere left to go.`],
    ['trait', 'Mycelial Network', `Bir Cuggul savunmaya geçince, birbirine ${AG_FT} ft'ten yakın halkalarla ona bağlı bütün kabiledaşları da savunmaya geçer.`,
      `When a Cuggul starts defending itself, so does every Cuggul of its tribe linked to it by gaps of ${AG_FT} feet or less.`]]),
    ...(lr ? [['trait', `Legendary Resistance (${lr}/Day)`, `Başarısız olduğu kurtarma zarını başarılı sayar (günde ${lr} kez).`, `If the ${en} fails a saving throw, it can choose to succeed instead (${lr}/Day).`, 'legendary-resistance']] : []),
    ...(n > 1 ? [['action', 'Multiattack', `${SAYI_TR[n][0].toLocaleUpperCase('tr')}${SAYI_TR[n].slice(1)} Tendril saldırısı yapar.`, multiEn]] : []),
    ['action', 'Tendril', `Yakın dövüş saldırısı +${T.atk}, erişim ${E.erisim} ft; isabette ${spaced(dice)} ezici, ayrıca ${ekZar} ${TR_TUR[K.ek]} hasar.`, `Melee Attack Roll: +${T.atk}, reach ${E.erisim} ft. Hit: ${dokunac.damage}`],
    ['action', `${S.ad} (Recharge 5–6)`, `Savunma sporu (${S.tr}): ${E.sporFt} ft içindeki her düşman ${ABIL_TR[S.save]} kurtarma zarı atar; kaybeden ${sz} ${TR_TUR[S.tur]} hasar alır ve ${etkiTr}, kazanan yarı hasar alır. Kurtarma DC ${T.dc}.`,
      `Defensive spores. ${spor.damage}`],
    ...(efs ? [['legendary', 'Spore Puff', `15 ft içindeki yaratıklar ${ABIL_TR[S.save]} kurtarma zarı atar (DC ${T.dc}); kaybeden ${puf.damage} ${TR_TUR[S.tur]} hasar alır ve savunma sporunun etkisine girer, kazanan yarı hasar alır. Turda bir kez.`,
      `Creatures within 15 feet make a ${ABIL_EN[S.save]} saving throw (DC ${T.dc}), taking ${avg(puf.damage)} (${puf.damage}) ${EN_TUR(S.tur)} damage and suffering the effect of its defensive spores on a failure, or half damage on a success. Once per turn.`],
    ['legendary', 'Tendril', 'Bir Tendril saldırısı yapar.', `The ${en} makes one Tendril attack.`]] : []),
  ];
  const traits = features.filter((f) => f[0] === 'trait').map((f) => f[1]);
  return {
    id, kab, ev, T, tr, en, lr, features, efsanevi: efs, tur: n * (avg(dice) + avg(ekZar)),
    rec: {
      id, name: en, size: E.size, ac: T.ac, hp: T.hp, speed: E.hiz, avatar: `boss/${id}.webp`, abilities: ab,
      ...(lr ? { saves: Object.fromEntries(['str', 'con', 'wis'].map((k) => [k, mod(ab[k]) + pb])) } : {}),
      skills: { perception: mod(ab.wis) + pb }, darkvision: 60, cr: String(E.cr), multiattack: n > 1, attacks: [dokunac, spor],
      traits: [traits.join(', '), n > 1 ? `Multiattack: ${multiEn}` : ''].filter(Boolean).join('. '),
      immunities: bagisik, unsupported: ['Durum bağışıklığı: Poisoned', `Duyu: Tremorsense ${E.titresim} ft`], creatureType: 'plant', kaynak: KAYNAK, riders, imza: 'var',
    },
    guc: { ozel: { yeni: { savunur: { kabile: kab, ...(K.bolgeFt ? { kacFt: 0, agFt: 0, bolgeFt: K.bolgeFt } : { kacFt: KAC_FT, agFt: AG_FT }) } } }, ...(S.etki ? { ekler: { [S.ad]: { effect: S.etki, tur: 'etki' } } } : {}) },
    anlati: {
      tr: K.bolgeFt ? `${K.tr} kabilesinin ${E.tr.toLocaleLowerCase('tr')} Cuggulu. Öteki kabileler gibi kaçmaz: kök saldığı yeri tutar, sınırına giren herkese karşı koyar, gideni bırakır.` : `${K.tr} kabilesinin ${E.tr.toLocaleLowerCase('tr')} Cuggulu. Barışçıldır; kendi hâline bırakılırsa kimseye dokunmaz, ama toprağın altındaki ağ birinin canı yanınca hepsini uyandırır.`,
      en: K.bolgeFt ? `A Cuggul of the ${K.en} tribe. Unlike the other tribes it doesn't flee: it holds the ground it has rooted in, resists anyone who crosses its border and lets go of those who leave.` : `A Cuggul of the ${K.en} tribe. It is peaceful and harms no one if left alone, but the web beneath the soil wakes them all when one is hurt.`,
    },
  };
}

const DEFS = Object.keys(KABILE).flatMap((k) => Object.keys(EVRE).map((e) => kayit(k, e)));
for (const d of DEFS) if (!fs.existsSync(P(`public/${d.rec.avatar}`))) throw new Error(`görsel yok: ${d.rec.avatar}`);
const ids = new Set(DEFS.map((d) => d.id));
const ours = (id) => ids.has(id);
const tablo = (f) => Object.fromEntries(DEFS.map((d) => [d.id, f(d)]));
const gucler = tablo((d) => d.guc);

fs.writeFileSync(P('data/canavarlar-cuggul.json'), `${JSON.stringify({
  _not: 'Görev CUGGUL-KAYIT: 9 kabile × 4 hâl = 36 kayıt (kaynak belge harita/belgeler/CUGGUL-KAYIT.md). `node scripts/cuggul-canavarlar.mjs` üretir, elle düzenlenmez. Biçim `data/canavarlar-yeni.json` ile aynı.',
  canavarlar: DEFS.map((d) => d.rec),
  yer: tablo((d) => ({ tema: 'Cuggul', ortam: KABILE[d.kab].ortam })),
  dex: tablo(() => ({ type: 'plant', conditionImmunities: ['Poisoned'] })),
  adlar: tablo((d) => ({ tr: d.tr, en: d.en })),
  ozellikler: tablo((d) => d.features.map((f) => ({ anahtar: featKey(d.id, f), ad: f[1], tur: f[0] }))),
  anlati: tablo((d) => d.anlati),
  taban: tablo((d) => ({ cr: Number(d.rec.cr), ...d.T, turGercek: d.tur, ...(d.lr ? { lr: d.lr } : {}) })),
  gucler,
}, null, 1)}\n`);
aciklamaYaz(DEFS, ours);
efsaneviYaz(DEFS, ours);
{
  const f = P('data/katalog-gucler.json');
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  j.canavarlar = { ...Object.fromEntries(Object.entries(j.canavarlar).filter(([k]) => !ours(k))), ...gucler };
  fs.writeFileSync(f, JSON.stringify(j, null, 1));
}
belgeBolumu(BELGE, 'cuggul-stat', [
  '| kimlik | ad (EN / TR) | CR | boyut | AC | can | saldırı | DC | tur hasarı (eğri / gerçek) | dokunaç | savunma sporu | LR |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ...DEFS.map((d) => { const [a, s] = d.rec.attacks; const S = KABILE[d.kab].spor;
    return `| ${d.id} | ${d.en} / ${d.tr} | ${d.rec.cr} | ${d.rec.size} | ${d.T.ac} | ${d.T.hp} | +${d.T.atk} | ${d.T.dc} | ${d.T.tur} / ${d.tur} | ${a.damageDice} + ${d.rec.riders.Tendril.extra[0].dice} ${TR_TUR[KABILE[d.kab].ek]} ×${a.repeat}, ${a.reachFt} ft | ${S.tr}: ${s.area.sizeFt} ft, ${ABIL_TR[S.save]}, ${s.damageDice} ${TR_TUR[S.tur]}, ${S.kosul ?? `hız ${S.etki.speedFt} ft`} | ${d.lr || '—'} |`; }),
].join('\n'));
console.log(`CUGGUL-KAYIT: ${DEFS.length} kayıt, ${DEFS.filter((d) => d.efsanevi).length} efsanevi eylemli, ${DEFS.filter((d) => d.lr).length} Legendary Resistance'lı.`);
