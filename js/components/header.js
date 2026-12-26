import { esc } from '../format.js';

export function mountHeader(root, { config, onCartClick }) {
  root.innerHTML =
    '<a class="brand" href="index.html" aria-label="' + esc(config.store.name) + ' home">' +
      '<img src="assets/images/chhala-logo.svg" alt="' + esc(config.store.name) + '">' +
    '</a>' +
    '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Open navigation"><span></span><span></span></button>' +
    '<nav class="site-nav" id="primary-navigation" aria-label="Main navigation">' +
      '<a href="index.html#catalog" data-nav-category="Bags">Bags</a>' +
      '<a href="index.html#catalog" data-nav-category="Jackets">Jackets</a>' +
      '<a href="index.html#catalog" data-nav-category="Gloves">Gloves</a>' +
      '<a href="lookbook.html" data-editorial-preview="lookbook">Lookbook</a>' +
      '<a href="craftsmanship.html" data-editorial-preview="craft">Craft</a>' +
    '</nav>' +
    '<div class="site-tools">' +
      '<button class="site-icon" type="button" data-search-trigger aria-label="Search the collection" title="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 5 5"></path></svg></button>' +
      '<a class="site-icon" href="admin.html" aria-label="Studio account sign in" title="Account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"></circle><path d="M5.2 20c.7-3.4 3.2-5.3 6.8-5.3s6.1 1.9 6.8 5.3"></path></svg></a>' +
      '<button class="cart-btn" type="button" aria-label="Open bag" title="Bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.5h15l-1.1 12h-12z"></path><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9"></path></svg><span class="count">0</span></button>' +
    '</div>';

  const button = root.querySelector('.cart-btn');
  const badge = root.querySelector('.count');
  const toggle = root.querySelector('.nav-toggle');
  const nav = root.querySelector('.site-nav');
  const search = root.querySelector('[data-search-trigger]');

  button.addEventListener('click', onCartClick);
  search.addEventListener('click', () => {
    const catalog = document.getElementById('catalog');
    const input = document.getElementById('q');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    catalog?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    window.setTimeout(() => input?.focus({ preventScroll: true }), reduced ? 0 : 260);
  });

  const closeMenu = () => {
    root.classList.remove('is-menu-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation');
  };
  toggle.addEventListener('click', () => {
    const open = !root.classList.contains('is-menu-open');
    root.classList.toggle('is-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  nav.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    closeMenu();
    const category = link.dataset.navCategory;
    if (category) window.setTimeout(() => {
      const chip = [...document.querySelectorAll('#chips [data-cat]')].find((item) => item.dataset.cat === category);
      chip?.click();
    }, 50);
  });
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!root.contains(event.target)) closeMenu();
  });
  return {
    setCount(count) {
      badge.textContent = count;
      button.setAttribute('aria-label', 'Open bag, ' + count + ' item' + (count === 1 ? '' : 's'));
    }
  };
}
