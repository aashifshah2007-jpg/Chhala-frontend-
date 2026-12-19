/** CHHALA catalogue built from the supplied Supabase media manifest. */
import { config } from './config.js';

export const ARCHIVE_MEDIA = Object.freeze({
  hero: '',
  lookbook: '',
  paymentQR: 'assets/images/qr.jpg',
});

export function getImageUrl(file) {
  if (!file) return '';
  const path = String(file).replace(/^\\/+/, '');
  const base = String(config.supabaseUrl || '').replace(/\\/+$/, '');
  if (!base) return path;
  return `${base}/storage/v1/object/public/product-images/${path.split('/').map(encodeURIComponent).join('/')}`;
}

const records = [
  ['bag-toscana-valley','Toscana Valley','Bags',['bags/toscana-valley/toscana-valley_01.webp','bags/toscana-valley/toscana-valley_02.webp'],'A considered everyday bag from the Toscana Valley collection.'],
  ['bag-amore','Amore','Bags',['bags/amore/amore_01.webp','bags/amore/amore_02.webp','bags/amore/amore_03.webp','bags/amore/amore_04.webp'],'A statement bag from the Amore collection.'],
  ['bag-quiet-beauty','Quiet Beauty','Bags',['bags/quiet-beauty/quiet-beauty_01.webp'],'A refined bag from the Quiet Beauty collection.'],
  ['bag-tan-leather-tote','Tan Leather Tote','Bags',['bags/tan-leather-tote/tan-leather-tote_01.webp'],'A leather tote with a clean, considered silhouette.'],
  ['gloves-second-skin','Second Skin','Gloves',['gloves/second-skin/second-skin_01.webp','gloves/second-skin/second-skin_02.webp','gloves/second-skin/second-skin_03.webp','gloves/second-skin/second-skin_04.webp','gloves/second-skin/second-skin_05.webp','gloves/second-skin/second-skin_06.webp'],'A fitted glove collection designed as a second skin.'],
  ['jacket-bomber','Bomber','Jackets',['jackets/bomber/bomber_01.webp','jackets/bomber/bomber_02.webp','jackets/bomber/bomber_03.webp','jackets/bomber/bomber_04.webp','jackets/bomber/bomber_05.webp','jackets/bomber/bomber_06.webp','jackets/bomber/bomber_07.webp','jackets/bomber/bomber_08.webp'],'A modern take on a classic jacket silhouette.'],
  ['jacket-tan-quilted-biker','Tan Quilted Biker','Jackets',['jackets/tan-quilted-biker/tan-quilted-biker_01.webp','jackets/tan-quilted-biker/tan-quilted-biker_02.webp','jackets/tan-quilted-biker/tan-quilted-biker_03.webp','jackets/tan-quilted-biker/tan-quilted-biker_04.webp','jackets/tan-quilted-biker/tan-quilted-biker_05.webp','jackets/tan-quilted-biker/tan-quilted-biker_06.webp','jackets/tan-quilted-biker/tan-quilted-biker_07.webp','jackets/tan-quilted-biker/tan-quilted-biker_08.webp'],'A quilted biker jacket in a warm tan finish.'],
  ['jacket-trucker-fur-collar','Trucker Fur Collar','Jackets',['jackets/trucker-fur-collar/trucker-fur-collar_01.webp','jackets/trucker-fur-collar/trucker-fur-collar_02.webp','jackets/trucker-fur-collar/trucker-fur-collar_03.webp','jackets/trucker-fur-collar/trucker-fur-collar_04.webp','jackets/trucker-fur-collar/trucker-fur-collar_05.webp','jackets/trucker-fur-collar/trucker-fur-collar_06.webp','jackets/trucker-fur-collar/trucker-fur-collar_07.webp','jackets/trucker-fur-collar/trucker-fur-collar_08.webp','jackets/trucker-fur-collar/trucker-fur-collar_09.webp'],'A leather-and-denim-inspired jacket with a removable-look collar.'],
  ['jacket-noir-biker','Noir Biker','Jackets',['jackets/noir-biker/noir-biker_01.webp','jackets/noir-biker/noir-biker_02.webp','jackets/noir-biker/noir-biker_03.webp','jackets/noir-biker/noir-biker_04.webp','jackets/noir-biker/noir-biker_05.webp','jackets/noir-biker/noir-biker_06.webp','jackets/noir-biker/noir-biker_07.webp','jackets/noir-biker/noir-biker_08.webp','jackets/noir-biker/noir-biker_09.webp','jackets/noir-biker/noir-biker_10.webp'],'A black biker jacket with considered detailing.'],
  ['jacket-oxblood-biker','Oxblood Biker','Jackets',['jackets/oxblood-biker/oxblood-biker_01.webp','jackets/oxblood-biker/oxblood-biker_02.webp','jackets/oxblood-biker/oxblood-biker_03.webp','jackets/oxblood-biker/oxblood-biker_04.webp','jackets/oxblood-biker/oxblood-biker_05.webp','jackets/oxblood-biker/oxblood-biker_06.webp','jackets/oxblood-biker/oxblood-biker_07.webp','jackets/oxblood-biker/oxblood-biker_08.webp'],'An oxblood biker jacket with a distinctive finish.'],
];

export const products = Object.freeze(records.map(([id,name,category,files,description]) => ({
  id, name, category, price: null, compareAt: null, tone: '#d9d2c5',
  images: files.map(getImageUrl), imagePaths: [...files],
  sizes: category === 'Bags' ? ['One Size'] : category === 'Gloves' ? ['S','M','L'] : ['S','M','L','XL'],
  description,
})));
export function getProducts() { return [...products]; }
export function getProduct(id) { return products.find(item => item.id === id) ?? null; }
