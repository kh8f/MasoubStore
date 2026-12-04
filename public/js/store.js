/* ==========================================================================
   MaSoub Store — Storefront controller
   Zero-build ES module. All data is merchant-editable via the admin panel.
   ========================================================================== */
import { CURRENCIES } from './data.js';
import {
  StorageService, sanitizeObject
} from './storage.js';
import {
  DICT, setLang, getLang, t, pick, formatMoney, formatNumber, formatDate, formatCountdown
} from './i18n.js';
import SecurityService from './security.js';
import { logoSVG } from './logo.js';
import { productArtwork, artworkDataURI } from './artwork.js';
import {
  FX, toast, initReveal, bindTilt, bindMagnetic, initParticles, confettiBurst,
  flyToCart, copyText, qrSVG, initProgress
} from './effects.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = v => SecurityService.escapeHTML(v);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  data: StorageService.init(),
  lang: 'ar',
  currency: 'SAR',
  theme: 'dark',
  view: 'all',
  search: '',
  sort: 'custom',
  wishlist: StorageService.getWishlist(),
  cart: {},
  promo: null,
  draft: { name: '', phone: '', email: '', device: '', note: '', payment: 'bank', gift: false, giftName: '' },
  activeProduct: null,
  activeVariant: null,
  qty: 1,
  lastOrder: null,
  introDone: false,
  introTimer: null,
  flashTimer: null
};

const CART_KEY = 'msb2.cart';

/* ============================ persistence ============================ */
function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
    const clean = {};
    Object.keys(raw).forEach(k => {
      const q = Math.max(1, Math.min(9, Number(raw[k]) || 0));
      if (q > 0) clean[k] = q;
    });
    state.cart = clean;
  } catch { state.cart = {}; }
}
function saveCart() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); } catch { /* ignore */ }
}
function saveWishlist() { StorageService.saveWishlist(state.wishlist); }

/* ============================ catalog helpers ============================ */
const products = () => state.data.products || [];
const categories = () => [...(state.data.categories || [])].sort((a, b) => (a.order || 0) - (b.order || 0));
const settings = () => state.data.settings;

function variantsOf(p) {
  if (Array.isArray(p.variants) && p.variants.length) return p.variants;
  return [{ id: 'std', label: p.name, price: Number(p.price) || 0, old: Number(p.old) || 0, stock: '', soldOut: !!p.soldOut }];
}
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function isVariantAvailable(p, v) {
  if (!p || p.soldOut) return false;
  if (!v) return false;
  if (v.soldOut) return false;
  if (v.stock !== '' && v.stock != null && num(v.stock) <= 0) return false;
  return true;
}
function availableVariants(p) { return variantsOf(p).filter(v => isVariantAvailable(p, v)); }
function isSoldOut(p) { return !!p.soldOut || availableVariants(p).length === 0; }
function defaultVariant(p) {
  const av = availableVariants(p);
  return av[0] || variantsOf(p)[0];
}
function minPrice(p) {
  const vs = availableVariants(p);
  const pool = vs.length ? vs : variantsOf(p);
  const paid = pool.filter(v => num(v.price) > 0);
  return Math.min(...(paid.length ? paid : pool).map(v => num(v.price)));
}
function maxOld(p) {
  const vs = variantsOf(p);
  return Math.max(0, ...vs.map(v => num(v.old)));
}
function discountPct(v) {
  const price = num(v.price), old = num(v.old);
  if (price <= 0 || old <= price) return 0;
  return Math.min(99, Math.round(100 - (price / old) * 100));
}
function monthsOf(v) {
  if (!v) return 1;
  if (Number(v.months) > 0) return Number(v.months);
  const id = String(v.id || '').toLowerCase();
  if (/1y|12m|year/.test(id)) return 12;
  const m = id.match(/(\d+)\s*m/);
  if (m) return Math.max(1, Number(m[1]));
  const label = String((v.label && (v.label.en || v.label.ar)) || '').toLowerCase();
  if (/year|سنة|سنوي/.test(label)) return 12;
  const lm = label.match(/(\d+)\s*(month|months|شهر|أشهر|اشهر)/);
  if (lm) return Math.max(1, Number(lm[1]));
  return 1;
}
function monthlyOf(v) {
  const months = monthsOf(v);
  const price = num(v.price);
  return months > 1 && price > 0 ? price / months : 0;
}
function bestVariantId(p) {
  const av = availableVariants(p);
  const paid = av.filter(v => num(v.price) > 0);
  // A single package has nothing to compare against — no "best value" badge.
  if (paid.length <= 1) return null;
  let best = null, bestMonthly = Infinity, bestPrice = Infinity;
  paid.forEach(v => {
    const monthly = monthlyOf(v) || num(v.price);
    if (monthly < bestMonthly - 0.01 || (Math.abs(monthly - bestMonthly) <= 0.01 && num(v.price) < bestPrice)) {
      bestMonthly = monthly;
      bestPrice = num(v.price);
      best = v;
    }
  });
  return best ? best.id : null;
}
function categoryName(catId) {
  const c = categories().find(x => x.id === catId);
  return c ? pick(c.name) : '';
}
function currencySymbol() {
  const c = CURRENCIES[state.currency] || CURRENCIES.SAR;
  return state.lang === 'ar' ? c.ar : c.en;
}
function money(amount) { return formatMoney(num(amount), state.currency); }
function moneyExact(amount) { return formatMoney(num(amount), state.currency, 2); }
function priceText(v) { return num(v.price) <= 0 ? `${t('free')} (0 ${currencySymbol()})` : money(v.price); }
function safeImg(p) { return p.img ? SecurityService.safeImageUrl(p.img) : ''; }
function productThumb(p, v) {
  const safe = safeImg(p);
  if (safe) return safe;
  return artworkDataURI(p.art, v ? pick(v.label) : undefined);
}
function waBase() { return 'https://wa.me/' + SecurityService.safeWhatsApp(settings().wa); }
function waLink(text) { return waBase() + '?text=' + encodeURIComponent(text); }
function parseKey(key) {
  const [pid, vid] = String(key).split('|');
  const p = products().find(x => x.id === pid);
  if (!p) return null;
  const v = variantsOf(p).find(x => x.id === (vid || 'std')) || (vid ? null : variantsOf(p)[0]);
  return p && v ? { p, v, key } : null;
}
function cartEntries() {
  const out = [];
  Object.keys(state.cart).forEach(key => {
    const parsed = parseKey(key);
    if (!parsed) { delete state.cart[key]; return; }
    if (!isVariantAvailable(parsed.p, parsed.v)) { delete state.cart[key]; return; }
    out.push({ ...parsed, qty: state.cart[key] });
  });
  return out;
}
function cartSubtotal() {
  return Math.round(cartEntries().reduce((sum, e) => sum + num(e.v.price) * e.qty, 0) * 100) / 100;
}
function promoDiscount() {
  if (!state.promo) return 0;
  const sub = cartSubtotal();
  if (sub < num(state.promo.min)) return 0;
  const d = state.promo.type === 'percent' ? sub * num(state.promo.value) / 100 : num(state.promo.value);
  return Math.round(Math.max(0, Math.min(d, sub)) * 100) / 100;
}
function cartTotal() { return Math.max(0, Math.round((cartSubtotal() - promoDiscount()) * 100) / 100); }
function cartCount() { return cartEntries().reduce((n, e) => n + e.qty, 0); }
function cartHasActivation(kind) {
  return cartEntries().some(e => (e.p.activation || 'note') === kind);
}

