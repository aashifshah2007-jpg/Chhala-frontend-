(() => {
  const canPreview = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!canPreview.matches) return;
  const content = {
    lookbook: { image: 'https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/lookbook/noir-street_01.webp', title: 'A Study in Form', caption: 'CAMPAIGN NOTES · THE CHHALA LOOKBOOK' },
    bags: { image: 'https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/bags/amore_01.webp', title: 'Everyday Icons', caption: 'LEATHER BAGS · THE CHHALA EDIT' },
    jackets: { image: 'https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/jackets/bomber_01.webp', title: 'Form with Attitude', caption: 'LEATHER JACKETS · THE CHHALA EDIT' },
    gloves: { image: 'https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/gloves/second-skin_02.webp', title: 'Made to Move', caption: 'LEATHER GLOVES · THE CHHALA EDIT' },
    craft: { image: 'https://ucwcmdzqzslmftgbqovj.supabase.co/storage/v1/object/public/product-images/gloves/second-skin_04.webp', title: 'The Art of Making', caption: 'MATERIAL, DETAIL & INTENTION' }
  };
  const card = document.createElement('aside');
  card.className = 'editorial-hover-preview';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = '<img alt=""><em class="editorial-hover-preview__title"></em><span class="editorial-hover-preview__caption"></span>';
  document.body.append(card);
  const image = card.querySelector('img'), title = card.querySelector('.editorial-hover-preview__title'), caption = card.querySelector('.editorial-hover-preview__caption');
  let active = null;
  function move(event) {
    const width = card.offsetWidth || 224, height = card.offsetHeight || 170;
    const x = Math.max(12, Math.min(event.clientX + 18, window.innerWidth - width - 12));
    const y = Math.max(12, Math.min(event.clientY + 18, window.innerHeight - height - 12));
    card.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  }
  function hide() { active = null; card.classList.remove('is-visible'); }
  document.addEventListener('pointerover', event => {
    const target = event.target.closest('[data-editorial-preview]');
    if (!target) return;
    const item = content[target.dataset.editorialPreview];
    if (!item || active === target) return;
    active = target; image.src = item.image; image.alt = item.title; title.textContent = item.title; caption.textContent = item.caption;
    card.classList.add('is-visible'); move(event);
  });
  document.addEventListener('pointermove', event => { if (active && active.matches(':hover')) move(event); }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (!active) return;
    if (event.relatedTarget && active.contains(event.relatedTarget)) return;
    if (event.target === active || active.contains(event.target)) hide();
  });
  window.addEventListener('blur', hide);
})();
