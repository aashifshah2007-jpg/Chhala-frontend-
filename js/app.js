import { config } from './config.js';
import { products } from './products.js';
import { createCart } from './cart.js';
import { makeMoney, esc } from './format.js';
import { mountHeader } from './components/header.js';
import { mountFooter } from './components/footer.js';
import { productCard, productDetail } from './components/product-card.js';
import { mountCheckout } from './checkout.js';
import { submitOrder } from './order-service.js';
import { getApprovedReviews, submitReview, reviewListHTML } from './reviews.js';
import { loadPublicCatalogue, loadPublicStorefront } from './catalogue.js';
const $=s=>document.querySelector(s), money=makeMoney(config.currency);
const API_BASE=(()=>{let value=String(config.orders?.endpoint||'');while(value.endsWith('/'))value=value.slice(0,-1);return value})();
if(API_BASE){try{void fetch(API_BASE+'/api/health',{cache:'no-store',mode:'no-cors',credentials:'omit'}).catch(()=>{})}catch{}}

let storage=null; try{storage=window.localStorage;}catch{}
const cart=createCart({catalog:products,storage}), state={category:'All',sort:'featured',query:''};
let toastTimer,lastFocus=null,catalogReady=false;
function toast(message){const t=$('#toast');if(!t)return;t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400);}
function normalizeCategory(value){return String(value||'').trim().toLowerCase().replace(/s$/,'');}
function productSearchText(p){return [p.name,p.category,p.description,p.material,p.materials,p.tags,p.colors,p.color].flat().map(value=>typeof value==='object'?(value.name||value.label||''):String(value||'')).join(' ').toLowerCase();}
function visibleProducts(){const q=state.query.trim().toLowerCase();const list=products.filter(p=>(state.category==='All'||normalizeCategory(p.category)===normalizeCategory(state.category))&&(!q||productSearchText(p).includes(q)));if(state.sort==='low')return [...list].sort((a,b)=>(Number(a.price)||Infinity)-(Number(b.price)||Infinity));if(state.sort==='high')return [...list].sort((a,b)=>(Number(b.price)||-Infinity)-(Number(a.price)||-Infinity));return list;}
function renderGrid(){const list=visibleProducts();$('#grid').innerHTML=list.map(p=>productCard(p,money)).join('');$('#count').textContent=list.length?`${list.length} item${list.length===1?'':'s'}`:'Nothing matches. Clear the search or pick another category.';document.dispatchEvent(new CustomEvent('chhala:grid-rendered'));}
function renderChips(){const cats=['All','Bags','Jackets','Gloves'];$('#chips').innerHTML=cats.map(c=>`<button class="chip" type="button" data-cat="${esc(c)}" aria-pressed="${c===state.category}">${esc(c)}</button>`).join('');}
function renderCart(){const d=$('#cart-dialog'),items=cart.items();const lines=items.map(l=>`<li><div><strong>${esc(l.product.name)}</strong><br><span class="muted">Size ${esc(l.size)}${l.color?' · Colour '+esc(l.color):''} · ${money(l.product.price)}</span></div><div class="qty"><button type="button" data-act="dec" data-id="${esc(l.id)}" data-size="${esc(l.size)}" data-color="${esc(l.color||'')}">−</button><span>${l.qty}</span><button type="button" data-act="inc" data-id="${esc(l.id)}" data-size="${esc(l.size)}" data-color="${esc(l.color||'')}">+</button></div><span>${money(l.lineTotal)}</span><button class="btn btn--ghost" type="button" data-act="rm" data-id="${esc(l.id)}" data-size="${esc(l.size)}" data-color="${esc(l.color||'')}">Remove</button></li>`).join('');
d.innerHTML=`<div class="panel"><div class="panel__head"><h2>Your bag</h2><button class="btn btn--ghost" type="button" data-close>Close</button></div>${items.length?`<ul class="lines">${lines}</ul><p class="total"><span>Subtotal</span><strong>${money(cart.subtotal())}</strong></p><p class="muted">${esc(config.delivery.note)}</p><button class="btn btn--block" type="button" data-checkout>Checkout</button>`:'<p>Your bag is empty.</p>'}</div>`;if(lastFocus)(d.querySelector(lastFocus)??d.querySelector('[data-close]'))?.focus();}
document.title=config.store.name;$('#announce').textContent=config.announcement;$('#hero-title').textContent=config.store.tagline;$('#hero-sub').textContent=config.store.intro;
const wa=$('#contact-whatsapp'),em=$('#contact-email'),digits=String(config.store.phone||'').replace(/\D/g,'');if(digits){wa.href=`https://wa.me/${digits}`;wa.hidden=false;}if(config.store.email){em.href=`mailto:${config.store.email}`;em.hidden=false;}
if(!config.features.search)$('#site-header [data-search-trigger]').hidden=true;if(!config.features.sort)$('#sort').hidden=true;
const header=mountHeader($('#site-header'),{config,onCartClick:()=>{lastFocus=null;renderCart();$('#cart-dialog').showModal();}});
mountFooter($('#site-footer'),{config});header.setCount(cart.count());
function applyStorefront(settings){
 const s=settings||{},store=s.store||{},hero=s.hero||{},editorial=s.editorial||{},contact=s.contact||{},delivery=s.delivery||{};
 Object.assign(config.store,store);
 if(delivery.note)config.delivery.note=delivery.note;
 if(Array.isArray(s.payments)){config.payments.splice(0,config.payments.length,...s.payments.filter(p=>p&&p.enabled!==false));}
 document.title=(store.name||config.store.name)+' — '+(hero.title||'Collection');
 $('#announce').textContent=s.announcement||'';
 $('#hero-title').textContent=hero.title||store.tagline||'';
 $('#hero-sub').textContent=hero.subtitle||store.intro||'';
 const eyebrow=$('.hero .eyebrow'),cta=$('.hero .btn');
 if(eyebrow&&hero.eyebrow)eyebrow.textContent=hero.eyebrow;
 if(cta){cta.textContent=hero.button_label||'Explore collection';cta.href=hero.button_url||'#catalog';}
 const editorialRoot=$('.studio-note')||$('.editorial-split');
 if(editorialRoot){const h=editorialRoot.querySelector('h2'),p=editorialRoot.querySelector('p:not(.editorial-kicker)'),img=editorialRoot.querySelector('img'),link=editorialRoot.querySelector('a');if(h&&editorial.title)h.textContent=editorial.title;if(p&&editorial.body)p.textContent=editorial.body;if(img&&editorial.image_path)img.src=publicMediaUrl(editorial.image_path);if(link){link.textContent=editorial.link_label||'Our story';link.href=editorial.link_url||'about.html';}}
 const contactRoot=$('#contact');if(contactRoot){const h=contactRoot.querySelector('h2'),p=contactRoot.querySelector('p:not(.eyebrow)');if(h&&contact.title)h.textContent=contact.title;if(p&&contact.body)p.textContent=contact.body;}
 const wa=$('#contact-whatsapp'),em=$('#contact-email'),digits=String(store.phone||'').replace(/\D/g,'');if(wa){wa.hidden=!digits;if(digits)wa.href='https://wa.me/'+digits;}if(em){em.hidden=!store.email;if(store.email)em.href='mailto:'+store.email;}
 document.dispatchEvent(new CustomEvent('chhala:storefront',{detail:s}));
}
function publicMediaUrl(path){const base=String(config.supabaseUrl||'').replace(/\/+$/,'');return base+'/storage/v1/object/public/product-images/'+String(path||'').replace(/^\/+/, '').split('/').map(encodeURIComponent).join('/');}
renderChips();renderGrid();
Promise.all([loadPublicCatalogue(),loadPublicStorefront()]).then(([catalogue,storefront])=>{
 const liveProducts=(catalogue||[]).map(remote=>({id:String(remote.id),name:String(remote.name||''),category:String(remote.category||'Other'),price:remote.price===null||remote.price===undefined?null:Number(remote.price),compareAt:null,tone:'#d9d2c5',images:(remote.images||[]).map(image=>typeof image==='string'?image:image.url).filter(Boolean),videos:Array.isArray(remote.videos)?remote.videos:[],sizes:Array.isArray(remote.sizes)?remote.sizes:[],colors:Array.isArray(remote.colors)?remote.colors:[],description:String(remote.description||''),stockQty:Number(remote.stock_qty),badge:['ICON','NEW'].includes(String(remote.badge||'').toUpperCase())?String(remote.badge).toUpperCase():'',modelUrl:remote.model_url||remote.modelUrl||remote.glb_url||''}));
 products.splice(0,products.length,...liveProducts);cart.syncCatalog(products);catalogReady=true;renderChips();renderGrid();applyStorefront(storefront.settings);openRequestedProduct();
}).catch(error=>{catalogReady=false;cart.syncCatalog([]);$('#grid').innerHTML='<li class="catalog-error">The live catalogue is temporarily unavailable. Please refresh in a moment.</li>';$('#count').textContent='Could not connect to the store database.';console.error('Supabase storefront load failed:',error);});
cart.subscribe(()=>{header.setCount(cart.count());if($('#cart-dialog').open)renderCart();});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b)return;state.category=b.dataset.cat;for(const c of $('#chips').children)c.setAttribute('aria-pressed',String(c===b));renderGrid();});
function applySearch(query){state.query=String(query||'');renderGrid();const matches=visibleProducts();document.dispatchEvent(new CustomEvent('chhala:search-results',{detail:{query:state.query,products:matches}}));return matches;}
document.addEventListener('chhala:search',e=>applySearch(e.detail?.query));
document.addEventListener('chhala:search-submit',e=>{const matches=applySearch(e.detail?.query);if(matches[0])window.location.href='product.html?id='+encodeURIComponent(matches[0].id);else $('#catalog').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
$('#sort').addEventListener('change',e=>{state.sort=e.target.value;renderGrid();});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('[data-open]'),p=b&&products.find(x=>x.id===b.dataset.open);if(!p)return;const d=$('#product-dialog');d.innerHTML=productDetail(p,money);d.querySelector('[data-size-guide]')?.addEventListener('click',()=>{const panel=d.querySelector('[data-size-guide-panel]');if(panel){panel.hidden=!panel.hidden;}});const reviewList=d.querySelector('[data-review-list]');getApprovedReviews(p.id).then(items=>{reviewList.innerHTML=reviewListHTML(items);}).catch(()=>{reviewList.textContent='Reviews are temporarily unavailable.';});d.querySelector('[data-review-form]').addEventListener('submit',async ev=>{ev.preventDefault();const form=ev.currentTarget,feedback=form.querySelector('.review-feedback'),button=form.querySelector('button[type=submit]');button.disabled=true;feedback.textContent='Submitting…';try{const values=Object.fromEntries(new FormData(form).entries());await submitReview({...values,productId:p.id});form.reset();feedback.textContent='Thank you. Your review has been submitted for approval.';}catch(error){feedback.textContent=error.message;}finally{button.disabled=false;}});d.querySelector('form').addEventListener('submit',ev=>{ev.preventDefault();const selected=new FormData(ev.target),size=selected.get('size'),color=selected.get('color')||'';if(!catalogReady){d.querySelector('.error').textContent='Please wait while current product options load.';return;}if(p.stockQty===0){d.querySelector('.error').textContent='This piece is currently out of stock.';return;}if(!size){d.querySelector('.error').textContent='Choose a size first.';return;}if((p.colors||[]).length&&!color){d.querySelector('.error').textContent='Choose a colour first.';return;}if(!cart.add(p.id,size,color,1)){d.querySelector('.error').textContent='This size and colour combination is unavailable.';return;}d.close();toast(`${p.name} · ${size}${color?' · '+color:''} added to your bag`);});d.showModal();});
function openRequestedProduct(){
 const requestedProduct=new URLSearchParams(window.location.search).get('product');
 if(!requestedProduct)return;
 const productButton=[...$('#grid').querySelectorAll('[data-open]')].find(button=>button.dataset.open===requestedProduct);
 if(productButton)productButton.click();
 else $('#catalog').scrollIntoView({behavior:'auto',block:'start'});
}
$('#cart-dialog').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){const{act,id,size,color=''}=b.dataset,line=cart.items().find(l=>l.id===id&&l.size===size&&(l.color||'')===color);lastFocus=act==='rm'?null:`[data-act="${act}"][data-id="${id}"][data-size="${size}"][data-color="${color}"]`;if(act==='rm')cart.remove(id,size,color);else if(line)cart.setQty(id,size,color,line.qty+(act==='inc'?1:-1));return;}if(e.target.closest('[data-checkout]')){$('#cart-dialog').close();const d=$('#checkout-dialog');mountCheckout(d,{cart,config,money,submit:order=>submitOrder(order,{config})});d.showModal();}});
document.addEventListener('click',e=>{if(e.target instanceof HTMLDialogElement)e.target.close();else e.target.closest?.('[data-close]')?.closest('dialog')?.close();});
