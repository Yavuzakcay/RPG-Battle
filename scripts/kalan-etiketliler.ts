/**
 * Görev TEMIZLIK-DND G: `npx vite-node scripts/kalan-etiketliler.ts [--cikti <yol>]` → harita/belgeler/KALAN-ETIKETLILER.md.
 * Kaynak YAKINDA-ENVANTER ile aynı liste (`src/data/gostermelik.ts` `gostermelikEnvanter`): göstermelik olmayan ama tam da
 * çalışmayan her kayıt (kısmi, hikâye, savaş dışı) bir satır. Elle düzenlenmez; satırların sınıflandırması (eksik cümlesi, neden
 * türü, taktik etki, zorluk) aşağıdaki anahtar sözcük kurallarıyla, kart etiketi oyunun TR/EN metin tablolarından okunur.
 */
import fs from 'node:fs';
import { items, katalogMonsters, loadClassData, loadMonsters, monsters } from '../src/data';
import type { Item } from '../src/data/types';
import { loadSimContent } from '../src/sim/simIcerik';
import { gostermelikEnvanter, type GKayit } from '../src/data/gostermelik';
import { visibleSubclasses } from '../src/rules/subclasses';
import { ILKELLER, ilkelKismi } from '../src/content/ilkelSema';
import { loadLang, loadTrExtra } from '../src/i18n';
import { STRINGS_TR, type Strings } from '../src/i18n/strings';
import yeniCanavarlar from '../data/canavarlar-yeni.json';

await Promise.all([loadClassData(), loadMonsters(), loadTrExtra(), loadLang('en')]);
const icerik = await loadSimContent();
const EN: Strings = (await import('../src/i18n/strings.en')).en;
const TR: Strings = STRINGS_TR;
const out = process.argv.includes('--cikti') ? process.argv[process.argv.indexOf('--cikti') + 1] ?? '' : 'harita/belgeler/KALAN-ETIKETLILER.md';

type Taktik = 'yüksek' | 'orta' | 'düşük';
type Zorluk = 'kolay' | 'orta' | 'zor';
type NedenTur = 'motor kısıtı' | 'tasarım sadeleştirmesi' | 'savaş dışı';
interface Satir { tur: string; durum: string; adEn: string; adTr: string; kimlik: string; etiketTr: string; etiketEn: string; eksik: string; neden: NedenTur; taktik: Taktik; zorluk: Zorluk }

const TUR: Record<GKayit['kategori'], string> = {
  'katalog-esya': 'katalog eşyası', 'canavar-eki': 'canavar eki', altsinif: 'alt sınıf', sinif: 'sınıf', 'canavar-imza': 'yeni yaratık',
  esya: 'SRD eşyası', soy: 'tür soyu', altsoy: 'alt soy', feat: 'feat', invocation: 'Invocation', ustalik: 'silah ustalığı', buyu: 'büyü', 'canavar-tepki': 'canavar tepkisi',
};
const DURUM: Record<string, string> = { kismi: 'kısmi', hikaye: 'hikâye', 'savas-disi': 'savaş dışı', yok: 'göstermelik' };
const cell = (s: string | number | undefined) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ').trim();

// --- Ad ve kart etiketi kaynakları ---------------------------------------------------------------------------------------------
const itemById = new Map(items.map((it) => [it.id, it as Item & { katalog?: { tr?: string; ozellikler?: Array<{ ad: string; durum: string; not?: string }> } }]));
const monById = new Map([...monsters, ...katalogMonsters].map((m) => [m.id, m]));
const yeniAd = (yeniCanavarlar as unknown as { adlar?: Record<string, { tr?: string; en?: string }> }).adlar ?? {};
const subFeat = new Map<string, { name: { tr: string; en: string }; ilkeller?: Array<Record<string, unknown>> }>();
const subName = new Map<string, { tr: string; en: string }>();
for (const cls of ['barbarian', 'bard', 'cleric', 'druid', 'fighter', 'monk', 'paladin', 'ranger', 'rogue', 'sorcerer', 'warlock', 'wizard']) {
  for (const sub of visibleSubclasses(cls)) {
    subName.set(`${cls}/${sub.id}`, sub.name as { tr: string; en: string });
    for (const f of sub.features) subFeat.set(`${cls}/${sub.id}:${f.id}`, f as never);
  }
}

