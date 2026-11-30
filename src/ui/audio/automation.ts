/**
 * Görev SES-EGRI-HATA: AudioParam otomasyonunun tek, çakışmasız yolu. `setValueCurveAtTime`, aralığında (başlangıç, bitiş)
 * başka bir olay varsa NotSupportedError fırlatır. Chrome'da `param.value = x` bir render kuantumu sonrasına (≈2,7 ms)
 * `setValueAtTime` olayı ekleyebilir; hemen ardından şimdiden başlayan eğri onunla çakışıyordu (check:harita'da ara sıra
 * "setValueCurveAtTime(..., 4.029, 1.5) overlaps setValueAtTime(0, 4.032)"). Etkin eğri sürerken `setValueAtTime` da
 * aynı hatayı verir (kısma). Bu yardımcılar önce başlangıç anından sonrasını temizler (`cancelAndHoldAtTime` varsa onunla,
 * yoksa `cancelScheduledValues`), geçersiz süreye karşı korur ve hata fırlatmaz: eğri kurulamazsa doğrusal geçiş, o da
 * olmazsa yeni değer doğrudan atanır. Yalnız ses motoru; oyun mantığına girmez.
 */

/** Kullanılan AudioParam yüzeyi (test sahte parametreyle sınar). */
export interface ParamLike {
  value: number;
  setValueAtTime(value: number, time: number): unknown;
  linearRampToValueAtTime(value: number, time: number): unknown;
  setValueCurveAtTime(values: Float32Array | number[], time: number, duration: number): unknown;
  cancelScheduledValues(time: number): unknown;
  cancelAndHoldAtTime?(time: number): unknown;
}

/** En kısa geçiş (sn): 0, negatif ya da sayı olmayan süre buna yükselmez, doğrudan atamaya düşer. */
export const MIN_FADE_SEC = 0.005;

const validTime = (t: number) => Number.isFinite(t) && t >= 0;
const validDur = (d: number) => Number.isFinite(d) && d >= MIN_FADE_SEC;

/** `at` ve sonrasındaki olayları sil; sürmekte olan eğri/geçiş `at` anındaki değerinde tutulur (destek varsa). */
export function clearFrom(p: ParamLike, at: number): void {
  try {
    if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(at);
    else p.cancelScheduledValues(at);
  } catch {
    try { p.cancelScheduledValues(at); } catch { /* yok */ }
  }
}

/** Son çare: değeri hemen ata (hiç fırlatmaz). */
function assign(p: ParamLike, value: number, at: number): void {
  try { p.cancelScheduledValues(0); } catch { /* yok */ }
  try { p.setValueAtTime(value, validTime(at) ? at : 0); return; } catch { /* yok */ }
  try { p.value = value; } catch { /* yok */ }
}

/**
 * `at` anından `dur` sn boyunca eğri (eşit güçlü giriş/çıkış). `clear` (varsayılan): önce `at` sonrası temizlenir; kapalıyken
 * (aynı parametrede ardışık iki eğri: giriş sonra çıkış) yalnız çakışma denetlenir. Geçersiz süre ya da kısa eğri: son değer
 * atanır. Eğri kurulamazsa ilk değerden son değere doğrusal geçiş (`clear` kapalıyken önceki olaylar korunur, yalnız
 * bitişe geçiş), o da olmazsa son değer.
 */
export function curveAt(p: ParamLike, curve: Float32Array, at: number, dur: number, clear = true): void {
  const last = curve.length ? curve[curve.length - 1]! : p.value;
  if (!validTime(at) || !validDur(dur) || curve.length < 2) { if (clear) clearFrom(p, validTime(at) ? at : 0); assign(p, last, at); return; }
  if (clear) clearFrom(p, at);
  try { p.setValueCurveAtTime(curve, at, dur); return; } catch { /* aşağıda yedek */ }
  try {
    // `clear` kapalıyken önceki olaylara (aynı parçanın giriş eğrisi) dokunulmaz: yalnız bitişe doğrusal geçiş.
    if (clear) { p.cancelScheduledValues(at); p.setValueAtTime(curve[0]!, at); }
    p.linearRampToValueAtTime(last, at + dur);
  } catch { assign(p, last, at); }
}

/** `at` anındaki değerden (sürmekte olan eğri dahil) `dur` sn içinde `value`'ya doğrusal geçiş; hiç fırlatmaz. */
export function rampTo(p: ParamLike, value: number, at: number, dur: number): void {
  if (!validTime(at)) at = 0;
  clearFrom(p, at);
  if (!validDur(dur)) { assign(p, value, at); return; }
  try {
    // cancelAndHoldAtTime yoksa tutma noktası elle (o anki değer); varsa zaten tutuldu.
    if (typeof p.cancelAndHoldAtTime !== 'function') p.setValueAtTime(p.value, at);
    p.linearRampToValueAtTime(value, at + dur);
  } catch { assign(p, value, at); }
}

/** `value`'yu `at` anında ata (sonrası temizlenir); hiç fırlatmaz. */
export function setAt(p: ParamLike, value: number, at: number): void {
  if (!validTime(at)) at = 0;
  clearFrom(p, at);
  try { p.setValueAtTime(value, at); } catch { assign(p, value, at); }
}
