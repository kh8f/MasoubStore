/* ==========================================================================
   MaSoub Store — StorageService
   Namespaced, crash-safe persistence with prototype-pollution-safe imports.
   ========================================================================== */
import {
  STORE_VERSION, DEFAULT_SETTINGS, DEFAULT_CATEGORIES, DEFAULT_PRODUCTS,
  DEFAULT_PROMOS, DEFAULT_REVIEWS, DEFAULT_FAQS
} from './data.js';

const NS = 'msb2.';
const K = {
  version: NS + 'version',
  settings: NS + 'settings',
  categories: NS + 'categories',
  products: NS + 'products',
  promos: NS + 'promos',
  reviews: NS + 'reviews',
  faqs: NS + 'faqs',
  orders: NS + 'orders',
  stats: NS + 'stats',
  wishlist: NS + 'wishlist',
  seen: 'msb.intro.seen',
  lastOrder: NS + 'lastOrder'
};

const clone = v => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return clone(fallback);
    const parsed = JSON.parse(raw);
    return parsed ?? clone(fallback);
  } catch { return clone(fallback); }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (err) {
    console.warn('[MaSoub] storage write failed', err && err.name);
    return false;
  }
}

/* Strip prototype-pollution vectors from any imported object graph. */
export function sanitizeObject(input, depth = 0) {
  if (depth > 30 || input === null || typeof input !== 'object') return input;
  if (Array.isArray(input)) return input.map(v => sanitizeObject(v, depth + 1));
  const out = {};
  for (const key of Object.keys(input)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    out[key] = sanitizeObject(input[key], depth + 1);
  }
  return out;
}

export function uid(prefix = 'id') {
  const bytes = new Uint8Array(6);
  (window.crypto || window.msCrypto).getRandomValues(bytes);
  return prefix + '_' + Array.from(bytes, b => b.toString(36).padStart(2, '0')).join('').slice(0, 10);
}

export function orderId() {
  const bytes = new Uint8Array(2);
  crypto.getRandomValues(bytes);
  const n = ((bytes[0] << 8) | bytes[1]) % 9000 + 1000;
  return 'MSB-' + n;
}

const DEFAULTS = () => ({
  version: STORE_VERSION,
  settings: clone(DEFAULT_SETTINGS),
  categories: clone(DEFAULT_CATEGORIES),
  products: clone(DEFAULT_PRODUCTS),
  promos: clone(DEFAULT_PROMOS),
  reviews: clone(DEFAULT_REVIEWS),
  faqs: clone(DEFAULT_FAQS),
  orders: [],
  stats: { views: 0, conversions: 0, revenue: 0 }
});