function adlar(k: GKayit): [string, string] {
  if (k.kategori === 'katalog-esya') {
    const it = itemById.get(k.kaynak); const i = Number(k.kimlik.split('#')[1]);
    const o = it?.katalog?.ozellikler?.[i];
    return [`${it?.name ?? k.kaynak}: ${o?.ad ?? ''} (özellik adı yalnız TR)`, `${it?.katalog?.tr ?? it?.name ?? k.kaynak}: ${o?.ad ?? ''}`];
  }
  if (k.kategori === 'altsinif') {
    const f = subFeat.get(k.kimlik); const s = subName.get(k.kaynak);
    return [`${s?.en ?? k.kaynak}: ${f?.name.en ?? k.ad}`, `${s?.tr ?? k.kaynak}: ${f?.name.tr ?? k.ad}`];
  }
  if (k.kategori === 'canavar-eki' || k.kategori === 'canavar-imza') {
    const m = monById.get(k.kaynak); const en = yeniAd[k.kaynak]?.en ?? m?.name ?? k.kaynak; const tr = yeniAd[k.kaynak]?.tr ?? m?.name ?? k.kaynak;
    return [`${en}: ${k.ad}`, `${tr}: ${k.ad}`];
  }
  // SD4: sınıf özelliği, SRD eşyası ve soy eki adları iki dilde aynı (İngilizce) ya da yalnız TR yazılmış.
  return [k.ad, k.ad];
}

function etiket(k: GKayit, S: Strings): string {
  const dex = S.dex as unknown as { status: Record<string, string>; pro: { badge: Record<string, string>; katDurum: Record<string, string> } };
  const b = S.builder as unknown as { legend: Record<string, string>; storyTag: string; wiz: { offCombat: string } };
  switch (k.kategori) {
    case 'katalog-esya': {
      const o = itemById.get(k.kaynak)?.katalog?.ozellikler?.[Number(k.kimlik.split('#')[1])];
      return `${o?.ad ?? k.ad} · ${dex.pro.katDurum[k.durum] ?? k.durum}${o?.not ? ' (+ not)' : ''}`;
    }
    case 'esya': return dex.pro.badge[k.durum === 'kismi' ? 'part' : 'off'] ?? '';
    case 'altsinif': case 'altsoy': return dex.status[k.durum] ?? k.durum;
    case 'sinif': return k.durum === 'kismi' ? b.legend.partial ?? '' : k.durum === 'hikaye' ? b.storyTag : b.legend.none ?? '';
    case 'soy': return k.durum === 'savas-disi' ? b.wiz.offCombat : dex.status[k.durum] ?? k.durum;
    case 'canavar-eki': case 'canavar-imza': return '';
    default: return dex.status[k.durum] ?? k.durum;
  }
}

