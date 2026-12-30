/* Configuratore degli eventi privati. I prezzi e le regole stanno in listino.js */
(function(){
var L=window.LISTINO,K='libra-evento';
if(!L||!document.getElementById('crea'))return;
function $(i){return document.getElementById('cr-'+i);}
function num(v){return typeof v==='number'&&isFinite(v);}
function eur(v){return v.toLocaleString('it-IT',{maximumFractionDigits:0,useGrouping:'always'})+' €';}
function pers(n){return n+(n===1?' persona':' persone');}
function gg(n){return n+(n===1?' giorno':' giorni');}
function pad(x){return (x<10?'0':'')+x;}
function oggi(){var d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function lista(a){return a.length>1?a.slice(0,-1).join(', ')+' e '+a[a.length-1]:(a[0]||'');}
function minusc(t){return t.charAt(0).toLowerCase()+t.slice(1);}

/* tutti i prezzi ci sono? */
var A=Object.keys(L.attivita),P=Object.keys(L.pasti);
var completo=num(L.base)&&num(L.weekend)&&num(L.minimo)&&num(L.notte.testa)&&
  A.every(function(k){return num(L.attivita[k].gruppo)&&num(L.attivita[k].testa);})&&
  P.every(function(k){return num(L.pasti[k].testa);});

/* stato */
function idea(k){var p=L.idee[k];return{idea:k,n:p.n,data:'',notte:p.notte,g:p.g.map(function(x){return[x[0].slice(),x[1].slice()];})};}
function valido(o){return o&&num(o.n)&&o.n>=L.persone.min&&o.n<=L.persone.max&&Array.isArray(o.g)&&o.g.length>=1&&o.g.length<=3&&
  o.g.every(function(g){return Array.isArray(g)&&Array.isArray(g[0])&&Array.isArray(g[1])&&g[0].length<=L.maxAttivita&&
    g[0].every(function(a){return L.attivita[a];})&&g[1].every(function(a){return L.pasti[a];});});}
var s=idea(Object.keys(L.idee)[0]),passata=false;
try{var o=JSON.parse(localStorage.getItem(K));if(valido(o))s=o;}catch(e){}
var daLink=(new URLSearchParams(location.search).get('idea')||'').toLowerCase();
if(L.idee.hasOwnProperty(daLink)){s=idea(daLink);s.da=daLink;}else daLink='';
if(!/^\d{4}-\d\d-\d\d$/.test(s.data||'')||s.data<oggi())s.data='';

/* date */
function giorno(i){if(!s.data)return null;var p=s.data.split('-').map(Number);return new Date(p[0],p[1]-1,p[2]+i);}
function festivo(i){var d=giorno(i);return !!d&&(d.getDay()===0||d.getDay()===6);}
function scritta(i,anno){return giorno(i).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long',year:anno?'numeric':undefined});}
function dorme(){return s.notte&&s.g.length>1&&s.n<=L.notte.max;}

/* conto: le regole sono quelle del listino. null = si fa a preventivo */
function conto(){
  if(!completo)return null;
  var v=[],G=s.g.length,w=0,i,troppi=false;
  for(i=0;i<G;i++)if(festivo(i))w++;
  v.push(['Spazio e accoglienza, '+gg(G),G*L.base]);
  if(w)v.push(['Supplemento weekend',w*L.weekend]);
  A.forEach(function(k){var a=L.attivita[k],q=s.g.filter(function(g){return g[0].indexOf(k)>=0;}).length;
    if(q){if(s.n>a.max)troppi=true;v.push([a.nome+(q>1?' × '+q:''),q*(a.gruppo+a.testa*s.n)]);}});
  P.forEach(function(k){var a=L.pasti[k],q=s.g.filter(function(g){return g[1].indexOf(k)>=0;}).length;
    if(q)v.push([a.nome+(q>1?' × '+q:''),q*a.testa*s.n]);});
  if(dorme())v.push(['Casa Libra, '+(G-1)+(G>2?' notti':' notte'),(G-1)*L.notte.testa*s.n]);
  if(troppi)return null;
  var t=v.reduce(function(x,y){return x+y[1];},0);
  if(t<L.minimo){v.push(['Fino alla spesa minima',L.minimo-t]);t=L.minimo;}
  return{v:v,t:t};
}

/* riepilogo scritto, uguale per WhatsApp ed email */
function voci(g){return g[0].map(function(k){return L.attivita[k].nome;}).concat(g[1].map(function(k){return L.pasti[k].nome;}));}
function riepilogo(c){
  var occ=L.idee[s.idea||s.da],r=(occ?['Occasione: '+occ.nome]:[]).concat(['Persone: '+s.n,'Data: '+(s.data?scritta(0,true):'da definire'),'Durata: '+gg(s.g.length)]);
  s.g.forEach(function(g,i){r.push((s.g.length>1?'Giorno '+(i+1):'Programma')+': '+(voci(g).join(', ')||'da definire'));});
  if(s.g.length>1)r.push('Notte a Casa Libra: '+(dorme()?'sì, camere condivise':'no'));
  if(c)r.push('','Preventivo dal sito: '+eur(c.t)+' (circa '+eur(Math.ceil(c.t/s.n))+' a persona)');
  return r;
}
function wa(c){return 'https://wa.me/'+L.whatsapp+'?text='+encodeURIComponent(['Ciao Libra, vorrei organizzare un evento a Libra.',''].concat(riepilogo(c),c?[]:['','Mi mandate un preventivo?']).join('\n'));}

/* disegno */
function op(z,i,k,nome,on,off,sotto){return '<button type="button" class="cr-op" data-z="'+z+'" data-i="'+i+'" data-k="'+k+'" aria-pressed="'+on+'"'+(off?' disabled':'')+'><b>'+nome+'</b>'+(sotto?'<span>'+sotto+'</span>':'')+'</button>';}
var ORD=['Primo giorno','Secondo giorno','Terzo giorno'];
function disegna(){
  var G=s.g.length,f=document.activeElement,fk=f&&f.dataset&&f.dataset.z?'[data-z="'+f.dataset.z+'"][data-i="'+f.dataset.i+'"][data-k="'+f.dataset.k+'"]':'',c=conto(),tanti=s.n>16;

  if(document.activeElement!==$('n'))$('n').value=s.n;
  $('range').value=s.n;$('range').style.setProperty('--p',((s.n-L.persone.min)/(L.persone.max-L.persone.min)*100)+'%');
  $('range').setAttribute('aria-valuetext',pers(s.n));
  $('meno').disabled=s.n<=L.persone.min;$('piu').disabled=s.n>=L.persone.max;
  $('data').value=s.data;$('nodata').hidden=!s.data;
  $('ntd').textContent=passata?'Questo giorno è già passato: scegline un altro.':s.data?(G>1?'Da '+scritta(0)+' a '+scritta(G-1)+'.':scritta(0,true).replace(/^./,function(x){return x.toUpperCase();})+'.'):'Non la sai ancora? Nessun problema, la troviamo insieme.';
  $('ntd').classList.toggle('cr-avviso',passata);

  [].forEach.call(document.querySelectorAll('#cr-idee button'),function(b){b.setAttribute('aria-pressed',b.dataset.idea===s.idea);});
  $('durata').innerHTML=[1,2,3].map(function(d){return op('d',0,d,gg(d),d===G,false);}).join('');

  $('giorni').innerHTML=s.g.map(function(g,i){
    return '<div class="cr-passo"><h3>'+(G>1?ORD[i]:'La giornata')+'</h3>'+
      '<p class="cr-et">Cosa si fa <span>'+(g[0].length>=L.maxAttivita?L.maxAttivita+' scelte: togline una per cambiare':'fino a '+L.maxAttivita+' attività')+'</span></p>'+
      Object.keys(L.famiglie).map(function(fm){
        return '<p class="cr-fam" id="cr-'+fm+i+'">'+L.famiglie[fm]+'</p><div class="cr-ops" role="group" aria-labelledby="cr-'+fm+i+'">'+A.filter(function(k){return L.attivita[k].fam===fm;}).map(function(k){
          var a=L.attivita[k],on=g[0].indexOf(k)>=0,pr=num(a.gruppo)&&num(a.testa)&&s.n<=a.max?eur(a.gruppo+a.testa*s.n)+' per il gruppo':'';
          return op('a',i,k,a.nome,on,!on&&g[0].length>=L.maxAttivita,pr);}).join('')+'</div>';}).join('')+
      '<p class="cr-et" id="cr-p'+i+'">A tavola <span>cucina vegetale</span></p><div class="cr-ops" role="group" aria-labelledby="cr-p'+i+'">'+P.map(function(k){
        var a=L.pasti[k];return op('p',i,k,a.nome,g[1].indexOf(k)>=0,false,num(a.testa)?eur(a.testa)+' a persona':'');}).join('')+'</div></div>';
  }).join('');
  $('turni').textContent=tanti?'Quando siete più di 16 le attività si organizzano in modo diverso: te lo raccontiamo nel preventivo.':'Hai già un insegnante, o un’attività tua? Scrivilo nel messaggio: ne teniamo conto.';

  $('notte').hidden=G===1;
  $('notteop').innerHTML=op('n',0,'si','A Casa Libra',dorme(),s.n>L.notte.max,s.n>L.notte.max?'Ha '+L.notte.max+' posti':num(L.notte.testa)?eur(L.notte.testa)+' a persona, a notte':'')+op('n',0,'no','Torniamo a casa',!dorme(),false,'');
  $('nottet').textContent=s.n>L.notte.max?'Se qualcuno di voi vuole fermarsi, scrivilo nel messaggio: vediamo insieme come fare.':'Tre camere condivise, con la colazione compresa. Alcuni posti sono in letto matrimoniale o divano letto.';

  /* l'invito */
  $('iq').textContent=pers(s.n);
  $('id').textContent=s.data?(G>1?scritta(0)+' → '+scritta(G-1):scritta(0,true)):'data da scegliere'+(G>1?', '+gg(G):'');
  $('ig').innerHTML=s.g.map(function(g,i){var v=voci(g);return '<li>'+(G>1?'<small>'+ORD[i]+'</small>':'')+(v.length?lista(v.map(function(x,j){return j?minusc(x):x;})):'Il programma lo scriviamo insieme')+'</li>';}).join('')+
    (dorme()?'<li><small>La notte</small>A Casa Libra</li>':'');
  $('conto').hidden=!c;
  if(c){
    $('tot').textContent=eur(c.t);$('testa').textContent='circa '+eur(Math.ceil(c.t/s.n))+' a persona';
    $('voci').innerHTML=c.v.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+eur(x[1])+'</dd></div>';}).join('');
    $('cap').textContent='Per confermare: caparra del '+L.caparra+'%, cioè '+eur(Math.round(c.t*L.caparra/100))+'.';
  }
  $('wa').href=$('bwa').href=wa(c);
  $('wa').textContent=c?'Manda la richiesta':'Richiedi un preventivo';
  $('bt').textContent=c?eur(c.t):pers(s.n)+', '+gg(G);
  $('bs').textContent=c?pers(s.n)+', '+gg(G):(function(){var q=s.g.reduce(function(x,g){return x+g[0].length;},0),t=s.g.reduce(function(x,g){return x+g[1].length;},0);
    return (q?q+' attività':'')+(q&&t?', ':'')+(t?t+(t>1?' pasti':' pasto'):'')||'programma da definire';})();
  $('voce').textContent=pers(s.n)+', '+gg(G)+(c?', '+eur(c.t):'')+'. '+s.g.map(function(g){return voci(g).join(', ');}).join('. ');

  if(fk){var e=document.querySelector('#crea '+fk);if(e)e.focus({preventScroll:true});}
  try{localStorage.setItem(K,JSON.stringify(s));}catch(e2){}
}

/* comandi */
function quanti(v){s.n=Math.min(L.persone.max,Math.max(L.persone.min,Math.round(v)||L.persone.min));disegna();}
$('idee').innerHTML=Object.keys(L.idee).map(function(k){return '<button type="button" data-idea="'+k+'">'+L.idee[k].nome+'</button>';}).join('');
$('range').min=L.persone.min;$('range').max=L.persone.max;$('data').min=oggi();
$('ntp').textContent='Da '+L.persone.min+' a '+L.persone.max+' persone.';
$('meno').onclick=function(){quanti(s.n-1);};$('piu').onclick=function(){quanti(s.n+1);};
$('range').addEventListener('input',function(){quanti(+this.value);});
$('n').addEventListener('input',function(){var v=parseInt(this.value,10);if(v>=L.persone.min&&v<=L.persone.max)quanti(v);});
$('n').addEventListener('blur',function(){quanti(parseInt(this.value,10)||s.n);$('n').value=s.n;});
$('n').addEventListener('keydown',function(e){if(e.key==='Enter')this.blur();});
$('data').addEventListener('change',function(){passata=!!this.value&&this.value<oggi();s.data=passata?'':this.value;disegna();});
$('nodata').onclick=function(){s.data='';passata=false;disegna();$('data').focus();};
document.getElementById('crea').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b||b.disabled)return;var z=b.dataset.z,k=b.dataset.k,i=+b.dataset.i,d=s.data;
  if(b.dataset.idea){s=idea(b.dataset.idea);s.da=s.idea;s.data=d;disegna();return;}
  if(!z)return;
  if(z==='d'){while(s.g.length<+k)s.g.push([[],[]]);s.g.length=+k;}
  else if(z==='n')s.notte=k==='si';
  else{var l=s.g[i][z==='a'?0:1],j=l.indexOf(k);if(j<0)l.push(k);else l.splice(j,1);
    var ord=z==='a'?A:P;l.sort(function(x,y){return ord.indexOf(x)-ord.indexOf(y);});}
  s.idea='';disegna();
});

