/**
 * Görev ANLATI-VE-MEKANIK 5: yeni yaratıkların CR tespiti (oyunun tahmincisi `estimateCr`, özel canavar kuralı). Tur hasarı taban
 * saldırılardan (Multiattack, ek hasar dahil; `taban.turGercek`), kurtarma zarlı imza saldırıları sayılmaz; planlı kurallar yok sayılır
 * (taban biçim). Çıktı: Markdown tablo (stdout). Kullanım: npx vite-node scripts/yeni-cr-tablo.ts
 */
import yeni from '../data/canavarlar-yeni.json';
import { estimateCr } from '../src/rules/crEstimate';

type T = { cr: number; ac: number; hp: number; atk: number; dc: number; turGercek: number };
const Y = yeni as unknown as { canavarlar: Array<{ id: string; cr: string; ac: number; hp: number }>; taban: Record<string, T> };
const num = (c: string) => (c.includes('/') ? Number(c.split('/')[0]) / Number(c.split('/')[1]) : Number(c));
console.log('| Kimlik | Hedef CR | Tahminci CR (savunma / saldırı) | AC | Can | Saldırı | Tur hasarı | DC | Sapma |');
console.log('|---|---|---|---|---|---|---|---|---|');
for (const m of Y.canavarlar) {
  const t = Y.taban[m.id]!;
  const e = estimateCr({ hp: m.hp, ac: m.ac, attackBonus: t.atk, damage: String(t.turGercek) });
  const fark = num(e.cr) - num(m.cr);
  console.log(`| ${m.id} | ${m.cr} | ${e.cr} (${e.defensive} / ${e.offensive}) | ${m.ac} | ${m.hp} | +${t.atk} | ${t.turGercek} | ${t.dc} | ${Math.abs(fark) >= 2 ? `**${fark > 0 ? '+' : ''}${fark}**` : (fark > 0 ? '+' : '') + fark} |`);
}