// --- Eksik cümlesi ve sınıflandırma (anahtar sözcük kuralları) ------------------------------------------------------------------
const ONEK = /^(?:[A-ZÇĞİÖŞÜ0-9-]+(?: [A-ZÇĞİÖŞÜ0-9-]+)*(?:\s*\([^)]*\))?(?: ile (?:bağlandı|tamamlandı))?\s*[:,]\s*)+/u;
function paketEksik(k: GKayit): string {
  const f = subFeat.get(k.kimlik);
  const parcalar: string[] = [];
  for (const raw of f?.ilkeller ?? []) {
    const spec = ILKELLER[raw.tur as string];
    for (const alan of ilkelKismi(raw)) parcalar.push(`${String(raw.tur)}.${alan}${spec?.alanlar[alan]?.kismi ? `: ${spec.alanlar[alan]!.kismi}` : ''}`);
  }
  return parcalar.length ? `Kısmi ilkel alanı: ${parcalar.join('; ')}.` : 'Paket kısmi işaretli; hangi parçanın eksik olduğu pakette yazmıyor (ilkellerde kısmi alan yok, metnin bir parçası ilkellere çevrilmemiş).';
}
/** Parantez dışındaki `;` ve cümle sonunda böler. */
function yanCumleler(n: string): string[] {
  const out: string[] = []; let cur = ''; let d = 0;
  for (let i = 0; i < n.length; i++) {
    const ch = n[i]!;
    if (ch === '(') d++; else if (ch === ')') d = Math.max(0, d - 1);
    if (d === 0 && (ch === ';' || (ch === '.' && /\s/.test(n[i + 1] ?? ' ') && !/\d/.test(n[i - 1] ?? '')))) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}
/** Eksik bildiren yan cümle: "yok/değil" ya da olumsuz fiil (…maz/…mez), "planlı", "bekler". */
const EKSIK = /(?<!\p{L})(yok|yoktur|değil|savaş dışı|yerine|planlı|bekler)(?!\p{L})|\p{L}+(?:maz|mez|madı|medi)(?!\p{L})/u;
const cap = (x: string) => `${x.charAt(0).toUpperCase()}${x.slice(1)}`;
/** Paket kısmilerinde eksik notu yoksa taktik etki özelliğin açıklamasından. */
const paketMetni = (k: GKayit) => { const f = subFeat.get(k.kimlik) as { description?: { tr?: string } } | undefined; return f?.description?.tr ?? ''; };
function eksikOf(k: GKayit): string {
  const n = (k.neden ?? '').replace(ONEK, '').replace(/⚠\s*/g, '').trim();
  if (k.durum === 'hikaye' || k.durum === 'savas-disi') {
    if (!n) return 'Savaşta mekanik karşılığı yok (hikâye/anlatım).';
    return /yok|savaş dışı/u.test(n) ? `${cap(n.replace(/\.$/, ''))}.` : `Savaşta mekanik karşılığı yok: ${n.replace(/\.$/, '')}.`;
  }
  if (k.kategori === 'altsinif' && !k.neden) return paketEksik(k);
  const yan = yanCumleler(n);
  const eksik = yan.filter((x) => EKSIK.test(x));
  if (!eksik.length) return yan.length ? `Asıl metinden farkı: ${yan.join('; ').replace(/\.$/, '')}.` : '(veride not yok)';
  return `${cap(eksik.join('; ').replace(/\.$/, ''))}.`;
}
function nedenOf(k: GKayit, eksik: string): NedenTur {
  if (k.durum !== 'kismi') return 'savaş dışı';
  if (/savaş dışı|24 saat|uzun dinlenme|hizalanma|telepati|hikâye/u.test(eksik)) return 'savaş dışı';
  if (/^Asıl metinden farkı|yerine|olarak|karşılığı|sadele|yaklaşık|basitle|bütün |kendiliğinden|her savaş|tek seçim|yalnız kritikte|merkezsin/u.test(eksik)) return 'tasarım sadeleştirmesi';
  return 'motor kısıtı';
}
const YUKSEK = /hasar|kurtul|\bsave\b|avantaj|dezavantaj|\bAC\b|isabet|saldırı|Prone|Restrained|Stunned|Paralyzed|Incapacitated|Charmed|Frightened|yakala|hız 0|eylem|tepki|boğul|denetim|büyü|kritik|\d+d\d+/iu;
const ORTA = /hareket|\bft\b|alan|altıgen|ışık|loş|görün|zorlu arazi|itme|yük|geçici can|direnç|yüzey|taşın|sürükle|kayma|uçuş|yer değiştir/iu;
function taktikOf(k: GKayit, eksik: string): Taktik {
  if (k.durum !== 'kismi') return 'düşük';
  if (/Kısmi ilkel alanı|Paket kısmi/u.test(eksik)) { const m = paketMetni(k); return YUKSEK.test(m) ? 'orta' : ORTA.test(m) ? 'orta' : 'düşük'; }
  return YUKSEK.test(eksik) ? 'yüksek' : ORTA.test(eksik) ? 'orta' : 'düşük';
}
const ZOR = /konsantrasyon|birlikte (?:hareket|taşın)|AC\/HP|AC'si\/HP|nesne|telepati|hizalanma|yol bul|dinlenme takibi|ekonomi|zincir|altıgenine girme|seçim(?:i)? yok|Ethereal|kopyalanmaz|sözlü bileşen|denetim sınırı|irade dışı|her savaş (?:dolu|başında)/iu;
const KOLAY = /\+\d|bonus|geçici can|\b\d+d\d+\b|\b\d+ ft\b|süre|\btur\b|yük|direnç|hız −|yarıçap|loş olması/iu;
function zorlukOf(k: GKayit, eksik: string): Zorluk {
  if (k.durum !== 'kismi') return 'zor';
  if (/Paket kısmi/u.test(eksik)) return 'orta';
  if (ZOR.test(eksik)) return 'zor';
  if (KOLAY.test(eksik)) return 'kolay';
  return 'orta';
}

// --- Satırlar ------------------------------------------------------------------------------------------------------------------
const kayitlar = gostermelikEnvanter().filter((k) => k.durum !== 'yok');
const satirlar: Satir[] = kayitlar.map((k) => {
  const [adEn, adTr] = adlar(k);
  const eksik = eksikOf(k);
  const trE = etiket(k, TR); const enE = etiket(k, EN);
  return {
    tur: TUR[k.kategori] ?? k.kategori, durum: DURUM[k.durum] ?? k.durum, adEn, adTr, kimlik: k.kimlik,
    etiketTr: trE || '(kartta durum etiketi yok)', etiketEn: enE || '(no status label on the card)',
    eksik, neden: nedenOf(k, eksik), taktik: taktikOf(k, eksik), zorluk: zorlukOf(k, eksik),
  };
});
const TO: Record<Taktik, number> = { yüksek: 0, orta: 1, düşük: 2 };
const ZO: Record<Zorluk, number> = { kolay: 0, orta: 1, zor: 2 };
satirlar.sort((a, b) => TO[a.taktik] - TO[b.taktik] || ZO[a.zorluk] - ZO[b.zorluk] || a.tur.localeCompare(b.tur, 'tr') || a.kimlik.localeCompare(b.kimlik));

const turler = [...new Set(satirlar.map((s) => s.tur))].sort((a, b) => a.localeCompare(b, 'tr'));
const durumlar = ['kısmi', 'hikâye', 'savaş dışı'];
const say = (f: (s: Satir) => boolean) => satirlar.filter(f).length;
const L: string[] = [
  '# Kalan etiketli kayıtlar (Görev TEMIZLIK-DND G)',
  '',
  '`npx vite-node scripts/kalan-etiketliler.ts` üretir; elle düzenlenmez. Kaynak liste YAKINDA-ENVANTER ile aynı (`src/data/gostermelik.ts` `gostermelikEnvanter`): göstermelik kayıt (oyunda karşılığı olmayan) yok; burada tam çalışmayıp kartta etiketli kalan her kayıt bir satır.',
  `Alt sınıf paketleri: ${icerik === 'icerik' ? '`icerik/`' : 'fikstür (12 SRD alt sınıfı)'}. Kart etiketi oyunun metin tablolarından (TR / EN): katalog eşyası Dungeondex prospektüs satırı, SRD eşyası prospektüs rozeti, alt sınıf Dungeondex durumu, sınıf oluşturucunun "Sınıf güçlerin" lejandı, soy eki oluşturucu ⓘ notu.`,
  '',
  'Sınıflandırma kuralları betikte (anahtar sözcük; elle not yok): **eksik** verideki notun "… yok / değil / yerine …" yan cümleleri; **neden** hikâye/savaş dışı durum ya da "24 saat, uzun dinlenme, hizalanma, telepati" → savaş dışı, "yerine, olarak, karşılığı, bütün, kendiliğinden, her savaş…" → tasarım sadeleştirmesi, kalan → motor kısıtı; **taktik etki** eksikte hasar, kurtulma, avantaj, AC, isabet, saldırı, durum, eylem/tepki, büyü, zar → yüksek; hareket, alan, ışık, yük, geçici can, direnç, yüzey → orta; kalan ve bütün hikâye/savaş dışı → düşük; **zorluk** konsantrasyon, birlikte taşınma, nesne AC/HP, telepati, eylem ekonomisi, seçim istemi, kopyalama… → zor; sayı/bonus/zar/süre/ft/yük/direnç farkı → kolay; kalan → orta (savaş dışı kayıtlar zor: savaş modelinin dışında).',
  '',
  '"çalışmıyor-paket" durumu yalnız kullanıcının içe aktardığı dış pakette olur (tarayıcı belleği, `rpg-battle-icerik`; betik göremez); depodaki `icerik/` paketlerinde 0.',
  '',
  '## Özet',
  '',
  `Toplam **${satirlar.length}** kayıt: kısmi ${say((s) => s.durum === 'kısmi')}, hikâye ${say((s) => s.durum === 'hikâye')}, savaş dışı ${say((s) => s.durum === 'savaş dışı')}, çalışmıyor-paket 0.`,
  '',
  `| Tür | ${durumlar.join(' | ')} | toplam |`,
  `|---|${durumlar.map(() => '---:').join('|')}|---:|`,
  ...turler.map((t) => `| ${t} | ${durumlar.map((d) => say((s) => s.tur === t && s.durum === d)).join(' | ')} | ${say((s) => s.tur === t)} |`),
  `| **toplam** | ${durumlar.map((d) => say((s) => s.durum === d)).join(' | ')} | ${satirlar.length} |`,
  '',
  '| Taktik etki \\ zorluk | kolay | orta | zor |',
  '|---|---:|---:|---:|',
  ...(['yüksek', 'orta', 'düşük'] as Taktik[]).map((t) => `| ${t} | ${(['kolay', 'orta', 'zor'] as Zorluk[]).map((z) => say((s) => s.taktik === t && s.zorluk === z)).join(' | ')} |`),
  '',
  `Neden: motor kısıtı ${say((s) => s.neden === 'motor kısıtı')}, tasarım sadeleştirmesi ${say((s) => s.neden === 'tasarım sadeleştirmesi')}, savaş dışı ${say((s) => s.neden === 'savaş dışı')}.`,
  '',
  '## Liste (önce taktik yüksek + kolay)',
  '',
  '| Taktik | Zorluk | Tür | Durum | Ad (EN) | Ad (TR) | Kart etiketi (TR / EN) | Eksik | Neden |',
  '|---|---|---|---|---|---|---|---|---|',
  ...satirlar.map((s) => `| ${s.taktik} | ${s.zorluk} | ${s.tur} | ${s.durum} | ${cell(s.adEn)} | ${cell(s.adTr)} (\`${cell(s.kimlik)}\`) | ${cell(s.etiketTr)} / ${cell(s.etiketEn)} | ${cell(s.eksik)} | ${s.neden} |`),
  '',
];
fs.writeFileSync(out, L.join('\n'));
console.log(`${out}: ${satirlar.length} kayıt (kısmi ${say((s) => s.durum === 'kısmi')}, hikâye ${say((s) => s.durum === 'hikâye')}, savaş dışı ${say((s) => s.durum === 'savaş dışı')}); taktik yüksek + kolay ${say((s) => s.taktik === 'yüksek' && s.zorluk === 'kolay')}`);
