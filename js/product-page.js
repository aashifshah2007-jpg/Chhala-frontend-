import { config } from './config.js';
import { esc } from './format.js';
import { products as localProducts } from './products.js';

const root = document.getElementById('product');
const id = new URLSearchParams(location.search).get('id');
const endpoint = String(config.orders?.endpoint || '').replace(/\/+$/, '');
const money = n => n !== null && n !== undefined && Number.isFinite(Number(n))
  ? 'NPR ' + Number(n).toLocaleString('en-NP')
  : 'Price to be confirmed';

function imageUrl(image) {
  if (typeof image === 'string') return image;
  return image?.url || image?.image_url || '';
}

async function loadProduct() {
  if (!id) throw new Error('No product reference was provided.');
  if (!endpoint) throw new Error('The CHHALA catalogue service is not configured.');
  const response = await fetch(endpoint + '/api/catalogue/' + encodeURIComponent(id), { headers: { Accept: 'application/json' }, cache: 'force-cache' });
  if (!response.ok) throw new Error(response.status === 404 ? 'This piece may no longer be listed.' : 'The product could not be loaded (' + response.status + ').');
  const data = await response.json();
  const product = data.product;
  if (!product) throw new Error('This piece may no longer be listed.');
  return product;
}

try {
  const p = await loadProduct();
  const local = localProducts.find(item => item.id === String(p.id));
  const images = (p.images || []).map(imageUrl).filter(Boolean);
  if (!images.length && local?.images?.length) images.push(...local.images);
  const gallery = images.map((src, index) =>
    '<img src="' + esc(src) + '" alt="' + esc(p.name) + ' — image ' + (index + 1) + '" loading="lazy">'
  ).join('');
  const videos = (p.videos || []).map((src, index) =>
    '<video controls playsinline preload="metadata" aria-label="' + esc(p.name) + ' product video ' + (index + 1) + '"><source src="' + esc(src) + '"></video>'
  ).join('');
  const sizes = ((p.sizes && p.sizes.length ? p.sizes : local?.sizes) || []).map(size => '<span class="size">' + esc(size) + '</span>').join('');
  const colours = (p.colors || local?.colors || []).map(colour => '<span class="colour-option"><span class="colour-swatch" style="--swatch:' + esc(colour.hex) + '"></span><small>' + esc(colour.name) + '</small></span>').join('');
  root.innerHTML = (gallery || videos ? '<div class="product-gallery">' + gallery + videos + '</div>' : '<div class="product-gallery"><p class="muted">No product media available.</p></div>') +
    '<div class="product-info"><p class="eyebrow">' + esc(p.category || 'CHHALA COLLECTION') + '</p><h1>' + esc(p.name) + '</h1><p class="product-price">' + money(p.price) + '</p><p>' + esc(p.description || 'A considered piece from the CHHALA collection.') + '</p>' +
    (sizes ? '<p><strong>Available sizes</strong></p><div class="sizes">' + sizes + '</div>' : '') +
    (colours ? '<p><strong>Available colours</strong></p><div class="colour-options">' + colours + '</div>' : '') +
    '<p class="muted">Product reference: ' + esc(p.id) + '</p><a class="back-link" href="index.html#catalog">Explore the collection</a></div>';
  document.title = p.name + ' — CHHALA';
} catch (error) {
  root.innerHTML = '<div><p class="eyebrow">CHHALA / COLLECTION</p><h1>Piece unavailable</h1><p>' + esc(error.message || 'This piece could not be loaded.') + '</p><a class="back-link" href="index.html#catalog">Return to collection</a></div>';
  document.title = 'Piece unavailable — CHHALA';
}
