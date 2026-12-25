/**
 * KUCUK-ARTIK-2 (yalnız test ve geliştirme; uygulama içe aktarmaz): motor kaynaklarındaki Türkçe metinlerin taraması. Metin,
 * değişken yerleri `{1}`, `{2}`… olan şablona çevrilir; `data/neden-metinleri-en.json` `sablon` anahtarları aynı biçimdedir.
 */
import ts from 'typescript';

export interface MotorMetni { metin: string; dosya: string; satir: number; ret: boolean }

/** Ekrana metin üretmeyen dosyalar: veri doğrulayıcıları, ızgara derleyicisi, yapay zekânın geliştirici notları. */
const HARIC = /\/(ai\/.*|ai|bossProfil|faz2Schema|mapArt|effects|maps|izgara\/.*|fixtures\/.*|manualDice)\.ts$/;
const HARIC_DEGIL = /src\/battle\/effects\.ts$/;
export const taranir = (dosya: string): boolean => !/\.test\.ts$/.test(dosya) && (HARIC_DEGIL.test(dosya) || !HARIC.test(dosya));

const TURKCE = /[çğıöşüÇĞİÖŞÜ]|\b(ad|adet|alan|alt|atla|bu|bir|bin|biri|boyu|bozuldu|bitti|da|de|dar|devam|dost|dolu|en|etkin|eylem|gerekli|gerekir|hareket|hasar|hazine|hedef|hedefi|iken|ile|irtifa|isabet|kalan|kadar|kaldi|kapat|kimse|kural|mesafe|menzil|merkez|nefes|nesne|olamaz|olmaz|oda|orada|sen|sende|sudan|surdan|taraf|tavana|toplam|tur|uzak|var|ve|ya|yan|yaratık|yarı|yer|yerde|yok|yolu|yuva|zar|zarar|zaten|zemin)\b/;
/** Türkçe harf taşımayan, cümlede büyük harfle de başlayan sözcükler. */
const TURKCE2 = /\b(aktif|alarm|balista|bulut|buz|buyruk|denendi|deniz|dezavantaj|elmas|ferman|geri|getirildi|girdap|gizlen|haberci|harita|hava|havuz|iptal|kabuk|karadul|kayalar|kritik|kum|kumdan|kusma|kusuldu|likantropi|mantar|mavi|menzilli|merdiven|merdivenden|mor|moral|omuz|patlama|savunma|sekti|silindi|spor|sporu|takviye|tavan|tepesi|tepesinde|toparla|turuncu|tut|tuzak|uyanan|uyuyor|vurgun|yakalayan|yasak|yeniden|yenilenme|yuttu|yuvarlanan|zaaf|zihin|zombi)\b/i;
/** Tek sözcüklük, Türkçe harfsiz ekran metinleri (kimlikten ayırt edilemediği için adıyla). */
const TEK = new Set(['itildi', 'kuzey', 'Lav', 'Alev', 'Duvar', 'Kar', 'Derin batak', 'Derin su']);
/** Kod parçası: kimlik, yol, nitelik (boşluksuz ve küçük harfli). */
const KOD = /^[a-z0-9_:./#<>{}|=-]+$/;

/** Türkçe harfi olmayan sözcükler, büyük/küçük harf duyarsız (yukarıdaki listelerin kaçırdıkları). */
const TURKCE3 = /\b(aksiyon|alan|arkada|ayakta|batak|canlanamaz|derin|devrildi|direndi|dokunana|duvar|duydu|duyu|ek|etkilenen|etti|eylem|ezme|fark|faz|harekete|havada|hedef|ihanet|ikiz|imza|inilemez|itilir|kalpte|kepenk|kilidi|kilit|kontrol|korunacak|masum|mide|notu|oldu|olum|oraya|sakla|silah|siper|soy|su|taraf|tekrar|tepki|toz|uykusunda|yakalamak|yapamaz|yinele|yutuldu|zar|zehir|zorla)\b/i;

export function motorMetinleri(kaynaklar: Record<string, string>): MotorMetni[] {
  const out = new Map<string, MotorMetni>();
  for (const [dosya, src] of Object.entries(kaynaklar)) {
    if (!taranir(dosya)) continue;
    const sf = ts.createSourceFile(dosya, src, ts.ScriptTarget.ESNext, true);
    const ekle = (n: ts.Node, metin: string) => {
      const duz = metin.replace(/\{\d+\}/g, ' ');
      if (!TEK.has(metin) && KOD.test(metin.replace(/\{\d+\}/g, '')) && !/[çğıöşü]/.test(metin)) return;
      const ret = retMi(n);
      if (!TEK.has(metin) && !TURKCE.test(duz) && !TURKCE2.test(duz) && !TURKCE3.test(duz) && !(ret && / .*\.$/.test(metin))) return;
      if (atilir(n)) return;
      const eski = out.get(metin);
      if (eski) { eski.ret ||= ret; return; }
      out.set(metin, { metin, dosya, satir: sf.getLineAndCharacterOfPosition(n.getStart()).line + 1, ret });
    };
    const gez = (n: ts.Node): void => {
      if (ts.isImportDeclaration(n) || ts.isTypeNode(n)) return;
      const p = parcalar(n);
      if (p) {
        let i = 0, metin = '';
        for (const x of p) metin += typeof x === 'string' ? x : `{${++i}}`;
        ekle(n, metin);
        for (const x of p) if (typeof x !== 'string') gez(x);
        return;
      }
      ts.forEachChild(n, gez);
    };
    gez(sf);
  }
  return [...out.values()];
}

/** Metin ifadesi → sabit parçalar ve değişken ifadeler (şablon ve `+` birleştirme); metin değilse null. */
function parcalar(n: ts.Node): Array<string | ts.Expression> | null {
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return [n.text];
  if (ts.isTemplateExpression(n)) return [n.head.text, ...n.templateSpans.flatMap((s) => [s.expression, s.literal.text])];
  if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const a = parcalar(n.left), b = parcalar(n.right);
    return a || b ? [...(a ?? [n.left]), ...(b ?? [n.right])] : null;
  }
  return null;
}

/** Kural ihlali (throw), kaynak denetimi ya da metin karşılaştırması: ekrana çıkmaz. */
function atilir(n: ts.Node): boolean {
  for (let p = n.parent, c: ts.Node = n; p; c = p, p = p.parent) {
    if (ts.isThrowStatement(p)) return true;
    if (ts.isCallExpression(p) && c !== p.expression) return /^(console\.|errors\.push)|\.(startsWith|endsWith|includes|test|match|replace)$/.test(p.expression.getText());
    if (ts.isBinaryExpression(p) && /^[!=]==?$/.test(p.operatorToken.getText())) return true;
    if (ts.isBlock(p) || ts.isFunctionLike(p)) return false;
  }
  return false;
}

/** Ret metni mi: `fail(...)`, hata/gerekçe alanı ya da adı gerekçe söyleyen işlevin dönüşü. */
function retMi(n: ts.Node): boolean {
  for (let p: ts.Node | undefined = n.parent; p; p = p.parent) {
    if (ts.isCallExpression(p)) return /fail|reject/i.test(p.expression.getText());
    if (ts.isPropertyAssignment(p)) return /error|reason|neden|problem|why/i.test(p.name.getText());
    if ((ts.isFunctionDeclaration(p) || ts.isVariableDeclaration(p)) && p.name) return /problem|error|block|why|reason|engel|neden|denet/i.test(p.name.getText());
  }
  return false;
}
