/** Görev CANAVAR-ESYA PR 1: `gizli` eşyalar (Barding, Marksman's Eyepatch) oluşturucunun eşya listesinde yok, öbürleri var. */
import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder } from './Builder';
import { BuyuluListe } from './builder/Buyulu';
import { newCharacter } from '../rules/builder';

it('oluşturucuda canavar eşyaları seçilebilir, gizli olanlar listede yok', () => {
  const h = renderToStaticMarkup(<Builder initial={newCharacter('ce')} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
  // Görev KUSANMA PR 2: silah ve zırhlar kendi "Büyülü" bölümünde (aranarak).
  const buyulu = (tur: 'silah' | 'zirh', ara: string) => renderToStaticMarkup(<BuyuluListe ilkArama={ara} sheet={newCharacter('ce').sheet} tur={tur} yalnizYetkin={false} engel={() => null} onSec={() => {}} />);
  expect(buyulu('silah', 'Khopesh')).toContain('data-esya="khopesh"');
  expect(buyulu('zirh', 'Barding')).not.toContain('data-esya=');
  expect(h).toContain('Soul Sack');
  expect(h).not.toContain('Barding');
  expect(h).not.toContain('Eyepatch');
});