/* ============================ badges ============================ */
function badgeList(p, v) {
  const out = [];
  (Array.isArray(p.badges) ? p.badges : []).forEach(b => { if (b && b.text) out.push({ text: pick(b.text), color: SecurityService.safeUrl(b.color) ? '' : (b.color || '#ff0f2b') }); });
  if (v) (Array.isArray(v.badges) ? v.badges : []).forEach(b => { if (b && b.text) out.push({ text: pick(b.text), color: b.color || '#ff0f2b' }); });
  if (v && num(v.price) === 0) out.unshift({ text: t('freeTrialPill'), color: '#25d366' });
  if (v && discountPct(v) > 0) out.unshift({ text: `${t('off')} ${discountPct(v)}%`, color: '#ff0f2b' });
  const seen = new Set();
  return out.filter(b => { const k = b.text; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4);
}
function badgeHTML(b) {
  const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(b.color || '') ? b.color : '#ff0f2b';
  const light = ['#25d366', '#f2c14e', '#ffe9a8'].includes(color.toLowerCase());
  return `<span class="badge${light ? ' gold' : ''}" style="background:${esc(color)};color:${light ? '#241a00' : '#fff'}">${esc(b.text)}</span>`;
}
function pkgBadgeHTML(b) {
  const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(b.color || '') ? b.color : '#25d366';
  return `<span class="mini-badge" style="background:${esc(color)};color:#fff">${esc(pick(b.text) || b.text || '')}</span>`;
}

/* ============================ splash ============================ */
function renderSplashLogo() {
  const holder = $('#splash-logo');
  if (!holder) return;
  holder.innerHTML = logoSVG('sp');
  holder.querySelectorAll('path').forEach((p, i) => p.style.setProperty('--i', i));
  holder.classList.remove('play');
  requestAnimationFrame(() => holder.classList.add('play'));
}
function finishIntro() {
  if (state.introDone) return;
  state.introDone = true;
  clearTimeout(state.introTimer);
  StorageService.markIntroSeen();
  const splash = $('#intro-splash');
  if (splash) splash.classList.add('hide');
  document.documentElement.classList.remove('splash-on');
  document.documentElement.classList.add('intro-done');
  document.body.classList.remove('no-scroll');
}
function openIntro(force = false) {
  const splash = $('#intro-splash');
  if (!splash) return;
  if (!force && StorageService.introSeen()) return;
  state.introDone = false;
  splash.classList.remove('hide');
  document.documentElement.classList.remove('intro-done');
  document.documentElement.classList.add('splash-on');
  document.body.classList.add('no-scroll');
  renderSplashLogo();
  clearTimeout(state.introTimer);
  state.introTimer = setTimeout(finishIntro, 1650);
}
function initSplash() {
  renderSplashLogo();
  const splash = $('#intro-splash');
  const skip = $('#skip-intro');
  const bind = () => {
    if (skip && !skip.dataset.bound) { skip.dataset.bound = '1'; skip.addEventListener('click', ev => { ev.stopPropagation(); finishIntro(); }); }
    if (splash && !splash.dataset.bound) { splash.dataset.bound = '1'; splash.addEventListener('click', () => finishIntro()); }
    if (!document.documentElement.dataset.introKeys) {
      document.documentElement.dataset.introKeys = '1';
      document.addEventListener('keydown', ev => {
        if (state.introDone) return;
        if (ev.key === 'Escape' || ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); finishIntro(); }
      });
    }
  };
  bind();
  if (new URLSearchParams(location.search).get('intro') === '1') {
    openIntro(true);
    return;
  }
  if (StorageService.introSeen()) {
    state.introDone = true;
    if (splash) splash.classList.add('hide');
    return;
  }
  state.introTimer = setTimeout(finishIntro, 1650);
}

/* ============================ rendering: static ============================ */
function applyLanguage(lang) {
  state.lang = setLang(lang);
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  $$('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (DICT[state.lang] && DICT[state.lang][key]) el.textContent = t(key);
  });
  const s = settings();
  document.title = state.lang === 'ar'
    ? 'معصوب ستور MASOUB STORE | اشتراكات يوتيوب وبرق TV وتيك توك'
    : 'MASOUB STORE | YouTube Premium, Barq TV & TikTok Subscriptions';
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('metaDesc'));
  const search = $('#search-input');
  if (search) search.placeholder = t('search');
  const heroSub = $('#hero-sub');
  if (heroSub) heroSub.textContent = pick(s.tagline);
  const supportText = $('#support-text');
  if (supportText) supportText.textContent = t('supportText');
  const footerTag = $('#footer-tagline');
  if (footerTag) footerTag.textContent = pick(s.tagline);
  // No customer-count claims (merchant request). Show a neutral trust label.
  const proof = $('#proof-text');
  if (proof) proof.textContent = t('heroTrust');
  $('#lang-ar')?.classList.toggle('on', state.lang === 'ar');
  $('#lang-en')?.classList.toggle('on', state.lang === 'en');
  $$('[data-set-lang]').forEach(b => b.classList.toggle('on', b.dataset.setLang === state.lang));
  $$('[data-currency]').forEach(b => b.classList.toggle('on', b.dataset.currency === state.currency));
  StorageService.savePrefs({ lang: state.lang, currency: state.currency, theme: state.theme });
  renderAll();
}

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.classList.toggle('light', state.theme === 'light');
  const moon = $('#theme-btn .moon-ic');
  const sun = $('#theme-btn .sun-ic');
  if (moon) moon.style.display = state.theme === 'light' ? 'none' : 'block';
  if (sun) sun.style.display = state.theme === 'light' ? 'block' : 'none';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = state.theme === 'light' ? '#f4f4f7' : '#09090a';
  StorageService.savePrefs({ theme: state.theme });
}

function applyCurrency(code) {
  state.currency = CURRENCIES[code] ? code : 'SAR';
  $$('[data-currency]').forEach(b => b.classList.toggle('on', b.dataset.currency === state.currency));
  StorageService.savePrefs({ currency: state.currency });
  renderProducts();
  renderCart();
  if (state.activeProduct) renderProductModal(state.activeProduct, state.activeVariant);
}

function renderChrome() {
  const s = settings();
  const ann = $('#announce-bar');
  if (ann) {
    if (s.announceOn !== false && s.announce && pick(s.announce)) {
      ann.innerHTML = `<svg class="ic"><use href="#i-bolt"/></svg><span>${esc(pick(s.announce))}</span>`;
      ann.hidden = false;
    } else { ann.hidden = true; }
  }
  const heroWa = $('#hero-wa');
  if (heroWa) heroWa.href = waLink(t('supportMessage'));
  const fab = $('#support-fab');
  if (fab) fab.href = waLink(pick(s.supportMessage) || t('supportMessage'));
  const supOrder = $('#support-order');
  if (supOrder) supOrder.href = waLink(state.lang === 'ar' ? 'السلام عليكم معصوب ستور، عندي استفسار بخصوص طلب / Order inquiry' : 'Hello MASOUB STORE, I have an order inquiry');
  const supProduct = $('#support-product');
  if (supProduct) supProduct.href = waLink(state.lang === 'ar' ? 'السلام عليكم معصوب ستور، عندي استفسار عن منتج / Product inquiry' : 'Hello MASOUB STORE, I have a product inquiry');
  const fwa = $('#footer-wa');
  if (fwa) fwa.href = waBase();
  const fphone = $('#footer-phone');
  if (fphone) fphone.textContent = s.waDisplay || s.wa;
  const fname = $('#footer-name');
  if (fname) fname.textContent = pick(s.name);
  $('#year').textContent = String(new Date().getFullYear());
  const brandName = document.querySelector('.brand-lockup b');
  if (brandName) brandName.textContent = pick(s.name);

  const socials = s.socials || {};
  const icons = [['instagram', 'ig', 'Instagram'], ['snapchat', 'sc', 'Snapchat'], ['tiktok', 'tt', 'TikTok'], ['x', 'xx', 'X']];
  const socialHTML = icons.map(([key, icon, label]) => {
    const url = SecurityService.safeUrl(socials[key]);
    return url ? `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${label}"><svg class="ic"><use href="#i-${icon}"/></svg></a>` : '';
  }).join('');
  const holder = $('#footer-socials');
  if (holder) holder.innerHTML = socialHTML;

  const marquee = $('#marquee-track');
  if (marquee) {
    const items = [
      ['<b>BARQ TV</b>', '4K ULTRA HD'], ['<b>YOUTUBE PREMIUM</b>', 'NO ADS'], ['<b>GEMINI AI</b>', 'GOOGLE AI PLUS'],
      ['<b>MASOUB AI</b>', 'WHATSAPP CRM'], ['<b>MASOUB BOT</b>', 'AUTOMATION'], ['<b>CANVA PRO</b>', 'DESIGN SUITE'],
      ['<b>INSTANT</b>', 'DELIVERY 24/7']
    ];
    const chunk = items.map(([a, b]) => `<span>${a} <i>◆</i> ${b}</span>`).join('');
    marquee.innerHTML = chunk + chunk;
  }

  const flash = $('#flash-bar');
  if (flash) {
    const end = Number(s.flashSaleEnd) || 0;
    if (end > Date.now()) { flash.hidden = false; startFlashTimer(end); }
    else flash.hidden = true;
  }

  renderTrust();
}

