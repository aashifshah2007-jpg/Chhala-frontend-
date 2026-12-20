import { esc } from '../format.js';
export function mountHeader(root,{config,onCartClick}){
 root.innerHTML=`<a class="brand" href="index.html" aria-label="${esc(config.store.name)} home"><img src="assets/images/chhala-logo.svg" alt="${esc(config.store.name)}"></a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation" aria-label="Open navigation"><span></span><span></span></button><nav class="site-nav" id="primary-navigation" aria-label="Main navigation"><a href="index.html#catalog">Collection</a><a href="index.html#catalog" data-nav-category="Bags">Bags</a><a href="index.html#catalog" data-nav-category="Jackets">Jackets</a><a href="index.html#catalog" data-nav-category="Gloves">Gloves</a><a href="lookbook.html">Lookbook</a><a href="about.html">Our Story</a></nav><button class="cart-btn" type="button" aria-label="Open bag">Bag <span class="count">0</span></button>`;
 const button=root.querySelector('.cart-btn'),badge=root.querySelector('.count'),toggle=root.querySelector('.nav-toggle'),nav=root.querySelector('.site-nav');
 button.addEventListener('click',onCartClick);
 const closeMenu=()=>{root.classList.remove('is-menu-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open navigation');};
 toggle.addEventListener('click',()=>{const open=!root.classList.contains('is-menu-open');root.classList.toggle('is-menu-open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');});
 nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;closeMenu();const category=a.dataset.navCategory;if(category)setTimeout(()=>{const chip=[...document.querySelectorAll('#chips [data-cat]')].find(b=>b.dataset.cat===category);chip?.click();},50);});
 root.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
 document.addEventListener('click',e=>{if(!root.contains(e.target))closeMenu();});
 return{setCount(n){badge.textContent=n;button.setAttribute('aria-label',`Open bag, ${n} item${n===1?'':'s'}`);}};
}
