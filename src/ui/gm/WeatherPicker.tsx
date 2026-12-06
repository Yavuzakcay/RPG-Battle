/**
 * HAVA-H1: Game Master kurulumunda hava seçici (varsayılan "Yok"). Seçenekler `data/hava.json` `sira`, adlar
 * `t().gm.weather.names`. HAVA-H3-EK: tamamen kapalı (tavanlı) haritada seçici varsayılan kapalı; Game Master "Kapalı mekânda
 * da uygula" ile açarsa hava tavan altında da işler (`map.weatherIndoor`).
 */
import { t } from '../../i18n';
import { NO_WEATHER, WEATHER_IDS } from '../../map/weather';

export function WeatherPicker(props: { value: string; onChange: (id: string) => void; indoor?: boolean; indoorOn?: boolean; onIndoor?: (on: boolean) => void }) {
  const W = t().gm.weather;
  const locked = !!props.indoor && !props.indoorOn;
  return (
    <span className="weather-pick">
      <label className="weather-picker" title={W.note}>{W.label}{' '}
        <select aria-label={W.label} data-testid="weather-picker" value={locked ? NO_WEATHER : props.value || NO_WEATHER} disabled={locked}
          onChange={(e: { target: { value: string } }) => props.onChange(e.target.value)}>
          {WEATHER_IDS.map((id) => <option key={id} value={id}>{W.names[id] ?? id}</option>)}
        </select>
      </label>
      {props.indoor && (
        <label className="weather-indoor" title={W.indoorNote}>
          <input type="checkbox" data-testid="weather-indoor" checked={!!props.indoorOn}
            onChange={(e: { target: { checked: boolean } }) => props.onIndoor?.(e.target.checked)} />{' '}{W.indoor}
        </label>
      )}
    </span>
  );
}
