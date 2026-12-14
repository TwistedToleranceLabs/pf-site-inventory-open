'use strict';
(() => {
  const KEY = 'waterfowl-demo-cart-v1';
  const HAT_FIT = 'One demo fit';
  const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
  const catalog = new Map([...document.querySelectorAll('.demo-product')].map(article => [article.dataset.sku, {
    sku: article.dataset.sku, name: article.dataset.name, price: Number(article.dataset.price), color: article.dataset.color, article,
    sizes: article.dataset.sku === 'classic' ? SIZES : [HAT_FIT]
  }]));
  const page = document.querySelector('#commerce-page');
  const storefront = document.querySelector('#storefront');
  const details = document.querySelector('#product-details');
  const status = document.querySelector('#commerce-status');
  const storageNote = document.querySelector('#storage-note');
  const money = value => `$${value.toFixed(2)} USD`;
  let cart = [];
  let receipt = null; // Receipt is intentionally never persisted.
  function storageUnavailable() {
    storageNote.hidden = false;
    storageNote.textContent = 'Browser storage is unavailable. Your demo cart works for this visit and may not survive a reload.';
  }
  function normalize(value) {
    if (!Array.isArray(value)) return [];
    const result = [];
    value.slice(0, 100).forEach(row => {
      if (!row || typeof row !== 'object') return;
      const product = catalog.get(row.sku);
      if (!product || !product.sizes.includes(row.size) || !Number.isInteger(row.qty) || row.qty < 1 || row.qty > 99) return;
      const existing = result.find(line => line.sku === row.sku && line.size === row.size);
      if (existing) existing.qty = Math.min(99, existing.qty + row.qty);
      else result.push({ sku: row.sku, size: row.size, qty: row.qty });
    });
    return result;
  }
  function save() {
    try {
      if (cart.length) localStorage.setItem(KEY, JSON.stringify(cart.map(({ sku, size, qty }) => ({ sku, size, qty }))));
      else localStorage.removeItem(KEY);
    } catch { storageUnavailable(); }
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      try { cart = normalize(JSON.parse(raw)); } catch { cart = []; }
      save();
    }
  } catch { storageUnavailable(); }
  function updateCount() {
    const count = cart.reduce((sum, row) => sum + row.qty, 0);
    document.querySelector('#cart-count').textContent = count;
    document.querySelector('#cart-link').setAttribute('aria-label', `Demo cart, ${count} ${count === 1 ? 'item' : 'items'}`);
  }
  function announce(message) { status.textContent = message; }
  function total(rows = cart) { return rows.reduce((sum, row) => sum + catalog.get(row.sku).price * row.qty, 0); }
  function disclosure() {
    return '<p class="checkout-disclosure"><strong>Proof of concept only.</strong> Sample USD values are never official prices. No payment is collected, no real order is created, nothing ships and no email is sent. Do not enter real customer or shipping information.</p>';
  }
  function totals(rows = cart) {
    return `<dl class="demo-totals"><div><dt>Sample merchandise subtotal</dt><dd>${money(total(rows))}</dd></div><div><dt>Sample shipping / tax</dt><dd>$0.00 USD / $0.00 USD</dd></div><div><dt>Displayed sample total</dt><dd data-testid="sample-total">${money(total(rows))}</dd></div><div class="zero-transaction"><dt>Actual demo transaction</dt><dd data-testid="transaction-total">$0.00 USD</dd></div></dl><p class="field-note">Sample shipping and tax are placeholders, not a quote. No amount is charged.</p>`;
  }
  function lines(rows, editable) {
    return `<ul class="cart-lines">${rows.map((row, index) => {
      const product = catalog.get(row.sku);
      return `<li class="cart-line" data-testid="cart-line" data-sku="${row.sku}" data-size="${row.size}"><a class="cart-thumb" href="#product/${row.sku}" tabindex="-1" aria-hidden="true"><img src="assets/${row.sku}.webp" alt="" width="100" height="120"></a><div class="cart-line-copy"><h2><a href="#product/${row.sku}">${product.name}</a></h2><p>${product.color} / ${row.sku === 'classic' ? 'Test size' : 'Fit'}: ${row.size}</p><p>${money(product.price)} each / demo sample price</p>${editable ? `<div class="line-actions"><label for="qty-${index}">Quantity</label><input id="qty-${index}" data-qty="${index}" data-testid="quantity-${row.sku}-${row.size.replaceAll(' ', '-')}" type="number" min="1" max="99" step="1" inputmode="numeric" value="${row.qty}" aria-label="Quantity for ${product.name}, ${row.size}"><button type="button" data-remove="${index}" aria-label="Remove ${product.name}, ${row.size}">Remove</button></div>` : `<p>Quantity: ${row.qty}</p>`}<p class="line-total">Sample line total: ${money(product.price * row.qty)}</p></div></li>`;
    }).join('')}</ul>`;
  }
  function heading(text) { return `<h1 id="commerce-title" tabindex="-1">${text}</h1>`; }
  function empty(title) {
    page.innerHTML = `${heading(title)}${disclosure()}<p data-testid="empty-cart">Your demo cart is empty.</p><a class="store-button" href="#catalog">Explore the demo collection</a>`;
  }
  function renderCart() {
    if (!cart.length) { empty('Your demo cart'); return; }
    page.innerHTML = `${heading('Your demo cart')}${disclosure()}${lines(cart, true)}${totals()}<div class="checkout-actions"><a class="store-button" href="#checkout" data-testid="demo-checkout">Demo checkout</a><a href="#catalog">Continue browsing</a></div>`;
  }
  function renderCheckout() {
    if (!cart.length) { empty('Demo checkout'); return; }
    page.innerHTML = `${heading('Demo checkout')}${disclosure()}<a class="back-link" href="#cart">Edit demo cart</a><div class="checkout-layout"><div><section class="fictional-contact" aria-labelledby="shipping-title"><h2 id="shipping-title">Fictional shipping contact</h2><p>Read-only proof-of-concept example. Nothing will be shipped.</p><address>Demo Visitor (fictional)<br>123 Example Lane<br>Sample City, ZZ 00000<br>Fictional destination / not used for delivery</address></section><section class="demo-payment" aria-labelledby="payment-title"><h2 id="payment-title">Payment: simulation only</h2><p>No payment method is needed. No card, contact or shipping fields are provided. There is no payment service or real order submission.</p><p><strong>$0.00 USD will be charged.</strong></p></section></div><div>${lines(cart, false)}${totals()}</div></div><button type="button" id="complete-demo" class="store-button" data-testid="complete-demo-checkout">Complete demo checkout</button><p class="field-note">This button creates only an in-memory demo receipt in this page.</p>`;
  }
  function renderReceipt() {
    if (!receipt) {
      page.innerHTML = `${heading('Demo receipt')}<p>No demo receipt is available for this visit. Receipts are not saved after reload.</p>${disclosure()}<a class="store-button" href="#catalog">Explore the demo collection</a>`;
      return;
    }
    page.innerHTML = `${heading('Demo checkout complete')}<p class="receipt-success" data-testid="demo-receipt"><strong>No charge. No real order was created.</strong> The completed demo cart was cleared.</p><p>Local demo receipt / simulation only. Nothing will be shipped and no email was sent.</p>${lines(receipt, false)}${totals(receipt)}<p>Amount charged: <strong>$0.00 USD</strong>. This is a proof-of-concept record for this visit, not an order confirmation.</p><a class="store-button" href="#catalog">Return to the collection</a><a class="back-link" href="#cart">View demo cart</a>`;
  }
  function focusPage(target, scroll = true) {
    requestAnimationFrame(() => {
      target?.focus({ preventScroll: true });
      if (scroll) window.scrollTo(0, 0);
    });
  }
  function route(initial = false) {
    const hash = location.hash;
    const sku = hash.startsWith('#product/') ? hash.slice(9) : null;
    const product = catalog.get(sku);
    const isCommerce = ['#cart', '#checkout', '#receipt'].includes(hash) || (sku !== null && !product);
    document.querySelectorAll('dialog[open]').forEach(dialog => dialog.close());
    document.body.classList.remove('modal-open');
    storefront.hidden = !!product || isCommerce;
    details.hidden = !product;
    page.hidden = !isCommerce;
    catalog.forEach(entry => { entry.article.hidden = entry !== product; });
    document.title = `${product ? product.name : hash === '#cart' ? 'Demo cart' : hash === '#checkout' ? 'Demo checkout' : hash === '#receipt' ? 'Demo receipt' : 'Off the Clock'} | GA Waterfowl Co. | Private preview`;
    announce('');
    if (product) focusPage(product.article.querySelector('h1'));
    else if (isCommerce) {
      if (hash === '#cart') renderCart();
      else if (hash === '#checkout') renderCheckout();
      else if (hash === '#receipt') renderReceipt();
      else page.innerHTML = `${heading('Product not in this demo')}<p>Only the three listed real products can be added to the demo cart.</p><a href="#catalog">Return to the collection</a>`;
      focusPage(page.querySelector('h1'));
    } else if (!initial || hash) {
      const target = document.getElementById(hash.slice(1) || 'top');
      if (target) requestAnimationFrame(() => {
        target.scrollIntoView({ block: 'start' });
        const focusTarget = target.id === 'top' ? document.querySelector('.brand-mark') : target;
        focusTarget.focus({ preventScroll: true });
      });
    }
  }
  document.querySelectorAll('.add-form').forEach(form => {
    form.hidden = false;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const product = catalog.get(form.dataset.sku);
      const size = form.elements.namedItem('size').value;
      if (!product || !product.sizes.includes(size)) return;
      const existing = cart.find(row => row.sku === product.sku && row.size === size);
      if (existing?.qty === 99) {
        const message = 'Demo quantity limit: 99 per product and size.';
        form.querySelector('.add-feedback').textContent = message;
        announce(message); return;
      }
      if (existing) existing.qty += 1;
      else cart.push({ sku: product.sku, size, qty: 1 });
      save(); updateCount();
      const message = `${product.name}, ${size}, added to demo cart. No charge or real order.`;
      form.querySelector('.add-feedback').textContent = message;
      announce(message);
    });
  });
  page.addEventListener('change', event => {
    const input = event.target.closest('[data-qty]');
    if (!input) return;
    const index = Number(input.dataset.qty);
    if (!cart[index]) return;
    const qty = Number(input.value);
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      input.value = cart[index].qty;
      announce('Enter a whole quantity from 1 to 99. Use Remove to delete an item.');
      return;
    }
    cart[index].qty = qty;
    save(); updateCount(); renderCart();
    page.querySelector(`[data-qty="${index}"]`)?.focus();
    announce('Demo quantity and sample totals updated.');
  });
  page.addEventListener('click', event => {
    const remove = event.target.closest('[data-remove]');
    if (remove) {
      const index = Number(remove.dataset.remove);
      if (!cart[index]) return;
      const row = cart[index];
      cart.splice(index, 1); save(); updateCount(); renderCart();
      (page.querySelector(`[data-qty="${Math.min(index, cart.length - 1)}"]`) || page.querySelector('h1'))?.focus();
      announce(`${catalog.get(row.sku).name}, ${row.size}, removed from demo cart.`);
    }
    const complete = event.target.closest('#complete-demo');
    if (complete && location.hash === '#checkout' && cart.length) {
      complete.disabled = true;
      receipt = cart.map(({ sku, size, qty }) => ({ sku, size, qty }));
      cart = []; save(); updateCount();
      location.hash = '#receipt';
    }
  });
  document.querySelector('#cart-link').hidden = false;
  document.querySelectorAll('.detail-cart').forEach(link => { link.hidden = false; });
  window.addEventListener('hashchange', () => route());
  // Re-following the same route (e.g. search from its own detail page) still closes dialogs and restores focus.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link?.classList.contains('skip')) {
      event.preventDefault();
      const main = document.querySelector('#main');
      main.focus({ preventScroll: true });
      main.scrollIntoView({ block: 'start' });
      return;
    }
    if (link && link.getAttribute('href') === location.hash && link.getAttribute('href') !== '#main') {
      if (link.classList.contains('search-trigger')) return;
      event.preventDefault(); route();
    }
  });
  updateCount(); route(true);
})();
