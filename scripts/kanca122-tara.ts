/**
 * Görev KANCA-122 A1d: kural sürümü 122'nin A1a (isabet sonrası ilkellerde `kritik`) ve A1b (silaha bağlı eşyanın isabet ilkelleri
 * yalnız o silahla) düzeltmelerinden davranışı değişen eşyaları tarar. Sayılara dokunmaz; yalnız liste.
 * Çalıştırma: npx vite-node scripts/kanca122-tara.ts  → harita/belgeler/KANCA122-ESYA-TARAMA.md
 */
import { writeFileSync } from 'node:fs';
import { items, loadClassData } from '../src/data';
import { bindableItem } from '../src/rules/itemBinding';
import { tetikOf, type Ilkel } from '../src/battle/paket/core';

type Katman = { ad: string; ilkeller: Ilkel[] };
type Paket = { ilkeller?: Ilkel[]; s110?: { ilkeller?: Ilkel[] }; s113?: { ilkeller?: Ilkel[]; ozellikler?: Array<{ id: string; ad: string; ilkeller: Ilkel[] }> };
  s114?: { ilkeller?: Ilkel[] }; s119?: { ilkeller?: Ilkel[] } };

function katmanlar(p: Paket): Katman[] {
  return [
    { ad: 'paket', ilkeller: p.ilkeller ?? [] },
    { ad: 's110', ilkeller: p.s110?.ilkeller ?? [] },
    { ad: 's113', ilkeller: p.s113?.ilkeller ?? [] },
    ...(p.s113?.ozellikler ?? []).map((o) => ({ ad: `s113/${o.id}`, ilkeller: o.ilkeller })),
    { ad: 's114', ilkeller: p.s114?.ilkeller ?? [] },
    { ad: 's119', ilkeller: p.s119?.ilkeller ?? [] },
  ].filter((k) => k.ilkeller.length);
}

const ozet = (p: Ilkel): string => {
  const parts = [p.tur, p.zar ? String(p.zar) : '', p.hasarTuru ? String(p.hasarTuru) : '', p.durum ? String(p.durum) : '',
    Array.isArray(p.kosul) && p.kosul.length ? `koşul ${(p.kosul as string[]).join(', ')}` : ''].filter(Boolean);
  return parts.join(' ');
};

await loadClassData();
const satirlar: string[] = [];
const kritikSatir: string[] = [];
let bagli = 0;
for (const it of items as Array<{ id: string; name: string; paket?: Paket; katalog?: { tr?: string } }>) {
  if (!it.paket) continue;
  for (const k of katmanlar(it.paket)) for (const p of k.ilkeller) {
    if (tetikOf(p) !== 'isabet') continue;
    const kritik = Array.isArray(p.kosul) && (p.kosul as string[]).includes('kritik');
    const ad = `${it.name}${it.katalog?.tr ? ` (${it.katalog.tr})` : ''}`;
    if (bindableItem(it.name)) {
      bagli++;
      satirlar.push(`| ${ad} | ${k.ad} | ${ozet(p)} | bütün silah saldırılarında (ve büyü saldırısında, ilkel izin veriyorsa) | yalnız bağlı silahla | zayıfladı |`);
    }
    if (kritik && p.tur !== 'ekHasar' && p.tur !== 'zarDegistir') {
      kritikSatir.push(`| ${ad} | ${k.ad} | ${ozet(p)} | hiç işlemiyordu (kritik bilgisi yoktu) | kritik vuruşta işler | güçlendi |`);
    }
  }
}

const md = `# KANCA-122 eşya taraması (A1d)

Kural sürümü 122'nin iki düzeltmesinden davranışı değişen eşyalar. Üretici: \`npx vite-node scripts/kanca122-tara.ts\`.
121 ve altı savaş (eski kayıt, replay) eski davranışta kalır. Eşya ve güç sayıları değişmedi.

## A1b: bağlı silah süzgeci (${bagli} ilkel)

Silaha bağlanan eşyanın (\`data/esya-silah-bagi.json\`) isabet ilkelleri yalnız bağlı silahla. Tek silahla savaşan karakterde fark yok;
ikinci silah, yan el, Unarmed Strike ya da büyü saldırısı artık eşyanın gücünü tetiklemez.

| Eşya | Katman | Güç (ilkel) | Önce | Sonra | Etki |
|---|---|---|---|---|---|
${satirlar.join('\n') || '| (yok) | | | | | |'}

## A1a: isabet sonrası ilkellerde kritik (${kritikSatir.length} ilkel)

\`durumUygula\`, \`zarEtkisi\`, \`isaret\` ve öteki isabet sonrası ilkeller \`kritik\` koşulunu görür (önceden hep yanlış sayılıyordu;
\`ekHasar\` ve \`zarDegistir\` zaten görüyordu).

| Eşya | Katman | Güç (ilkel) | Önce | Sonra | Etki |
|---|---|---|---|---|---|
${kritikSatir.join('\n') || '| (yok) | | | | | |'}
`;
writeFileSync('harita/belgeler/KANCA122-ESYA-TARAMA.md', md);
console.log(`A1b ${bagli} ilkel, A1a ${kritikSatir.length} ilkel → harita/belgeler/KANCA122-ESYA-TARAMA.md`);
