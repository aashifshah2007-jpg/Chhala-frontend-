import test from 'node:test';
import assert from 'node:assert/strict';
import { createCart, MAX_QTY } from '../js/cart.js';
import { products } from '../js/products.js';

const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const pricedProducts = products.map(p => ({ ...p, price: p.id === 'bag-amore' ? 12500 : 15000 }));

test('add, merge, subtotal', () => {
  const cart = createCart({ catalog: pricedProducts, storage: mem() });
  assert.ok(cart.add('bag-amore', 'One Size', 2));
  assert.ok(cart.add('bag-amore', 'One Size', 1));
  assert.equal(cart.count(), 3);
  assert.equal(cart.subtotal(), 12500 * 3);
});

test('rejects unknown product or size', () => {
  const cart = createCart({ catalog: pricedProducts, storage: mem() });
  assert.equal(cart.add('nope', 'M', 1), false);
  assert.equal(cart.add('bag-amore', 'XXL', 1), false);
});

test('quantity is capped at MAX_QTY and cart persists', () => {
  const storage = mem();
  const a = createCart({ catalog: pricedProducts, storage });
  a.add('jacket-bomber', 'M', 99);
  assert.equal(a.count(), MAX_QTY);
  assert.equal(createCart({ catalog: pricedProducts, storage }).count(), MAX_QTY);
});

test('setQty below 1 removes the line', () => {
  const cart = createCart({ catalog: pricedProducts, storage: mem() });
  cart.add('jacket-bomber', 'M', 1); cart.setQty('jacket-bomber', 'M', 0);
  assert.equal(cart.count(), 0);
});