function renderTrust() {
  const holder = $('#trust-grid');
  if (!holder) return;
  const items = Array.isArray(settings().trust) && settings().trust.length ? settings().trust : [];
  holder.innerHTML = items.map(item => {
    const sub = item.sub ? pick(item.sub) : (state.lang === 'ar' ? (item.subAr || '') : (item.subEn || ''));
    return `
    <div class="trust-card">
      <svg class="ic"><use href="#i-${esc(item.icon || 'check')}"/></svg>
      <div><b>${esc(pick(item))}</b><small>${esc(sub)}</small></div>
    </div>`;
  }).join('');
}

function startFlashTimer(end) {
  clearInterval(state.flashTimer);
  const tick = () => {
    const holder = $('#flash-timer');
    if (!holder) return;
    const left = end - Date.now();
    if (left <= 0) { holder.innerHTML = '<b>00</b><b>00</b><b>00</b><b>00</b>'; clearInterval(state.flashTimer); return; }
    const total = Math.floor(left / 1000);
    const d = Math.floor(total / 86400), h = Math.floor((total % 86400) / 3600), m = Math.floor((total % 3600) / 60), sec = total % 60;
    const z = n => String(n).padStart(2, '0');
    holder.innerHTML = `<b>${z(d)}</b><b>${z(h)}</b><b>${z(m)}</b><b>${z(sec)}</b>`;
  };
  tick();
  state.flashTimer = setInterval(tick, 1000);
}

/* ============================ products ============================ */
function filteredProducts() {
  const q = state.search.trim().toLowerCase();
  let list = products().filter(p => {
    if (state.view !== 'all' && p.cat !== state.view) return false;
    if (state.queryWishlist && !state.wishlist.includes(p.id)) return false;
    if (!q) return true;
    const hay = [pick(p.name), pick(p.desc), categoryName(p.cat), ...variantsOf(p).map(v => pick(v.label))].join(' ').toLowerCase();
    return hay.includes(q);
  });
  const custom = [...list].sort((a, b) => (a.order || 0) - (b.order || 0));
  switch (state.sort) {
    case 'low': list.sort((a, b) => minPrice(a) - minPrice(b)); break;
    case 'high': list.sort((a, b) => minPrice(b) - minPrice(a)); break;
    case 'discount': list.sort((a, b) => {
      const da = Math.max(0, ...variantsOf(a).map(v => discountPct(v)));
      const db = Math.max(0, ...variantsOf(b).map(v => discountPct(v)));
      return db - da;
    }); break;
    default: list = custom;
  }
  return list;
}

