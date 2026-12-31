/**
 * Görev V2-HARITA A (Aşama 1): v2 ızgara verisinin doğrulaması. Sorunların hepsini metin olarak döner (boşsa geçerli).
 * Sınırlar `data/v2-izgara.json`. Saf.
 */
import ayar from '../../../data/v2-izgara.json';
import { dortgenSorunu, isaretliAlan, type Dortgen, type Poligon } from './geometri';
import type { GorselHizasi, IzgaraVeri } from './model';

const KIMLIK = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Nesne kimliği v1 haritasındaki gibi (ör. `heykelGozu`). */
const NESNE = /^[a-z0-9]+(-?[A-Za-z0-9]+)*$/;
/** ORMAN-ACIKLIK: uzantı isteğe bağlı (yoksa derleme `.jpg`, `.jpeg`, `.png`, `.webp` arar; `scripts/lib/v2-gorsel.ts` `hamDosya`). */
const GORSEL = /^[a-z0-9-]+\/[A-Za-z0-9_-]+(\.(jpe?g|png|webp))?$/;

const tamsayi = (v: unknown, min: number, max: number): boolean => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const nokta = (p: unknown): boolean => Array.isArray(p) && p.length === 2 && p.every((x) => typeof x === 'number' && Number.isFinite(x));

function poligonSorunu(p: unknown): string | null {
  if (!Array.isArray(p) || p.length < 3) return 'en az 3 noktalı poligon olmalı';
  if (!p.every(nokta)) return 'noktalar [x, y] sayı çifti olmalı';
  if (Math.abs(isaretliAlan(p as Poligon)) < 1) return 'alanı sıfır';
  return null;
}

function dortgenHatasi(d: unknown, boyut: readonly [number, number] | undefined): string | null {
  if (!Array.isArray(d) || d.length !== 4) return '4 köşe olmalı (sol üst, sağ üst, sağ alt, sol alt)';
  const s = dortgenSorunu(d as unknown as Dortgen);
  if (s) return s;
  if (boyut) {
    const [w, h] = boyut;
    const p = ayar.kenarPayi;
    for (const [x, y] of d as unknown as Dortgen) if (x < -w * p || x > w * (1 + p) || y < -h * p || y > h * (1 + p)) return `köşe [${x}, ${y}] görselin çok dışında`;
  }
  return null;
}

