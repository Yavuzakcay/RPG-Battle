/** Görev ILK-SAVAS: eğitim savaşının ekranı (tembel): oturumu bellekte kurar, savaş ekranını eğitim katmanıyla açar; hiçbir şey kaydetmez. */
import { useState } from 'react';
import { Battle } from '../MapBattle';
import { ilkSavasIsaretle } from '../app/ilkSavas';
import { KAHRAMAN, ilkSavasOturumu } from '../app/ilkSavasKur';
import { t } from '../i18n';

export function IlkSavas(props: { onExit: () => void }) {
  const [deneme, setDeneme] = useState(() => ({ no: 0, oturum: ilkSavasOturumu() }));
  const cik = (nasil: 'bitti' | 'atlandi'): void => { ilkSavasIsaretle(nasil); props.onExit(); };
  return (
    <Battle key={deneme.no} initial={deneme.oturum} exitLabel={t().common.home}
      onExit={(final) => cik(final?.status === 'finished' ? 'bitti' : 'atlandi')}
      egitim={{ id: KAHRAMAN, onAtla: () => cik('atlandi'), onBitir: () => cik('bitti'), onTekrar: () => setDeneme((d) => ({ no: d.no + 1, oturum: ilkSavasOturumu() })) }} />
  );
}