function renderCategories() {
  const holder = $('#category-chips');
  if (!holder) return;
  const counts = {};
  products().forEach(p => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
  const all = `<button class="chip${state.view === 'all' ? ' on' : ''}" data-cat="all" role="tab" aria-selected="${state.view === 'all'}">${esc(t('all'))}<span class="n">${products().length}</span></button>`;
  holder.innerHTML = all + categories().map(c => `
    <button class="chip${state.view === c.id ? ' on' : ''}" data-cat="${esc(c.id)}" role="tab" aria-selected="${state.view === c.id}">
      ${esc(pick(c.name))}<span class="n">${counts[c.id] || 0}</span>
    </button>`).join('');
}

function productCard(p, index) {
  const sold = isSoldOut(p);
  const v = defaultVariant(p);
  const variants = variantsOf(p);
  const av = availableVariants(p);
  const cheapest = !sold && av.length ? av.reduce((a, b) => num(b.price) < num(a.price) ? b : a) : null;
  const badgeItems = badgeList(p, sold ? null : v).slice(0, 3);
  const discount = cheapest ? discountPct(cheapest) : 0;
  const isWish = state.wishlist.includes(p.id);
  const price = sold ? Math.min(...variants.map(x => num(x.price))) : num(cheapest?.price);
  const old = sold || !cheapest ? 0 : num(cheapest.old);
  const hasFree = variants.some(x => num(x.price) === 0 && isVariantAvailable(p, x));
  const monthly = cheapest && monthlyOf(cheapest) > 0 ? monthlyOf(cheapest) : 0;
  const thumb = productThumb(p, p.art === 'tiktok' ? (availableVariants(p)[0] || variants[0]) : undefined);

  let cta = '';
  if (sold) {
    cta = `<a class="btn wa-outline" href="${esc(waLink(`${state.lang === 'ar' ? 'السلام عليكم، أبغى أستفسر عن توفر' : 'Hello, I would like to ask about availability of'} ${pick(p.name)}`))}" target="_blank" rel="noopener" data-action="wa-sold">
      <svg class="ic"><use href="#i-wa"/></svg><span>${esc(t('askAvailability'))}</span>
    </a>`;
  } else if (variants.length > 1) {
    cta = `<button class="btn" type="button" data-action="open"><svg class="ic"><use href="#i-tag"/></svg><span>${esc(t('choosePackage'))}</span></button>`;
  } else {
    cta = `<button class="btn" type="button" data-action="quick-add"><svg class="ic"><use href="#i-cart"/></svg><span>${esc(t('addToCart'))}</span></button>`;
  }

  return `<article class="product-card${sold ? ' sold-out' : ''}" data-card="${esc(p.id)}" data-tilt style="animation-delay:${Math.min(index, 9) * 55}ms">
    <div class="product-inner">
      <div class="product-media">
        <img src="${thumb}" alt="${esc(pick(p.name))}" loading="${index < 4 ? 'eager' : 'lazy'}" decoding="async" width="800" height="600">
        ${sold ? `<div class="sold-stamp"><span>${esc(state.lang === 'ar' ? 'نفذت الكمية' : 'SOLD OUT')}</span></div>` : ''}
        <div class="product-badges">${badgeItems.map(badgeHTML).join('')}</div>
        <button class="wish-btn${isWish ? ' on' : ''}" type="button" data-action="wish" aria-label="${esc(t('wishlist'))}" aria-pressed="${isWish}">
          <svg class="ic"><use href="#i-heart"/></svg>
        </button>
      </div>
      <div class="product-body">
        <span class="product-cat">${esc(categoryName(p.cat))}</span>
        <h3 class="product-title">${esc(pick(p.name))}</h3>
        <p class="product-desc-short">${esc(pick(p.desc))}</p>
        <div class="price-row">
          ${variants.length > 1 ? `<span class="from">${esc(t('from'))}</span>` : ''}
          ${price <= 0 ? `<span class="price price-free">${esc(t('free'))} (0 ${esc(currencySymbol())})</span>` : `<span class="price">${esc(money(price))}${old > price ? `<s>${esc(money(old))}</s>` : ''}</span>`}
          ${discount ? `<span class="discount-pill">-${discount}%</span>` : ''}
        </div>
        ${hasFree && price > 0 ? `<div class="savings-line"><svg class="ic" style="width:.9em;height:.9em"><use href="#i-gift"/></svg>${esc(t('freeTrialPill'))} • 0 ${esc(currencySymbol())}</div>` : ''}
        ${monthly ? `<div class="savings-line" style="color:var(--muted)">${esc(t('monthlyEq', { x: moneyExact(monthly) }))}</div>` : ''}
        <div class="product-cta">${cta}</div>
      </div>
    </div>
  </article>`;
}

function renderProducts() {
  const holder = $('#products-grid');
  if (!holder) return;
  const list = filteredProducts();
  if (!list.length) {
    holder.innerHTML = `<div class="empty-state">
      <svg class="ic"><use href="#i-bag"/></svg>
      <b>${esc(state.queryWishlist ? t('emptyWishlist') : t('emptyProducts'))}</b>
      <span class="tiny">${esc(state.search ? '“' + state.search + '”' : '')}</span>
      <button class="btn ghost sm" type="button" data-action="reset-filter">${esc(t('all'))}</button>
    </div>`;
    return;
  }
  holder.innerHTML = list.map(productCard).join('');
  bindTilt(holder);
  bindMagnetic(holder);
  initReveal();
}

/* ============================ cart ============================ */
function cartItemHTML(entry) {
  const { p, v, qty, key } = entry;
  const free = num(v.price) <= 0;
  return `<div class="cart-item" data-key="${esc(key)}">
    <div class="thumb">${safeImg(p) ? `<img src="${esc(safeImg(p))}" alt="">` : `<img src="${productThumb(p, pick(v.label))}" alt="">`}</div>
    <div>
      <b>${esc(pick(p.name))}</b>
      ${variantsOf(p).length > 1 ? `<small class="tiny muted">${esc(pick(v.label))}</small>` : ''}
      <div class="qty-sm">
        <button type="button" data-action="dec" aria-label="ناقص"><svg class="ic" style="width:.75em;height:.75em"><use href="#i-${qty > 1 ? 'minus' : 'x'}"/></svg></button>
        <b>${qty}</b>
        <button type="button" data-action="inc" aria-label="زائد"><svg class="ic" style="width:.75em;height:.75em"><use href="#i-plus"/></svg></button>
      </div>
    </div>
    <div style="text-align:end">
      ${free ? `<span class="ci-free">${esc(t('free'))}</span>` : `<span class="ci-price">${esc(money(num(v.price) * qty))}</span>`}
      <button type="button" data-action="remove" class="close-btn" style="width:26px;height:26px;margin-top:6px;margin-inline-start:auto" aria-label="${esc(t('remove'))}"><svg class="ic" style="width:.85em;height:.85em"><use href="#i-trash"/></svg></button>
    </div>
  </div>`;
}

function renderCart() {
  renderCartCounts();
  const body = $('#cart-body');
  const foot = $('#cart-foot');
  if (!body || !foot) return;
  const entries = cartEntries();
  if (!entries.length) {
    body.innerHTML = `<div class="empty-state">
      <svg class="ic"><use href="#i-cart"/></svg>
      <b>${esc(t('cartEmpty'))}</b>
      <button class="btn ghost sm" type="button" data-action="go-shop">${esc(t('shopNow'))}</button>
    </div>`;
    foot.innerHTML = '';
    return;
  }
  const sub = cartSubtotal();
  const disc = promoDiscount();
  const total = cartTotal();
  const needEmail = cartHasActivation('email');
  const needDevice = cartHasActivation('device');
  const d = state.draft;
  const pmValue = total <= 0 ? 'trial' : (d.payment === 'trial' ? 'bank' : d.payment);

  body.innerHTML = `
    <div style="display:grid;gap:10px">${entries.map(cartItemHTML).join('')}</div>
    <div class="promo-row" style="margin-top:6px">
      <input class="input" id="promo-input" maxlength="24" placeholder="${esc(t('promoPlaceholder'))}" value="${esc(state.promo ? state.promo.code : '')}" aria-label="${esc(t('promoPlaceholder'))}">
      <button class="btn ghost" type="button" data-action="apply-promo">${esc(t('apply'))}</button>
    </div>
    ${state.promo ? `<div class="savings-line"><svg class="ic" style="width:.9em;height:.9em"><use href="#i-tag"/></svg>${esc(t('promoApplied'))} — ${esc(state.promo.code)}</div>` : ''}
    <div class="stack" style="gap:6px">
      <div class="line-row"><span>${esc(t('subtotal'))}</span><span>${esc(money(sub))}</span></div>
      ${disc ? `<div class="line-row discount"><span>${esc(t('discount'))} (${esc(state.promo.code)})</span><span>-${esc(money(disc))}</span></div>` : ''}
      <div class="line-row total"><span>${esc(t('total'))}</span><span>${esc(money(total))}</span></div>
      ${total <= 0 ? `<div class="savings-line" style="color:var(--success)"><svg class="ic" style="width:.95em;height:.95em"><use href="#i-gift"/></svg>${esc(t('freeSaving'))} — 0 ${esc(currencySymbol())}</div>` : ''}
    </div>
    <div class="checkout-block">
      <h4><svg class="ic"><use href="#i-user"/></svg>${esc(t('checkoutSteps'))}</h4>
      <div class="digital-note"><svg class="ic"><use href="#i-info"/></svg><span>${esc(t('digitalOnly'))}</span></div>
      <div class="field-mini">
        <label for="cf-name">${esc(t('name'))}</label>
        <input id="cf-name" data-field="name" autocomplete="name" value="${esc(d.name)}" placeholder="${esc(t('name'))}">
      </div>
      <div class="field-mini">
        <label for="cf-phone">${esc(t('phone'))}</label>
        <input id="cf-phone" data-field="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(d.phone)}" placeholder="05XXXXXXXX" dir="ltr">
      </div>
      <div class="field-mini">
        <label for="cf-payment">${esc(t('paymentMethod'))}</label>
        ${total <= 0
          ? `<select id="cf-payment" data-field="payment"><option value="trial" selected>${esc(t('payTrial'))}</option></select>`
          : `<select id="cf-payment" data-field="payment">
              <option value="bank" selected>${esc(t('payBank'))}</option>
            </select>`}
        <span class="checkout-hint">${esc(t('payNote'))}</span>
      </div>
      <label class="gift-toggle"><input type="checkbox" id="cf-gift" data-field="gift" ${d.gift ? 'checked' : ''}>${esc(t('giftToggle'))}</label>
      ${d.gift ? `<div class="field-mini"><label for="cf-gift-name">${esc(t('giftName'))}</label><input id="cf-gift-name" data-field="giftName" value="${esc(d.giftName)}" maxlength="60"></div>` : ''}
      <div class="field-mini">
        <label for="cf-note">${esc(t('orderNote'))}</label>
        <textarea id="cf-note" data-field="note" maxlength="400" placeholder="${esc(t('activationNote'))}">${esc(d.note)}</textarea>
      </div>
    </div>`;

  foot.innerHTML = `
    <div class="line-row total"><span>${esc(t('total'))}</span><span>${esc(money(total))}</span></div>
    <button class="btn wa block" type="button" data-action="place-order">
      <svg class="ic"><use href="#i-wa"/></svg>
      <span>${esc(t('placeOrder'))}</span>
      <span class="mono">${esc(money(total))}</span>
    </button>
    <span class="currency-note">${esc(t('payNote'))}</span>`;
  renderCartCounts();
}

function renderCartCounts() {
  const count = cartCount();
  ['#cart-count', '#mob-cart-count'].forEach(sel => { const el = $(sel); if (el) el.textContent = String(count); });
  const wish = $('#wish-count');
  if (wish) wish.textContent = String(state.wishlist.length);
}

function addToCart(p, v, qty = 1, sourceEl) {
  if (!p || isSoldOut(p) || !isVariantAvailable(p, v)) { toast(t('outOfStock') || t('soldOut'), 'error'); return false; }
  const key = variantsOf(p).length > 1 ? `${p.id}|${v.id}` : p.id;
  const stockLimit = v.stock !== '' && v.stock != null ? Math.max(0, num(v.stock)) : 9;
  const max = Math.min(9, stockLimit);
  if (max <= 0) { toast(t('maxReached'), 'error'); return false; }
  const current = state.cart[key] || 0;
  if (current >= max) { toast(t('maxReached'), 'error'); return false; }
  const n = Math.min(qty, max - current);
  state.cart[key] = current + n;
  saveCart();
  renderCart();
  renderCartCounts();
  const btn = $('#cart-btn');
  btn?.classList.add('added');
  setTimeout(() => btn?.classList.remove('added'), 800);
  toast(t('addedToCart'), 'success');
  if (sourceEl) flyToCart(sourceEl, productThumb(p, pick(v.label)));
  return true;
}

function changeQty(key, delta) {
  const parsed = parseKey(key);
  if (!parsed) return;
  const stockLimit = parsed.v.stock !== '' && parsed.v.stock != null ? Math.max(1, num(parsed.v.stock)) : 9;
  const max = Math.min(9, stockLimit);
  const next = Math.max(0, Math.min(max, (state.cart[key] || 0) + delta));
  if (next <= 0) delete state.cart[key];
  else state.cart[key] = next;
  saveCart();
  renderCart();
  renderProducts();
}

function removeItem(key) {
  delete state.cart[key];
  saveCart();
  renderCart();
  renderProducts();
  toast(t('remove'));
}

/* ============================ promos ============================ */
function findPromo(code) {
  const c = String(code || '').trim().toUpperCase();
  if (!c) return null;
  return (state.data.promos || []).find(p => String(p.code || '').toUpperCase() === c && p.active !== false && (num(p.uses) < (num(p.maxUses) || Infinity)));
}
function applyPromo(code) {
  const promo = findPromo(code);
  if (!promo) { toast(t('promoInvalid'), 'error'); return; }
  if (cartSubtotal() < num(promo.min)) { toast(t('promoMin'), 'error'); return; }
  state.promo = promo;
  toast(`${t('promoApplied')} — ${promo.code}`, 'success');
  renderCart();
}

/* ============================ orders ============================ */
function draftFromForm() {
  const body = $('#cart-body');
  if (!body) return;
  $$('[data-field]', body).forEach(el => {
    const key = el.dataset.field;
    if (el.type === 'checkbox') state.draft[key] = el.checked;
    else state.draft[key] = el.value;
  });
}

function buildOrder() {
  const entries = cartEntries();
  const sub = cartSubtotal();
  const disc = promoDiscount();
  const total = cartTotal();
  const items = entries.map(e => ({
    productId: e.p.id,
    name: pick(e.p.name),
    variant: pick(e.v.label),
    price: num(e.v.price),
    qty: e.qty,
    free: num(e.v.price) <= 0
  }));
  const id = StorageService.orderId();
  return {
    id, ts: Date.now(),
    name: state.draft.name.trim(),
    phone: state.draft.phone.trim(),
    email: state.draft.email.trim(),
    device: state.draft.device.trim(),
    note: state.draft.note.trim(),
    payment: total <= 0 ? 'trial' : state.draft.payment,
    gift: !!state.draft.gift,
    giftName: state.draft.gift ? state.draft.giftName.trim() : '',
    promo: state.promo ? state.promo.code : '',
    discount: disc,
    subtotal: sub,
    total,
    currency: 'SAR',
    items,
    status: 'new',
    lang: state.lang
  };
}

function receiptText(order) {
  const paymentLabel = {
    trial: t('payTrial'), bank: t('payBank'), stc: t('payStc'), apple: t('payApple')
  }[order.payment] || order.payment;
  const lines = [];
  lines.push(state.lang === 'ar' ? '🛍️ طلب جديد من معصوب ستور' : '🛍️ New order from MASOUB STORE');
  lines.push(`${state.lang === 'ar' ? '🧾 رقم الطلب' : '🧾 Order ID'}: #${order.id}`);
  lines.push(`${state.lang === 'ar' ? '📅 التاريخ' : '📅 Date'}: ${formatDate(order.ts)}`);
  lines.push(`${state.lang === 'ar' ? '👤 الاسم' : '👤 Name'}: ${order.name}`);
  if (order.phone) lines.push(`${state.lang === 'ar' ? '📱 الجوال' : '📱 Phone'}: ${order.phone}`);
  lines.push('——————————————');
  order.items.forEach(i => {
    lines.push(`• ${i.name}${i.variant ? ' — ' + i.variant : ''}`);
    lines.push(`   ${i.qty} × ${i.free ? (state.lang === 'ar' ? 'مجاني 0 ر.س' : 'FREE 0 SAR') : i.price + ' SAR'}${i.qty > 1 && !i.free ? ' = ' + i.price * i.qty + ' SAR' : ''}`);
  });
  lines.push('——————————————');
  if (order.email) lines.push(`${state.lang === 'ar' ? '📧 بريد التفعيل' : '📧 Activation email'}: ${order.email}`);
  if (order.device) lines.push(`${state.lang === 'ar' ? '📺 الجهاز/التطبيق' : '📺 Device/App'}: ${order.device}`);
  if (order.gift) lines.push(`${state.lang === 'ar' ? '🎁 هدية لـ' : '🎁 Gift to'}: ${order.giftName}`);
  lines.push(`${state.lang === 'ar' ? '💳 الدفع' : '💳 Payment'}: ${paymentLabel}`);
  if (order.promo) lines.push(`${state.lang === 'ar' ? '🎟️ كود' : '🎟️ Promo'}: ${order.promo} (-${order.discount} SAR)`);
  lines.push(`${state.lang === 'ar' ? '💰 المجموع' : '💰 Subtotal'}: ${order.subtotal} SAR`);
  if (order.discount) lines.push(`${state.lang === 'ar' ? '➖ الخصم' : '➖ Discount'}: -${order.discount} SAR`);
  lines.push(`${state.lang === 'ar' ? '✅ الإجمالي' : '✅ Total'}: ${order.total <= 0 ? (state.lang === 'ar' ? 'مجاني 0 ر.س' : 'FREE 0 SAR') : order.total + ' SAR'}`);
  if (order.note) lines.push(`${state.lang === 'ar' ? '📝 ملاحظات' : '📝 Notes'}: ${order.note}`);
  lines.push('——————————————');
  lines.push('https://masoubstore.netlify.app/');
  return lines.join('\n');
}

function placeOrder() {
  draftFromForm();
  const entries = cartEntries();
  if (!entries.length) { toast(t('cartEmpty'), 'error'); return; }
  if (!state.draft.name.trim()) { toast(t('required') + ' — ' + t('name'), 'error'); $('#cf-name')?.focus(); return; }
  if (cartHasActivation('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(state.draft.email.trim())) {
    toast(t('required') + ' — ' + t('activationEmail'), 'error'); $('#cf-email')?.focus(); return;
  }
  if (cartHasActivation('device') && state.draft.device.trim().length < 2) {
    toast(t('required') + ' — ' + t('activationDevice'), 'error'); $('#cf-device')?.focus(); return;
  }
  if (state.draft.gift && !state.draft.giftName.trim()) {
    toast(t('required') + ' — ' + t('giftName'), 'error'); $('#cf-gift-name')?.focus(); return;
  }
  const order = buildOrder();
  StorageService.addOrder(order);
  if (state.promo) {
    const promos = state.data.promos.map(p => p.code === state.promo.code ? { ...p, uses: num(p.uses) + 1 } : p);
    StorageService.savePromos(promos);
    state.data.promos = promos;
  }
  state.lastOrder = order;
  state.cart = {};
  saveCart();
  state.promo = null;
  const text = receiptText(order);
  const url = waLink(text);
  showOrderSuccess(order, text, url);
  setTimeout(() => confettiBurst({ x: window.innerWidth / 2, y: window.innerHeight * 0.35 }), 180);
  renderCartCounts();
  try {
    const win = window.open(url, '_blank', 'noopener');
    if (!win) console.warn('WhatsApp popup was blocked');
  } catch { /* link available in UI */ }
}

function showOrderSuccess(order, text, url) {
  const view = $('#cart-view');
  const success = $('#order-success');
  if (!view || !success) return;
  view.style.display = 'none';
  success.classList.add('on');
  success.innerHTML = `
    <div class="success-icon"><svg class="ic"><use href="#i-check"/></svg></div>
    <h3>${esc(t('orderReady'))}</h3>
    <p>${esc(t('orderReadySub'))}</p>
    <div class="receipt-head">
      <span class="order-id">#${esc(order.id)}</span>
      <span class="status-pill new">${esc(t('statusNew'))}</span>
    </div>
    <div class="receipt" dir="auto">${esc(text)}</div>
    <div class="btn-row">
      <a class="btn wa" href="${esc(url)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg>${esc(t('openWhatsApp'))}</a>
      <button class="btn ghost" type="button" data-action="copy-order"><svg class="ic"><use href="#i-copy"/></svg>${esc(t('copyOrder'))}</button>
    </div>
    <button class="btn ghost" type="button" data-action="new-order" style="margin-top:2px">${esc(t('newOrder'))}</button>
    <p class="tiny muted" style="text-align:center">${esc(t('waFallback'))}</p>`;
  success.dataset.receipt = text;
}

function resetOrderView() {
  const view = $('#cart-view');
  const success = $('#order-success');
  if (view) view.style.display = 'flex';
  if (success) { success.classList.remove('on'); success.innerHTML = ''; }
  state.draft = { name: '', phone: '', email: '', device: '', note: '', payment: 'bank', gift: false, giftName: '' };
  state.lastOrder = null;
  renderCart();
}

/* ============================ drawers & modals ============================ */
function syncScrollLock() {
  const open = $$('.drawer.on, .modal.on').length > 0 || document.documentElement.classList.contains('splash-on');
  document.body.classList.toggle('no-scroll', open);
}
function openDrawer(id) {
  closeAll();
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('on');
  el.setAttribute('aria-hidden', 'false');
  $('#overlay')?.classList.add('on');
  syncScrollLock();
}
function closeAll() {
  $$('.drawer.on').forEach(d => { d.classList.remove('on'); d.setAttribute('aria-hidden', 'true'); });
  $$('.modal.on').forEach(m => { m.classList.remove('on'); m.setAttribute('aria-hidden', 'true'); });
  $('#overlay')?.classList.remove('on');
  syncScrollLock();
}
function openCart() {
  if (!$('#order-success').classList.contains('on')) renderCart();
  openDrawer('cart-drawer');
}
function openOrders() {
  renderOrdersDrawer();
  openDrawer('orders-drawer');
}

function renderOrdersDrawer() {
  const holder = $('#orders-body');
  if (!holder) return;
  const orders = (StorageService.getOrders() || []).slice(0, 60);
  if (!orders.length) {
    holder.innerHTML = `<div class="empty-state"><svg class="ic"><use href="#i-orders"/></svg><b>${esc(t('noOrders'))}</b><button class="btn ghost sm" type="button" data-action="go-shop">${esc(t('shopNow'))}</button></div>`;
    return;
  }
  holder.innerHTML = orders.map(o => {
    const statusKey = o.status === 'processing' ? 'statusProcessing' : o.status === 'completed' ? 'statusCompleted' : o.status === 'cancelled' ? 'statusCancelled' : 'statusNew';
    return `<div class="order-card">
      <div class="oc-head">
        <span class="order-id">#${esc(o.id)}</span>
        <span class="status-pill ${esc(o.status || 'new')}">${esc(t(statusKey))}</span>
      </div>
      <div class="spread"><small>${esc(formatDate(o.ts))}</small><span class="oc-total">${esc(money(o.total))}</span></div>
      <small>${esc((o.items || []).map(i => i.name).join(' • '))}</small>
      <div class="btn-row" style="margin-top:4px">
        <button class="btn ghost xs" type="button" data-action="copy-saved-order" data-id="${esc(o.id)}"><svg class="ic"><use href="#i-copy"/></svg>${esc(t('copy'))}</button>
        <a class="btn wa xs" href="${esc(waLink(state.lang === 'ar' ? `السلام عليكم، استفسار بخصوص الطلب #${o.id}` : `Hello, inquiry about order #${o.id}`))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg>${esc(t('support'))}</a>
      </div>
    </div>`;
  }).join('');
}

/* ============================ product modal ============================ */
function openProduct(id) {
  const p = products().find(x => x.id === id);
  if (!p) return;
  state.activeProduct = p;
  state.activeVariant = defaultVariant(p);
  state.qty = 1;
  renderProductModal(p, state.activeVariant);
  const modal = $('#product-modal');
  modal.classList.add('on');
  modal.setAttribute('aria-hidden', 'false');
  $('#overlay')?.classList.add('on');
  syncScrollLock();
}

function renderProductModal(p, variantId) {
  const modal = $('#product-modal');
  if (!modal) return;
  const sold = isSoldOut(p);
  const variants = variantsOf(p);
  const v = variants.find(x => x.id === variantId) || defaultVariant(p);
  const vAvailable = isVariantAvailable(p, v);
  const bestId = bestVariantId(p);
  const monthly = v ? monthlyOf(v) : 0;
  const saving = v && num(v.old) > num(v.price) && num(v.price) > 0 ? num(v.old) - num(v.price) : 0;
  const disc = v ? discountPct(v) : 0;
  const badges = badgeList(p, v);
  const feats = Array.isArray(p.features) ? p.features : [];
  const featureList = state.lang === 'ar' ? (p.features?.ar || p.features || []) : (p.features?.en || p.features || []);
  const img = safeImg(p) || productThumb(p, p.art === 'tiktok' ? v : undefined);
  const qtyMax = v && v.stock !== '' && v.stock != null ? Math.max(1, num(v.stock)) : 9;

  const compareVariants = variants.slice(0, 6);
  const compare = compareVariants.length > 1 ? `
    <div>
      <h4 style="font-size:.86rem;margin-bottom:7px;display:flex;align-items:center;gap:6px"><svg class="ic" style="width:1em;height:1em;color:var(--brand-gold)"><use href="#i-grid"/></svg>${esc(t('compare'))}</h4>
      <div class="compare-wrap"><table class="compare-table">
        <thead><tr><th></th>${compareVariants.map(x => `<th class="${x.id === bestId ? 'best' : ''}">${esc(pick(x.label))}${x.id === bestId ? ' ★' : ''}</th>`).join('')}</tr></thead>
        <tbody>
          <tr><td>${esc(t('price'))}</td>${compareVariants.map(x => `<td class="${x.id === bestId ? 'best' : ''}">${esc(num(x.price) === 0 ? t('free') : money(x.price))}</td>`).join('')}</tr>
          <tr><td>${esc(t('perMonth'))}</td>${compareVariants.map(x => `<td>${esc(monthlyOf(x) ? moneyExact(monthlyOf(x)) : '—')}</td>`).join('')}</tr>
          <tr><td>${esc(t('save'))}</td>${compareVariants.map(x => `<td>${esc(num(x.old) > num(x.price) && num(x.price) > 0 ? money(num(x.old) - num(x.price)) : '—')}</td>`).join('')}</tr>
          <tr><td>${esc(t('off'))}</td>${compareVariants.map(x => `<td>${discountPct(x) ? discountPct(x) + '%' : '—'}</td>`).join('')}</tr>
          <tr><td>${esc(t('available'))}</td>${compareVariants.map(x => `<td>${isVariantAvailable(p, x) ? '✓' : '✕'}</td>`).join('')}</tr>
        </tbody>
      </table></div>
    </div>` : '';

  modal.innerHTML = `
    <button class="close-btn modal-close" type="button" data-close-modal aria-label="${esc(t('close'))}"><svg class="ic"><use href="#i-x"/></svg></button>
    <div class="pd-media">
      <img src="${img}" alt="${esc(pick(p.name))}" width="800" height="450">
      <div class="product-badges" style="inset-block-start:14px">${badges.map(badgeHTML).join('')}</div>
      ${sold ? `<div class="sold-stamp"><span>${esc(state.lang === 'ar' ? 'نفذت الكمية' : 'SOLD OUT')}</span></div>` : ''}
    </div>
    <div class="pd-content">
      <div class="pd-head">
        <div>
          <span class="product-cat">${esc(categoryName(p.cat))}</span>
          <h2 class="pd-title">${esc(pick(p.name))}</h2>
        </div>
        <button class="wish-btn${state.wishlist.includes(p.id) ? ' on' : ''}" type="button" data-wish="${esc(p.id)}" aria-label="${esc(t('wishlist'))}" style="position:static;inset:auto;flex:none">
          <svg class="ic"><use href="#i-heart"/></svg>
        </button>
      </div>
      <div class="pd-meta">
        <span><svg class="ic"><use href="#i-bolt"/></svg>${esc(t('instantDelivery'))}</span>
        <span><svg class="ic"><use href="#i-shield"/></svg>${esc(t('goldWarranty'))}</span>
        <span><svg class="ic"><use href="#i-head"/></svg>${esc(t('liveSupport'))}</span>
        ${p.rating ? `<span>★ ${esc(String(p.rating))}</span>` : ''}
        ${p.sold ? `<span>${esc(formatNumber(p.sold))}+ ${esc(state.lang === 'ar' ? 'طلب' : 'orders')}</span>` : ''}
      </div>
      ${pick(p.desc) ? `<p class="pd-desc">${esc(pick(p.desc))}</p>` : ''}
      ${featureList.length ? `<ul class="pd-features">${featureList.map(f => `<li><svg class="ic"><use href="#i-check2"/></svg><span>${esc(f)}</span></li>`).join('')}</ul>` : ''}

      <div>
        <h4 style="font-size:.86rem;margin-bottom:7px;display:flex;align-items:center;gap:6px"><svg class="ic" style="width:1em;height:1em;color:var(--brand-gold)"><use href="#i-tag"/></svg>${esc(t('packages'))}</h4>
        <div class="pkg-list" role="radiogroup" aria-label="${esc(t('packages'))}">
          ${variants.map(x => {
            const avail = isVariantAvailable(p, x);
            const isFree = num(x.price) === 0;
            const xDisc = discountPct(x);
            const xMonthly = monthlyOf(x);
            const xSave = num(x.old) > num(x.price) && num(x.price) > 0 ? num(x.old) - num(x.price) : 0;
            return `<button class="pkg${x.id === v?.id ? ' on' : ''}${avail ? '' : ' off'}" type="button" data-pkg="${esc(x.id)}" ${avail ? '' : 'disabled'} role="radio" aria-checked="${x.id === v?.id}">
              <i class="radio"></i>
              <span class="pkg-info">
                <span class="pkg-name">${esc(pick(x.label))}${x.id === bestId ? `<span class="mini-badge" style="background:var(--brand-gold);color:#241a00">${esc(t('bestValue'))}</span>` : ''}${(x.badges || []).map(pkgBadgeHTML).join('')}</span>
                <span class="pkg-sub">${avail ? `${esc(t('instantDelivery'))} • ${esc(t('goldWarranty'))}` : esc(t('soldOut'))}</span>
              </span>
              <span class="pkg-price">
                <b class="${isFree ? 'free' : ''}">${esc(isFree ? `${t('free')} · 0 ${currencySymbol()}` : money(x.price))}</b>
                ${xSave ? `<s>${esc(money(x.old))}</s>` : ''}
                ${xDisc ? `<small>${esc(t('save'))} ${esc(money(xSave))} (${xDisc}%)</small>` : ''}
                ${xMonthly ? `<small>${esc(t('monthlyEq', { x: moneyExact(xMonthly) }))}</small>` : ''}
              </span>
            </button>`;
          }).join('')}
        </div>
      </div>

      ${saving ? `<div class="savings-banner"><svg class="ic"><use href="#i-tag"/></svg><span>${esc(t('save'))} <b>${esc(money(saving))}</b> (${disc}%)</span></div>` : ''}
      ${v && num(v.price) === 0 ? `<div class="savings-banner"><svg class="ic"><use href="#i-gift"/></svg><span><b>${esc(t('freeTrial'))}</b> — 0 ${esc(currencySymbol())} • ${esc(t('freeSaving'))}</span></div>` : ''}
      ${compare}
    </div>

    <div class="pd-foot">
      ${sold || !vAvailable
        ? `<a class="btn wa" style="flex:1;justify-content:center" href="${esc(waLink(`${state.lang === 'ar' ? 'السلام عليكم، أبغى أستفسر عن توفر' : 'Hello, ask about availability of'} ${pick(p.name)}`))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg>${esc(t('askAvailability'))}</a>`
        : `<div class="qty-control"><button type="button" data-action="qty-plus" aria-label="+">+</button><b>${state.qty}</b><button type="button" data-action="qty-minus" aria-label="−">−</button></div>
           <button class="btn" type="button" data-action="modal-add"><span><svg class="ic"><use href="#i-cart"/></svg> ${esc(t('addToCart'))}</span><span>${esc(num(v.price) === 0 ? t('free') : money(num(v.price) * state.qty))}</span></button>`}
    </div>`;

  const qty = modal.querySelector('.qty-control');
  if (qty) { /* bound through delegation */ }
  syncScrollLock();
}

function modalSelected() {
  const p = state.activeProduct;
  if (!p) return null;
  const variants = variantsOf(p);
  return variants.find(x => x.id === state.activeVariant) || defaultVariant(p);
}

/* ============================ wishlist / filters ============================ */
function toggleWish(id) {
  if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter(x => x !== id);
  else state.wishlist = [...state.wishlist, id];
  saveWishlist();
  renderCartCounts();
  renderProducts();
  if (state.activeProduct) renderProductModal(state.activeProduct, state.activeVariant);
  if (state.queryWishlist) renderProducts();
}
function showWishlist() {
  state.queryWishlist = true;
  state.view = 'all';
  renderCategories();
  renderProducts();
  $('#shop')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  toast(t('wishlist'));
}

/* ============================ share ============================ */
function openShare() {
  const url = location.href.split('?')[0].split('#')[0];
  const qr = $('#share-qr');
  if (qr) qr.innerHTML = qrSVG(url, { width: 200 }) || `<div class="tiny muted">QR unavailable</div>`;
  const link = $('#share-link');
  if (link) link.value = url;
  const grid = $('#share-grid');
  if (grid) {
    const text = encodeURIComponent(`${pick(settings().name)} — ${pick(settings().tagline)}`);
    grid.innerHTML = `
      <a href="https://wa.me/?text=${text}%20${encodeURIComponent(url)}" target="_blank" rel="noopener"><svg class="ic" style="color:#25d366"><use href="#i-wa"/></svg>WhatsApp</a>
      <a href="https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(url)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-xx"/></svg>X</a>
      <a href="https://www.snapchat.com/scan?attachmentUrl=${encodeURIComponent(url)}" target="_blank" rel="noopener"><svg class="ic" style="color:#f2c14e"><use href="#i-sc"/></svg>Snapchat</a>
      <button type="button" data-action="native-share"><svg class="ic"><use href="#i-share"/></svg>${esc(t('share'))}</button>`;
  }
  const modal = $('#share-modal');
  modal.classList.add('on');
  modal.setAttribute('aria-hidden', 'false');
  $('#overlay')?.classList.add('on');
  syncScrollLock();
}

/* ============================ reviews / faq ============================ */
function renderReviews() {
  const holder = $('#reviews-grid');
  if (!holder) return;
  holder.innerHTML = (state.data.reviews || []).map(r => {
    const name = pick(r.name) || 'MaSoub';
    return `<article class="review-card reveal">
      <div class="spread"><span class="review-stars">${'★'.repeat(Math.max(1, Math.min(5, num(r.rating) || 5)))}</span><span class="verified"><svg class="ic" style="width:.9em;height:.9em"><use href="#i-check2"/></svg>${esc(t('verifiedReview'))}</span></div>
      <p>“${esc(pick(r.text))}”</p>
      <div class="reviewer"><span class="av">${esc(name.slice(0, 1))}</span><div><b>${esc(name)}</b><small>${esc(r.date || t('goldWarranty'))}</small></div></div>
    </article>`;
  }).join('');
  initReveal();
}
function renderFaqs() {
  const holder = $('#faq-list');
  if (!holder) return;
  holder.innerHTML = (state.data.faqs || []).map((f, i) => `
    <details class="faq-item" ${i === 0 ? 'open' : ''}>
      <summary>${esc(pick(f.q))}<svg class="ic"><use href="#i-chev"/></svg></summary>
      <p>${esc(pick(f.a))}</p>
    </details>`).join('');
}

/* ============================ schema ============================ */
function injectSchema() {
  const holder = $('#dynamic-schema');
  if (!holder) return;
  const base = settings().domain || 'https://masoubstore.netlify.app/';
  const productLd = products().filter(p => !isSoldOut(p)).map(p => {
    const vs = variantsOf(p);
    const prices = vs.map(v => num(v.price));
    return {
      '@type': 'Product',
      name: pick(p.name),
      description: pick(p.desc).slice(0, 300),
      image: base + 'og-image.png',
      brand: { '@type': 'Brand', name: 'MASOUB STORE' },
      category: categoryName(p.cat),
      offers: {
        '@type': 'AggregateOffer',
        priceCurrency: 'SAR',
        lowPrice: String(Math.min(...prices)),
        highPrice: String(Math.max(...prices)),
        offerCount: vs.length,
        availability: 'https://schema.org/InStock'
      }
    };
  });
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: state.lang === 'ar' ? 'الرئيسية' : 'Home', item: base },
      { '@type': 'ListItem', position: 2, name: state.lang === 'ar' ? 'المنتجات' : 'Products', item: base + '#shop' }
    ]
  };
  /* FAQPage is emitted statically in index.html so crawlers see it without JS. */
  holder.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [{ '@type': 'ItemList', itemListElement: productLd.map((p, i) => ({ '@type': 'ListItem', position: i + 1, item: p })) }, breadcrumb]
  });
}

/* ============================ all renders ============================ */
function renderAll() {
  renderChrome();
  renderCategories();
  renderProducts();
  renderReviews();
  renderFaqs();
  renderCart();
  renderCartCounts();
  renderOrdersDrawer();
  injectSchema();
}

/* ============================ PWA ============================ */
let deferredPrompt = null;
function initPwa() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW registration failed', err));
    });
  }
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.createElement('button');
    btn.className = 'btn ghost sm pwa-install show';
    btn.innerHTML = `<svg class="ic"><use href="#i-download"/></svg><span>${esc(t('installPwa'))}</span>`;
    btn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      btn.remove();
    });
    $('#support .btn-row')?.appendChild(btn);
  });
}

/* ============================ events ============================ */
function bindEvents() {
  $('#lang-ar')?.addEventListener('click', () => applyLanguage('ar'));
  $('#lang-en')?.addEventListener('click', () => applyLanguage('en'));
  $$('[data-set-lang]').forEach(btn => btn.addEventListener('click', () => applyLanguage(btn.dataset.setLang)));
  $$('[data-currency]').forEach(btn => btn.addEventListener('click', () => applyCurrency(btn.dataset.currency)));
  $('#theme-btn')?.addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
  $('#cart-btn')?.addEventListener('click', openCart);
  $('#mob-cart')?.addEventListener('click', openCart);
  $('#orders-btn')?.addEventListener('click', openOrders);
  $('#mob-orders')?.addEventListener('click', openOrders);
  $('#footer-orders')?.addEventListener('click', openOrders);
  $('#wish-btn')?.addEventListener('click', showWishlist);
  $('#mob-wish')?.addEventListener('click', showWishlist);
  $('#footer-intro')?.addEventListener('click', () => openIntro(true));
  $('#overlay')?.addEventListener('click', closeAll);
  $$('[data-close-drawer]').forEach(b => b.addEventListener('click', closeAll));
  $$('[data-close-modal]').forEach(b => b.addEventListener('click', closeAll));
  $$('[data-open-share]').forEach(b => b.addEventListener('click', openShare));
  $('#copy-link')?.addEventListener('click', async () => {
    const ok = await copyText($('#share-link')?.value || location.href);
    toast(ok ? t('linkCopied') : t('copied'), ok ? 'success' : 'error');
  });

  // search
  const search = $('#search-input');
  search?.addEventListener('input', () => {
    state.search = search.value;
    $('#search-clear').hidden = !search.value;
    renderProducts();
  });
  $('#search-clear')?.addEventListener('click', () => {
    if (!search) return;
    search.value = '';
    state.search = '';
    $('#search-clear').hidden = true;
    renderProducts();
    search.focus();
  });
  $('#sort-select')?.addEventListener('change', ev => { state.sort = ev.target.value; renderProducts(); });

  // category chips
  $('#category-chips')?.addEventListener('click', ev => {
    const chip = ev.target.closest('[data-cat]');
    if (!chip) return;
    state.view = chip.dataset.cat;
    state.queryWishlist = false;
    renderCategories();
    renderProducts();
  });

  // products grid delegation
  $('#products-grid')?.addEventListener('click', ev => {
    const actionEl = ev.target.closest('[data-action]');
    const card = ev.target.closest('[data-card]');
    if (!card) return;
    const p = products().find(x => x.id === card.dataset.card);
    if (!p) return;
    if (actionEl) {
      const action = actionEl.dataset.action;
      if (action === 'wish') { ev.preventDefault(); toggleWish(p.id); return; }
      if (action === 'quick-add') { ev.preventDefault(); addToCart(p, defaultVariant(p), 1, card.querySelector('.product-media')); return; }
      if (action === 'open') { ev.preventDefault(); openProduct(p.id); return; }
      if (action === 'wa-sold') return; // link handles itself
      if (action === 'reset-filter') {
        state.search = ''; state.view = 'all'; state.queryWishlist = false;
        if (search) search.value = '';
        renderCategories(); renderProducts(); return;
      }
    }
    openProduct(p.id);
  });

  // product modal delegation
  $('#product-modal')?.addEventListener('click', ev => {
    if (ev.target.closest('[data-close-modal]')) { closeAll(); return; }
    const pkg = ev.target.closest('[data-pkg]');
    if (pkg && !pkg.disabled) {
      state.activeVariant = pkg.dataset.pkg;
      state.qty = 1;
      renderProductModal(state.activeProduct, state.activeVariant);
      return;
    }
    const wish = ev.target.closest('[data-wish]');
    if (wish) { toggleWish(wish.dataset.wish); return; }
    const action = ev.target.closest('[data-action]')?.dataset.action;
    if (!action) return;
    const v = modalSelected();
    if (action === 'qty-plus') { const max = v && v.stock !== '' && v.stock != null ? Math.min(9, num(v.stock)) : 9; state.qty = Math.min(max, state.qty + 1); if (state.qty === max && max < 9) toast(t('maxReached')); renderProductModal(state.activeProduct, state.activeVariant); }
    if (action === 'qty-minus') { state.qty = Math.max(1, state.qty - 1); renderProductModal(state.activeProduct, state.activeVariant); }
    if (action === 'modal-add') {
      const p = state.activeProduct;
      const source = $('#product-modal .pd-media');
      if (addToCart(p, v, state.qty, source)) { closeAll(); }
    }
  });

  // cart delegation
  $('#cart-body')?.addEventListener('input', ev => {
    const field = ev.target.closest('[data-field]');
    if (!field) return;
    const key = field.dataset.field;
    state.draft[key] = field.type === 'checkbox' ? field.checked : field.value;
    if (key === 'gift') { draftFromForm(); renderCart(); }
  });
  $('#cart-body')?.addEventListener('change', ev => {
    const field = ev.target.closest('[data-field]');
    if (!field) return;
    const key = field.dataset.field;
    state.draft[key] = field.type === 'checkbox' ? field.checked : field.value;
    if (key === 'gift') { draftFromForm(); renderCart(); }
  });
  $('#cart-body')?.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const itemEl = ev.target.closest('.cart-item');
    const key = itemEl?.dataset.key;
    if (action === 'inc' && key) { draftFromForm(); changeQty(key, 1); return; }
    if (action === 'dec' && key) { draftFromForm(); changeQty(key, -1); return; }
    if (action === 'remove' && key) { draftFromForm(); removeItem(key); return; }
    if (action === 'apply-promo') {
      const code = $('#promo-input')?.value;
      draftFromForm();
      applyPromo(code);
      return;
    }
    if (action === 'go-shop') { closeAll(); $('#shop')?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); return; }
    if (action === 'place-order') { placeOrder(); return; }
  });
  $('#cart-foot')?.addEventListener('click', ev => {
    if (ev.target.closest('[data-action="place-order"]')) placeOrder();
  });

  // success delegation
  $('#order-success')?.addEventListener('click', async ev => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'copy-order') {
      const text = $('#order-success')?.dataset.receipt || '';
      const ok = await copyText(text);
      toast(ok ? t('copied') : t('copied'), ok ? 'success' : 'error');
    }
    if (btn.dataset.action === 'new-order') resetOrderView();
  });

  // orders drawer copy
  $('#orders-body')?.addEventListener('click', async ev => {
    const btn = ev.target.closest('[data-action="copy-saved-order"]');
    if (!btn) return;
    const order = (StorageService.getOrders() || []).find(o => o.id === btn.dataset.id);
    if (!order) return;
    const ok = await copyText(receiptText(order));
    toast(ok ? t('copied') : t('copied'), ok ? 'success' : 'error');
  });

  // footer support button handles link; mobile nav scroll active state
  $$('.mobile-bottom-nav a').forEach(a => a.addEventListener('click', () => {
    $$('.mobile-bottom-nav a').forEach(x => x.classList.remove('active'));
    a.classList.add('active');
  }));

  // Escape / overlay
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') closeAll();
  });

  // native share
  document.addEventListener('click', ev => {
    const el = ev.target.closest('[data-action="native-share"]');
    if (!el) return;
    if (navigator.share) {
      navigator.share({ title: pick(settings().name), text: pick(settings().tagline), url: location.href }).catch(() => {});
    } else {
      copyText(location.href).then(ok => toast(ok ? t('linkCopied') : t('copied')));
    }
  });

  // scroll reveal
  initReveal();
}

/* ============================ boot ============================ */
function boot() {
  const prefs = StorageService.getPrefs();
  state.theme = prefs.theme === 'light' ? 'light' : 'dark';
  state.currency = CURRENCIES[prefs.currency] ? prefs.currency : 'SAR';
  setLang('ar');
  applyTheme(state.theme);
  loadCart();

  // render header logo / hero logo
  const hero = $('#hero-logo');
  if (hero) {
    hero.innerHTML = logoSVG('h');
    hero.querySelectorAll('path').forEach((p, i) => p.style.setProperty('--i', i));
    hero.classList.add('play');
  }

  bindEvents();
  applyLanguage(prefs.lang === 'en' ? 'en' : 'ar');
  applyTheme(state.theme);
  initSplash();
  renderAll();
  StorageService.trackView();
  initParticles($('#particle-field'));
  initProgress();
  initPwa();
  renderCartCounts();

  // sync currency UI & selected product after all renders
  $$('[data-currency]').forEach(b => b.classList.toggle('on', b.dataset.currency === state.currency));

  // language query parameter support
  const params = new URLSearchParams(location.search);
  if (params.get('lang') === 'en') applyLanguage('en');
  if (params.get('panel') === 'orders') setTimeout(openOrders, 60);

  // refresh cross-tab changes coming from the admin panel
  window.addEventListener('storage', ev => {
    if (ev.key && ev.key.startsWith('msb2.')) {
      state.data = StorageService.load();
      state.wishlist = StorageService.getWishlist();
      renderAll();
    }
  });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
