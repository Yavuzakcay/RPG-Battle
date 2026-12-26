/** Görev MENU-HASAR-HAK (yalnız arayüz): savaş menüsünün satır parçaları. Metin `menuOzetMetin.ts` ve `menuOge.ts`'ten; burada yalnız çizim. */
import type { BattleState, Combatant, Command } from '../battle';
import type { Spell } from '../data';
import { t } from '../i18n';
import type { MenuItem } from './actionMenu';
import { esyaOf, kalanVurus, ogeOzeti, saldiriSatirlari } from './menuOge';
import { buyuSatiri, ilkCumle, sekmeMetni, slotsuzMetni } from './menuOzetMetin';
import { describeTr } from './trDesc';

type Slot = Partial<Extract<Command, { type: 'cast_spell' }>>;

/** Tek satır; sığmayanın tamamı ipucunda. */
const Satir = (p: { kisa: string; tam?: string }) => (p.kisa ? <small className="menu-ozet" title={p.tam ?? p.kisa}>{p.kisa}</small> : null);

/** Büyü sekmesinin etiketi: seviye, altında kalan / toplam hak ("●●○ 2/3"). */
export function BuyuSekmesi(p: { actor: Combatant; seviye: number }) {
  const N = t().battle.label;
  const h = sekmeMetni(p.actor, p.seviye);
  const ad = p.seviye === 0 ? N.cantrip : N.spellLevel(p.seviye);
  return <span aria-label={h.tam ? `${ad}, ${h.tam}` : ad}>{ad}{h.metin && <small className="menu-hak">{h.metin}</small>}</span>;
}

/** Büyü satırının altı: slotsuz hak varsa önce o, sonra özet. */
export function BuyuOzeti(p: { state: BattleState; actor: Combatant; spell: Spell }) {
  const s = buyuSatiri(p.state, p.actor.id, p.spell);
  const bedava = slotsuzMetni(p.actor, p.spell);
  return <Satir kisa={[bedava, s.kisa].filter(Boolean).join(' · ')} tam={[bedava, s.tam].filter(Boolean).join(' · ')} />;
}

/** Özel ve Eşya satırının metni: hak kalmadıysa önce o, sonra hasar ya da can, dolduğu dinlenme. Sayısı olmayan eşyada kısa etkisi. */
export function ogeMetni(state: BattleState, actor: Combatant, item: MenuItem, haksiz = false): { kisa: string; tam: string } {
  const esya = esyaOf(item.key);
  const acik = esya ? describeTr('esya', esya.id) ?? '' : '';
  const ozet = ogeOzeti(state, actor, item.key, haksiz || item.bitti ? '' : item.dolum);
  const bas = item.bitti ? [item.reason, item.dolum] : [];
  return { kisa: [...bas, ozet || ilkCumle(acik)].filter(Boolean).join(' · '), tam: [...bas, ozet, acik].filter(Boolean).join(' · ') };
}
/** Satırın sağında kalan / toplam (eşyada adet), altında tek satır özet. `haksiz`: hak grubun başında bir kez yazıldı. */
export function OgeOzeti(p: { state: BattleState; actor: Combatant; item: MenuItem; haksiz?: boolean }) {
  return <>{p.item.hak && !p.haksiz && <small className="menu-kalan">{p.item.hak}</small>}<Satir {...ogeMetni(p.state, p.actor, p.item, p.haksiz)} /></>;
}

/** Hedef seçilmeden önceki bilgi: "Saldır"da bütün silahlar ve kalan vuruş, büyüde seçilen büyünün (ve slotun) özeti. Dokunuş istemez. */
export function HedefOncesi(p: { state: BattleState; actor: Combatant; buyu?: Spell | null; slot?: Slot; secim?: string | null; /** Dar yerde en çok bu kadar silah; kalanı çekmecede. */ enCok?: number }) {
  const M = t().battle.menuOzet;
  if (p.buyu) { const s = buyuSatiri(p.state, p.actor.id, p.buyu, p.slot, p.secim); return s.kisa ? <div className="hedef-oncesi"><p><b>{p.buyu.name}</b> <span>{s.kisa}</span></p></div> : null; }
  const n = kalanVurus(p.actor);
  const satirlar = saldiriSatirlari(p.state, p.actor);
  const fazla = p.enCok ? satirlar.length - p.enCok : 0;
  return (
    <div className="hedef-oncesi" data-testid="silah-ozeti">
      {n > 0 && <p className="vurus">{M.vurus(n)}</p>}
      {satirlar.slice(0, p.enCok).map((x, i) => <p key={i}><b>{x.ad}</b> <span>{x.ozet}</span></p>)}
      {fazla > 0 && <p>{M.dahaSilah(fazla)}</p>}
    </div>
  );
}

/** Bütün satırların hakkı aynıysa (hayvan biçimleri) satır satır değil, grubun başında bir kez. */
export const ortakHak = (rows: MenuItem[]): string | null => (rows.length > 1 && rows[0]?.hak && rows.every((r) => r.key.startsWith('shape-') && !r.bitti && r.hak === rows[0]?.hak) ? [rows[0].hak, rows[0].dolum].filter(Boolean).join(' · ') : null);