export const StorageService = {
  K,
  defaults: DEFAULTS,
  clone,

  init() {
    const storedVersion = Number(localStorage.getItem(K.version) || 0);
    if (storedVersion !== STORE_VERSION) {
      const fresh = DEFAULTS();
      if (storedVersion > 0) {
        fresh.settings = { ...fresh.settings, ...read(K.settings, {}) };
        fresh.stats = { ...fresh.stats, ...read(K.stats, {}) };
      }
      write(K.settings, fresh.settings);
      write(K.categories, fresh.categories);
      write(K.products, fresh.products);
      write(K.promos, fresh.promos);
      write(K.reviews, fresh.reviews);
      write(K.faqs, fresh.faqs);
      write(K.stats, fresh.stats);
      if (storedVersion === 0) write(K.orders, []);
      localStorage.setItem(K.version, String(STORE_VERSION));
    }
    return this.load();
  },

  load() {
    return {
      settings: { ...DEFAULTS().settings, ...read(K.settings, {}) },
      categories: read(K.categories, DEFAULT_CATEGORIES),
      products: read(K.products, DEFAULT_PRODUCTS),
      promos: read(K.promos, DEFAULT_PROMOS),
      reviews: read(K.reviews, DEFAULT_REVIEWS),
      faqs: read(K.faqs, DEFAULT_FAQS),
      orders: read(K.orders, []),
      stats: { ...DEFAULTS().stats, ...read(K.stats, {}) }
    };
  },

  getProducts() { return read(K.products, DEFAULT_PRODUCTS); },
  saveProducts(list) { return write(K.products, sanitizeObject(list)); },
  getCategories() { return read(K.categories, DEFAULT_CATEGORIES); },
  saveCategories(list) { return write(K.categories, sanitizeObject(list)); },
  getSettings() { return { ...DEFAULTS().settings, ...read(K.settings, {}) }; },
  saveSettings(s) { return write(K.settings, sanitizeObject(s)); },
  getPromos() { return read(K.promos, DEFAULT_PROMOS); },
  savePromos(list) { return write(K.promos, sanitizeObject(list)); },
  getReviews() { return read(K.reviews, DEFAULT_REVIEWS); },
  saveReviews(list) { return write(K.reviews, sanitizeObject(list)); },
  getFaqs() { return read(K.faqs, DEFAULT_FAQS); },
  saveFaqs(list) { return write(K.faqs, sanitizeObject(list)); },
  getOrders() { return read(K.orders, []); },
  saveOrders(list) { return write(K.orders, sanitizeObject(list)); },
  getStats() { return { ...DEFAULTS().stats, ...read(K.stats, {}) }; },
  saveStats(s) { return write(K.stats, sanitizeObject(s)); },

  trackView() {
    if (sessionStorage.getItem(NS + 'viewed')) return;
    sessionStorage.setItem(NS + 'viewed', '1');
    const stats = this.getStats();
    stats.views = (Number(stats.views) || 0) + 1;
    this.saveStats(stats);
  },

  addOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    const ok = this.saveOrders(orders.slice(0, 500));
    const stats = this.getStats();
    stats.conversions = (Number(stats.conversions) || 0) + 1;
    stats.revenue = Math.round(((Number(stats.revenue) || 0) + Number(order.total || 0)) * 100) / 100;
    this.saveStats(stats);
    try { localStorage.setItem(K.lastOrder, JSON.stringify(order)); } catch { /* ignore */ }
    return ok;
  },

  updateOrder(id, patch) {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.id === id);
    if (idx === -1) return false;
    orders[idx] = { ...orders[idx], ...sanitizeObject(patch) };
    return this.saveOrders(orders);
  },

  uid(prefix = 'id') { return uid(prefix); },
  orderId() { return orderId(); },

  getWishlist() { return read(K.wishlist, []); },
  saveWishlist(list) { return write(K.wishlist, Array.isArray(list) ? list.filter(x => typeof x === 'string') : []); },

  getPrefs() {
    let prefs = {};
    try { prefs = JSON.parse(localStorage.getItem(NS + 'prefs') || '{}'); } catch { prefs = {}; }
    return { theme: localStorage.getItem('theme') || 'dark', lang: 'ar', currency: 'SAR', ...prefs };
  },
  savePrefs(prefs) {
    const merged = { ...this.getPrefs(), ...sanitizeObject(prefs) };
    try { localStorage.setItem(NS + 'prefs', JSON.stringify(merged)); } catch { /* ignore */ }
    if (merged.theme) localStorage.setItem('theme', merged.theme);
    return merged;
  },

  exportAll() {
    return JSON.stringify({
      app: 'MaSoubStore', version: STORE_VERSION, exportedAt: new Date().toISOString(),
      data: { settings: this.getSettings(), categories: this.getCategories(), products: this.getProducts(), promos: this.getPromos(), reviews: this.getReviews(), faqs: this.getFaqs(), orders: this.getOrders(), stats: this.getStats() }
    }, null, 2);
  },

  importAll(jsonText) {
    let parsed;
    try { parsed = JSON.parse(jsonText); } catch { throw new Error('Invalid JSON'); }
    const payload = parsed && parsed.data ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object') throw new Error('Invalid backup');
    const clean = sanitizeObject(payload);
    if (Array.isArray(clean.products)) this.saveProducts(clean.products);
    if (Array.isArray(clean.categories)) this.saveCategories(clean.categories);
    if (Array.isArray(clean.promos)) this.savePromos(clean.promos);
    if (Array.isArray(clean.reviews)) this.saveReviews(clean.reviews);
    if (Array.isArray(clean.faqs)) this.saveFaqs(clean.faqs);
    if (Array.isArray(clean.orders)) this.saveOrders(clean.orders.slice(0, 500));
    if (clean.settings && typeof clean.settings === 'object') this.saveSettings({ ...DEFAULTS().settings, ...clean.settings });
    if (clean.stats && typeof clean.stats === 'object') this.saveStats({ ...DEFAULTS().stats, ...clean.stats });
    return true;
  },

  resetAll() {
    const fresh = DEFAULTS();
    Object.keys(fresh).forEach(key => {
      if (key === 'version') return;
      const map = { settings: K.settings, categories: K.categories, products: K.products, promos: K.promos, reviews: K.reviews, faqs: K.faqs, orders: K.orders, stats: K.stats };
      write(map[key], fresh[key]);
    });
    localStorage.setItem(K.version, String(STORE_VERSION));
    return this.load();
  },

  introSeen() { try { return sessionStorage.getItem(K.seen) === '1'; } catch { return false; } },
  markIntroSeen() { try { sessionStorage.setItem(K.seen, '1'); } catch { /* ignore */ } },
  clearIntroSeen() { try { sessionStorage.removeItem(K.seen); } catch { /* ignore */ } }
};
