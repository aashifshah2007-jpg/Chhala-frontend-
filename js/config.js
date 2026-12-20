/** Public, browser-safe CHHALA settings. Keep all Supabase credentials public-only. */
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
  orders: { endpoint: 'https://chhala-backend-3.onrender.com', mock: false },
  supabaseUrl: 'https://ucwcmdzqzslmftgbqovj.supabase.co',
  admin: { supabaseUrl: 'https://ucwcmdzqzslmftgbqovj.supabase.co', supabaseAnonKey: 'sb_publishable_IyNPYKjWNyfDd7zUd7aFGg_So82ZZ8e' },
});
