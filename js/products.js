/** CHHALA catalogue built from the supplied Supabase media manifest. */
import { config } from './config.js';

export const ARCHIVE_MEDIA = Object.freeze({
  hero: '',
  lookbook: '',
  paymentQR: 'assets/images/qr.jpg',
});

export function getImageUrl(file) {
  if (!file) return '';
  const path = String(file).replace(/^\/+/, '');
const base = String(config.supabaseUrl || '').replace(/\/+$/, '');
  if (!base) return path;
  return `${base}/storage/v1/object/public/product-images/${path.split('/').map(encodeURIComponent).join('/')}`;
}

const records = [
  ['bag-toscana-valley','Toscana Valley','Bags',['bags/toscana-valley_01.webp','bags/toscana-valley_02.webp'],'A considered everyday silhouette with room for the essentials. Its understated profile brings a quiet finish to daily dressing.',5800],
  ['bag-amore','Amore','Bags',['bags/amore_01.webp','bags/amore_02.webp','bags/amore_03.webp','bags/amore_04.webp'],'A statement-making shape for days that call for a little more character. It brings an expressive note to an everyday edit.',4900],
  ['bag-quiet-beauty','Quiet Beauty','Bags',['bags/quiet-beauty_01.webp'],'A refined, understated piece with a clean visual presence. It sits naturally alongside everyday and occasion looks.',6500],
  ['bag-tan-leather-tote','Tan Leather Tote','Bags',['bags/tan-leather-tote_01.webp'],'A warm-toned classic with a simple, versatile silhouette. An easy companion for daily routines and considered styling.',5600],
  ['gloves-second-skin','Second Skin','Gloves',['gloves/second-skin_01.webp','gloves/second-skin_02.webp','gloves/second-skin_03.webp','gloves/second-skin_04.webp','gloves/second-skin_05.webp','gloves/second-skin_06.webp'],'A close-fitting silhouette designed for a streamlined finish. A distinctive accessory for cooler days and considered layering.',3900],
  ['jacket-bomber','Bomber','Jackets',['jackets/bomber_01.webp','jackets/bomber_02.webp','jackets/bomber_03.webp','jackets/bomber_04.webp','jackets/bomber_05.webp','jackets/bomber_06.webp','jackets/bomber_07.webp','jackets/bomber_08.webp'],'A familiar jacket shape with a contemporary point of view. Designed to bring structure and character to everyday looks.',7900],
  ['jacket-tan-quilted-biker','Tan Quilted Biker','Jackets',['jackets/tan-quilted-biker_01.webp','jackets/tan-quilted-biker_02.webp','jackets/tan-quilted-biker_03.webp','jackets/tan-quilted-biker_04.webp','jackets/tan-quilted-biker_05.webp','jackets/tan-quilted-biker_06.webp','jackets/tan-quilted-biker_07.webp','jackets/tan-quilted-biker_08.webp'],'A biker-inspired silhouette in a warm tan tone. Quilted detailing gives this piece a distinctive place in the CHHALA edit.',8900],
  ['jacket-trucker-fur-collar','Trucker Fur Collar','Jackets',['jackets/trucker-fur-collar_01.webp','jackets/trucker-fur-collar_02.webp','jackets/trucker-fur-collar_03.webp','jackets/trucker-fur-collar_04.webp','jackets/trucker-fur-collar_05.webp','jackets/trucker-fur-collar_06.webp','jackets/trucker-fur-collar_07.webp','jackets/trucker-fur-collar_08.webp','jackets/trucker-fur-collar_09.webp'],'A relaxed trucker-inspired shape with a contrasting collar detail. An expressive layer for adding character to everyday dressing.',10500],
  ['jacket-noir-biker','Noir Biker','Jackets',['jackets/noir-biker_01.webp','jackets/noir-biker_02.webp','jackets/noir-biker_03.webp','jackets/noir-biker_04.webp','jackets/noir-biker_05.webp','jackets/noir-biker_06.webp','jackets/noir-biker_07.webp','jackets/noir-biker_08.webp','jackets/noir-biker_09.webp','jackets/noir-biker_10.webp'],'A classic biker profile in a deep noir finish. Clean lines and considered details create a confident everyday layer.',9500],
  ['jacket-oxblood-biker','Oxblood Biker','Jackets',['jackets/oxblood-biker_01.webp','jackets/oxblood-biker_02.webp','jackets/oxblood-biker_03.webp','jackets/oxblood-biker_04.webp','jackets/oxblood-biker_05.webp','jackets/oxblood-biker_06.webp','jackets/oxblood-biker_07.webp','jackets/oxblood-biker_08.webp'],'A biker-inspired silhouette in a rich oxblood tone. A deeper colour choice for adding warmth and character to an outfit.',8200],
];

export const products = records.map(([id,name,category,files,description,price]) => ({
  id, name, category, price, compareAt: null, tone: '#d9d2c5',
  images: files.map(getImageUrl), imagePaths: [...files],
  sizes: category === 'Bags' ? ['One Size'] : category === 'Gloves' ? ['S','M','L'] : ['S','M','L','XL'],
  description, colors: [], videos: [],
}));
export function getProducts() { return [...products]; }
export function getProduct(id) { return products.find(item => item.id === id) ?? null; }
