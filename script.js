const $=s=>document.querySelector(s);const menu=$('#menuToggle'),nav=$('#navigation'),modal=$('#portalModal'),toast=$('#toast');
function notify(t){toast.textContent=t;toast.classList.add('show');clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove('show'),3000)}
function showPage(page,updateHash=true){const target=document.querySelector(`[data-view="${page}"]`);if(!target)return;document.querySelectorAll('.page-view').forEach(v=>v.hidden=true);target.hidden=false;document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page===page));nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='☰';if(updateHash)history.pushState({page},'',`#${page}`);window.scrollTo({top:0,behavior:'smooth'});}
document.querySelectorAll('[data-page]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showPage(a.dataset.page)}));
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'×':'☰'});$('#year').textContent=new Date().getFullYear();
window.addEventListener('popstate',()=>showPage(location.hash.slice(1)||'accueil',false));const initial=location.hash.slice(1);if(initial&&document.querySelector(`[data-view="${initial}"]`))showPage(initial,false);
function openPortal(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}function closePortal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}$('#openPortal').addEventListener('click',openPortal);$('#openPortal2')?.addEventListener('click',openPortal);document.querySelectorAll('[data-close]').forEach(x=>x.addEventListener('click',closePortal));document.addEventListener('keydown',e=>{if(e.key==='Escape')closePortal()});
$('#projectForm')?.addEventListener('submit',e=>{e.preventDefault();const name=$('#clientName').value.trim(),email=$('#clientEmail').value.trim(),type=$('#projectType').value,budget=$('#budget').value,details=$('#projectDetails').value.trim();const message=['Bonjour Jeux D\'Hazard Mada Ofisialy !','','Nom : '+name,'E-mail : '+email,'Projet : '+type,'Budget : '+budget,'Description : '+details,'','Je souhaite recevoir des informations et un devis.'].join('\n');window.open('https://wa.me/261383955105?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')});
$('#portalForm').addEventListener('submit',e=>{e.preventDefault();const email=$('#portalEmail').value.trim().toLowerCase(),ref=$('#portalRef').value.trim().toUpperCase();if(email==='client@exemple.com'&&ref==='JH-DEMO-001'){$('#portalLogin').hidden=true;$('#portalDashboard').hidden=false;$('#portalWelcome').textContent='Bonjour, client !'}else{notify('Référence non reconnue. Pour un suivi réel, contactez le studio.')}});$('#portalLogout').addEventListener('click',()=>{$('#portalDashboard').hidden=true;$('#portalLogin').hidden=false;$('#portalForm').reset()});$('#portalMessage').addEventListener('click',()=>window.open('https://wa.me/261383955105?text='+encodeURIComponent('Bonjour, je souhaite obtenir une mise à jour sur mon projet.'),'_blank','noopener,noreferrer'));


// Protection légère contre la copie et l'extraction accidentelle du contenu.
// Cette protection ne peut pas empêcher les captures d'écran ni l'accès au code source.
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input,textarea,select,[contenteditable="true"]'))e.preventDefault()});
['copy','cut','dragstart'].forEach(type=>document.addEventListener(type,e=>{if(!e.target.closest('input,textarea,select,[contenteditable="true"]'))e.preventDefault()}));
document.addEventListener('keydown',e=>{
  const editable=e.target.closest('input,textarea,select,[contenteditable="true"]');
  if(editable)return;
  const key=(e.key||'').toLowerCase();
  if((e.ctrlKey||e.metaKey)&&['c','x','a','u','s','p'].includes(key)){e.preventDefault();notify('Cette action est désactivée sur ce site.')}
  if(e.key==='F12'){e.preventDefault();notify('Cette action est désactivée sur ce site.')}
});

// Navigation des liens internes vers une rubrique masquée (CTA, formulaire, etc.).
document.querySelectorAll('a[href^="#"]:not([data-page])').forEach(link=>{
  link.addEventListener('click',e=>{
    const id=decodeURIComponent(link.getAttribute('href').slice(1));
    const target=document.getElementById(id);
    const view=target?.closest('.page-view');
    if(!target||!view)return;
    e.preventDefault();
    if(view.hidden)showPage(view.dataset.view);
    setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'start'}),view.hidden?80:0);
  });
});
