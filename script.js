const menuToggle = document.getElementById('menuToggle');
const navigation = document.getElementById('navigation');
menuToggle?.addEventListener('click', () => {
  const opened = navigation.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(opened));
  menuToggle.setAttribute('aria-label', opened ? 'Fermer le menu' : 'Ouvrir le menu');
});
document.querySelectorAll('.nav a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open'); menuToggle?.setAttribute('aria-expanded','false');
}));
document.getElementById('year').textContent = new Date().getFullYear();

// Active navigation based on the section visible on screen.
const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = [...document.querySelectorAll('main section[id]')];
if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  }), { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(section => sectionObserver.observe(section));
}

// Gentle entrance animation; content remains visible when reduced motion is preferred.
const revealItems = document.querySelectorAll('.hero-copy,.hero-art,.expertise-card,.showcase-item,.price-card,.process-track article');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealItems.forEach(item => item.classList.add('reveal'));
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('in-view'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
}

const backTop = document.getElementById('backTop');
window.addEventListener('scroll', () => backTop.classList.toggle('visible', window.scrollY > 550), { passive: true });
backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// The visitor reviews the prepared message in WhatsApp before sending it.
document.getElementById('quoteForm').addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    'Bonjour Jeux D\'Hazard Mada Ofisialy,',
    '',
    'Je souhaite demander un devis pour un projet.',
    '',
    `Nom : ${data.get('name')}`,
    `Type de projet : ${data.get('project')}`,
    `Budget estimé : ${data.get('budget')}`,
    `Délai souhaité : ${data.get('deadline')}`,
    '',
    'Description du projet :',
    data.get('details'),
    '',
    'Je souhaite discuter de ce projet avec vous.'
  ].join('\n');
  window.open(`https://wa.me/261383955105?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
});
