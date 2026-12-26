const loader = document.getElementById('site-loader');
const firstSessionLoad = document.documentElement.classList.contains('chhala-opening-first');

if (loader && firstSessionLoad) {
  loader.setAttribute('aria-hidden', 'false');

  const fontsReady = document.fonts?.ready
    ? document.fonts.ready.catch(() => undefined)
    : Promise.resolve();

  const heroImagesReady = Promise.all(
    [...document.querySelectorAll('[data-critical-hero]')].map((image) => {
      if (typeof image.decode === 'function') return image.decode().catch(() => undefined);
      if (image.complete) return Promise.resolve();
      return new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    })
  );

  const maximumWait = new Promise((resolve) => window.setTimeout(resolve, 2000));

  Promise.race([Promise.all([fontsReady, heroImagesReady]), maximumWait]).then(() => {
    requestAnimationFrame(() => {
      loader.classList.add('is-hidden');
      loader.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        document.documentElement.classList.remove('chhala-opening-first');
      }, 520);
    });
  });
} else if (loader) {
  loader.setAttribute('aria-hidden', 'true');
  loader.classList.add('is-hidden');
}
