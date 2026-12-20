const loader = document.getElementById('site-loader');

if (loader) {
  const finish = () => {
    loader.classList.add('is-hidden');
    loader.setAttribute('aria-hidden', 'true');
  };

  // Do not wait for every image, external font, or third-party asset.
  // The storefront can render progressively while those assets load.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', finish, { once: true });
  } else {
    finish();
  }

  // Safety fallback if DOMContentLoaded is delayed by an unusual document.
  window.setTimeout(finish, 900);
}
