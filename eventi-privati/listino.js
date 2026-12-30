/* ============================================================
   LISTINO DEGLI EVENTI PRIVATI · si cambia solo qui
   ------------------------------------------------------------
   null = prezzo non ancora deciso.
   Finché manca anche un solo prezzo, il sito non mostra nessun
   totale e il pulsante chiede un preventivo. Quando li scrivi
   tutti, totale e conto compaiono da soli.
   Scrivi solo il numero, senza €: per esempio  base:250,
   ============================================================ */
window.LISTINO={
  whatsapp:'393491408666',
  persone:{min:4,max:100},
  base:null,               /* spazio, accoglienza e riordino, al giorno */
  weekend:null,            /* in più per ogni sabato e ogni domenica */
  minimo:null,             /* spesa minima totale */
  caparra:50,              /* per cento */
  notte:{testa:50,max:8},  /* Casa Libra: a persona, a notte, colazione compresa */
  maxAttivita:3,           /* al giorno */

  /* gruppo = prezzo fisso, testa = in più a persona, max = persone per volta
     fam = il gruppo in cui compare (i nomi sono qui sotto) */
  famiglie:{mani:'Con le mani',corpo:'Con il corpo',quiete:'Musica e quiete'},
  attivita:{
    ceramica:   {fam:'mani',  nome:'Ceramica',                         gruppo:null,testa:null,max:16},
    pittura:    {fam:'mani',  nome:'Pittura',                          gruppo:null,testa:null,max:16},
    cianotipia: {fam:'mani',  nome:'Cianotipia con i fiori',           gruppo:null,testa:null,max:16},
    bouquet:    {fam:'mani',  nome:'Bouquet di fiori',                 gruppo:null,testa:null,max:16},
    cucina:     {fam:'mani',  nome:'Corso di cucina vegetale',         gruppo:null,testa:null,max:16},
    bambini:    {fam:'mani',  nome:'Laboratorio creativo per bambini', gruppo:null,testa:null,max:16},
    yoga:       {fam:'corpo', nome:'Yoga',                             gruppo:null,testa:null,max:16},
    pilates:    {fam:'corpo', nome:'Pilates',                          gruppo:null,testa:null,max:16},
    qigong:     {fam:'corpo', nome:'Qigong',                           gruppo:null,testa:null,max:16},
    running:    {fam:'corpo', nome:'Running',                          gruppo:null,testa:null,max:16},
    funzionale: {fam:'corpo', nome:'Allenamento funzionale',           gruppo:null,testa:null,max:16},
    sonoro:     {fam:'quiete',nome:'Bagno sonoro',                     gruppo:null,testa:null,max:16},
    meditazione:{fam:'quiete',nome:'Meditazione',                      gruppo:null,testa:null,max:16},
    musica:     {fam:'quiete',nome:'Musica dal vivo',                  gruppo:null,testa:null,max:16}
  },
  pasti:{
    picnic:   {nome:'Colazione pic-nic sul prato',testa:null},
    brunch:   {nome:'Brunch',                     testa:null},
    pranzo:   {nome:'Pranzo',                     testa:null},
    aperitivo:{nome:'Aperitivo al ruscello',      testa:null},
    cena:     {nome:'Cena',                       testa:null}
  },

  /* punti di partenza. Si aprono anche da link, per Instagram:
     librapietrasanta.com/eventi-privati/?idea=nubilato  (famiglia, weekend, retreat) */
  idee:{
    nubilato:{nome:'Addio al nubilato o al celibato', n:8,notte:false,g:[[['ceramica','sonoro'],['pranzo']]]},
    famiglia:{nome:'In famiglia',       n:8,notte:false,g:[[['ceramica','bambini'],['brunch']]]},
    weekend: {nome:'Weekend tra amici', n:8,notte:true, g:[[['ceramica','running'],['cena']],[['yoga','sonoro'],['brunch']]]},
    retreat: {nome:'Retreat',           n:8,notte:true, g:[[['yoga','sonoro'],['pranzo','cena']],[['meditazione'],['brunch']]]}
  }
};
