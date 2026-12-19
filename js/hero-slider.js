const root=document.querySelector('.hero');
if(root){
 const slides=[
  {eyebrow:'01 / 05 — THE SIGNATURE COLLECTION',title:'Crafted to accompany every journey.',sub:'Discover the CHHALA collection.',cta:'Explore collection',href:'#catalog',image:'lookbook/noir-street_01.webp'},
  {eyebrow:'02 / 05 — THE ART OF LEATHER',title:'A material. A character. A statement.',sub:'Considered forms, expressive details and a lasting point of view.',cta:'Discover the craft',href:'craftsmanship.html',image:'lookbook/noir-street_02.webp'},
  {eyebrow:'03 / 05 — BEYOND THE ORDINARY',title:'Designed for those who move differently.',sub:'Explore pieces that bring character to the everyday.',cta:'Explore jackets',href:'#catalog',image:'lookbook/cafe-hours_01.webp'},
  {eyebrow:'04 / 05 — MADE FOR THE JOURNEY',title:'Carry your world with intention.',sub:'Discover bags shaped around the rhythm of everyday life.',cta:'Explore bags',href:'#catalog',image:'lookbook/stair-light_01.webp'},
  {eyebrow:'05 / 05 — THE EVERYDAY EDIT',title:'The details make the difference.',sub:'Find the piece that feels unmistakably yours.',cta:'Shop accessories',href:'#catalog',image:'lookbook/cafe-hours_03.webp'}
 ];
 const base='https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/';
 const title=root.querySelector('#hero-title'),sub=root.querySelector('#hero-sub'),eyebrow=root.querySelector('.eyebrow'),cta=root.querySelector('.btn');
 const media=slides.map((slide,i)=>{const img=document.createElement('img');img.className='hero__media'+(i===0?' is-active':'');img.src=base+slide.image;img.alt='';img.setAttribute('aria-hidden','true');img.loading=i===0?'eager':'lazy';root.prepend(img);return img;});
 const controls=document.createElement('div');controls.className='hero__controls';controls.innerHTML='<button class="hero__arrow" type="button" data-prev aria-label="Previous campaign">‹</button><div class="hero__dots" aria-label="Choose campaign"></div><button class="hero__arrow" type="button" data-next aria-label="Next campaign">›</button><span class="hero__index" aria-live="polite">01 / 05</span>';root.append(controls);
 const dots=controls.querySelector('.hero__dots');
 slides.forEach((slide,i)=>{const b=document.createElement('button');b.type='button';b.className='hero__dot';b.setAttribute('aria-label','Show campaign '+(i+1));b.setAttribute('aria-current',String(i===0));b.addEventListener('click',()=>show(i,true));dots.append(b);});
 let active=0,autoTimer=null,resumeTimer=null,paused=false,interacting=false;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function schedule(){clearTimeout(autoTimer);if(!paused&&!interacting&&!document.hidden&&!reduced.matches)autoTimer=setTimeout(()=>{show(active+1,false);schedule();},6000);}
 function show(index,manual=false){active=(index+slides.length)%slides.length;const slide=slides[active];title.textContent=slide.title;sub.textContent=slide.sub;eyebrow.textContent=slide.eyebrow;cta.textContent=slide.cta;cta.href=slide.href;media.forEach((img,i)=>img.classList.toggle('is-active',i===active));[...dots.children].forEach((dot,i)=>dot.setAttribute('aria-current',String(i===active)));controls.querySelector('.hero__index').textContent=String(active+1).padStart(2,'0')+' / 05';if(manual){interacting=true;clearTimeout(autoTimer);clearTimeout(resumeTimer);resumeTimer=setTimeout(()=>{interacting=false;schedule();},8000);}}
 controls.querySelector('[data-prev]').addEventListener('click',()=>show(active-1,true));controls.querySelector('[data-next]').addEventListener('click',()=>show(active+1,true));
 root.addEventListener('mouseenter',()=>{paused=true;clearTimeout(autoTimer);});root.addEventListener('mouseleave',()=>{paused=false;schedule();});
 root.addEventListener('focusin',()=>{paused=true;clearTimeout(autoTimer);});root.addEventListener('focusout',e=>{if(!root.contains(e.relatedTarget)){paused=false;schedule();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(autoTimer);else schedule();});
 reduced.addEventListener?.('change',schedule);
 show(0);schedule();
}
const header=document.getElementById('site-header');
if(header){const update=()=>header.classList.toggle('is-scrolled',window.scrollY>30);window.addEventListener('scroll',update,{passive:true});update();}
document.querySelectorAll('[data-category-link]').forEach(link=>link.addEventListener('click',()=>{const category=link.dataset.categoryLink;setTimeout(()=>{const chip=[...document.querySelectorAll('#chips [data-cat]')].find(b=>b.dataset.cat===category);chip?.click();},50);}));
