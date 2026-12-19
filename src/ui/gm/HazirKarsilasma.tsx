/**
 * Görev ODA-8b (ODA-TASARIM §11.7): Game Master kurulumunda "Hazır karşılaşma" bölümü. Zorluk seç → Üret → liste önizlemesi
 * (XP, bütçe) → Yerleştir / Yenile. Yalnız arayüz; üretim saf `hazirKarsilasma` (kendi zarıyla). Yerleştir seçicinin
 * düşman adetlerini (`counts`) bu listeyle değiştirir; savaşa elle seçilen listeyle aynı biçimde girer.
 */
import { useMemo, useState } from 'react';
import { HAZIR_ZORLUKLAR, hazirKarsilasma, type HazirHarita } from '../../app/hazirKarsilasma';
import type { EncounterDifficulty } from '../../rules/budget';
import { seededRng } from '../../rules/dice';
import { getLang, t } from '../../i18n';

export function HazirKarsilasma(props: {
  map: HazirHarita;
  mapName: string;
  levels: readonly number[];
  multiHex: boolean;
  /** Canavarın görünen adı ve CR'si (seçicinin listesinden). */
  monster: (id: string) => { name: string; cr: string } | undefined;
  onPlace: (enemies: Record<string, number>) => void;
}) {
  const H = t().gm.hazir;
  const tiers = t().gm.xpTiers;
  const [difficulty, setDifficulty] = useState<EncounterDifficulty>('moderate');
  // Tohum yalnız arayüzde (savaşın zarı değil); Üret/Yenile yeni tohum verir, zorluk değişince aynı tohumla yeniden üretilir.
  const [seed, setSeed] = useState<number | null>(null);
  const [placed, setPlaced] = useState(false);
  const levelsKey = props.levels.join(',');
  const result = useMemo(
    () => (seed === null ? null : hazirKarsilasma(props.map, props.levels, difficulty, seededRng(seed), { multiHex: props.multiHex })),
    [seed, difficulty, props.map.id, props.map.variantId, levelsKey, props.multiHex],
  );
  const lines = result ? Object.entries(result.enemies).flatMap(([id, n]) => {
    const m = props.monster(id);
    return m ? [{ id, n, ...m }] : [];
  }) : [];
  const fresh = () => { setSeed(1 + Math.floor(Math.random() * 1e9)); setPlaced(false); };
  const registered = result && result.bolge.id !== props.map.id;
  const regionName = registered ? result.bolge.ad[getLang() === 'en' ? 'en' : 'tr'] : props.mapName;

  return (
    <details className="hazir-karsilasma" data-testid="hazir-karsilasma">
      <summary>⚄ {H.title}</summary>
      <p className="mute">{H.hint}</p>
      {props.levels.length === 0 ? <p className="mute">{H.noParty}</p> : (
        <>
          <div className="form-row hazir-zorluk">
            <span>{H.difficulty}</span>
            <div className="set-seg" role="radiogroup" aria-label={H.difficulty}>
              {HAZIR_ZORLUKLAR.map((d) => (
                <button key={d} type="button" role="radio" aria-checked={d === difficulty} className={d === difficulty ? 'on' : 'ghost'}
                  onClick={() => { setDifficulty(d); setPlaced(false); }}>{tiers[d] ?? d}</button>
              ))}
            </div>
            {seed === null && <button onClick={fresh} data-testid="hazir-uret">{H.generate}</button>}
          </div>
          {result && (
            <div className="hazir-onizleme" data-testid="hazir-onizleme">
              <p className="mute">{H.region(regionName)} · {H.xp(result.xp, result.budget)}</p>
              {lines.length === 0 ? <p className="mute">{H.empty}</p> : (
                <ul className="hazir-liste">
                  {lines.map((l) => <li key={l.id}>{H.line(l.n, l.name, l.cr)}</li>)}
                </ul>
              )}
              <div className="form-row">
                {lines.length > 0 && (
                  <button data-testid="hazir-yerlestir" onClick={() => { props.onPlace(Object.fromEntries(lines.map((l) => [l.id, l.n]))); setPlaced(true); }}>{H.place}</button>
                )}
                <button className="ghost" data-testid="hazir-yenile" onClick={fresh}>{H.reroll}</button>
              </div>
              {placed && <p className="mute" role="status">{H.placed}</p>}
            </div>
          )}
        </>
      )}
    </details>
  );
}
