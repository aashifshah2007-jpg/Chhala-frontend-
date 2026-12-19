import { config } from './config.js';
import { esc } from './format.js';

const root = document.getElementById('lookbook-gallery');
const base = String(config.supabaseUrl || '').replace(/\\/+$/, '');
const publicUrl = path => base ? `${base}/storage/v1/object/public/product-images/${path.split('/').map(encodeURIComponent).join('/')}` : '';
try {
  const response = await fetch('./data/chhala-media-manifest.json');
  if (!response.ok) throw new Error('Could not load the media manifest.');
  const manifest = await response.json();
  const stories = manifest.filter(item => item.category === 'lookbook');
  const groups = new Map();
  for (const item of stories) {
    if (!groups.has(item.collection)) groups.set(item.collection, []);
    groups.get(item.collection).push(item);
  }
  root.innerHTML = [...groups.entries()].map(([name, items]) => `
    <section class="lookbook-story">
      <h2>${esc(name.replaceAll('-', ' '))}</h2>
      <div class="lookbook-grid">${items.map(item => {
        const src = publicUrl(item.file);
        return `<figure><img src="${esc(src)}" alt="${esc(name.replaceAll('-', ' '))} — frame ${esc(item.file)}" loading="lazy"><figcaption>${esc(name.replaceAll('-', ' '))}</figcaption></figure>`;
      }).join('')}</div>
    </section>`).join('');
  if (!base) root.insertAdjacentHTML('afterbegin','<p class="muted">Add your Supabase project URL in js/config.js to load images.</p>');
} catch (error) {
  root.textContent = error.message || 'The visual journal could not be loaded.';
}
