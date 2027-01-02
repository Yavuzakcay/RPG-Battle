/** Eşyanın kimin için olduğu ve neden kullanılamadığı (HEX-TAKIM D): oluşturucu, kuşanma paneli ve Akın ortak. Tembel parçalarda. */
import { armor, type Item } from '../data';
import { getLang, t } from '../i18n';
import { egitimIstemez, kusanmaTuru, kusanmaYetkin, tabanAdaylari } from '../rules/kusanma';
import { bareScores, requirementMet, type CharacterSheet } from '../rules/stats';
import { takmaKapsami, type TakmaEngeli } from '../rules/takmaKosulu';

/** Eşyanın neden takılamadığı (geçerli dilde). */
export function takmaMetni(x: TakmaEngeli): string {
  const T = t().builder.wiz.takma;
  if (x.neden === 'sinif') {
    // Yalnız bir alt sınıfına açık sınıf: "Wizard (Keskin Ezgi Öğretisi)".
    const l = x.siniflar.map((ad, i) => { const a = x.altSiniflar?.[i]; return a ? `${ad} (${a.map((n) => n[getLang()]).join(', ')})` : ad; });
    return T.sinif(l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ${T.ya} ${l[l.length - 1]}`);
  }
  return x.neden === 'tur' ? T.tur(x.tur, x.esya) : T[x.neden];
}

/** Kartın "kimin için" satırı: "Yalnız Ranger", "Büyü yapan sınıflar", "Longsword yetkinliği olan"; koşulu olmayan aksesuarda null. */
export function kapsamMetni(it: Item): string | null {
  const K = t().builder.wiz.kapsam, k = takmaKapsami(it), tur = kusanmaTuru(it);
  if (k) return k.neden === 'sinif' || k.neden === 'tur' ? takmaMetni(k) : K[k.neden];
  if (!tur) return null;
  const ad = tabanAdaylari(it);
  if (tur === 'silah') return ad.length === 1 ? K.silah(ad[0] as string) : K.secilen;
  if (tur === 'kol' || tur === 'odak' || tur === 'eldiven') return K.herkes;
  if (tur === 'kalkan') return K.zirh.shield;
  const turler = new Set(ad.map((n) => armor.find((a) => a.name === n)?.type ?? 'none')), ilk = [...turler][0];
  if (egitimIstemez(it) || turler.has('none')) return K.herkes;
  return turler.size === 1 && ilk && ilk !== 'none' ? K.zirh[ilk] : K.secilenZirh;
}

/** Seçimi engellemeyen uyarı: yetkinlik ya da eğitim yok (SRD: yine de kullanılır), giyme şartı tutmuyor. */
export function kullanimUyarisi(s: CharacterSheet, it: Item): string | null {
  const T = t().builder.wiz.takma, tur = kusanmaTuru(it);
  if (tur && tur !== 'kol' && tur !== 'odak' && tur !== 'eldiven' && !kusanmaYetkin(s, it)) return T.yetkinDegil[tur];
  return it.requires && !requirementMet(it, bareScores(s)) ? T.sart(it.requires.ability.toUpperCase(), it.requires.min) : null;
}
