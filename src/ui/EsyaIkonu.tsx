/** Görev KUSANMA PR 2: eşyanın küçük ikonu (`public/esya/kucuk/<id>.webp`; `id` `/` içeriyorsa `public/` yolu: yadigâr, gövde çizimi); dosyası yoksa yer tutmaz. Süs: ad hep yanında yazar. */
import { useState } from 'react';

const BASE = import.meta.env.BASE_URL;
export function EsyaIkonu(props: { id: string; size?: number }) {
  const [yok, setYok] = useState<string | null>(null);
  if (yok === props.id) return null;
  const n = props.size ?? 36;
  return <img className="esya-ikonu" src={`${BASE}${props.id.includes('/') ? props.id : `esya/kucuk/${props.id}.webp`}`} alt="" aria-hidden="true" width={n} height={n} loading="lazy" draggable={false} onError={() => setYok(props.id)} />;
}
