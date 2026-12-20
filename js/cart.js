/**
 * Cart state. Stores only {id, size, qty}; names and prices are always re-read
 * from the catalog. Totals are for display: the backend must recalculate.
 * createCart({ catalog, storage }) -> add, setQty, remove, clear, items, count, subtotal, subscribe
 */
const KEY = 'baseic.cart.v1';
export const MAX_QTY = 10;

export function createCart({ catalog, storage = null }) {
  const byId = new Map(catalog.map((p) => [p.id, p]));
  const listeners = new Set();

  function clean(line) {
    const p = byId.get(line?.id);
    const qty = Math.floor(Number(line?.qty));
    const color = String(line?.color || '');
    const colours = Array.isArray(p?.colors) ? p.colors : [];
    if (!p || !Number.isFinite(Number(p.price)) || Number(p.price) <= 0 || !Array.isArray(p.sizes) || !p.sizes.includes(line.size) || (colours.length && !colours.some(c => c.name === color)) || (!colours.length && color) || !(qty > 0)) return null;
    return { id: p.id, size: line.size, color, qty: Math.min(qty, MAX_QTY) };
  }
  function load() {
    try {
      const raw = JSON.parse(storage?.getItem(KEY) ?? '[]');
      return Array.isArray(raw) ? raw.filter(l => l && typeof l.id === 'string' && typeof l.size === 'string' && Number.isFinite(Number(l.qty)) && Number(l.qty) > 0).map(l => ({id:l.id,size:l.size,color:String(l.color||''),qty:Math.min(Math.floor(Number(l.qty)),MAX_QTY)})) : [];
    } catch { return []; }
  }
  let lines = load();
  const find = (id, size, color='') => lines.find((l) => l.id === id && l.size === size && (l.color||'') === (color||''));
  function commit() {
    try { storage?.setItem(KEY, JSON.stringify(lines)); } catch { /* storage blocked: cart still works in memory */ }
    listeners.forEach((fn) => fn());
  }

  const api = {
    syncCatalog(items) {
      byId.clear();
      for (const p of items || []) byId.set(p.id, p);
      lines = lines.map(clean).filter(Boolean);
      commit();
    },
    add(id, size, color='', qty = 1) {
      const next = clean({ id, size, color, qty });
      if (!next) return false;
      const line = find(id, size, color);
      if (line) line.qty = Math.min(line.qty + next.qty, MAX_QTY); else lines.push(next);
      commit();
      return true;
    },
    setQty(id, size, color, qty) {
      const line = find(id, size, color);
      if (!line) return;
      if (!(qty >= 1)) return api.remove(id, size, color);
      line.qty = Math.min(Math.floor(qty), MAX_QTY);
      commit();
    },
    remove(id, size, color='') { lines = lines.filter((l) => !(l.id === id && l.size === size && (l.color||'') === (color||''))); commit(); },
    clear() { lines = []; commit(); },
    items() { 
  return lines
    .filter((l) => byId.has(l.id)) // <--- This checks if the product still exists
    .map((l) => {
      const p = byId.get(l.id);
      return { ...l, product: p, lineTotal: p.price * l.qty };
    }); 
},
    count() { return lines.reduce((n, l) => n + l.qty, 0); },
    subtotal() { return lines.reduce((sum, l) => sum + (Number(byId.get(l.id)?.price)||0) * l.qty, 0); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  };
  return api;
}