/** Izgara verisinin sorunları. `haritalar` verilirse `v1` kimliği orada aranır; `bolgeler` verilirse bölge. */
export function izgaraHatalari(v: IzgaraVeri, opts: { haritalar?: ReadonlySet<string>; bolgeler?: ReadonlySet<string>; harfler?: ReadonlySet<string>; nesneTurleri?: ReadonlySet<string> } = {}): string[] {
  const e: string[] = [];
  const nerede = `Izgara "${String(v?.id)}"`;
  const ekle = (m: string): void => { e.push(`${nerede}: ${m}`); };
  if (!v || typeof v !== 'object') return [`${nerede}: nesne değil`];
  if (typeof v.id !== 'string' || !KIMLIK.test(v.id)) ekle('id küçük harf, rakam ve tire olmalı');
  if (typeof v.ad !== 'string' || !v.ad.trim()) ekle('ad boş');
  if (typeof v.bolge !== 'string' || !KIMLIK.test(v.bolge)) ekle('bolge geçersiz');
  else if (opts.bolgeler && !opts.bolgeler.has(v.bolge)) ekle(`bölge "${v.bolge}" harita-bolgeleri.json'da yok`);
  if (v.v1 !== null && typeof v.v1 !== 'string') ekle('v1 harita kimliği ya da null olmalı');
  else if (typeof v.v1 === 'string' && opts.haritalar && !opts.haritalar.has(v.v1)) ekle(`v1 haritası "${v.v1}" yok`);
  if (v.v1Hiza !== undefined) {
    if (v.v1 === null) ekle('v1Hiza v1 haritası ister');
    for (const eksen of ['sutun', 'satir'] as const) {
      const c = v.v1Hiza[eksen];
      if (!Array.isArray(c) || c.length < 2 || !c.every(nokta)) ekle(`v1Hiza.${eksen}: en az 2 [v1, v2] çifti olmalı`);
      else if (c.some((p, i) => i > 0 && !(p[0] > c[i - 1]![0] && p[1] > c[i - 1]![1]))) ekle(`v1Hiza.${eksen}: çiftler artan olmalı`);
    }
  }
  if (!ayar.durumlar.includes(v.durum)) ekle(`durum ${ayar.durumlar.join('|')} olmalı`);

  let boyut: readonly [number, number] | undefined;
  if (!Array.isArray(v.gorseller) || v.gorseller.length === 0) ekle('en az bir görsel gerekir');
  else {
    const varyantlar = new Set<string>();
    v.gorseller.forEach((g, i) => {
      if (typeof g?.varyant !== 'string' || !KIMLIK.test(g.varyant)) ekle(`görsel ${i + 1}: varyant geçersiz`);
      else if (varyantlar.has(g.varyant)) ekle(`görsel ${i + 1}: varyant "${g.varyant}" yinelenmiş`);
      else varyantlar.add(g.varyant);
      if (g?.hiza !== undefined) {
        const { olcek: o, kayma: k } = g.hiza as GorselHizasi;
        if (i === 0) ekle('ilk görselde hiza olmaz (ızgara ona bağlı)');
        if (!nokta(o) || !nokta(k) || o.some((n: number) => n < 0.9 || n > 1.1) || k.some((n: number) => Math.abs(n) > 200)) ekle(`görsel ${i + 1}: hiza.olcek 0,9..1,1 ve hiza.kayma ±200 piksel olmalı`);
      }
      if (g?.en !== undefined && (i !== 0 || !tamsayi(g.en, 512, 4096) || (Array.isArray(g.boyut) && g.en > g.boyut[0]))) ekle(`görsel ${i + 1}: en yalnız ilk görselde, 512..4096 ve görsel eninden büyük olmamalı`);
      if (typeof g?.dosya !== 'string' || !GORSEL.test(g.dosya)) ekle(`görsel ${i + 1}: dosya "<bolge>/<ad>" ya da "<bolge>/<ad>.jpg|png|webp" olmalı`);
      if (!Array.isArray(g?.boyut) || g.boyut.length !== 2 || !g.boyut.every((n: unknown) => tamsayi(n, 1, 20000))) ekle(`görsel ${i + 1}: boyut [genişlik, yükseklik] olmalı`);
      else if (g.kademe !== undefined && !tamsayi(g.kademe, 1, 4)) ekle(`görsel ${i + 1}: kademe 1..4 olmalı`);
      else if (!boyut) boyut = g.boyut;
      else if (!g.hiza && (g.boyut[0] !== boyut[0] || g.boyut[1] !== boyut[1])) ekle(`görsel ${i + 1}: boyut ilk görselden farklı (köşeler aynı piksellere bağlı)`);
    });
  }

  const iz = v.izgara;
  if (!iz || typeof iz !== 'object') { ekle('izgara yok'); return e; }
  if (!tamsayi(iz.sutun, ayar.sutun.min, ayar.sutun.max)) ekle(`izgara.sutun ${ayar.sutun.min}..${ayar.sutun.max} tamsayı olmalı`);
  if (!tamsayi(iz.satir, ayar.satir.min, ayar.satir.max)) ekle(`izgara.satir ${ayar.satir.min}..${ayar.satir.max} tamsayı olmalı`);
  const ks = dortgenHatasi(iz.kose, boyut);
  if (ks) ekle(`izgara.kose: ${ks}`);
  if (!ayar.duzlemler.includes(iz.duzlem)) ekle(`izgara.duzlem ${ayar.duzlemler.join('|')} olmalı`);
  if (iz.aci !== undefined && !(typeof iz.aci === 'number' && iz.aci >= 0 && iz.aci <= 90)) ekle('izgara.aci 0..90 olmalı');
  if (iz.seviyeKayma !== undefined && !nokta(iz.seviyeKayma)) ekle('izgara.seviyeKayma [dx, dy] olmalı');
  if (v.yukseklik?.length && !iz.seviyeKayma) ekle('yükseklik bölgesi var: izgara.seviyeKayma gerekir');

  (v.maske ?? []).forEach((m, i) => { const s = poligonSorunu(m); if (s) ekle(`maske ${i + 1}: ${s}`); });
  const adlilar = (liste: readonly { ad: string; poligon: Poligon }[] | undefined, ad: string): void => {
    const gor = new Set<string>();
    (liste ?? []).forEach((a, i) => {
      if (typeof a?.ad !== 'string' || !a.ad.trim()) ekle(`${ad} ${i + 1}: ad boş`);
      else if (gor.has(a.ad)) ekle(`${ad} "${a.ad}": ad yinelenmiş`);
      else gor.add(a.ad);
      const s = poligonSorunu(a?.poligon);
      if (s) ekle(`${ad} "${a?.ad ?? i + 1}": ${s}`);
    });
  };
  adlilar(v.engeller, 'engel');
  adlilar(v.yariEngel, 'yarı engel');
  adlilar(v.cikis, 'çıkış');
  adlilar(v.zemin, 'zemin');
  for (const [ad, liste, zorunlu] of [['engel', v.engeller, false], ['yarı engel', v.yariEngel, false], ['zemin', v.zemin, true]] as const) {
    (liste ?? []).forEach((a) => {
      if (a.harf === undefined ? zorunlu : typeof a.harf !== 'string' || a.harf.length !== 1 || (opts.harfler && !opts.harfler.has(a.harf))) ekle(`${ad} "${a.ad}": harf bilinen tek bir zemin harfi olmalı`);
    });
  }
  // Dar kenar (`data/dar-kenar.json`): düşme derinliği 10 ft ve üstü (altı hasarsız), 10'un katı.
  for (const a of [...(v.engeller ?? []), ...(v.zemin ?? [])]) if (a.dusme !== undefined && !(tamsayi(a.dusme?.ft, 10, 200) && a.dusme.ft % 10 === 0)) ekle(`"${a.ad}": dusme.ft 10..200 ve 10'un katı olmalı`);
  const nesneIds = new Set<string>();
  (v.nesneler ?? []).forEach((n, i) => {
    if (typeof n?.id !== 'string' || !NESNE.test(n.id)) ekle(`nesne ${i + 1}: id geçersiz`);
    else if (nesneIds.has(n.id)) ekle(`nesne "${n.id}": id yinelenmiş`);
    else nesneIds.add(n.id);
    if (typeof n?.tur !== 'string' || (opts.nesneTurleri && !opts.nesneTurleri.has(n.tur))) ekle(`nesne "${n?.id ?? i + 1}": tür bilinmiyor`);
    const s = poligonSorunu(n?.poligon);
    if (s) ekle(`nesne "${n?.id ?? i + 1}": ${s}`);
  });
  for (const [ad, k] of Object.entries(v.resimde ?? {})) if (typeof k !== 'boolean' && !(Array.isArray(k) && k.length && k.every((x) => typeof x === 'string'))) ekle(`resimde "${ad}": true, false ya da varyant listesi olmalı`);
  (v.yerler ?? []).forEach((y, i) => {
    if (typeof y?.yol !== 'string' || !y.yol) ekle(`yer ${i + 1}: yol eksik`);
    if (!!y?.poligon === !!y?.noktalar) ekle(`yer "${y?.yol}": poligon ya da noktalar (yalnız biri) olmalı`);
    const s = y?.poligon ? poligonSorunu(y.poligon) : y?.noktalar?.every(nokta) ? null : 'noktalar [x, y] listesi olmalı';
    if (s) ekle(`yer "${y?.yol}": ${s}`);
  });
  (v.cikis ?? []).forEach((c) => { if (c.hedef !== undefined && c.hedef !== null && typeof c.hedef !== 'string') ekle(`çıkış "${c.ad}": hedef kimlik ya da null olmalı`); });
  adlilar(v.yukseklik, 'yükseklik');
  (v.yukseklik ?? []).forEach((b) => { if (!tamsayi(b.seviye, ayar.seviye.min, ayar.seviye.max) || b.seviye === 0) ekle(`yükseklik "${b.ad}": seviye ${ayar.seviye.min}..${ayar.seviye.max} arası, 0 dışında tamsayı olmalı`); });

  const hucre = new Map<string, string>();
  (v.rampa ?? []).forEach((r, i) => {
    const ad = typeof r?.ad === 'string' && r.ad.trim() ? r.ad : `${i + 1}`;
    if (ad === `${i + 1}`) ekle(`rampa ${i + 1}: ad boş`);
    const a = r?.alan;
    if (!Array.isArray(a) || a.length !== 4 || !a.every((n) => Number.isInteger(n))) { ekle(`rampa "${ad}": alan [sütun1, satır1, sütun2, satır2] olmalı`); return; }
    const [c1, r1, c2, r2] = a;
    if (!(c1 >= 1 && r1 >= 1 && c1 <= c2 && r1 <= r2 && c2 <= iz.sutun && r2 <= iz.satir)) ekle(`rampa "${ad}": alan ızgara dışında ya da ters`);
    else for (let c = c1; c <= c2; c++) for (let w = r1; w <= r2; w++) {
      const k = `${c},${w}`;
      const onceki = hucre.get(k);
      if (onceki) { ekle(`rampa "${ad}": [${c}, ${w}] "${onceki}" ile çakışıyor`); return; }
      hucre.set(k, ad);
    }
    if (!tamsayi(r.alt, ayar.seviye.min, ayar.seviye.max) || !tamsayi(r.ust, ayar.seviye.min, ayar.seviye.max)) ekle(`rampa "${ad}": alt/ust ${ayar.seviye.min}..${ayar.seviye.max} tamsayı olmalı`);
    if (r.tur !== undefined && r.tur !== 'basamak' && r.tur !== 'yokus') ekle(`rampa "${ad}": tur basamak|yokus olmalı`);
    if (r.eksen !== 'satir' && r.eksen !== 'sutun') ekle(`rampa "${ad}": eksen satir|sutun olmalı`);
    if (r.kose !== undefined) { const s = dortgenHatasi(r.kose, boyut); if (s) ekle(`rampa "${ad}" kose: ${s}`); }
  });
  return e;
}
