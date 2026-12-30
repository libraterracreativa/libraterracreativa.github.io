/* =========================================================
   LIBRA · cookie e mappa
   Il sito usa solo strumenti tecnici. L'unico servizio esterno che può mettere cookie
   è la mappa di Google: resta spenta finché la persona non la accetta.

   ▶ INTERRUTTORE DELL'AVVISO:
       true   l'avviso compare alla prima visita (Accetta, Rifiuta o X)
       false  nessun avviso: la mappa si apre solo toccando "Mostra la mappa"
   ========================================================= */
var COOKIE_AVVISO=true;

(function(){
var K='libra-cookie',MESI6=182*864e5;
function leggi(){try{var o=JSON.parse(localStorage.getItem(K));return o&&Date.now()-o.quando<MESI6?o:null;}catch(e){return null;}}
function scrivi(m){try{localStorage.setItem(K,JSON.stringify({mappe:m,quando:Date.now()}));}catch(e){}}

document.head.insertAdjacentHTML('beforeend','<style>'+
'.mappa-ferma{min-height:420px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:34px 24px;background:var(--stone,#DDD6BC);color:var(--ink);}'+
'.mappa-ferma b{font-family:var(--serif);font-weight:400;font-size:1.7rem;line-height:1.15;}'+
'.mappa-ferma p{max-width:340px;font-size:14px;line-height:1.55;}'+
'.mappa-ferma div{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:6px;}'+
'.mappa-ferma button,.mappa-ferma a,.ck button.ck-b{font:700 13px/1 var(--sans);min-height:44px;display:inline-flex;align-items:center;justify-content:center;padding:0 20px;border-radius:999px;border:1px solid var(--ink);cursor:pointer;color:var(--ink);background:transparent;}'+
'.mappa-ferma button{background:var(--ink);color:var(--linen);}'+
'.map.senza-filtro{filter:none;}'+
'.ck{position:fixed;right:20px;bottom:20px;z-index:450;width:min(400px,calc(100vw - 32px));padding:22px 22px 20px;border-radius:22px;background:var(--linen,#F9F7E9);color:var(--ink,#282C13);border:1px solid var(--line);box-shadow:0 18px 50px rgba(20,18,15,.24);font-family:var(--sans);}'+
'.ck.ck-alto{top:96px;bottom:auto;}'+
'body:has(#mmenu.open) .ck{display:none;}'+
'.ck h2{font-family:var(--serif);font-weight:400;font-size:1.45rem;line-height:1.1;margin:0 40px 8px 0;}'+
'.ck p{font-size:14px;line-height:1.55;}.ck p a{text-decoration:underline;text-underline-offset:3px;}'+
'.ck-x{position:absolute;right:10px;top:10px;width:44px;height:44px;border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:inherit;}'+
'.ck-r{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:16px;}'+
'.ck button.ck-b{background:var(--ink);color:var(--linen);}'+
'.legale{display:inline-flex;gap:18px;flex-wrap:wrap;}.legale a,.legale button{font:inherit;letter-spacing:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-underline-offset:3px;}'+
'@media(max-width:520px){.ck{right:16px;bottom:16px;padding:18px 18px 16px;}.ck p{font-size:13.5px;line-height:1.5;}.ck h2{font-size:1.3rem;}}'+
'</style>');

/* ---------- mappe: <div class="map" data-mappa="indirizzo Google" data-titolo="…"> ---------- */
function ferma(m){
  m.classList.add('senza-filtro');
  var q=(m.dataset.mappa.match(/[?&]q=([^&]+)/)||[])[1]||'';
  m.innerHTML='<div class="mappa-ferma"><b>'+m.dataset.luogo+'</b><p>La mappa è un servizio di Google, che può usare i suoi cookie. La carichiamo solo se vuoi tu.</p><div><button type="button">Mostra la mappa</button><a href="https://www.google.com/maps/search/?api=1&query='+q+'" target="_blank" rel="noopener">Apri in Google Maps</a></div></div>';
  m.querySelector('button').onclick=function(){apri(m);};
}
function apri(m){
  m.classList.remove('senza-filtro');
  m.innerHTML='<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>';
  m.firstChild.title=m.dataset.titolo;m.firstChild.src=m.dataset.mappa;
}
function mappe(si){document.querySelectorAll('[data-mappa]').forEach(si?apri:ferma);}

/* ---------- avviso ---------- */
var box=null;
function chiudi(){if(box){box.remove();box=null;}}
function scegli(si){scrivi(si);mappe(si);chiudi();}
function avviso(fuoco){
  if(box)return;
  box=document.createElement('section');/* nella home, finché si vede l'apertura, sta in alto: la frase e il pulsante restano liberi */
  box.className='ck'+(document.querySelector('.h-hero')&&scrollY<innerHeight/2?' ck-alto':'');box.setAttribute('role','region');box.setAttribute('aria-label','Avviso sui cookie');
  box.innerHTML='<button type="button" class="ck-x" aria-label="Chiudi e continua senza accettare">×</button><h2>Pochi cookie, scelti da te</h2>'+
    '<p>Questo sito usa solo strumenti tecnici. La mappa di Google, se la accetti, può usare cookie di Google. Con «Rifiuta» o con la X continui senza. <a href="/privacy/">Privacy e cookie</a></p>'+
    '<div class="ck-r"><button type="button" class="ck-b" data-si="0">Rifiuta</button><button type="button" class="ck-b" data-si="1">Accetta</button></div>';
  document.body.appendChild(box);
  box.querySelector('.ck-x').onclick=function(){scegli(false);};
  box.querySelectorAll('.ck-b').forEach(function(b){b.onclick=function(){scegli(b.dataset.si==='1');};});
  if(fuoco)box.querySelector('.ck-b').focus();
}
function via(){
  var s=leggi();mappe(!!(s&&s.mappe));
  document.querySelectorAll('[data-cookie]').forEach(function(b){b.onclick=function(){avviso(true);};});
  if(!s&&COOKIE_AVVISO){
    /* aspetta che finisca l'apertura con la libellula */
    var h=document.documentElement,t=setInterval(function(){if(!h.classList.contains('intro-run')){clearInterval(t);avviso();}},300);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',via);else via();
})();
