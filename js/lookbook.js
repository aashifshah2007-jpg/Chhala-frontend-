import { config } from './config.js';
import { esc } from './format.js';

const root = document.getElementById('lookbook-gallery');
const base = String(config.supabaseUrl || '').replace(/\/+$/, '');
const publicUrl = path => base ? `${base}/storage/v1/object/public/product-images/${path.split('/').map(encodeURIComponent).join('/')}` : '';

const stories = [
  { id: 'noir-street', title: 'The city, after hours', intro: 'A study in movement and contrast. Leather finds its place between quiet streets, open spaces and the rhythm of the everyday.', files: ['lookbook/noir-street_01.webp', 'lookbook/noir-street_03.webp'] },
  { id: 'cafe-hours', title: 'A slower kind of day', intro: 'Unhurried moments, familiar places and pieces made to move naturally through them. An everyday uniform, seen in a softer light.', files: ['lookbook/cafe-hours_01.webp', 'lookbook/cafe-hours_03.webp'] },
  { id: 'stair-light', title: 'In another light', intro: 'Texture, shape and a little spontaneity. A visual note on personal style and the details that make it your own.', files: ['lookbook/stair-light_01.webp', 'lookbook/stair-light_03.webp'] }
];

if (!base) {
  root.textContent = 'Add the Supabase project URL in js/config.js to load the visual journal.';
} else {
  const available = await fetch('./data/chhala-media-manifest.json').then(response => {
    if (!response.ok) throw new Error('Could not load the media manifest.');
    return response.json();
  });
  const known = new Set(available.map(item => item.file));
  root.innerHTML = stories.map(story => {
    const images = story.files.filter(file => known.has(file));
    return `<section class="lookbook-story" aria-labelledby="story-${esc(story.id)}">
      <div class="lookbook-story__copy"><p class="eyebrow">A CHHALA VISUAL STORY</p><h2 id="story-${esc(story.id)}">${esc(story.title)}</h2><p>${esc(story.intro)}</p></div>
      <div class="lookbook-grid">${images.map((file, index) => `<figure><img src="${esc(publicUrl(file))}" alt="${esc(story.title)} — image ${index + 1}" loading="lazy"><figcaption>${esc(index === 0 ? 'A moment in the collection' : 'Details in motion')}</figcaption></figure>`).join('')}</div>
    </section>`;
  }).join('');
}
