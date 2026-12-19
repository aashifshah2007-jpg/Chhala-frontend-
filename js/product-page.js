import { products } from './products.js';
import { esc } from './format.js';
const root = document.getElementById('product');
const id = new URLSearchParams(location.search).get('id');
const p = products.find(item => String(item.id) === String(id));
const money = n => n !== null && n !== undefined && Number.isFinite(Number(n)) ? 'NPR ' + Number(n).toLocaleString('en-NP') : 'Price to be confirmed';
if (!p) {
  root.innerHTML = '<div><p class="eyebrow">CHHALA / COLLECTION</p><h1>Piece not found</h1><p>This piece may no longer be listed.</p><a class="back-link" href="index.html#catalog">Return to collection</a></div>';
  document.title = 'Piece not found — CHHALA';
} else {
  const gallery = (p.images || []).map((image, index) =>
    '<img src="' + esc(image) + '" alt="' + esc(p.name) + ' — image ' + (index + 1) + '" loading="lazy">'
  ).join('');
  root.innerHTML = '<div class="product-gallery">' + gallery + '</div><div class="product-info"><p class="eyebrow">' + esc(p.category || 'CHHALA COLLECTION') + '</p><h1>' + esc(p.name) + '</h1><p class="product-price">' + money(p.price) + '</p><p>' + esc(p.description || 'A considered piece from the CHHALA collection.') + '</p><p class="muted">Product reference: ' + esc(p.id) + '</p><a class="back-link" href="index.html#catalog">Explore the collection</a></div>';
  document.title = p.name + ' — CHHALA';
}
