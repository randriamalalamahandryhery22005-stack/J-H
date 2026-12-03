(()=>{
 const services=[
  {name:'Landing page',group:'Développement Web',low:500,high:2500,desc:'Page unique, responsive, formulaire ou contact et intégration des contenus.'},
  {name:'Site vitrine',group:'Développement Web',low:1000,high:5000,desc:'Site professionnel de quelques pages, présentation des services et SEO de base.'},
  {name:'Site multipage / CMS',group:'Développement Web',low:5000,high:20000,desc:'Plusieurs rubriques, gestion de contenu et fonctions métier modérées.'},
  {name:'Boutique e-commerce',group:'Développement Web',low:5000,high:50000,desc:'Catalogue, panier, commandes, paiement et intégrations selon le périmètre.'},
  {name:'Application APK simple',group:'Applications mobiles',low:15000,high:40000,desc:'Application mobile de base, interface et fonctionnalités essentielles.'},
  {name:'Application APK évolutive',group:'Applications mobiles',low:40000,high:120000,desc:'Comptes, API, base de données, paiements ou fonctions avancées.'},
  {name:'Design UI / UX',group:'Design',low:500,high:5000,desc:'Recherche, parcours utilisateur, maquettes et prototypes selon le nombre d’écrans.'}
 ];
 const maintenance=[
  {name:'Landing page',low:30,high:100},{name:'Site vitrine',low:50,high:250},
  {name:'Site multipage / CMS',low:250,high:750},{name:'Boutique e-commerce',low:300,high:1000},
  {name:'APK simple',low:400,high:1500},{name:'APK évolutif',low:1500,high:4000}
 ];
 const fallback={USD:1,EUR:0.92,MGA:4600};
 let rates={...fallback},source='fallback',updatedAt=null;
 let current=localStorage.getItem('jh-market-currency')||'USD';
 const format=(n,c)=>new Intl.NumberFormat('fr-FR',{minimumFractionDigits:0,maximumFractionDigits:c==='MGA'?0:2}).format(n)+' '+c;
 const range=(a,b,c)=>`${format(a*(rates[c]||1),c)} – ${format(b*(rates[c]||1),c)}`;
 const dateText=value=>{const d=new Date(value);return Number.isNaN(d.getTime())?'date indisponible':new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Indian/Antananarivo'}).format(d)+' (heure de Madagascar)';};
 function render(){
  document.querySelectorAll('[data-market-pricing]').forEach(root=>{
   const select=root.querySelector('[data-currency-select]'); if(select) select.value=current;
   const grid=root.querySelector('[data-market-grid]');
   if(grid) grid.innerHTML=services.map(x=>`<article class="market-card"><span>${x.group}</span><h4>${x.name}</h4><strong>${range(x.low,x.high,current)}</strong><small>Budget indicatif · projet</small><p>${x.desc}</p></article>`).join('');
   const mg=root.querySelector('[data-maintenance-grid]');
   if(mg) mg.innerHTML=maintenance.map(x=>`<div class="maintenance-item"><b>${x.name}</b><strong>${range(x.low,x.high,current)}<small> / mois</small></strong></div>`).join('');
   const fx=root.querySelector('[data-fx-rates]');
   if(fx) fx.innerHTML=`<div class="fx-rate"><small>1 USD =</small><strong>${format(rates.EUR,'EUR')}</strong></div><div class="fx-rate"><small>1 USD =</small><strong>${format(rates.MGA,'MGA')}</strong></div><div class="fx-rate"><small>1 EUR =</small><strong>${format(rates.MGA/rates.EUR,'MGA')}</strong></div>`;
   const status=root.querySelector('[data-fx-status]');
   if(status){
    if(source==='live') status.textContent=`Taux récupérés en direct · dernière mise à jour de la source : ${dateText(updatedAt)}.`;
    else if(source==='cache') status.textContent=`Connexion API indisponible : taux précédemment enregistrés utilisés · dernière mise à jour : ${dateText(updatedAt)}.`;
    else status.textContent='Connexion API indisponible : taux de secours indicatifs utilisés. Les montants peuvent différer du taux bancaire.';
   }
   const indicator=root.querySelector('[data-fx-indicator]');
   if(indicator){indicator.textContent=source==='live'?'● Taux actualisés':source==='cache'?'● Taux enregistrés':'● Mode hors ligne';indicator.dataset.state=source;}
  });
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-currency-select]')){current=e.target.value;localStorage.setItem('jh-market-currency',current);render();}});
 function loadCache(){try{const c=JSON.parse(localStorage.getItem('jh-market-fx')||'null');if(c&&c.rates&&c.updated){rates=c.rates;updatedAt=c.updated;source='cache';return true;}}catch(_){}return false;}
 async function updateRates(){
  try{
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),10000);
   const response=await fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store',signal:controller.signal});clearTimeout(timeout);
   if(!response.ok)throw new Error('FX unavailable');
   const data=await response.json();
   if(data.result!=='success'||!Number.isFinite(data.rates?.EUR)||!Number.isFinite(data.rates?.MGA))throw new Error('Invalid FX payload');
   rates={USD:1,EUR:data.rates.EUR,MGA:data.rates.MGA};updatedAt=data.time_last_update_utc||new Date().toISOString();source='live';
   localStorage.setItem('jh-market-fx',JSON.stringify({rates,updated:updatedAt}));
  }catch(error){if(!loadCache())source='fallback';}
  render();
 }
 loadCache();render();updateRates();setInterval(updateRates,12*60*60*1000);
})();