/* il riflesso del vetro segue il mouse */
document.getElementById('crea').addEventListener('pointermove',function(e){
  var g=e.pointerType==='mouse'&&e.target.closest('.cr-passo');if(!g)return;var r=g.getBoundingClientRect();
  g.style.setProperty('--mx',(e.clientX-r.left)+'px');g.style.setProperty('--my',(e.clientY-r.top)+'px');
},{passive:true});

/* chi preferisce l'email: il riepilogo passa nel modulo in fondo alla pagina */
$('mail').addEventListener('click',function(){
  var v=function(i,x){var el=document.getElementById(i);if(el)el.value=x;};
  v('pvTipo','Evento composto sul sito');v('pvOspiti',s.n);v('pvData',s.data?scritta(0,true):'');
  v('pvMsg',riepilogo(conto()).filter(function(x){return !/^(Persone|Data): /.test(x);}).join('\n'));
  var m=document.getElementById('pvMsg');if(m)m.style.height=Math.min(260,m.scrollHeight+4)+'px';
  setTimeout(function(){var n=document.getElementById('pvNome');if(n)n.focus({preventScroll:true});},900);
});
disegna();
/* da ?idea=… (Instagram) si scende direttamente al configuratore */
if(daLink&&!location.hash)window.addEventListener('load',function(){setTimeout(function(){
  var h=document.documentElement;if(window.scrollY>40)return;h.style.scrollBehavior='auto';document.getElementById('crea').scrollIntoView();h.style.scrollBehavior='';},300);});
})();
