/**
 * Tepki istemi (Görev R1): motor oyuncu karakterinin tepkisini soruyor. Tetik (kim, ne), seçenekler (tepki; hedef ya
 * da slot seçimi varsa her biri ayrı düğme) ve "Kullanma". Önerilen (yapay zekânın seçeceği) seçenek vurgulanır.
 * Sırası olmayan oyuncunun tepkisi de buradan sorulur (tek ekran).
 */
import { useEffect, useRef } from 'react';
import type { BattleState } from '../battle';
import type { ReactionAnswer, ReactionRequest } from '../rules/reactionChoice';
import { getLang, t } from '../i18n';
import { motorText } from './motorText';
import { savasSilahAdi } from './esyaGorunumu';
import { tepkiSonucu } from './tepkiSonucu';
import hazirla from '../../data/hazirla.json';

/** Motor tetik adını Türkçe verir (`ready.ts`); arayüz dilinde göster. */
function readyTriggerLabel(tr: string): string {
  const d = (hazirla.tetikler as Array<{ ad: { tr: string; en: string } }>).find((x) => x.ad.tr === tr);
  return d ? d.ad[getLang() === 'en' ? 'en' : 'tr'] : tr;
}

/** İstemin başlığı ve tetik satırı (saf; testlerde de kullanılır). */
export function reactionAskText(req: ReactionRequest, state: BattleState): { title: string; line: string } {
  const R = t().reactions;
  const n = (id?: string) => (id ? state.combatants[id]?.name ?? id : '');
  // ALT-SINIF-ESYA: saldıranın silahı yadigârıysa kendi adıyla.
  const i = { ...req.info, ...(req.info?.label ? { label: savasSilahAdi(state.combatants[req.sourceId ?? ''], req.info.label) } : {}) };
  const T = R.trigger as unknown as Record<string, (...a: Array<string | number>) => string>;
  const line = req.trigger === 'hit' ? T.hit?.(n(req.sourceId), i.label ?? '', i.total ?? 0, i.ac ?? 0, i.damage ?? 0)
    : req.trigger === 'targeted' ? T.targeted?.(n(req.sourceId), i.label ?? '')
      : req.trigger === 'cast' ? T.cast?.(n(req.sourceId), i.spell ?? '', i.level ?? 0)
        : req.trigger === 'fall' ? T.fall?.(n(req.sourceId), i.feet ?? 0)
          : req.trigger === 'choice' ? R.choiceLine(i.label ?? '')
            // Hazırla (Ready, sürüm 90): tetik adı `info.label`.
            : req.trigger === 'ready' ? R.readyLine(n(req.sourceId), readyTriggerLabel(i.label ?? ''))
            // Görev B98: Bardic Inspiration zarını kullanma kararı (d20 sonucu ve gereken).
            : req.trigger === 'inspire' ? T.inspire?.(i.label ?? '', i.total ?? 0, i.ac ?? 0)
            // Görev TE99: Peerless Aim, Improve Fate, Heroic Inspiration kararı.
            : req.trigger === 'boon' ? T.boon?.(i.label ?? '', i.total ?? 0, i.ac ?? 0)
            : req.trigger === 'giant' ? T.giant?.(i.label ?? '')
            // Görev TEMIZLIK-DND (137+): eşyanın yük harcayan gücü.
            : req.trigger === 'ammo' ? T.ammo?.(n(req.sourceId), i.label ?? '')
            // Görev EMMARE-KAMILE (233+): çıplak ruhun Teklif'i.
            : req.trigger === 'offer' ? R.offer.line(n(req.sourceId))
            : req.trigger === 'power' ? T.power?.(i.label ?? '', i.item ?? '', i.left ?? 0, i.cost ?? 1)
            : T[req.trigger]?.(n(req.sourceId));
  return { title: req.trigger === 'offer' ? R.offer.title(n(req.reactorId)) : req.trigger === 'choice' || req.trigger === 'ammo' ? R.choiceTitle(n(req.reactorId)) : req.trigger === 'ready' ? R.readyTitle(n(req.reactorId)) : R.title(n(req.reactorId)), line: line ?? '' };
}

/** Görev BAGISIK-TEPKI-2: hedefin bağışık olduğu seçenek varsa istemdeki not (yoksa null). */
export function reactionImmuneNote(req: ReactionRequest): string | null {
  const n = req.options.flatMap((o) => [o.bagisik, ...(o.choices ?? []).map((c) => c.bagisik)]).find((x) => x !== undefined);
  return n === undefined ? null : t().battle.reactionImmune.note(n, reactionButtons(req).every((b) => b.kapali));
}

