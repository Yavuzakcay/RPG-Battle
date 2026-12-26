/** Görev CANAVAR-ESYA PR 1: `gizli` eşya (Barding; PR 2'den beri Marksman's Eyepatch açık) oluşturucunun eşya listesinde yok, öbürleri var. */
import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { Builder } from './Builder';
import { newCharacter } from '../rules/builder';

it('oluşturucuda canavar eşyaları seçilebilir, gizli olan listede yok', () => {
  const h = renderToStaticMarkup(<Builder initial={newCharacter('ce')} step={'equipment' as never} onSave={() => {}} onCancel={() => {}} />);
  expect(h).toContain('Khopesh');
  expect(h).toContain('Soul Sack');
  expect(h).not.toContain('Barding');
  expect(h).toContain('Eyepatch');
});
