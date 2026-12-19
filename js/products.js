/** CHHALA luxury product catalogue and archive media helpers. */
export const ARCHIVE_MEDIA = Object.freeze({
  hero: 'assets/images/hero-bg.jpg',
  lookbook: 'assets/images/lookbook.jpg',
  paymentQR: 'assets/images/qr.jpg',
});
export function getImageUrl(file) {
  if (!file) return '';
  const value = String(file).replace(/^\/+/, '');
  return value.startsWith('assets/') ? value : `assets/images/${value}`;
}
const records = [
  ['h1','Money Comes Back Hoodie','Outerwear',18999,'#e6e2da',['h1a.jpg','h1b.jpg'],'A statement hoodie from the CHHALA collection.'],
  ['h2','Stoli Navy Hoodie','Outerwear',17999,'#1a2530',['h2a.jpg','h2b.jpg'],'A refined navy hoodie with an understated silhouette.'],
  ['h3','Good Luck Burgundy Hoodie','Outerwear',17999,'#4a1c24',['h3a.jpg','h3b.jpg','h3c.jpg'],'A burgundy graphic hoodie from the CHHALA collection.'],
  ['h4','Botanical Art Hoodie','Outerwear',18999,'#e6e2da',['h4a.jpg','h4b.jpg','h4c.jpg'],'An art-led hoodie featuring botanical artwork.'],
  ['c1','Premium Collar Sweatshirt','Outerwear',14999,'#dfe5e8',['c1.jpg','c2.jpg','c3.jpg','c4.jpg','c5.jpg','c6.jpg'],'A premium sweatshirt with a contrasting collar.'],
  ['s1','Baggy Sweatpants','Bottoms',12999,'#d9dfe4',['s1.jpg'],'Relaxed-fit sweatpants from the CHHALA collection.'],
  ['t1','Move On Tee','Tops',7999,'#8c7b6b',['t1.jpg'],'An oversized tee with a typographic back print.'],
  ['t2','Matcha Tee','Tops',7999,'#8c7b6b',['t2.jpg'],'A graphic tee with a handwritten-inspired design.'],
  ['t3','Bad Choices Tee','Tops',7999,'#4a4a4a',['t3.jpg'],'A graphic tee with an expressive statement.'],
  ['t4','Line Art Intuition Tee','Tops',7999,'#8c7b6b',[],'A graphic tee from the CHHALA collection.'],
  ['t5','Blond Stripes Tee','Tops',7999,'#d9d2c5',[],'A striped tee from the CHHALA collection.'],
  ['t6','Ace Leopard Tee','Tops',7999,'#8c7b6b',[],'A graphic tee from the CHHALA collection.'],
  ['t7','Modernity Tee','Tops',7999,'#4a4a4a',[],'A graphic tee from the CHHALA collection.'],
];
export const products = Object.freeze(records.map(([id,name,category,price,tone,files,description]) => ({
  id, name, category, price, compareAt: null, tone, images: files.map(getImageUrl),
  sizes: category === 'Tops' ? ['Free Size'] : ['S','M','L','XL'], description,
})));
export function getProducts() { return [...products]; }
export function getProduct(id) { return products.find(item => item.id === id) ?? null; }
