/* CHHALA hero depth: scroll-linked image motion + lightweight CSS 3D tilt. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const card = document.createElement('div');
  card.className = 'hero__floating-card';
  card.setAttribute('aria-hidden', 'true');
  card.innerHTML = '<span class="hero__floating-kicker">CHHALA / STUDIO</span><span class="hero__floating-title">THE<br>CONSIDERED<br>EDIT.</span><span class="hero__floating-foot"><i></i> KATHMANDU · EST. 2026</span>';
  hero.append(card);

  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let currentX = 0;
  let currentY = 0;
  let scrollY = 0;

  const paintScroll = () => {
    frame = 0;
    if (reducedMotion.matches) return;
    const rect = hero.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
    hero.style.setProperty('--hero-scale', (1 + progress * 0.045).toFixed(4));
    hero.style.setProperty('--hero-parallax-y', (progress * -24).toFixed(1) + 'px');
  };

  const onScroll = () => {
    scrollY = window.scrollY;
    if (!frame) frame = window.requestAnimationFrame(paintScroll);
  };

  const animateTilt = () => {
    currentX += (pointerX - currentX) * 0.12;
    currentY += (pointerY - currentY) * 0.12;
    card.style.setProperty('--tilt-x', currentX.toFixed(2) + 'deg');
    card.style.setProperty('--tilt-y', currentY.toFixed(2) + 'deg');
    if (Math.abs(pointerX - currentX) > 0.04 || Math.abs(pointerY - currentY) > 0.04) {
      window.requestAnimationFrame(animateTilt);
    }
  };

  if (!reducedMotion.matches) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    paintScroll();
  }

  if (finePointer.matches && !reducedMotion.matches) {
    hero.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      const inside = event.clientX >= rect.left - 80 && event.clientX <= rect.right + 80 &&
        event.clientY >= rect.top - 80 && event.clientY <= rect.bottom + 80;
      if (!inside) return;
      const x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      pointerX = Math.max(-7, Math.min(7, -y * 14));
      pointerY = Math.max(-9, Math.min(9, x * 18));
      window.requestAnimationFrame(animateTilt);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      pointerX = 0;
      pointerY = 0;
      window.requestAnimationFrame(animateTilt);
    }, { passive: true });
  }

  if (reducedMotion.matches) {
    hero.style.setProperty('--hero-scale', '1');
    hero.style.setProperty('--hero-parallax-y', '0px');
  }
})();
