/** Live catalogue cache only. Product data is fetched from Supabase via the backend. */
export const products = [];
export function getProducts() { return [...products]; }
export function getProduct(id) { return products.find(item => item.id === id) ?? null; }
