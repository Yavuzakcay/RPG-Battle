/**
 * Görev SAGLAMLIK: index.html'e satır içi giren küçük koruma. Ana betik ya da stil inmezse (yayın sırasında HTML yanıtı gelebilir)
 * uygulamanın kendi kurtarması çalışamaz: sayfa 2, 4 ve 8 sn arayla en çok üç kez yenilenir, olmazsa "yeniden dene" çıkar.
 * Sayaç ana betik çalışınca silinir (`ANA_DENEME_KEY`, src/ui/kurtarmaKur.ts). `data-ana`: derlemenin index.html'e yazdığı etiketler.
 */
export const ANA_DENEME_KEY = 'rpg-battle-ana-deneme';

const metin = {
  tr: ['Oyun açılamadı', 'Yeniden dene'],
  en: ['The game could not be opened', 'Try again'],
};

export const acilisKorumasi = `(function(){var K='${ANA_DENEME_KEY}',b=0;addEventListener('error',function(e){var t=e.target;
if(b||!t||!t.hasAttribute||!t.hasAttribute('data-ana'))return;b=1;
var n=3,s=Date.now();try{var o=JSON.parse(sessionStorage.getItem(K)||'null');n=o&&s-o.z<120000?o.n:0;sessionStorage.setItem(K,JSON.stringify({n:n+1,z:s}))}catch(x){n=3}
if(n<3){setTimeout(function(){location.reload()},2000<<n);return}
var en=0;try{en=localStorage.getItem('rpg-battle-lang')==='en'}catch(x){}var m=en?${JSON.stringify(metin.en)}:${JSON.stringify(metin.tr)};
function c(){var d=document.createElement('div'),p=document.createElement('p'),g=document.createElement('button');d.setAttribute('role','alert');
d.style.cssText='position:fixed;inset:0;z-index:2000;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;background:#1a1a1c;color:#f3ead7;font:18px system-ui,sans-serif';
p.textContent=m[0];g.textContent=m[1];g.style.cssText='font:inherit;padding:12px 24px;border-radius:10px;border:0;background:#c9772b;color:#fff';
g.onclick=function(){try{sessionStorage.removeItem(K)}catch(x){}location.reload()};d.appendChild(p);d.appendChild(g);document.body.appendChild(d)}
if(document.body)c();else addEventListener('DOMContentLoaded',c)},true)})()`.replace(/\n/g, '');

/** Derlenmiş index.html'de ana betik ve stil etiketlerini işaretler. */
export const anaEtiketle = (html) => html.replace(/<script (?=[^>]*type="module"[^>]*src=)/, '<script data-ana ').replace(/<link (?=[^>]*rel="stylesheet")/g, '<link data-ana ');
