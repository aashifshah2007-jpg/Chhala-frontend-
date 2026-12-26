/* CHHALA editorial motion: light reveals, calm hotspot swaps and restrained tilt. */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
let revealObserver = null;

function observeReveal(nodes) {
  if (!nodes.length) return;
  if (!reducedMotion && 'IntersectionObserver' in window) {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });
    }
    nodes.forEach((node) => {
      if (node.dataset.revealObserved) return;
      node.dataset.revealObserved = 'true';
      node.setAttribute('data-reveal', '');
      revealObserver.observe(node);
    });
  } else {
    nodes.forEach((node) => node.classList.add('is-visible'));
  }
}

function mountTilt(nodes) {
  if (reducedMotion || !finePointer) return;
  nodes.forEach((card) => {
    if (card.dataset.tiltReady) return;
    card.dataset.tiltReady = 'true';
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      const rotateX = Math.max(-4, Math.min(4, (0.5 - y) * 8));
      const rotateY = Math.max(-4, Math.min(4, (x - 0.5) * 8));
      card.style.setProperty('--tilt-x', rotateX.toFixed(2) + 'deg');
      card.style.setProperty('--tilt-y', rotateY.toFixed(2) + 'deg');
      card.style.setProperty('--sheen-x', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--sheen-y', (y * 100).toFixed(1) + '%');
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
      card.style.setProperty('--sheen-x', '50%');
      card.style.setProperty('--sheen-y', '50%');
    });
  });
}

function mountEditorialMotion() {
  observeReveal([...document.querySelectorAll('#catalog, #about, #contact, .site-footer, .feature-panel, .craft-section__copy, #grid .card__open')]);
  mountTilt(document.querySelectorAll('#grid .card__open'));
}
mountEditorialMotion();
document.addEventListener('chhala:storefront', mountEditorialMotion);
document.addEventListener('chhala:grid-rendered', mountEditorialMotion);

const craftButtons = [...document.querySelectorAll('[data-craft-detail]')];
const craftCard = document.querySelector('.craft-detail-card');
const craftTitle = document.querySelector('[data-craft-title]');
const craftCopy = document.querySelector('[data-craft-copy]');
const craftIndex = document.querySelector('[data-craft-index]');

function selectCraftDetail(button) {
  if (!button || !craftCard) return;
  craftButtons.forEach((item) => {
    const selected = item === button;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  craftCard.classList.add('is-swapping');
  window.setTimeout(() => {
    if (craftTitle) craftTitle.textContent = button.dataset.title || 'Material detail';
    if (craftCopy) craftCopy.textContent = button.dataset.copy || '';
    if (craftIndex) craftIndex.textContent = button.dataset.index || '';
    craftCard.classList.remove('is-swapping');
  }, reducedMotion ? 0 : 130);
}
craftButtons.forEach((button) => button.addEventListener('click', () => selectCraftDetail(button)));
