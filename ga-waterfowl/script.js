'use strict';
(() => {
  document.documentElement.classList.add('js');
  const products = [...document.querySelectorAll('.product')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  menu.hidden = false;
  function closeMenu(restore = false) {
    const wasOpen = menu.getAttribute('aria-expanded') === 'true';
    menu.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
    if (restore && wasOpen) menu.focus();
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true); });
  document.addEventListener('click', event => { if (!event.target.closest('.site-header')) closeMenu(); });
  window.addEventListener('hashchange', () => closeMenu());
  matchMedia('(max-width: 767px)').addEventListener('change', () => closeMenu());
  document.querySelector('.filters').hidden = false;
  function filter(category) {
    products.forEach(product => {
      const concept = product.dataset.concept === 'true';
      product.hidden = category !== 'all' && (category === 'concepts' ? !concept : concept || product.dataset.type !== category);
    });
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    const count = products.filter(product => !product.hidden).length;
    document.querySelector('#result-count').textContent = category === 'all' ? '3 demo products / 4 concepts' : `${count} ${category === 'concepts' ? 'concepts / not for sale' : 'demo products'}`;
  }
  filters.forEach(button => button.addEventListener('click', () => filter(button.dataset.filter)));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (link.dataset.category) filter(link.dataset.category);
    closeMenu();
  }));
  // Local campaign illustrations never receive photograph labels.
  const campaign = new Image();
  campaign.onload = () => { document.querySelector('.campaign-unavailable').hidden = true; };
  campaign.onerror = () => { document.querySelector('.campaign-unavailable').hidden = false; };
  campaign.src = 'assets/campaign.webp';
  const campaignRight = new Image();
  campaignRight.onload = () => { document.querySelector('.campaign-right').classList.add('has-photo'); };
  campaignRight.src = 'assets/campaign-right.webp';
  products.forEach(product => {
    const photo = product.querySelector('.product-photo');
    const placeholder = product.querySelector('.placeholder');
    photo.addEventListener('load', () => { placeholder.hidden = true; });
    photo.addEventListener('error', () => { photo.hidden = true; placeholder.hidden = false; });
    if (photo.dataset.src) { photo.src = photo.dataset.src; photo.hidden = false; }
    if (photo.complete && photo.naturalWidth) placeholder.hidden = true;
  });
  const quick = document.querySelector('#quick-dialog');
  const search = document.querySelector('#search-dialog');
  if (typeof quick.showModal !== 'function' || typeof search.showModal !== 'function') {
    document.querySelector('.search-trigger').textContent = 'Catalog';
    return;
  }
  const openers = new WeakMap();
  function openDialog(dialog, opener) {
    closeMenu(); openers.set(dialog, opener); dialog.showModal(); document.body.classList.add('modal-open');
  }
  [quick, search].forEach(dialog => {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) document.body.classList.remove('modal-open');
      const opener = openers.get(dialog);
      if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
    });
    dialog.addEventListener('click', event => {
      const box = dialog.getBoundingClientRect();
      if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
    });
  });
  products.forEach(product => {
    const button = product.querySelector('.quick-view');
    const name = product.querySelector('h3').textContent.replace(/[↗→]/g, '').trim();
    button.hidden = false;
    button.setAttribute('aria-label', `Quick view: ${name}`);
    button.addEventListener('click', () => {
      const art = document.querySelector('#quick-art');
      art.className = 'dialog-art'; art.replaceChildren();
      const photo = product.querySelector('.product-photo');
      art.append((photo.hidden ? product.querySelector('.placeholder') : photo).cloneNode(true));
      const concept = product.dataset.concept === 'true';
      document.querySelector('#quick-title').textContent = name;
      document.querySelector('#quick-type').textContent = concept ? 'GENERATED DESIGN CONCEPT / NOT FOR SALE' : 'REAL PRODUCT / AVAILABLE IN DEMO';
      const detail = document.getElementById(`product/${product.id}`);
      document.querySelector('#quick-description').textContent = concept
        ? `${product.dataset.description} Generated design concept, not for sale.`
        : `${detail.querySelector('.product-description').textContent} ${detail.querySelector('.detail-price').textContent}`;
      const link = document.querySelector('#quick-link');
      link.hidden = concept;
      if (concept) link.removeAttribute('href'); else link.setAttribute('href', `#product/${product.id}`);
      quick.querySelector('.dialog-note').textContent = concept ? 'Generated design concept. No cart or checkout for concepts.' : 'Local demo checkout only. $0.00 transaction. No charge, real orders or email.';
      openDialog(quick, button); quick.querySelector('.dialog-close').focus();
    });
  });
  document.querySelector('#quick-link').addEventListener('click', () => quick.close());
  const input = document.querySelector('#search-input');
  const results = document.querySelector('#search-results');
  function searchCatalog() {
    const terms = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const matches = products.filter(product => terms.every(term => `${product.dataset.keywords} ${product.dataset.type} ${product.querySelector('h3').textContent}`.toLowerCase().includes(term)));
    results.replaceChildren();
    matches.forEach(product => {
      const concept = product.dataset.concept === 'true';
      const link = document.createElement(concept ? 'button' : 'a'); link.className = 'search-result'; link.dataset.testid = `search-${product.id}`;
      if (concept) {
        link.type = 'button';
        link.addEventListener('click', () => {
          search.close(); filter('all'); location.hash = '#catalog';
          setTimeout(() => product.querySelector('.quick-view').click(), 0);
        });
      } else {
        link.setAttribute('href', `#product/${product.id}`);
        link.addEventListener('click', () => search.close());
      }
      const text = document.createElement('span'); text.textContent = product.querySelector('h3').textContent.replace(/[↗→]/g, '').trim();
      const category = document.createElement('small'); category.textContent = concept ? 'GENERATED CONCEPT / NOT FOR SALE' : `${product.dataset.type.toUpperCase()} / VIEW DEMO PRODUCT DETAILS`; text.append(category);
      const arrow = document.createElement('span'); arrow.textContent = '→'; arrow.setAttribute('aria-hidden', 'true');
      link.append(text, arrow); results.append(link);
    });
    document.querySelector('#search-count').textContent = `${matches.length} ${matches.length === 1 ? 'result' : 'results'}`;
    document.querySelector('#search-empty').hidden = matches.length !== 0;
  }
  document.querySelector('.search-trigger').addEventListener('click', event => { event.preventDefault(); searchCatalog(); openDialog(search, event.currentTarget); input.focus(); });
  input.addEventListener('input', searchCatalog);
  document.querySelector('#search-form').addEventListener('submit', event => { event.preventDefault(); searchCatalog(); });
  document.querySelector('#search-reset').addEventListener('click', () => { input.value = ''; searchCatalog(); input.focus(); });
})();
