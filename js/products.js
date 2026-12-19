/** CHHALA product catalogue and archive media helpers. */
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
  ['h1','Form Hoodie','Outerwear',2499,'#e6e2da',['h1a.jpg','h1b.jpg'],'A relaxed hoodie with a graphic-led finish.'],
  ['h2','Navy Studio Hoodie','Outerwear',2499,'#1a2530',['h2a.jpg','h2b.jpg'],'A deep navy layer with an easy silhouette.'],
  ['h3','Burgundy Graphic Hoodie','Outerwear',2499,'#4a1c24',['h3a.jpg','h3b.jpg','h3c.jpg'],'A rich burgundy hoodie with expressive artwork.'],
  ['h4','Botanical Hoodie','Outerwear',2499,'#e6e2da',['h4a.jpg','h4b.jpg','h4c.jpg'],'An artful floral print on a soft, versatile base.'],
  ['c1','Collar Sweatshirt','Outerwear',1899,'#dfe5e8',['c1.jpg','c2.jpg','c3.jpg','c4.jpg','c5.jpg','c6.jpg'],'A smart-casual sweatshirt with a contrasting collar.'],
  ['s1','Relaxed Sweatpants','Bottoms',1599,'#d9dfe4',['s1.jpg'],'Relaxed terry-cotton bottoms for everyday wear.'],
  ['t1','Move On Tee','Tops',950,'#8c7b6b',['t1.jpg'],'An oversized tee with a typographic back print.'],
  ['t2','Matcha Tee','Tops',950,'#8c7b6b',['t2.jpg'],'A soft cotton tee with a handwritten graphic.'],
  ['t3','Bad Choices Tee','Tops',950,'#4a4a4a',['t3.jpg'],'A washed-look tee with an expressive statement.'],
];
export const products = Object.freeze(records.map(([id,name,category,price,tone,files,description]) => ({
  id, name, category, price, compareAt: null, tone, images: files.map(getImageUrl),
  sizes: category === 'Tops' ? ['Free Size'] : ['S','M','L','XL'], description,
})));
export function getProducts() { return [...products]; }
export function getProduct(id) { return products.find(item => item.id === id) ?? null; }
