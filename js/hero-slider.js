const root=document.querySelector('.hero');
function publicMedia(path){
 const base='https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/';
 return base+String(path||'').replace(/^\/+/,'').split('/').map(encodeURIComponent).join('/');
}
function mountHero(settings){
 if(!root)return;
 const hero=settings?.hero||{};
 const slides=Array.isArray(hero.slides)&&hero.slides.length?hero.slides:[hero];
 root.querySelectorAll('.hero__media,.hero__controls').forEach(node=>node.remove());
 const title=root.querySelector('#hero-title'),sub=root.querySelector('#hero-sub'),eyebrow=root.querySelector('.eyebrow'),cta=root.querySelector('.btn');
 const media=slides.map((slide,i)=>{
  const path=slide.image_path||slide.imagePath||'lookbook/noir-street_01.webp';
  const img=document.createElement('img');img.className='hero__media'+(i===0?' is-active':'');img.src=publicMedia(path);img.alt='CHHALA campaign';img.setAttribute('aria-hidden','true');img.loading=i===0?'eager':'lazy';img.fetchPriority=i===0?'high':'low';img.decoding='async';
  img.addEventListener('error',()=>{if(!img.dataset.fallback){img.dataset.fallback='1';img.src=publicMedia('lookbook/noir-street_01.webp');}else{img.style.display='none';}}, {once:false});
  root.prepend(img);return img;
 });
 let active=0,timer=null;
 function show(index){
  active=(index+slides.length)%slides.length;const slide=slides[active]||{};
  if(title)title.textContent=slide.title||hero.title||'';
  if(sub)sub.textContent=slide.subtitle||hero.subtitle||'';
  if(eyebrow)eyebrow.textContent=slide.eyebrow||hero.eyebrow||'';
  if(cta){cta.textContent=slide.button_label||hero.button_label||'Explore collection';cta.href=slide.button_url||hero.button_url||'#catalog';}
  media.forEach((img,i)=>img?.classList.toggle('is-active',i===active));
  const indexLabel=root.querySelector('.hero__index');if(indexLabel)indexLabel.textContent=String(active+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');
 }
 if(slides.length>1){
  const controls=document.createElement('div');controls.className='hero__controls';
  controls.innerHTML='<button class="hero__arrow" type="button" data-prev aria-label="Previous campaign">‹</button><div class="hero__dots"></div><button class="hero__arrow" type="button" data-next aria-label="Next campaign">›</button><span class="hero__index" aria-live="polite\"></span>';
  root.append(controls);
  const dots=controls.querySelector('.hero__dots');
  slides.forEach((slide,i)=>{const b=document.createElement('button');b.type='button';b.className='hero__dot';b.setAttribute('aria-label','Show campaign '+(i+1));b.addEventListener('click',()=>show(i));dots.append(b);});
  controls.querySelector('[data-prev]').addEventListener('click',()=>show(active-1));
  controls.querySelector('[data-next]').addEventListener('click',()=>show(active+1));
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!reduced.matches)timer=setInterval(()=>{if(!document.hidden&&!root.matches(':hover'))show(active+1);},6000);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInterval(timer);});
 }
 show(0);
}
document.addEventListener('chhala:storefront',event=>mountHero(event.detail));
const header=document.getElementById('site-header');
if(header){const update=()=>header.classList.toggle('is-scrolled',window.scrollY>30);window.addEventListener('scroll',update,{passive:true});update();}
document.querySelectorAll('[data-category-link]').forEach(link=>link.addEventListener('click',()=>{const category=link.dataset.categoryLink;setTimeout(()=>{const chip=[...document.querySelectorAll('#chips [data-cat]')].find(b=>b.dataset.cat===category);chip?.click();},50);}));
