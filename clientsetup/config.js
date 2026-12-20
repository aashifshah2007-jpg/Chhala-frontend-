/**
 * CHHALA browser configuration.
 * Keep this file as the ONLY place for public project endpoints and keys.
 * These values are public by design; never put server secrets here.
 */
const backendUrl = 'https://chhala-backend-3.onrender.com';
const supabaseUrl = 'https://ucwcmdzqzslmftgbqovj.supabase.co';
const supabaseAnonKey = 'sb_publishable_IyNPYKjWNyfDd7zUd7aFGg_So82ZZ8e';

export const config = Object.freeze({
  store: { name: 'CHHALA', tagline: 'Quiet forms. Everyday expression.', intro: 'Contemporary essentials, considered for everyday wear.', phone: '', email: '' },
  currency: { code: 'NPR', symbol: 'NPR ', locale: 'en-NP' },
  announcement: 'CHHALA — contemporary essentials.',
  delivery: { note: 'The store confirms availability, final total and delivery fee before dispatch.' },
  payments: [
    { id: 'cod', label: 'Cash on delivery', instructions: 'Pay when your order arrives.' },
    { id: 'bank', label: 'Bank transfer', instructions: 'Use bank details provided directly by the store, then upload proof. No QR or online payment is available.' },
  ],
  features: { search: true, sort: true },
  backendUrl,
  orders: { endpoint: backendUrl, mock: false },
  supabase: { url: supabaseUrl, supabaseUrl, supabaseAnonKey },
  supabaseUrl,
  admin: { supabaseUrl, supabaseAnonKey },
});
