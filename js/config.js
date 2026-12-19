/** Public, browser-safe CHHALA settings. Keep all Supabase credentials public-only. */
export const config = Object.freeze({
  store: { name: 'CHHALA', tagline: 'Quiet forms. Everyday expression.', intro: 'Contemporary essentials, considered for everyday wear.', phone: '', email: '' },
  currency: { code: 'NPR', symbol: 'NPR ', locale: 'en-NP' },
  announcement: 'CHHALA — contemporary essentials.',
  delivery: { note: 'The store confirms availability, final total and delivery fee before dispatch.' },
  payments: [
    { id: 'cod', label: 'Cash on delivery', instructions: 'Pay when your order arrives.' },
    { id: 'bank', label: 'Bank transfer', instructions: 'Scan the store QR, pay, then upload your screenshot or PDF.' },
  ],
  features: { search: true, sort: true },
  orders: { endpoint: 'PASTE_CHHALA_BACKEND_RENDER_URL', mock: false },
  supabaseUrl: 'PASTE_CHHALA_SUPABASE_PROJECT_URL',
  admin: { supabaseUrl: 'PASTE_CHHALA_SUPABASE_PROJECT_URL', supabaseAnonKey: 'PASTE_CHHALA_SUPABASE_ANON_KEY' },
});