/**
 * Düğmeler: seçimsiz seçenek bir düğme, seçimli seçenekte her seçim bir düğme (slot seviyesi ya da hedef adı). `kapali`: hedef bu
 * büyüye bağışık, basılamaz (tepki ve slot boşa gitmesin).
 */
export function reactionButtons(req: ReactionRequest): Array<{ key: string; label: string; answer: ReactionAnswer; suggested: boolean; kapali?: boolean }> {
  const R = t().reactions;
  // Teklif: kabulün sonucu düğmede açık yazar.
  if (req.trigger === 'offer') return [{ key: 'kabul', label: R.offer.accept(req.info?.label === 'kamile', motorText(req.info?.item ?? ''), req.info?.left ?? 0), answer: { option: 'kabul' }, suggested: false }];
  const same = (a: ReactionAnswer) => !!req.suggested && !!a && a.option === req.suggested.option && a.choice === req.suggested.choice;
  return req.options.flatMap((o) => (o.choices?.length
    ? o.choices.map((c) => {
      const answer = { option: o.id, choice: c.id };
      const label = /^\d+$/.test(c.id) && c.label === c.id ? `${motorText(o.name)} — ${R.slot(Number(c.id))}`
        : `${motorText(o.name)} — ${c.label === c.id && R.choice[c.id] ? R.choice[c.id] : motorText(c.label)}`;
      return { key: `${o.id}:${c.id}`, label, answer, suggested: same(answer), ...(o.bagisik !== undefined || c.bagisik !== undefined ? { kapali: true } : {}) };
    })
    : [{ key: o.id, label: motorText(o.name), answer: { option: o.id }, suggested: same({ option: o.id }), ...(o.bagisik !== undefined ? { kapali: true } : {}) }]));
}

export function ReactionPrompt(props: { request: ReactionRequest; state: BattleState; onAnswer: (a: ReactionAnswer) => void; /** Görev ODA-2: ek not. */ note?: string;
  /** Görev KATALOG-GUC: özel ok isteminde "Bu tur sorma" (düz ok + bu turda yeniden sorulmaz); verilmezse düğme yok. */ onSorma?: () => void }) {
  const R = t().reactions;
  const text = reactionAskText(props.request, props.state);
  const first = useRef<HTMLButtonElement>(null);
  // Her istek ayrı bir bileşen (çağıran `key` verir); açılınca ilk düğmeye odaklanır.
  useEffect(() => { first.current?.focus(); }, []);
  const buttons = reactionButtons(props.request);
  const ilk = buttons.findIndex((b) => !b.kapali);
  const bagisik = reactionImmuneNote(props.request);
  const hayir = <button type="button" ref={ilk < 0 ? first : undefined} className="ghost" onClick={() => props.onAnswer(null)}>{props.request.trigger === 'offer' ? R.offer.refuse(props.request.info?.label === 'kamile') : props.request.trigger === 'choice' ? R.noChoice : R.no}</button>;
  const sorma = props.request.trigger === 'ammo' ? props.onSorma : undefined;
  return (
    <div className="dice-prompt-backdrop">
      <div className="dice-prompt reaction-prompt" role="dialog" aria-modal="true" aria-label={text.title}>
        <strong>{text.title}</strong>
        <small>{text.line}</small>
        {props.note && <small className="dice-remote-note" role="status">{props.note}</small>}
        {bagisik && <small className="dice-remote-note" role="note" data-testid="tepki-bagisik">{bagisik}</small>}
        <div className={`dice-actions reaction-actions${sorma ? ' ok-listesi' : ''}`}>
          {buttons.map((b, i) => {
            // Görev DOKUNMA: seçeneğin sonucu ("Shield: AC 16, yine isabet"). Bağışık hedefte kapalı seçenek yalnız nedenini söyler.
            const sonuc = b.answer && !b.kapali ? tepkiSonucu(props.request, props.state, b.answer.option, b.answer.choice) : null;
            return (
              <button key={b.key} ref={i === ilk ? first : undefined} type="button" className={b.suggested ? 'cta' : undefined} disabled={b.kapali}
                onClick={() => props.onAnswer(b.answer)}>
                {b.label}{sonuc ? `: ${sonuc}` : ''}{b.suggested ? ` (${R.suggested})` : b.kapali ? ` — ${t().battle.reactionImmune.tag}` : ''}
              </button>
            );
          })}
          {!sorma && hayir}
        </div>
        {/* Kaydırılan listenin dışında: çok okta ve kısa ekranda da görünür. */}
        {sorma && <div className="dice-actions reaction-alt">{hayir}<button type="button" className="ghost" onClick={sorma}>{R.ammoMute}</button></div>}
      </div>
    </div>
  );
}
