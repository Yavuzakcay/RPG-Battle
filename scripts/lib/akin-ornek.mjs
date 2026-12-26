/** AKIN-20 ölçümünün örneği: bant × zorluk başına iki akın; biyomlar sırayla döner, her biyom dört kez gelir. */
import { readFileSync } from 'node:fs';

export function ornekAkinlar() {
  const { biyomlar, bantlar } = JSON.parse(readFileSync('data/akinlar.json', 'utf8'));
  const out = [];
  bantlar.forEach((_, b) => ['kolay', 'normal', 'zor', 'kabus'].forEach((z, i) => {
    const k = b * 4 + i;
    // Adım 5: aynı hücrede birbirinden uzak iki biyom; bant ilerledikçe sıra bir kayar.
    for (const d of [0, 5]) out.push(`${biyomlar[(k + b + d) % biyomlar.length].id}:${b + 1}:${z}`);
  }));
  return out;
}
