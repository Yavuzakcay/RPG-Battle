/**
 * KUCUK-ARTIK-2: savaş verisinde iki dilde yazılı adlar ve kısa notlar → Türkçesinden İngilizcesi. Motor olaya ve etkiye Türkçe
 * adı yazar; arayüz karşılığını aynı kayıttaki İngilizce alandan bulur (`ui/reasons.ts`). Savaş parçasında (motor bu dosyaları zaten yükler).
 */
import araziBuyuEtkileri from '../../data/arazi-buyu-etkileri.json';
import bosslarMuhur from '../../data/bosslar-muhur.json';
import canavarYetenekleri from '../../data/canavar-yetenekleri.json';
import canavarlarYeni from '../../data/canavarlar-yeni.json';
import celestial from '../../data/celestial.json';
import dikey from '../../data/dikey.json';
import efsanevi from '../../data/efsanevi.json';
import engeller from '../../data/engeller.json';
import hareket from '../../data/hareket.json';
import hazirla from '../../data/hazirla.json';
import imza from '../../data/imza.json';
import imzaSilahlari from '../../data/imza-silahlari.json';
import k74 from '../../data/k74.json';
import kagitDusmanlar from '../../data/kagit-dusmanlar.json';
import kaleKapi from '../../data/kale-kapi.json';
import karadul from '../../data/karadul.json';
import katalogGucler from '../../data/katalog-gucler.json';
import mahserKadro from '../../data/mahser-kadro.json';
import nesneHareket from '../../data/nesne-hareket.json';
import nesneler from '../../data/nesneler.json';
import sakatlik from '../../data/sakatlik.json';
import yuzeyler from '../../data/yuzeyler.json';
import { setVeriEn, setYaratikEn } from './motorEn';

export const VERILER: unknown[] = [araziBuyuEtkileri, bosslarMuhur, canavarYetenekleri, canavarlarYeni, celestial, dikey, efsanevi, engeller, hareket, hazirla, imza, imzaSilahlari, k74, kagitDusmanlar, kaleKapi, karadul, katalogGucler, mahserKadro, nesneHareket, nesneler, sakatlik, yuzeyler];

const ALANLAR = [['tr', 'en'], ['ad', 'en'], ['name', 'en'], ['ad', 'adEn'], ['name', 'nameEn']] as const;

/** `{ tr, en }` ve benzeri çiftlerin sözlüğü; aynı Türkçe ad iki kez geçerse ilk kayıt kalır. */
export function veriSozlugu(veriler: unknown[] = VERILER): Record<string, string> {
  const out: Record<string, string> = {};
  const gez = (o: unknown): void => {
    if (Array.isArray(o)) { o.forEach(gez); return; }
    if (!o || typeof o !== 'object') return;
    const r = o as Record<string, unknown>;
    for (const [a, b] of ALANLAR) {
      const tr = r[a], en = r[b];
      if (typeof tr === 'string' && typeof en === 'string' && tr !== en && !(tr in out)) out[tr] = en;
    }
    Object.values(r).forEach(gez);
  };
  veriler.forEach(gez);
  return out;
}

setVeriEn(veriSozlugu);
setYaratikEn(veriSozlugu([mahserKadro]));
