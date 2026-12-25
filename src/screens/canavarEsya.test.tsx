/** Görev CANAVAR-ESYA PR 1: `gizli` eşyalar (Barding, Marksman's Eyepatch) oluşturucunun eşya listesinde yok, öbürleri var. */
import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder } from './Builder';
import { newCharacter } from '../rules/builder';

it('oluşturucuda canavar eşyaları seçilebilir, gizli olanlar listede yok', () => {
  const h = renderToStaticMarkup(<Builder initial={newCharacter('ce')} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
  expect(h).toContain('Khopesh');
  expect(h).toContain('Soul Sack');
  expect(h).not.toContain('Barding');
  expect(h).not.toContain('Eyepatch');
});
