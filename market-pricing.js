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
 const fallback={USD:1,EUR:0.92,MGA:4600}; let rates={...fallback},source='fallback';
 const format=(n,c)=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:c,maximumFractionDigits:c==='MGA'?0:0}).format(n);
 const convert=n=>n*(rates[current]||1);
 let current=localStorage.getItem('jh-market-currency')||'USD';
 const range=(a,b,c)=>`${format(convert(a),c)} – ${format(convert(b),c)}`;
 function render(){
  document.querySelectorAll('[data-market-pricing]').forEach(root=>{
   const select=root.querySelector('[data-currency-select]'); if(select) select.value=current;
   const grid=root.querySelector('[data-market-grid]');
   if(grid) grid.innerHTML=services.map(x=>`<article class="market-card"><span>${x.group}</span><h4>${x.name}</h4><strong>${range(x.low,x.high,current)}</strong><small>Budget indicatif · projet</small><p>${x.desc}</p></article>`).join('');
   const mg=root.querySelector('[data-maintenance-grid]');
   if(mg) mg.innerHTML=maintenance.map(x=>`<div class="maintenance-item"><b>${x.name}</b><strong>${range(x.low,x.high,current)}<small> / mois</small></strong></div>`).join('');
   const status=root.querySelector('[data-fx-status]');
   if(status){const date=window.jhFxDate?new Date(window.jhFxDate).toLocaleString('fr-FR'):'taux de secours';status.textContent=source==='live'?`Conversion mise à jour automatiquement · taux de référence USD · ${date}`:'Conversion hors ligne : taux de secours affiché. Réessayez avec une connexion Internet.';status.dataset.state=source;}
  });
 }
 document.addEventListener('change',e=>{if(e.target.matches('[data-currency-select]')){current=e.target.value;localStorage.setItem('jh-market-currency',current);render();}});
 async function updateRates(){
  try{const r=await fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'});if(!r.ok)throw Error('FX unavailable');const data=await r.json();if(data.result!=='success'||!data.rates.EUR||!data.rates.MGA)throw Error('Invalid FX payload');rates={USD:1,EUR:data.rates.EUR,MGA:data.rates.MGA};source='live';window.jhFxDate=data.time_last_update_utc||Date.now();localStorage.setItem('jh-market-fx',JSON.stringify({rates,updated:window.jhFxDate}));
  }catch(e){const cached=localStorage.getItem('jh-market-fx');if(cached){try{const c=JSON.parse(cached);rates=c.rates;window.jhFxDate=c.updated;source='live';}catch(_){source='fallback';}}else source='fallback';}
  render();
 }
 try{const c=JSON.parse(localStorage.getItem('jh-market-fx')||'null');if(c&&c.rates&&Date.now()-new Date(c.updated).getTime()<86400000){rates=c.rates;window.jhFxDate=c.updated;source='live';}}catch(_){}
 render();updateRates();setInterval(updateRates,12*60*60*1000);
})();