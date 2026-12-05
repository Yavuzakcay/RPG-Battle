/**
 * HAVA-H1: Game Master kurulumunda hava seçici (yalnız görsel; varsayılan "Yok"). Seçenekler `data/hava.json` `sira`,
 * adlar `t().gm.weather.names`.
 */
import { t } from '../../i18n';
import { NO_WEATHER, WEATHER_IDS } from '../../map/weather';

export function WeatherPicker(props: { value: string; onChange: (id: string) => void }) {
  const W = t().gm.weather;
  return (
    <label className="weather-picker" title={W.note}>{W.label}{' '}
      <select aria-label={W.label} data-testid="weather-picker" value={props.value || NO_WEATHER}
        onChange={(e: { target: { value: string } }) => props.onChange(e.target.value)}>
        {WEATHER_IDS.map((id) => <option key={id} value={id}>{W.names[id] ?? id}</option>)}
      </select>
    </label>
  );
}
