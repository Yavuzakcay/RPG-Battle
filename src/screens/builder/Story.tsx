/**
 * Kuyruk KQ4 CK1: oluşturucunun "Hikâye" adımı ve karakter listesindeki kısa "Notları düzenle" ekranının ortak alan formu.
 * Yedi serbest metin alanı (çok satırlı, en çok `STORY_MAX` karakter, kalan sayacı); hazır tablo yok, boş bırakılırsa uyarı yok.
 */
import { STORY_FIELDS, STORY_MAX, type Hikaye } from '../../rules/story';
import type { SavedCharacter } from '../../rules/builder';
import { t } from '../../i18n';
import { Fold } from './shared';

/** Sihirbazın son adımında ilk iki alan açık, kalanı "Daha fazla alan" katında (ARAYUZ-SADE-2). */
const STORY_FIRST = ['gecmisHikayesi', 'gorunum'] as const;

/**
 * `split` (ARAYUZ-SADE-2, yalnız sihirbaz): Geçmiş hikâyesi ve Görünüm açık, kalan beş alan katlı (dolu alan varsa kat açık
 * başlar). Verilmezse (Notları düzenle ekranı) yedi alan eskisi gibi alt alta.
 */
export function StoryFields(props: { value: Hikaye | undefined; onChange: (h: Hikaye) => void; split?: boolean }) {
  const S = t().story;
  const field = (k: (typeof STORY_FIELDS)[number]) => {
    const v = props.value?.[k] ?? '';
    return (
      <label key={k} className="story-field">
        <span>{S.fields[k]}</span>
        <textarea value={v} maxLength={STORY_MAX} rows={k === 'gorunum' ? 3 : 4} placeholder={S.hints[k] ?? ''} aria-label={S.fields[k]}
          onChange={(e: { target: { value: string } }) => props.onChange({ ...props.value, [k]: e.target.value.slice(0, STORY_MAX) })} />
        <small className="mute counter" aria-live="polite">{S.left(STORY_MAX - v.length)}</small>
      </label>
    );
  };
  if (props.split) {
    const rest = STORY_FIELDS.filter((k) => !(STORY_FIRST as readonly string[]).includes(k));
    return (
      <div className="story-fields">
        {STORY_FIRST.map(field)}
        <Fold title={t().builder.wiz.storyMore} open={rest.some((k) => !!props.value?.[k]?.trim())} className="story-more">{rest.map(field)}</Fold>
      </div>
    );
  }
  return <div className="story-fields">{STORY_FIELDS.map(field)}</div>;
}

/**
 * ARAYUZ-SADE-2: Hikâye artık ayrı adım değil; sihirbazın son adımında "Hikâye (isteğe bağlı)" katı (dolu alan varsa ya da
 * eski "story" adımıyla açılınca açık başlar).
 */
export function StoryFold(props: { c: SavedCharacter; setC: (f: (x: SavedCharacter) => SavedCharacter) => void; open?: boolean }) {
  const S = t().story;
  const filled = Object.values(props.c.hikaye ?? {}).some((v) => !!v?.trim());
  return (
    <Fold title={t().builder.wiz.storyFold} open={props.open || filled} className="wiz-story story-fold">
      <p className="mute">{S.intro}</p>
      <StoryFields value={props.c.hikaye} onChange={(h) => props.setC((x) => ({ ...x, hikaye: h }))} split />
    </Fold>
  );
}
