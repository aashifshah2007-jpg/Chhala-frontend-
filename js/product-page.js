import { config } from './config.js';
import { esc } from './format.js';

const root = document.getElementById('product');
const id = new URLSearchParams(location.search).get('id');
const endpoint = (() => {
  let value = String(config.orders?.endpoint || '');
  while (value.endsWith('/')) value = value.slice(0, -1);
  return value;
})();
const money = (n) => n !== null && n !== undefined && Number.isFinite(Number(n))
  ? 'NPR ' + Number(n).toLocaleString('en-NP')
  : 'Price to be confirmed';

function imageUrl(image) {
  if (typeof image === 'string') return image;
  return image?.url || image?.image_url || '';
}

function validatedModelUrl(product) {
  const raw = product?.model_url || product?.modelUrl || product?.glb_url || '';
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const url = new URL(raw.trim(), location.href);
    const safeOrigin = url.protocol === 'https:' || url.origin === location.origin;
    return safeOrigin && /\.glb$/i.test(url.pathname) ? url.href : '';
  } catch {
    return '';
  }
}

async function loadProduct() {
  if (!id) throw new Error('No product reference was provided.');
  if (!endpoint) throw new Error('The CHHALA catalogue service is not configured.');
  const response = await fetch(endpoint + '/api/catalogue/' + encodeURIComponent(id), {
    headers: { Accept: 'application/json' },
    cache: 'no-store'
  });
  if (!response.ok) {
    throw new Error(response.status === 404
      ? 'This piece may no longer be listed.'
      : 'The product could not be loaded (' + response.status + ').');
  }
  const data = await response.json();
  if (!data.product) throw new Error('This piece may no longer be listed.');
  return data.product;
}

function loadModelViewerScript() {
  return new Promise((resolve, reject) => {
    if (customElements.get('model-viewer')) return resolve();
    let script = document.querySelector('script[data-model-viewer-script]');
    if (script) {
      script.addEventListener('load', resolve, { once: true });
      script.addEventListener('error', reject, { once: true });
      return;
    }
    script = document.createElement('script');
    script.type = 'module';
    script.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js';
    script.dataset.modelViewerScript = 'true';
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', reject, { once: true });
    document.head.append(script);
  });
}

function mountOptionalModelViewer(modelElement) {
  if (!modelElement) return;
  const fallback = modelElement.parentElement?.querySelector('[data-model-fallback]');
  const showFallback = () => {
    modelElement.hidden = true;
    if (fallback) fallback.hidden = false;
  };
  modelElement.addEventListener('error', showFallback, { once: true });
  const load = () => loadModelViewerScript().catch(showFallback);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    }, { rootMargin: '180px' });
    observer.observe(modelElement);
  } else {
    load();
  }
}

try {
  const product = await loadProduct();
  const images = (product.images || []).map(imageUrl).filter(Boolean);
  const videos = (product.videos || []).map((src, index) =>
    '<video controls playsinline preload="metadata" aria-label="' + esc(product.name) +
    ' product video ' + (index + 1) + '"><source src="' + esc(src) + '"></video>'
  ).join('');
  const modelUrl = validatedModelUrl(product);
  const model = modelUrl
    ? '<div class="product-model-frame"><model-viewer data-product-model src="' + esc(modelUrl) +
      '" alt="' + esc(product.name) + ' 3D product view" camera-controls touch-action="pan-y" ' +
      'shadow-intensity="0.8" loading="lazy" reveal="interaction"' +
      (images[0] ? ' poster="' + esc(images[0]) + '"' : '') +
      '></model-viewer>' +
      (images[0] ? '<img data-model-fallback src="' + esc(images[0]) + '" alt="' + esc(product.name) +
        '" loading="lazy" hidden>' : '') +
      '</div>'
    : '';
  const gallery = images.map((src, index) =>
    '<img src="' + esc(src) + '" alt="' + esc(product.name) + ' — image ' + (index + 1) +
    '" width="900" height="1125" loading="lazy">'
  ).join('');
  const sizes = (product.sizes || []).map((size) => '<span class="size">' + esc(size) + '</span>').join('');
  const colours = (product.colors || []).map((colour) =>
    '<span class="colour-option"><span class="colour-swatch" style="--swatch:' +
    esc(colour.hex) + '"></span><small>' + esc(colour.name) + '</small></span>'
  ).join('');
  const media = model
    ? '<div class="product-gallery">' + model + gallery + videos + '</div>'
    : (gallery || videos
      ? '<div class="product-gallery">' + gallery + videos + '</div>'
      : '<div class="product-gallery"><p class="muted">No product media available.</p></div>');

  root.innerHTML = media +
    '<div class="product-info"><p class="eyebrow">' + esc(product.category || 'CHHALA COLLECTION') +
    '</p><h1>' + esc(product.name) + '</h1><p class="product-price">' + money(product.price) +
    '</p><p>' + esc(product.description || 'A considered piece from the CHHALA collection.') + '</p>' +
    (sizes ? '<p><strong>Available sizes</strong></p><div class="sizes">' + sizes + '</div>' : '') +
    (colours ? '<p><strong>Available colours</strong></p><div class="colour-options">' + colours + '</div>' : '') +
    '<p class="muted">Product reference: ' + esc(product.id) +
    '</p><a class="back-link" href="index.html#catalog">Explore the collection</a></div>';
  document.title = product.name + ' — CHHALA';
  mountOptionalModelViewer(root.querySelector('[data-product-model]'));
} catch (error) {
  root.innerHTML = '<div><p class="eyebrow">CHHALA / COLLECTION</p><h1>Piece unavailable</h1><p>' +
    esc(error.message || 'This piece could not be loaded.') +
    '</p><a class="back-link" href="index.html#catalog">Return to collection</a></div>';
  document.title = 'Piece unavailable — CHHALA';
}
