/**
 * Görev SAKATLIK-S4 (yalnız arayüz): savaş ekranının sakatlık seçicileri, `MapBattle`'dan çıkarıldı (davranış aynı; çizim testi
 * `src/ui/sakatlikPickers.test.tsx`). Uygunluk ve maliyet tek yerden (`data/sakatlik.json`: `sakatlikAdaylari`, `sakatlikSifaOk`,
 * `sakatlikLohMaliyet`); kodda büyü adı yok. Metinler `t().sakatlik`.
 */
import { sakatlikAd, sakatlikAdaylari, sakatlikBuyuHepsi, sakatlikLohMaliyet, sakatlikSifaOk, type SakatlikKaydi } from '../battle/sakatlik';
import { getLang, t } from '../i18n';
import { SakatlikGlyph } from './sakatlikGlyph';

/** Seçicide gösterilecek savaşçı alanları. */
export interface InjuryHolder { id: string; name: string; life?: string; sakatliklar?: readonly SakatlikKaydi[] }

/**
 * Lay On Hands: "Can ver" ya da diri savaşçıların sakatlıklarından biri (maliyet kademeden). Yalnız tapınakta iyileşen ve havuzu
 * yetmeyen satır pasif, nedeni `title`'da. Sakatlıklı diri savaşçı yoksa çizilmez.
 */
export function LohInjuryPicker({ combatants, pool, value, onPick }: {
  combatants: readonly InjuryHolder[]; pool: number; value: string | null; onPick: (id: string | null) => void;
}) {
  const rows = combatants.flatMap((c) => (c.life !== 'dead' ? (c.sakatliklar ?? []).map((r) => ({ c, r })) : []));
  if (!rows.length) return null;
  const K = t().sakatlik;
  const lang = getLang() === 'en' ? 'en' : 'tr';
  return (
    <div className="slot-picker" role="radiogroup" aria-label={K.lohPick} data-testid="loh-injury">
      <small>{K.lohPick}</small>
      <button type="button" role="radio" aria-checked={!value} className={!value ? 'on' : 'ghost'} onClick={() => onPick(null)}>{K.lohHeal}</button>
      {rows.map(({ c, r }) => {
        const cost = sakatlikLohMaliyet(r.kademe);
        const why = !sakatlikSifaOk(r, 'loh') ? K.templeOnlyWhy : pool < cost ? K.lohPoor(pool, cost) : undefined;
        return <button key={`${c.id}:${r.id}`} type="button" role="radio" aria-checked={value === r.id} disabled={!!why} title={why}
          className={value === r.id ? 'on' : 'ghost'} onClick={() => onPick(r.id)}>
          <SakatlikGlyph id={r.id} size={16} /> {K.lohOption(c.name, sakatlikAd(r.id, lang), cost)}{why === K.templeOnlyWhy ? ` · ${K.templeOnly}` : ''}</button>;
      })}
    </div>
  );
}

/**
 * Büyü kartı: hedefin bu büyüye uyan sakatlıkları. Tek kaldıran büyüde "Otomatik / Sakatlık: …" seçimi (`choice:
 * 'sakatlik:<id>'`; Otomatik büyünün kendi ilk seçimi `auto`), hepsini kaldıranda (`hepsi`) yalnız bilgi. Uyan yoksa çizilmez.
 */
export function SpellInjuryPicker({ spellId, list, auto, value, onPick }: {
  spellId: string; list: readonly SakatlikKaydi[] | undefined; auto: string | null; value: string | null; onPick: (v: string | null) => void;
}) {
  const ids = sakatlikAdaylari(list, spellId);
  if (!ids.length) return null;
  const K = t().sakatlik;
  const lang = getLang() === 'en' ? 'en' : 'tr';
  if (sakatlikBuyuHepsi(spellId)) return <small className="mute">{K.alsoHeals(ids.map((id) => sakatlikAd(id, lang)).join(', '))}</small>;
  return (
    <div className="slot-picker" role="radiogroup" aria-label={K.spellPick} data-testid="spell-injury">
      <small>{K.spellPick}</small>
      {[null, ...ids].map((id) => {
        const v = id ? `sakatlik:${id}` : auto;
        const on = id ? value === v : !value?.startsWith('sakatlik:');
        return <button key={id ?? 'auto'} type="button" role="radio" aria-checked={on} className={on ? 'on' : 'ghost'} onClick={() => onPick(v)}>{id ? <><SakatlikGlyph id={id} size={16} /> </> : null}{id ? K.spellOption(sakatlikAd(id, lang)) : K.spellAuto}</button>;
      })}
    </div>
  );
}
