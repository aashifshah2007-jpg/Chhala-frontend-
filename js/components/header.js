/** CHHALA responsive storefront header. */
import { esc } from '../format.js';
export function mountHeader(root, { config, onCartClick }) {
  root.innerHTML = `<a class="brand" href="./" aria-label="${esc(config.store.name)} home">${esc(config.store.name)}</a>
    <nav class="site-nav" aria-label="Main navigation">
      <a href="collections.html">Collections</a><a href="lookbook.html">Lookbook</a><a href="atelier.html">Atelier</a>
    </nav>
    <button class="cart-btn" type="button">Bag <span class="count">0</span></button>`;
  const button=root.querySelector('.cart-btn'), badge=root.querySelector('.count');
  button.addEventListener('click', onCartClick);
  return { setCount(n) { badge.textContent=n; button.setAttribute('aria-label',`Open bag, ${n} item${n===1?'':'s'}`); } };
}
