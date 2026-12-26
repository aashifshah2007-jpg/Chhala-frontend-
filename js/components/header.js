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
      '<div class="header-search" data-header-search>' +
        '<button class="site-icon header-search__trigger" type="button" data-search-trigger aria-label="Open search" title="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 5 5"></path></svg></button>' +
        '<form class="header-search__pill" data-search-form role="search"><svg class="header-search__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"></circle><path d="m16 16 5 5"></path></svg><input class="header-search__input" type="search" data-search-input placeholder="Search the collection" autocomplete="off" aria-label="Search the collection"><button class="header-search__close" type="button" data-search-close aria-label="Clear or close search">×</button></form>' +
        '<div class="header-search__results" data-search-results role="listbox" aria-label="Matching products"></div>' +
      '</div>' +
      '<a class="site-icon" href="admin.html" aria-label="Studio account sign in" title="Account"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.2"></circle><path d="M5.2 20c.7-3.4 3.2-5.3 6.8-5.3s6.1 1.9 6.8 5.3"></path></svg></a>' +
      '<button class="cart-btn" type="button" aria-label="Open bag" title="Bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8.5h15l-1.1 12h-12z"></path><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9"></path></svg><span class="count">0</span></button>' +
    '</div>';

  const button = root.querySelector('.cart-btn');
  const badge = root.querySelector('.count');
  const toggle = root.querySelector('.nav-toggle');
  const nav = root.querySelector('.site-nav');
  const search = root.querySelector('[data-search-trigger]');
  const searchRoot = root.querySelector('[data-header-search]');
  const searchInput = root.querySelector('[data-search-input]');
  const searchForm = root.querySelector('[data-search-form]');
  const searchClose = root.querySelector('[data-search-close]');
  const searchResults = root.querySelector('[data-search-results]');
  const openSearch = () => { searchRoot.classList.add('is-open'); searchInput.focus({ preventScroll: true }); };
  const closeSearch = () => { searchRoot.classList.remove('is-open','has-results'); searchResults.innerHTML=''; };
  search.addEventListener('click',openSearch);
  searchInput.addEventListener('input',()=>document.dispatchEvent(new CustomEvent('chhala:search',{detail:{query:searchInput.value}})));
  searchForm.addEventListener('submit',event=>{event.preventDefault();document.dispatchEvent(new CustomEvent('chhala:search-submit',{detail:{query:searchInput.value}}));});
  searchClose.addEventListener('click',()=>{if(searchInput.value){searchInput.value='';searchInput.dispatchEvent(new Event('input',{bubbles:true}));searchInput.focus();}else closeSearch();});
  document.addEventListener('click',event=>{if(!searchRoot.contains(event.target))closeSearch();});
  root.addEventListener('keydown',event=>{if(event.key==='Escape'&&searchRoot.classList.contains('is-open')){closeSearch();search.focus();}});
  document.addEventListener('chhala:search-results',event=>{
    const {products:matches=[],query=''}=event.detail||{};
    searchResults.innerHTML=matches.length?matches.slice(0,6).map(p=>'<a class="header-search-result" role="option" href="product.html?id='+encodeURIComponent(p.id)+'"><img src="'+(p.images?.[0]||'')+'" alt="" loading="lazy"><span class="header-search-result__copy"><strong>'+String(p.name||'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))+'</strong><small>NPR '+Number(p.price||0).toLocaleString('en-NP')+'</small></span></a>').join(''):(query.trim()?'<div class="header-search-empty">No pieces found</div>':'');
    searchRoot.classList.toggle('has-results',Boolean(query.trim()));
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
