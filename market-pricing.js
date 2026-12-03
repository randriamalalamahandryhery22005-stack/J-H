(() => {
  // Tarifs indicatifs adaptés à un freelance / studio indépendant à Madagascar.
  // Les montants de référence sont définis en Ariary, puis convertis selon le taux FX.
  const services = [
    { name: 'Landing page', group: 'Développement Web', low: 300000, high: 700000, desc: 'Page unique responsive, présentation claire, bouton de contact et formulaire simple.' },
    { name: 'Site vitrine', group: 'Développement Web', low: 700000, high: 1800000, desc: 'Site professionnel de 3 à 6 pages, adapté au mobile, avec référencement de base.' },
    { name: 'Site multipage / CMS', group: 'Développement Web', low: 1500000, high: 4000000, desc: 'Site de plusieurs rubriques avec gestion de contenu et fonctionnalités personnalisées modérées.' },
    { name: 'Boutique e-commerce', group: 'Développement Web', low: 2500000, high: 7000000, desc: 'Catalogue, panier et gestion des commandes ; paiement et livraison chiffrés selon les intégrations.' },
    { name: 'Application APK simple', group: 'Applications mobiles', low: 2000000, high: 5000000, desc: 'Application Android simple avec quelques écrans et fonctionnalités essentielles.' },
    { name: 'Application APK évolutive', group: 'Applications mobiles', low: 5000000, high: 12000000, desc: 'Application avec comptes, base de données, API et fonctionnalités avancées selon le cahier des charges.' },
    { name: 'Design UI / UX', group: 'Design', low: 300000, high: 1200000, desc: 'Maquettes d’interface et parcours utilisateur, selon le nombre d’écrans.' }
  ];

  const maintenance = [
    { name: 'Landing page', low: 30000, high: 80000 },
    { name: 'Site vitrine', low: 50000, high: 120000 },
    { name: 'Site multipage / CMS', low: 80000, high: 200000 },
    { name: 'Boutique e-commerce', low: 150000, high: 350000 },
    { name: 'APK simple', low: 100000, high: 250000 },
    { name: 'APK évolutif', low: 200000, high: 500000 }
  ];

  const fallback = { USD: 1, EUR: 0.92, MGA: 4600 };
  let rates = { ...fallback }, source = 'fallback', updatedAt = null;
  let current = localStorage.getItem('jh-market-currency') || 'MGA';
  if (!['USD', 'EUR', 'MGA'].includes(current)) current = 'MGA';

  const format = (amount, currency) => new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === 'MGA' ? 0 : 0
  }).format(amount) + ' ' + currency;

  const convertMGA = (amount, currency) => {
    if (currency === 'MGA') return amount;
    const usd = amount / (rates.MGA || fallback.MGA);
    return currency === 'EUR' ? usd * (rates.EUR || fallback.EUR) : usd;
  };
  const range = (low, high, currency) => `${format(convertMGA(low, currency), currency)} – ${format(convertMGA(high, currency), currency)}`;
  const dateText = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'date indisponible' : new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'long', timeStyle: 'short', timeZone: 'Indian/Antananarivo'
    }).format(date) + ' (heure de Madagascar)';
  };

  function render() {
    document.querySelectorAll('[data-market-pricing]').forEach(root => {
      const select = root.querySelector('[data-currency-select]');
      if (select) select.value = current;
      const grid = root.querySelector('[data-market-grid]');
      if (grid) grid.innerHTML = services.map(item => `
        <article class="market-card"><span>${item.group}</span><h4>${item.name}</h4>
        <strong>${range(item.low, item.high, current)}</strong><small>Budget indicatif · projet</small><p>${item.desc}</p></article>
      `).join('');
      const maintenanceGrid = root.querySelector('[data-maintenance-grid]');
      if (maintenanceGrid) maintenanceGrid.innerHTML = maintenance.map(item => `
        <div class="maintenance-item"><b>${item.name}</b><strong>${range(item.low, item.high, current)}<small> / mois</small></strong></div>
      `).join('');
      const fx = root.querySelector('[data-fx-rates]');
      if (fx) fx.innerHTML = `
        <div class="fx-rate"><small>1 USD =</small><strong>${format(rates.EUR, 'EUR')}</strong></div>
        <div class="fx-rate"><small>1 USD =</small><strong>${format(rates.MGA, 'MGA')}</strong></div>
        <div class="fx-rate"><small>1 EUR =</small><strong>${format(rates.MGA / rates.EUR, 'MGA')}</strong></div>`;
      const status = root.querySelector('[data-fx-status]');
      if (status) {
        if (source === 'live') status.textContent = `Taux récupérés depuis la source de change · dernière mise à jour : ${dateText(updatedAt)}.`;
        else if (source === 'cache') status.textContent = `Connexion indisponible : derniers taux enregistrés utilisés · dernière mise à jour : ${dateText(updatedAt)}.`;
        else status.textContent = 'Connexion indisponible : taux de secours indicatifs utilisés. Les montants en devises peuvent différer du taux bancaire.';
      }
      const indicator = root.querySelector('[data-fx-indicator]');
      if (indicator) {
        indicator.textContent = source === 'live' ? '● Taux actualisés' : source === 'cache' ? '● Taux enregistrés' : '● Mode hors ligne';
        indicator.dataset.state = source;
      }
    });
  }

  document.addEventListener('change', event => {
    if (event.target.matches('[data-currency-select]')) {
      current = event.target.value;
      localStorage.setItem('jh-market-currency', current);
      render();
    }
  });

  function loadCache() {
    try {
      const cached = JSON.parse(localStorage.getItem('jh-market-fx') || 'null');
      if (cached && cached.rates && cached.updated && Number.isFinite(cached.rates.EUR) && Number.isFinite(cached.rates.MGA)) {
        rates = cached.rates; updatedAt = cached.updated; source = 'cache'; return true;
      }
    } catch (_) {}
    return false;
  }

  async function updateRates() {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const response = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store', signal: controller.signal });
      clearTimeout(timeout);
      if (!response.ok) throw new Error('FX unavailable');
      const data = await response.json();
      if (data.result !== 'success' || !Number.isFinite(data.rates?.EUR) || !Number.isFinite(data.rates?.MGA)) throw new Error('Invalid FX payload');
      rates = { USD: 1, EUR: data.rates.EUR, MGA: data.rates.MGA };
      updatedAt = data.time_last_update_utc || new Date().toISOString();
      source = 'live';
      localStorage.setItem('jh-market-fx', JSON.stringify({ rates, updated: updatedAt }));
    } catch (_) {
      if (!loadCache()) source = 'fallback';
    }
    render();
  }

  loadCache();
  render();
  updateRates();
  setInterval(updateRates, 12 * 60 * 60 * 1000);
})();
