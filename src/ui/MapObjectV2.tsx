/**
 * Görev NESNE-GORUNUM: v2 haritada tek nesnenin çizimi (`mapObjectLook.ts` karar verir): resimde çizili nesne ve kapı/kol
 * küçük yuvarlak simge, kapalı kapıda geçidi kesen ince ahşap engel, kalanı gerçek boyunda sprite + hafif gölge. HP çubuğu
 * bugünkü gibi yalnız hasar alınca. Dokunma alanı altıgenin kendisidir (katman tıklama almaz).
 */
import type { Offset } from '../rules/hex';
import { OBJECTS } from '../battle/objectData';
import type { BattleState, MapObject } from '../battle/types';
import { NESNE_AYAR as A, kapiEngeli, kapiKapali, nesneAdi, nesneCizimi, nesneDurumu, spriteBoyu } from './mapObjectLook';
import { objectGlyph } from './objectGlyph';
import { objectSprite, objectStateHint } from './sprites';

interface Props { ob: MapObject; map: NonNullable<BattleState['map']>; soluk: boolean; base: string; /** Altıgen boyu (dünya birimi). */ birim: number; hexCenter: (h: Offset) => { x: number; y: number } }

function Simge({ ob, x, y, birim }: { ob: MapObject; x: number; y: number; birim: number }) {
  // Çap halkanın dış kenarına kadar.
  const halka = birim * A.simge.halka, r = (birim * A.simge.cap - halka) / 2, g = birim * A.simge.cizim;
  return (
    <g className="object-badge" data-durum={nesneDurumu(ob) ?? undefined}>
      <circle cx={x} cy={y} r={r} className="zemin" strokeWidth={halka} />
      <g transform={`translate(${x - g / 2} ${y - g / 2}) scale(${g / 24})`} className="cizim">{objectGlyph(ob.kind, nesneDurumu(ob))}</g>
    </g>
  );
}

function Engel({ ob, map, birim, hexCenter }: Pick<Props, 'ob' | 'map' | 'birim' | 'hexCenter'>) {
  const e = kapiEngeli(map, ob, hexCenter, birim), k = birim * (ob.kind === 'door' ? A.engel.kalinlik : A.engel.kaleKalinlik);
  const n = Math.max(2, Math.round(e.boy / (birim * A.engel.tahta)));
  return (
    <g className={`door-bar ${ob.kind}`} transform={`translate(${e.x} ${e.y}) rotate(${e.aci})`}>
      <rect x={-e.boy / 2} y={-k / 2 + k * 0.35} width={e.boy} height={k} rx={k * 0.2} className="golge" />
      <rect x={-e.boy / 2} y={-k / 2} width={e.boy} height={k} rx={k * 0.2} className="tahta" strokeWidth={birim * 0.025} />
      <path d={Array.from({ length: n - 1 }, (_, i) => `M${-e.boy / 2 + (e.boy * (i + 1)) / n} ${-k / 2}v${k}`).join('')} className="ek" strokeWidth={birim * 0.018} />
      <path d={[-1, 1].map((s) => `M${s * e.boy * 0.36} ${-k / 2}v${k}`).join('')} className="demir" strokeWidth={birim * 0.05} />
    </g>
  );
}

export function MapObjectV2({ ob, map, soluk, base, birim, hexCenter }: Props) {
  const def = OBJECTS[ob.kind], c = hexCenter(ob.at);
  const cizim = nesneCizimi(map, ob);
  const sp = cizim === 'sprite' ? objectSprite(ob.kind, ob.at, undefined, ob.state) : null;
  const hint = objectStateHint(ob.state, sp);
  const boy = birim * spriteBoyu(ob.kind), alt = c.y + boy * A.taban;
  const can = birim * 0.46;
  return (
    <g className={`map-object v2 ${ob.kind}${ob.state ? ` ${ob.state}` : ''}${soluk ? ' secret' : ''}`} data-nesne={ob.id} data-cizim={cizim} role="img" aria-label={nesneAdi(ob)}>
      <title>{nesneAdi(ob)}</title>
      {cizim !== 'yok' && kapiKapali(ob) && <Engel ob={ob} map={map} birim={birim} hexCenter={hexCenter} />}
      {sp && <>
        {/* İki kat elips: kenarı yumuşak hafif gölge (blur filtresi yok). */}
        {[1.25, 1].map((n) => <ellipse key={n} cx={c.x} cy={alt - boy * A.golge.alt} rx={boy * A.golge.en * n} ry={boy * A.golge.boy * n} className="object-shadow" />)}
        <image href={`${base}sprites/${sp.name}.webp`} x={c.x - boy / 2} y={alt - boy} width={boy} height={boy} preserveAspectRatio="xMidYMax meet" opacity={sp.opacity} className={`sprite${hint ? ` hint-${hint}` : ''}`} />
      </>}
      {(cizim === 'simge' || (cizim === 'sprite' && !sp)) && <Simge ob={ob} x={c.x} y={c.y} birim={birim} />}
      {ob.hp < def.hp && <rect x={c.x - can / 2} y={c.y + birim * 0.32} width={(can * ob.hp) / def.hp} height={birim * 0.055} className="object-hp" />}
    </g>
  );
}

/**
 * Ekran okuyucu listesi: harita SVG'si tek resim sayıldığından (`role="img"`) içindeki adlar okunmaz; görünen nesneler burada
 * da yazar. Çağıran yalnız izleyicinin gördüğü nesneleri verir (bulunmamış gizli nesne ve sisteki nesne yok).
 */
export function NesneListesi({ nesneler, baslik }: { nesneler: readonly MapObject[]; baslik: string }) {
  if (!nesneler.length) return null;
  return <ul className="map-objects-sr" aria-label={baslik}>{nesneler.map((o) => <li key={o.id}>{nesneAdi(o)}</li>)}</ul>;
}
