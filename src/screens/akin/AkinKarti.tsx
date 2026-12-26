/** Görev AKIN-20: tablodaki bir akının kartı (zorluk başına bir): ad, tema, final bossu ve çizimi, savaş sayısı, görevler, en iyi derece. */
import { isKagitKey, kagitSheet } from '../../app/sheetFoe';
import { monsterAvatar, sheetAvatar } from '../../battle/avatar';
import type { Avatar } from '../../battle/types';
import { getMonster } from '../../data';
import { getLang, t } from '../../i18n';
import { oynananSavaslar, temaAdi, yenilmezMi, type AkinSavasi, type AkinTanimi } from '../../journey/akinTablo';
import { getMap } from '../../map/maps';
import { AvatarBadge } from '../../ui/Avatar';

/** Yaratığın adı ve rozeti (kâğıt boss kendi kâğıdından). */
export function yaratik(id: string): { ad: string; avatar: Avatar | null } {
  if (isKagitKey(id)) { const k = kagitSheet(id); return { ad: k?.name ?? '', avatar: k ? sheetAvatar(k) : null }; }
  const m = getMonster(id);
  return { ad: m.name, avatar: monsterAvatar(m) };
}

/** Tablodaki savaşın görevinin adı (haritanın kaydından); görevsizse boş. */
export function savasGorevi(s: AkinSavasi): string {
  if (!s.gorev) return '';
  const m = getMap(s.harita);
  return (s.gorev === 'oneri' ? m.oneriHedef : m.gorevler?.[s.gorev])?.ad[getLang()] ?? '';
}

export function AkinKarti(props: { akin: AkinTanimi; secili: boolean; derece: number; onPick: () => void }) {
  const A = t().akin;
  const { akin: a } = props;
  const savaslar = oynananSavaslar(a);
  const bosslar = a.final.map(yaratik);
  const avatar = bosslar[0]?.avatar;
  const gorevler = savaslar.flatMap((s, i) => { const ad = savasGorevi(s); return ad ? [A.mission(i + 1, ad)] : []; });
  return (
    <button type="button" role="radio" aria-checked={props.secili} data-testid={`akin-kart-${a.zorluk}`} className={`akin-tkart ${a.zorluk}${props.secili ? ' on' : ''}`} onClick={props.onPick}>
      {avatar && <AvatarBadge avatar={avatar} size={72} eager />}
      <span className="akin-tkart-metin">
        <span className="akin-tkart-ust"><em>{t().home.akinDiff[a.zorluk]}</em><small>{props.derece ? A.best(`${props.derece}/${savaslar.length}`) : A.noBest}</small></span>
        <strong>{a.ad[getLang()]}</strong>
        <span>{temaAdi(a, getLang())} · {A.battles(savaslar.length)}</span>
        <span>{A.finalLabel}: <b>{bosslar.map((b) => b.ad).join(' + ')}</b></span>
        {yenilmezMi(a) && <span className="akin-yenilmez">☠ {A.deadly}</span>}
        <small>{gorevler.length ? `⚑ ${gorevler.join(' · ')}` : A.noMission}</small>
      </span>
    </button>
  );
}
