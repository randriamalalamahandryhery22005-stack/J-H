const menuToggle=document.getElementById("menuToggle"),navigation=document.getElementById("navigation"),toTop=document.getElementById("toTop"),toast=document.getElementById("toast");
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove("show"),2800);}
menuToggle.addEventListener("click",()=>{const opened=navigation.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(opened));menuToggle.setAttribute("aria-label",opened?"Fermer le menu":"Ouvrir le menu");});
document.querySelectorAll(".nav-link").forEach(link=>link.addEventListener("click",()=>{navigation.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));
document.getElementById("year").textContent=new Date().getFullYear();
if("IntersectionObserver" in window){
 const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)document.querySelectorAll(".nav-link").forEach(link=>link.classList.toggle("active",link.getAttribute("href")===`#${entry.target.id}`));}),{rootMargin:"-35% 0px -55% 0px"});
 document.querySelectorAll("main section[id]").forEach(section=>navObserver.observe(section));
 const revealObserver=new IntersectionObserver((entries,observer)=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}}),{threshold:.08});
 document.querySelectorAll(".intro,.services,.portfolio,.faq,.request,.contact,.cta-band,.service-card,.portfolio-card").forEach(el=>{el.classList.add("reveal");revealObserver.observe(el);});
}
window.addEventListener("scroll",()=>toTop.classList.toggle("visible",window.scrollY>450),{passive:true});
toTop.addEventListener("click",()=>window.scrollTo({top:0,behavior:"smooth"}));
document.getElementById("projectForm").addEventListener("submit",event=>{
 event.preventDefault();const name=document.getElementById("clientName").value.trim(),type=document.getElementById("projectType").value,details=document.getElementById("projectDetails").value.trim();
 if(!name||!type||!details){showToast("Veuillez compléter tous les champs.");return;}
const message = [
  "Bonjour Jeux D'Hazard Mada Ofisialy !",
  "",
  "📩 DEMANDE DE PROJET",
  "",
  `👤 Nom : ${name}`,
  `🛠️ Type de projet : ${type}`,
  "",
  "📝 Description :",
  details,
  "",
  "Merci. Je souhaite discuter de ce projet avec vous."
].join("\n");
 window.open(`https://wa.me/261383955105?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");showToast("Votre message WhatsApp est prêt à être vérifié.");
});
// Bloque les gestes de copie ordinaires ; les captures et l'accès au code source restent possibles.
document.addEventListener("contextmenu",event=>{if(!event.target.closest("input,textarea"))event.preventDefault();});
["copy","cut"].forEach(type=>document.addEventListener(type,event=>{if(!event.target.closest("input,textarea")){event.preventDefault();showToast("La copie du contenu de cette page est désactivée.");}}));
document.addEventListener("selectstart",event=>{if(!event.target.closest("input,textarea"))event.preventDefault();});
document.addEventListener("dragstart",event=>{if(!event.target.closest("input,textarea"))event.preventDefault();});
