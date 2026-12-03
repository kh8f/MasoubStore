/* ==========================================================================
   MaSoub Store — Merchant Admin Control Center
   Salted PIN auth, analytics, product/package management, reordering,
   social preview generator, promos, content and backup.
   ========================================================================== */
import { CURRENCIES } from './data.js';
import { StorageService } from './storage.js';
import { setLang, t, pick, formatDate } from './i18n.js';
import SecurityService from './security.js';
import { artworkDataURI, compressImage } from './artwork.js';
import { toast, copyText } from './effects.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => SecurityService.escapeHTML(v);
const num = v => { const n = Number(v); return Number.isFinite(n) ? n : 0; };
const SAR = n => `${num(n).toLocaleString(state.lang === 'ar' ? 'ar-SA' : 'en-US', { maximumFractionDigits: 2 })} ${state.lang === 'ar' ? 'ر.س' : 'SAR'}`;
const safeImg = url => SecurityService.safeImageUrl(url);

const state = {
  lang: 'ar',
  theme: 'dark',
  data: null,
  tab: 'dashboard',
  orderFilter: 'all',
  editorImage: '',
  locked: false,
  guard: null,
  loginTimer: null,
  ogImage: null
};

const TAB_TITLES = {
  dashboard: 'dashboard', orders: 'orders', products: 'productsTab', categories: 'categoriesTab',
  brand: 'brandTab', promos: 'promosTab', content: 'contentTab', backup: 'backupTab', security: 'securityTab'
};

const ARTWORKS = [
  ['barqtv', 'Barq TV'], ['barqbox', 'Barq BOX'], ['youtube', 'YouTube'], ['gemini', 'Gemini AI'],
  ['tiktok', 'TikTok'], ['aibot', 'MASOUB AI'], ['nfc', 'NFC'], ['default', 'Generic']
];

const BADGE_PRESETS = [
  ['trialBadge', '#25d366'], ['bestSellerBadge', '#ff0f2b'], ['bestValueBadge', '#f2c14e'],
  ['bestPriceBadge', '#f2c14e'], ['instantBadge', '#25d366'], ['warrantyBadge', '#a8700a']
];

function refreshData() { state.data = StorageService.load(); }

/* ============================ theme / lang ============================ */
function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.classList.toggle('light', state.theme === 'light');
  const moon = $('#admin-theme .moon-ic');
  const sun = $('#admin-theme .sun-ic');
  if (moon) moon.style.display = state.theme === 'light' ? 'none' : 'block';
  if (sun) sun.style.display = state.theme === 'light' ? 'block' : 'none';
  StorageService.savePrefs({ theme: state.theme });
}

function applyAdminLang(lang) {
  state.lang = setLang(lang === 'en' ? 'en' : 'ar');
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.title = `${t('adminTitle')} | MaSoub Store`;
  $$('[data-admin-i18n]').forEach(el => {
    const key = el.dataset.adminI18n;
    if (key) el.textContent = t(key);
  });
  $$('[data-admin-lang]').forEach(b => b.classList.toggle('on', b.dataset.adminLang === state.lang));
  const logTitle = $('#login-title'); if (logTitle) logTitle.textContent = t('loginTitle');
  const logSub = $('#login-sub'); if (logSub) logSub.textContent = t('loginSub');
  const loginBtn = $('#login-btn-label'); if (loginBtn) loginBtn.textContent = t('login');
  const back = $('#back-store-link'); if (back) back.textContent = '← ' + t('backToStore');
  const strip = $('#security-strip-text'); if (strip) strip.textContent = t('securityNote');
  const pin = $('#pin-input'); if (pin) pin.placeholder = '••••••';
  const pageTitle = $('#page-title');
  if (pageTitle) pageTitle.textContent = t(TAB_TITLES[state.tab] || 'dashboard');
  updateLockUI();
  if ($('#admin-app').hidden === false) renderTab();
  StorageService.savePrefs({ lang: state.lang });
}

/* ============================ auth ============================ */
async function initAuth() {
  await SecurityService.initAdminAuth();
  const session = sessionStorage.getItem('msb2.adminSession') === '1';
  if (session) enterAdmin(false);
  else showLogin();
  setInterval(updateLockUI, 1000);
}

function showLogin() {
  $('#login-screen').style.display = 'grid';
  $('#admin-app').hidden = true;
  const input = $('#pin-input');
  if (input) { input.value = ''; setTimeout(() => input.focus(), 120); }
  updateLockUI();
}

function enterAdmin(bindGuard = true) {
  $('#login-screen').style.display = 'none';
  $('#admin-app').hidden = false;
  sessionStorage.setItem('msb2.adminSession', '1');
  refreshData();
  renderAllAdmin();
  if (bindGuard) {
    if (state.guard) state.guard.dispose();
    state.guard = SecurityService.createSessionGuard(() => {
      toast(t('sessionExpired'), 'error');
      lockNow();
    });
  }
}

function lockNow() {
  sessionStorage.removeItem('msb2.adminSession');
  if (state.guard) { state.guard.dispose(); state.guard = null; }
  closeAdminModal();
  showLogin();
}

function updateLockUI() {
  const note = $('#lock-note');
  const submit = $('#login-submit');
  if (!note || !submit) return;
  const lock = SecurityService.getLockState();
  const left = lock.until - Date.now();
  if (left > 0) {
    note.hidden = false;
    note.textContent = t('lockedFor', { x: Math.ceil(left / 1000) + 's' });
    submit.disabled = true;
    const badge = $('#login-error');
    if (badge) badge.hidden = true;
  } else {
    note.hidden = true;
    submit.disabled = false;
  }
}

async function handleLogin(ev) {
  ev.preventDefault();
  const pin = $('#pin-input').value.trim();
  const err = $('#login-error');
  const submit = $('#login-submit');
  if (!/^\d{6}$/.test(pin)) {
    err.hidden = false; err.textContent = t('pinLength'); return;
  }
  submit.disabled = true;
  const result = await SecurityService.verifyPin(pin);
  if (result.ok) {
    err.hidden = true;
    enterAdmin(true);
    toast(t('loginTitle'), 'success');
  } else {
    submit.disabled = false;
    err.hidden = false;
    if (result.locked) {
      err.textContent = t('lockedFor', { x: Math.ceil((result.until - Date.now()) / 1000) + 's' });
      updateLockUI();
    } else if (result.reason === 'format') {
      err.textContent = t('pinLength');
    } else {
      const lock = SecurityService.getLockState();
      const left = 3 - (lock.fails % 3 === 0 ? 3 : lock.fails % 3);
      err.textContent = `${t('wrongPin')} — ${t('attemptsLeft', { x: Math.max(0, left) })}`;
    }
  }
  $('#pin-input').value = '';
}

/* ============================ shell ============================ */
function renderAllAdmin() {
  updateNavCounts();
  renderTab();
}

function updateNavCounts() {
  const orders = StorageService.getOrders();
  const fresh = orders.filter(o => (o.status || 'new') === 'new').length;
  const badge = $('#nav-order-count');
  if (badge) badge.textContent = String(fresh);
}

function setTab(tab) {
  state.tab = tab;
  $$('#sidebar-nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  const title = $('#page-title');
  if (title) title.textContent = t(TAB_TITLES[tab] || 'dashboard');
  $('#admin-sidebar')?.classList.remove('on');
  renderTab();
}

function renderTab() {
  refreshData();
  updateNavCounts();
  const root = $('#admin-main');
  if (!root) return;
  switch (state.tab) {
    case 'orders': root.innerHTML = viewOrders(); break;
    case 'products': root.innerHTML = viewProducts(); break;
    case 'categories': root.innerHTML = viewCategories(); break;
    case 'brand': root.innerHTML = viewBrand(); break;
    case 'promos': root.innerHTML = viewPromos(); break;
    case 'content': root.innerHTML = viewContent(); break;
    case 'backup': root.innerHTML = viewBackup(); break;
    case 'security': root.innerHTML = viewSecurity(); break;
    default: root.innerHTML = viewDashboard();
  }
  if (state.tab === 'brand') initOgCanvas();
  if (state.tab === 'products') initProductDrag();
  if (state.tab === 'categories') initCategoryDrag();
}

/* ============================ dashboard ============================ */
function viewDashboard() {
  const stats = StorageService.getStats();
  const orders = StorageService.getOrders();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const todayOrders = orders.filter(o => num(o.ts) >= today.getTime());
  const newCount = orders.filter(o => (o.status || 'new') === 'new').length;
  const completed = orders.filter(o => o.status === 'completed').length;
  const avg = stats.conversions ? num(stats.revenue) / stats.conversions : 0;

  // last 7 days chart
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const end = d.getTime() + 86400000;
    const count = orders.filter(o => num(o.ts) >= d.getTime() && num(o.ts) < end).length;
    days.push({ label: d.toLocaleDateString(state.lang === 'ar' ? 'ar-SA' : 'en-US', { weekday: 'short' }), count });
  }
  const maxDay = Math.max(1, ...days.map(d => d.count));

  const agg = {};
  orders.forEach(o => (o.items || []).forEach(i => {
    const key = i.productId || i.name;
    agg[key] = agg[key] || { name: i.name, qty: 0, revenue: 0 };
    agg[key].qty += num(i.qty);
    agg[key].revenue += num(i.price) * num(i.qty);
  }));
  const top = Object.values(agg).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const lowStock = state.data.products.filter(p => variantsOf(p).some(v => !v.soldOut && v.stock !== '' && num(v.stock) > 0 && num(v.stock) <= 3));

  return `
  <div class="admin-page-head">
    <div><h2>${esc(t('dashboard'))}</h2><p>${esc(t('dashboardSub'))}</p></div>
    <div class="row" style="gap:6px;flex-wrap:wrap">
      <button class="btn sm ghost" type="button" data-action="add-product"><svg class="ic"><use href="#i-plus"/></svg>${esc(t('addProduct'))}</button>
      <a class="btn sm ghost" href="index.html" target="_blank" rel="noopener"><svg class="ic"><use href="#i-eye"/></svg>${esc(t('previewStore'))}</a>
    </div>
  </div>
  <div class="stat-grid">
    ${statCard(t('views'), stats.views, t('allTime'), 'eye')}
    ${statCard(t('conversions'), stats.conversions, `${todayOrders.length} ${t('todaysOrders')}`, 'wa', 'green')}
    ${statCard(t('revenue'), SAR(stats.revenue), t('allTime'), 'chart', 'gold')}
    ${statCard(t('avgOrder'), SAR(avg), t('summary'), 'tag')}
  </div>
  <div class="two-col-layout">
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-orders"/></svg>${esc(t('recentOrders'))}</h3><button class="btn xs ghost" type="button" data-action="tab" data-tab="orders">${esc(t('viewAll'))}</button></div>
      ${orders.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>${esc(t('orderId'))}</th><th>${esc(t('customer'))}</th><th>${esc(t('total'))}</th><th>${esc(t('status'))}</th><th></th></tr></thead><tbody>
        ${orders.slice(0, 5).map(o => `<tr>
          <td class="mono">#${esc(o.id)}</td>
          <td>${esc(o.name || '—')}<br><small class="muted">${esc(formatDate(o.ts))}</small></td>
          <td><b>${esc(SAR(o.total))}</b></td>
          <td>${statusPill(o.status)}</td>
          <td><a class="icon-tiny" href="${esc(orderWaLink(o))}" target="_blank" rel="noopener" title="${esc(t('reply'))}"><svg class="ic"><use href="#i-wa"/></svg></a></td>
        </tr>`).join('')}
      </tbody></table></div>` : `<div class="empty-state"><svg class="ic"><use href="#i-orders"/></svg><b>${esc(t('noOrdersYet'))}</b></div>`}
    </div>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-chart"/></svg>${esc(t('orderPipeline'))}</h3></div>
      <div class="mini-list">
        <div class="ml-item"><span>${esc(t('statusNew'))}</span><b>${newCount}</b></div>
        <div class="ml-item"><span>${esc(t('statusProcessing'))}</span><b>${orders.filter(o => o.status === 'processing').length}</b></div>
        <div class="ml-item"><span>${esc(t('statusCompleted'))}</span><b>${completed}</b></div>
        <div class="ml-item"><span>${esc(t('statusCancelled'))}</span><b>${orders.filter(o => o.status === 'cancelled').length}</b></div>
      </div>
      <div class="panel-title" style="margin-top:16px;margin-bottom:8px"><h3 style="font-size:.86rem">${esc(t('last7'))}</h3></div>
      <div class="chart-bars">
        ${days.map(d => `<div class="chart-row"><span>${esc(d.label)}</span><span class="chart-track"><i class="chart-fill" style="width:${Math.round(d.count / maxDay * 100)}%"></i></span><b>${d.count}</b></div>`).join('')}
      </div>
    </div>
  </div>
  <div class="two-col-layout">
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-star"/></svg>${esc(t('topProducts'))}</h3></div>
      ${top.length ? `<div class="mini-list">${top.map(p => `<div class="ml-item"><span>${esc(p.name)} <small class="muted">×${p.qty}</small></span><b>${esc(SAR(p.revenue))}</b></div>`).join('')}</div>` : `<p class="muted tiny">${esc(t('noSalesYet'))}</p>`}
    </div>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-info"/></svg>${esc(t('quickStats'))}</h3></div>
      <div class="mini-list">
        <div class="ml-item"><span>${esc(t('productsTab'))}</span><b>${state.data.products.length}</b></div>
        <div class="ml-item"><span>${esc(t('categoriesTab'))}</span><b>${state.data.categories.length}</b></div>
        <div class="ml-item"><span>${esc(t('promosTab'))}</span><b>${state.data.promos.length}</b></div>
        <div class="ml-item"><span>${esc(t('lowStock'))}</span><b>${lowStock.length}</b></div>
      </div>
      ${lowStock.length ? `<p class="tiny" style="color:var(--brand-gold);margin-top:10px">${lowStock.map(p => esc(pick(p.name))).join(' • ')}</p>` : ''}
      <div class="status-banner" style="margin-top:12px"><svg class="ic"><use href="#i-shield"/></svg>${esc(t('securityNote'))}</div>
    </div>
  </div>`;
}

function statCard(label, value, sub, icon, cls = '') {
  return `<div class="stat-card ${cls}">
    <div class="sc-top"><span>${esc(label)}</span><svg class="ic"><use href="#i-${icon}"/></svg></div>
    <div class="sc-val">${esc(value)}</div>
    <div class="sc-sub">${esc(sub)}</div>
  </div>`;
}

function statusPill(status) {
  const s = status || 'new';
  const key = s === 'processing' ? 'statusProcessing' : s === 'completed' ? 'statusCompleted' : s === 'cancelled' ? 'statusCancelled' : 'statusNew';
  return `<span class="pill ${esc(s)}">${esc(t(key))}</span>`;
}

function orderWaLink(o) {
  const phone = SecurityService.safeWhatsApp(o.phone || state.data.settings.wa);
  const msg = state.lang === 'ar'
    ? `مرحباً ${o.name || ''}، بخصوص طلبك #${o.id} من معصوب ستور...`
    : `Hello ${o.name || ''}, regarding your order #${o.id} from MASOUB STORE...`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

/* ============================ orders ============================ */
function viewOrders() {
  const all = StorageService.getOrders();
  const counts = {
    all: all.length,
    new: all.filter(o => (o.status || 'new') === 'new').length,
    processing: all.filter(o => o.status === 'processing').length,
    completed: all.filter(o => o.status === 'completed').length,
    cancelled: all.filter(o => o.status === 'cancelled').length
  };
  const filter = state.orderFilter;
  const orders = filter === 'all' ? all : all.filter(o => (o.status || 'new') === filter);
  const chips = [['all', t('all')], ['new', t('statusNew')], ['processing', t('statusProcessing')], ['completed', t('statusCompleted')], ['cancelled', t('statusCancelled')]];
  return `
  <div class="admin-page-head"><div><h2>${esc(t('orders'))}</h2><p>${esc(t('ordersSub'))}</p></div>
    <div class="row" style="gap:6px"><span class="pill new">${counts.new} ${esc(t('statusNew'))}</span><span class="pill completed">${counts.completed} ${esc(t('statusCompleted'))}</span></div>
  </div>
  <div class="panel">
    <div class="panel-title">
      <div class="chip-row" style="max-width:100%">${chips.map(([k, l]) => `<button class="chip${filter === k ? ' on' : ''}" type="button" data-order-filter="${k}">${esc(l)} <span class="n">${counts[k]}</span></button>`).join('')}</div>
      <label class="search-box" style="max-width:260px;min-height:38px"><svg class="ic"><use href="#i-search"/></svg><input type="search" id="order-search" placeholder="${esc(t('searchOrders'))}"></label>
    </div>
    ${orders.length ? `<div class="admin-table-wrap"><table class="admin-table" id="orders-table"><thead><tr>
      <th>${esc(t('orderId'))}</th><th>${esc(t('customer'))}</th><th>${esc(t('items'))}</th><th>${esc(t('total'))}</th><th>${esc(t('payment'))}</th><th>${esc(t('status'))}</th><th>${esc(t('actions'))}</th>
    </tr></thead><tbody>
      ${orders.map(o => `<tr data-order-row data-id="${esc(o.id)}">
        <td><span class="mono">#${esc(o.id)}</span><br><small class="muted">${esc(formatDate(o.ts))}</small></td>
        <td><b>${esc(o.name || '—')}</b><br><small class="muted" dir="ltr">${esc(o.phone || '')}</small></td>
        <td><small>${esc((o.items || []).map(i => `${i.qty}× ${i.name}`).join(' • ')).slice(0, 110)}</small></td>
        <td><b style="color:var(--brand-gold)">${esc(SAR(o.total))}</b>${num(o.total) === 0 ? ` <span class="pill free">${esc(t('free'))}</span>` : ''}</td>
        <td><small>${esc(paymentLabel(o.payment))}</small></td>
        <td><select class="status-select" data-order-status="${esc(o.id)}" aria-label="${esc(t('status'))}">
          ${['new', 'processing', 'completed', 'cancelled'].map(s => `<option value="${s}" ${(o.status || 'new') === s ? 'selected' : ''}>${esc(t(s === 'new' ? 'statusNew' : s === 'processing' ? 'statusProcessing' : s === 'completed' ? 'statusCompleted' : 'statusCancelled'))}</option>`).join('')}
        </select></td>
        <td><div class="row-actions">
          <button class="icon-tiny" type="button" data-action="view-order" data-id="${esc(o.id)}" title="${esc(t('orderDetails'))}"><svg class="ic"><use href="#i-eye"/></svg></button>
          <a class="icon-tiny" href="${esc(orderWaLink(o))}" target="_blank" rel="noopener" title="${esc(t('reply'))}"><svg class="ic"><use href="#i-wa"/></svg></a>
          <button class="icon-tiny danger" type="button" data-action="delete-order" data-id="${esc(o.id)}" title="${esc(t('delete'))}"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div></td>
      </tr>`).join('')}
    </tbody></table></div>` : `<div class="empty-state"><svg class="ic"><use href="#i-orders"/></svg><b>${esc(t('noOrdersYet'))}</b></div>`}
  </div>`;
}

function paymentLabel(p) {
  return p === 'trial' ? t('payTrial') : p === 'stc' ? t('payStc') : p === 'apple' ? t('payApple') : t('payBank');
}

function openOrderDetail(id) {
  const order = StorageService.getOrders().find(o => o.id === id);
  if (!order) { toast(t('orderNotFound'), 'error'); return; }
  const rows = [
    [t('customer'), order.name || '—'],
    [t('phone'), order.phone || '—'],
    [t('date'), formatDate(order.ts)],
    [t('payment'), paymentLabel(order.payment)],
    [t('subtotal'), SAR(order.subtotal)],
    [t('discount'), SAR(order.discount)],
    [t('total'), SAR(order.total)],
    [t('status'), t((order.status || 'new') === 'new' ? 'statusNew' : order.status === 'processing' ? 'statusProcessing' : order.status === 'completed' ? 'statusCompleted' : 'statusCancelled')]
  ];
  const extras = [];
  if (order.email) extras.push([t('activationEmail').replace(' *', ''), order.email]);
  if (order.device) extras.push([t('activationDevice').replace(' *', ''), order.device]);
  if (order.gift) extras.push([t('gift'), order.giftName]);
  if (order.note) extras.push([t('orderNote').replace(' (اختياري)', ''), order.note]);
  if (order.promo) extras.push([t('promoPlaceholder'), order.promo]);
  openAdminModal(`
    <div class="admin-modal-head"><h3><svg class="ic"><use href="#i-orders"/></svg> ${esc(t('orderDetails'))} <span class="mono" style="color:var(--brand-gold)">#${esc(order.id)}</span></h3><button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button></div>
    <div class="admin-modal-body">
      <div class="order-detail-list">
        ${rows.concat(extras).map(([k, v]) => `<div class="od-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
      </div>
      <div class="section-label">${esc(t('items'))}</div>
      <div class="order-detail-list">
        ${(order.items || []).map(i => `<div class="od-row"><span>${esc(i.name)} — ${esc(i.variant)} ×${i.qty}</span><b>${esc(num(i.price) === 0 ? t('free') : SAR(num(i.price) * i.qty))}</b></div>`).join('')}
      </div>
    </div>
    <div class="admin-modal-foot">
      <button class="btn ghost" type="button" data-action="copy-order" data-id="${esc(order.id)}"><svg class="ic"><use href="#i-copy"/></svg>${esc(t('copyOrder'))}</button>
      <a class="btn wa" href="${esc(orderWaLink(order))}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-wa"/></svg>${esc(t('reply'))}</a>
      <button class="btn ghost" type="button" data-close-admin-modal>${esc(t('close'))}</button>
    </div>`);
}

function orderText(order) {
  return [
    `${t('orderId')}: #${order.id}`,
    `${t('customer')}: ${order.name}`,
    order.phone ? `${t('phone')}: ${order.phone}` : '',
    `— ${order.items.map(i => `${i.qty}x ${i.name} (${i.variant})`).join(', ')}`,
    `${t('total')}: ${num(order.total)} SAR`,
    order.email ? `Email: ${order.email}` : '',
    order.device ? `Device: ${order.device}` : '',
    order.note ? `Note: ${order.note}` : ''
  ].filter(Boolean).join('\n');
}

/* ============================ products ============================ */
function variantsOf(p) {
  if (Array.isArray(p.variants) && p.variants.length) return p.variants;
  return [{ id: 'std', label: p.name, price: p.price, old: p.old, stock: '', soldOut: !!p.soldOut, badges: [] }];
}
function priceRange(p) {
  const prices = variantsOf(p).map(v => num(v.price));
  const min = Math.min(...prices), max = Math.max(...prices);
  return min === max ? SAR(min) : `${SAR(min)} – ${SAR(max)}`;
}
function catName(id) {
  const c = state.data.categories.find(x => x.id === id);
  return c ? pick(c.name) : '—';
}

function viewProducts() {
  const products = [...state.data.products].sort((a, b) => (a.order || 0) - (b.order || 0));
  return `
  <div class="admin-page-head">
    <div><h2>${esc(t('productsTab'))}</h2><p>${esc(t('productsSub'))}</p></div>
    <div class="row" style="gap:6px">
      <label class="search-box" style="min-height:38px;max-width:220px"><svg class="ic"><use href="#i-search"/></svg><input type="search" id="admin-product-search" placeholder="${esc(t('search'))}"></label>
      <button class="btn sm" type="button" data-action="add-product"><svg class="ic"><use href="#i-plus"/></svg>${esc(t('addProduct'))}</button>
    </div>
  </div>
  <div class="panel">
    <div class="panel-title"><h3><svg class="ic"><use href="#i-grid"/></svg>${esc(t('customOrder'))}</h3><small>${esc(t('drag'))} • ${products.length} ${esc(t('productsTab'))}</small></div>
    ${products.length ? `<div class="products-admin" id="admin-product-list">
      ${products.map(p => {
        const vs = variantsOf(p);
        const img = p.img ? safeImg(p.img) : artworkDataURI(p.art);
        const hasFree = vs.some(v => num(v.price) === 0);
        return `<div class="admin-product${p.soldOut ? ' is-sold' : ''}" draggable="true" data-pid="${esc(p.id)}">
          <span class="drag-handle" title="${esc(t('drag'))}"><svg class="ic"><use href="#i-grid"/></svg></span>
          <img src="${img}" alt="">
          <div>
            <div class="ap-name">${esc(pick(p.name))} ${p.featured ? `<span class="pill processing">${esc(t('featured'))}</span>` : ''} ${p.soldOut ? `<span class="pill sold">${esc(t('soldOut'))}</span>` : ''} ${hasFree ? `<span class="pill free">${esc(t('freeTrialPill'))}</span>` : ''}</div>
            <div class="ap-meta"><span>${esc(catName(p.cat))}</span><span>${esc(priceRange(p))}</span><span>${vs.length} ${esc(t('packages'))}</span></div>
          </div>
          <div class="ap-actions">
            <button class="icon-tiny" type="button" data-action="pin-product" data-id="${esc(p.id)}" title="${esc(t('pinTop'))}"><svg class="ic"><use href="#i-pin"/></svg></button>
            <button class="icon-tiny" type="button" data-action="up-product" data-id="${esc(p.id)}" title="${esc(t('moveUp'))}"><svg class="ic"><use href="#i-up"/></svg></button>
            <button class="icon-tiny" type="button" data-action="down-product" data-id="${esc(p.id)}" title="${esc(t('moveDown'))}"><svg class="ic"><use href="#i-down"/></svg></button>
            <button class="icon-tiny ${p.soldOut ? 'on' : ''}" type="button" data-action="toggle-sold" data-id="${esc(p.id)}" title="${esc(t('markSoldOut'))}">${p.soldOut ? '⛔' : '✓'}</button>
            <button class="icon-tiny ${p.featured ? 'on' : ''}" type="button" data-action="toggle-featured" data-id="${esc(p.id)}" title="${esc(t('makeFeatured'))}">★</button>
            <button class="icon-tiny" type="button" data-action="edit-product" data-id="${esc(p.id)}" title="${esc(t('edit'))}"><svg class="ic"><use href="#i-edit"/></svg></button>
            <button class="icon-tiny danger" type="button" data-action="delete-product" data-id="${esc(p.id)}" title="${esc(t('delete'))}"><svg class="ic"><use href="#i-trash"/></svg></button>
          </div>
        </div>`;
      }).join('')}
    </div>` : `<div class="empty-state"><svg class="ic"><use href="#i-bag"/></svg><b>${esc(t('noProducts'))}</b><button class="btn sm" type="button" data-action="add-product">${esc(t('addProduct'))}</button></div>`}
  </div>`;
}

function normalizeProductOrder() {
  const list = [...state.data.products].sort((a, b) => (a.order || 0) - (b.order || 0));
  list.forEach((p, i) => { p.order = i + 1; });
  state.data.products = list;
  StorageService.saveProducts(list);
}

function moveProduct(id, dir) {
  const list = [...state.data.products].sort((a, b) => (a.order || 0) - (b.order || 0));
  const idx = list.findIndex(p => p.id === id);
  if (idx === -1) return;
  if (dir === 'top') {
    const [item] = list.splice(idx, 1);
    list.unshift(item);
  } else {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
  }
  list.forEach((p, i) => { p.order = i + 1; });
  state.data.products = list;
  StorageService.saveProducts(list);
  renderTab();
  toast(t('savedOk'), 'success');
}

function toggleSold(id) {
  const p = state.data.products.find(x => x.id === id);
  if (!p) return;
  p.soldOut = !p.soldOut;
  StorageService.saveProducts(state.data.products);
  renderTab();
  toast(`${pick(p.name)} — ${p.soldOut ? t('soldOut') : t('inStock')}`, 'success');
}
function toggleFeatured(id) {
  const p = state.data.products.find(x => x.id === id);
  if (!p) return;
  p.featured = !p.featured;
  StorageService.saveProducts(state.data.products);
  renderTab();
}

function initProductDrag() {
  const list = $('#admin-product-list');
  if (!list) return;
  let dragId = null;
  $$('.admin-product', list).forEach(row => {
    row.addEventListener('dragstart', ev => {
      dragId = row.dataset.pid;
      row.classList.add('dragging');
      ev.dataTransfer.effectAllowed = 'move';
      try { ev.dataTransfer.setData('text/plain', dragId); } catch { /* ignore */ }
    });
    row.addEventListener('dragend', () => { row.classList.remove('dragging'); $$('.drop-target', list).forEach(x => x.classList.remove('drop-target')); });
    row.addEventListener('dragover', ev => { ev.preventDefault(); row.classList.add('drop-target'); });
    row.addEventListener('dragleave', () => row.classList.remove('drop-target'));
    row.addEventListener('drop', ev => {
      ev.preventDefault();
      row.classList.remove('drop-target');
      const source = dragId;
      const target = row.dataset.pid;
      if (!source || !target || source === target) return;
      const arr = [...state.data.products].sort((a, b) => (a.order || 0) - (b.order || 0));
      const from = arr.findIndex(p => p.id === source);
      const to = arr.findIndex(p => p.id === target);
      if (from === -1 || to === -1) return;
      const [item] = arr.splice(from, 1);
      arr.splice(to, 0, item);
      arr.forEach((p, i) => { p.order = i + 1; });
      state.data.products = arr;
      StorageService.saveProducts(arr);
      renderTab();
      toast(t('savedOk'), 'success');
    });
  });
}

/* ---------- product editor ---------- */
function badgeRowHTML(b = {}) {
  const text = b.text || {};
  const color = /^#[0-9a-f]{6}$/i.test(b.color || '') ? b.color : '#ff0f2b';
  return `<div class="badge-row" data-badge-row>
    <input class="bd-ar" placeholder="${esc(t('badgeText'))} (AR)" value="${esc(text.ar || '')}">
    <input class="bd-en" placeholder="${esc(t('badgeText'))} (EN)" value="${esc(text.en || '')}">
    <input class="bd-color" type="color" value="${esc(color)}" title="${esc(t('badgeColor'))}">
    <button class="icon-tiny danger" type="button" data-action="remove-badge"><svg class="ic"><use href="#i-x"/></svg></button>
  </div>`;
}
function packageCardHTML(v = {}) {
  const label = v.label || {};
  const id = v.id || StorageService.uid('v');
  return `<div class="pkg-edit-card" data-pkg-card data-vid="${esc(id)}">
    <div class="pkg-edit-top"><b>${esc(t('packageName'))}</b><label class="switch"><input type="checkbox" class="pk-sold" ${v.soldOut ? 'checked' : ''}>${esc(t('packageSoldOut'))}</label></div>
    <div class="pkg-edit-grid">
      <input class="pk-ar" placeholder="${esc(t('packageName'))} (AR)" value="${esc(label.ar || '')}">
      <input class="pk-en" placeholder="${esc(t('packageName'))} (EN)" value="${esc(label.en || '')}">
      <input class="pk-price" type="number" min="0" step="1" placeholder="${esc(t('price'))}" value="${num(v.price)}">
      <input class="pk-old" type="number" min="0" step="1" placeholder="${esc(t('oldPrice'))}" value="${num(v.old)}">
      <input class="pk-stock" type="number" min="0" step="1" placeholder="${esc(t('stock'))}" value="${v.stock === '' || v.stock == null ? '' : esc(v.stock)}">
    </div>
    <div class="pkg-edit-badges">
      <span class="tiny muted">${esc(t('badges'))}:</span>
      <span data-pkg-badges>${(Array.isArray(v.badges) ? v.badges : []).map(badgeRowHTML).join('')}</span>
      <button class="btn xs ghost" type="button" data-action="add-package-badge">+ ${esc(t('addBadge'))}</button>
      <button class="btn xs ghost" type="button" data-action="remove-package">✕ ${esc(t('remove'))}</button>
    </div>
  </div>`;
}

function openProductEditor(id) {
  const existing = id ? state.data.products.find(p => p.id === id) : null;
  const p = existing ? JSON.parse(JSON.stringify(existing)) : {
    id: StorageService.uid('p'), cat: state.data.categories[0]?.id || '', order: state.data.products.length + 1,
    art: 'default', img: '', name: { ar: '', en: '' }, desc: { ar: '', en: '' }, badges: [],
    soldOut: false, featured: false, activation: 'note', features: { ar: [], en: [] }, rating: 4.9, sold: 0,
    variants: [{ id: StorageService.uid('v'), label: { ar: 'شهر واحد', en: '1 Month' }, price: 0, old: 0, stock: '', soldOut: false, badges: [] }]
  };
  const isNew = !existing;
  const imgValue = p.img || '';
  const imgPreview = imgValue ? safeImg(imgValue) : '';

  openAdminModal(`
    <div class="admin-modal-head">
      <h3><svg class="ic"><use href="#i-${isNew ? 'plus' : 'edit'}"/></svg> ${esc(isNew ? t('newProduct') : t('editProduct'))}</h3>
      <button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button>
    </div>
    <form class="admin-modal-body" id="product-form" data-id="${esc(p.id)}" data-new="${isNew ? '1' : '0'}">
      <div class="form-grid">
        <div class="field"><label>${esc(t('productName'))} — AR</label><input id="pf-name-ar" required value="${esc(p.name?.ar || '')}"></div>
        <div class="field"><label>${esc(t('productName'))} — EN</label><input id="pf-name-en" value="${esc(p.name?.en || '')}"></div>
        <div class="field full"><label>${esc(t('productDesc'))} — AR</label><textarea id="pf-desc-ar" rows="2">${esc(p.desc?.ar || '')}</textarea></div>
        <div class="field full"><label>${esc(t('productDesc'))} — EN</label><textarea id="pf-desc-en" rows="2">${esc(p.desc?.en || '')}</textarea></div>
        <div class="field"><label>${esc(t('category'))}</label><select id="pf-cat">${state.data.categories.map(c => `<option value="${esc(c.id)}" ${p.cat === c.id ? 'selected' : ''}>${esc(pick(c.name))}</option>`).join('')}</select></div>
        <div class="field"><label>${esc(t('activationType'))}</label><select id="pf-activation">
          <option value="email" ${p.activation === 'email' ? 'selected' : ''}>${esc(t('activationEmailOpt'))}</option>
          <option value="device" ${p.activation === 'device' ? 'selected' : ''}>${esc(t('activationDeviceOpt'))}</option>
          <option value="note" ${p.activation === 'note' || !p.activation ? 'selected' : ''}>${esc(t('activationNoteOpt'))}</option>
        </select></div>
      </div>
      <div class="row" style="gap:18px;flex-wrap:wrap">
        <label class="switch"><input type="checkbox" id="pf-featured" ${p.featured ? 'checked' : ''}>${esc(t('makeFeatured'))}</label>
        <label class="switch"><input type="checkbox" id="pf-sold" ${p.soldOut ? 'checked' : ''}>${esc(t('markSoldOut'))}</label>
      </div>

      <div class="section-label"><svg class="ic"><use href="#i-image"/></svg>${esc(t('artwork'))}</div>
      <input type="hidden" id="pf-art" value="${esc(p.art || 'default')}">
      <div class="artwork-picker" id="artwork-picker">
        ${ARTWORKS.map(([k, label]) => `<button class="art-opt${(p.art || 'default') === k ? ' on' : ''}" type="button" data-art="${k}"><img src="${artworkDataURI(k)}" alt=""><span>${esc(label)}</span></button>`).join('')}
      </div>
      <div class="field full">
        <label>${esc(t('imageUrl'))}</label>
        <input id="pf-image-url" dir="ltr" placeholder="https://..." value="${/^https?:/i.test(imgValue) ? esc(imgValue) : ''}">
        <span class="field-hint">${esc(t('imageHint'))}</span>
      </div>
      <input type="hidden" id="pf-image" value="${esc(imgValue)}">
      <div class="upload-preview">
        <img id="pf-image-preview" src="${imgPreview || artworkDataURI(p.art)}" alt="">
        <label class="btn ghost sm file-btn"><svg class="ic"><use href="#i-image"/></svg>${esc(t('uploadImage'))}<input type="file" id="pf-upload" accept="image/*"></label>
        <button class="btn ghost sm" type="button" data-action="clear-image">${esc(t('removeImage'))}</button>
      </div>

      <div class="section-label"><svg class="ic"><use href="#i-star"/></svg>${esc(t('productBadges'))}</div>
      <div class="badge-editor" id="product-badge-rows">${(p.badges || []).map(badgeRowHTML).join('')}</div>
      <div class="row" style="flex-wrap:wrap;gap:5px">
        <button class="btn xs ghost" type="button" data-action="add-product-badge">+ ${esc(t('addBadge'))}</button>
        ${BADGE_PRESETS.map(([key, color]) => `<button class="btn xs ghost" type="button" data-action="preset-badge" data-text="${esc(t(key))}" data-color="${color}">${esc(t(key))}</button>`).join('')}
      </div>

      <div class="section-label"><svg class="ic"><use href="#i-tag"/></svg>${esc(t('packagesEditor'))} <span class="tiny" style="color:var(--success)">${esc(t('freePriceGuard'))}</span></div>
      <div class="pkg-editor" id="pkg-editor">${(p.variants || []).map(packageCardHTML).join('')}</div>
      <div><button class="btn sm ghost" type="button" data-action="add-package">+ ${esc(t('addPackage'))}</button></div>
    </form>
    <div class="admin-modal-foot">
      <button class="btn ghost" type="button" data-close-admin-modal>${esc(t('cancel'))}</button>
      <button class="btn" type="submit" form="product-form"><svg class="ic"><use href="#i-check2"/></svg>${esc(t('saveProduct'))}</button>
    </div>`);

  // Artwork picker
  $('#artwork-picker')?.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-art]');
    if (!btn) return;
    $$('.art-opt').forEach(x => x.classList.remove('on'));
    btn.classList.add('on');
    $('#pf-art').value = btn.dataset.art;
    const imgEl = $('#pf-image-preview');
    if (imgEl) imgEl.src = artworkDataURI(btn.dataset.art);
  });
  $('#pf-image-url')?.addEventListener('input', ev => {
    const url = safeImg(ev.target.value);
    if (url) {
      $('#pf-image').value = url;
      const imgEl = $('#pf-image-preview');
      if (imgEl) imgEl.src = url;
    }
  });
  $('#pf-upload')?.addEventListener('change', async ev => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      toast(t('uploading'));
      const dataUrl = await compressImage(file);
      $('#pf-image').value = dataUrl;
      const imgEl = $('#pf-image-preview');
      if (imgEl) imgEl.src = dataUrl;
      toast(t('uploadDone'), 'success');
    } catch (err) {
      toast(t('tooLarge'), 'error');
    }
  });
  $('#product-form')?.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'clear-image') {
      $('#pf-image').value = '';
      $('#pf-image-url').value = '';
      const imgEl = $('#pf-image-preview');
      if (imgEl) imgEl.src = artworkDataURI($('#pf-art').value || 'default');
    }
    if (action === 'add-product-badge') addBadgeRow($('#product-badge-rows'));
    if (action === 'preset-badge') addBadgeRow($('#product-badge-rows'), { text: { ar: btn.dataset.text, en: btn.dataset.text }, color: btn.dataset.color });
    if (action === 'remove-badge') btn.closest('[data-badge-row]')?.remove();
    if (action === 'add-package') $('#pkg-editor')?.insertAdjacentHTML('beforeend', packageCardHTML({ id: StorageService.uid('v'), label: { ar: '', en: '' }, price: 0, old: 0, stock: '', soldOut: false, badges: [] }));
    if (action === 'remove-package') btn.closest('[data-pkg-card]')?.remove();
    if (action === 'add-package-badge') {
      const holder = btn.closest('[data-pkg-card]')?.querySelector('[data-pkg-badges]');
      if (holder) addBadgeRow(holder);
    }
    if (action === 'remove-pkg-badge') btn.closest('[data-badge-row]')?.remove();
  });
  $('#product-form')?.addEventListener('submit', ev => { ev.preventDefault(); saveProductForm(); });
}

function addBadgeRow(container, badge) {
  if (!container) return;
  container.insertAdjacentHTML('beforeend', badgeRowHTML(badge || {}));
}

function collectBadges(container) {
  if (!container) return [];
  return $$('[data-badge-row]', container).map(row => {
    const ar = row.querySelector('.bd-ar')?.value.trim() || '';
    const en = row.querySelector('.bd-en')?.value.trim() || '';
    const color = row.querySelector('.bd-color')?.value || '#ff0f2b';
    return (ar || en) ? { text: { ar: ar || en, en: en || ar }, color } : null;
  }).filter(Boolean);
}

function saveProductForm() {
  const form = $('#product-form');
  if (!form) return;
  const id = form.dataset.id;
  const isNew = form.dataset.new === '1';
  const nameAr = $('#pf-name-ar').value.trim();
  if (!nameAr) { toast(t('required'), 'error'); $('#pf-name-ar')?.focus(); return; }
  const variants = $$('[data-pkg-card]', $('#pkg-editor')).map(card => ({
    id: card.dataset.vid || StorageService.uid('v'),
    label: {
      ar: card.querySelector('.pk-ar')?.value.trim() || card.querySelector('.pk-en')?.value.trim() || '',
      en: card.querySelector('.pk-en')?.value.trim() || card.querySelector('.pk-ar')?.value.trim() || ''
    },
    price: Math.max(0, num(card.querySelector('.pk-price')?.value)),
    old: Math.max(0, num(card.querySelector('.pk-old')?.value)),
    stock: card.querySelector('.pk-stock')?.value === '' ? '' : Math.max(0, num(card.querySelector('.pk-stock')?.value)),
    soldOut: !!card.querySelector('.pk-sold')?.checked,
    badges: collectBadges(card.querySelector('[data-pkg-badges]'))
  }));
  if (!variants.length) { toast(t('required'), 'error'); return; }
  const current = state.data.products.find(p => p.id === id);
  const next = {
    ...(current || {}),
    id,
    cat: $('#pf-cat').value,
    order: current?.order || state.data.products.length + 1,
    art: $('#pf-art').value || 'default',
    img: safeImg($('#pf-image').value),
    name: { ar: nameAr, en: $('#pf-name-en').value.trim() || nameAr },
    desc: { ar: $('#pf-desc-ar').value.trim(), en: $('#pf-desc-en').value.trim() },
    soldOut: $('#pf-sold').checked,
    featured: $('#pf-featured').checked,
    activation: $('#pf-activation').value,
    badges: collectBadges($('#product-badge-rows')),
    features: current?.features || { ar: [], en: [] },
    rating: current?.rating || 4.9,
    sold: current?.sold || 0,
    variants
  };
  const products = [...state.data.products];
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) products.push(next); else products[idx] = next;
  state.data.products = products;
  const ok = StorageService.saveProducts(products);
  if (!ok) { toast(t('storageFull'), 'error'); return; }
  closeAdminModal();
  renderTab();
  toast(t('savedOk'), 'success');
}

/* ============================ categories ============================ */
function viewCategories() {
  const cats = [...state.data.categories].sort((a, b) => (a.order || 0) - (b.order || 0));
  const counts = {};
  state.data.products.forEach(p => { counts[p.cat] = (counts[p.cat] || 0) + 1; });
  return `
  <div class="admin-page-head"><div><h2>${esc(t('categoriesTab'))}</h2><p>${esc(t('categoriesSub'))}</p></div>
    <button class="btn sm" type="button" data-action="add-category"><svg class="ic"><use href="#i-plus"/></svg>${esc(t('addCategory'))}</button></div>
  <div class="panel">
    <div class="panel-title"><h3><svg class="ic"><use href="#i-grid"/></svg>${esc(t('customOrder'))}</h3><small>${esc(t('drag'))}</small></div>
    <div class="products-admin" id="admin-category-list">
      ${cats.map(c => `<div class="admin-product" draggable="true" data-cid="${esc(c.id)}">
        <span class="drag-handle"><svg class="ic"><use href="#i-grid"/></svg></span>
        <div style="width:62px;height:47px;border-radius:8px;background:var(--surface-strong);display:grid;place-items:center;color:var(--brand-gold)"><svg class="ic"><use href="#i-tag"/></svg></div>
        <div><div class="ap-name">${esc(pick(c.name))}</div><div class="ap-meta"><span class="mono">${esc(c.id)}</span><span>${counts[c.id] || 0} ${esc(t('productsTab'))}</span></div></div>
        <div class="ap-actions">
          <button class="icon-tiny" type="button" data-action="pin-category" data-id="${esc(c.id)}" title="${esc(t('pinTop'))}"><svg class="ic"><use href="#i-pin"/></svg></button>
          <button class="icon-tiny" type="button" data-action="up-category" data-id="${esc(c.id)}"><svg class="ic"><use href="#i-up"/></svg></button>
          <button class="icon-tiny" type="button" data-action="down-category" data-id="${esc(c.id)}"><svg class="ic"><use href="#i-down"/></svg></button>
          <button class="icon-tiny" type="button" data-action="edit-category" data-id="${esc(c.id)}"><svg class="ic"><use href="#i-edit"/></svg></button>
          <button class="icon-tiny danger" type="button" data-action="delete-category" data-id="${esc(c.id)}"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div>
      </div>`).join('')}
    </div>
  </div>`;
}

function moveCategory(id, dir) {
  const list = [...state.data.categories].sort((a, b) => (a.order || 0) - (b.order || 0));
  const idx = list.findIndex(c => c.id === id);
  if (idx === -1) return;
  if (dir === 'top') { const [item] = list.splice(idx, 1); list.unshift(item); }
  else {
    const target = dir === 'up' ? idx - 1 : idx + 1;
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
  }
  list.forEach((c, i) => { c.order = i + 1; });
  state.data.categories = list;
  StorageService.saveCategories(list);
  renderTab();
  toast(t('savedOk'), 'success');
}

function initCategoryDrag() {
  const list = $('#admin-category-list');
  if (!list) return;
  let dragId = null;
  $$('.admin-product', list).forEach(row => {
    row.addEventListener('dragstart', ev => { dragId = row.dataset.cid; row.classList.add('dragging'); try { ev.dataTransfer.setData('text/plain', dragId); } catch { /* ignore */ } });
    row.addEventListener('dragend', () => { row.classList.remove('dragging'); $$('.drop-target', list).forEach(x => x.classList.remove('drop-target')); });
    row.addEventListener('dragover', ev => { ev.preventDefault(); row.classList.add('drop-target'); });
    row.addEventListener('dragleave', () => row.classList.remove('drop-target'));
    row.addEventListener('drop', ev => {
      ev.preventDefault(); row.classList.remove('drop-target');
      if (!dragId || dragId === row.dataset.cid) return;
      const arr = [...state.data.categories].sort((a, b) => (a.order || 0) - (b.order || 0));
      const from = arr.findIndex(c => c.id === dragId);
      const to = arr.findIndex(c => c.id === row.dataset.cid);
      if (from === -1 || to === -1) return;
      const [item] = arr.splice(from, 1); arr.splice(to, 0, item);
      arr.forEach((c, i) => { c.order = i + 1; });
      state.data.categories = arr;
      StorageService.saveCategories(arr);
      renderTab();
    });
  });
}

function openCategoryEditor(id) {
  const existing = id ? state.data.categories.find(c => c.id === id) : null;
  const c = existing || { id: '', order: state.data.categories.length + 1, name: { ar: '', en: '' } };
  openAdminModal(`
    <div class="admin-modal-head"><h3>${esc(existing ? t('editCategory') : t('addCategory'))}</h3><button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button></div>
    <form class="admin-modal-body" id="category-form" data-id="${esc(c.id)}" data-new="${existing ? '0' : '1'}">
      <div class="form-grid">
        <div class="field"><label>${esc(t('categoryName'))} — AR</label><input id="cf-ar" required value="${esc(c.name?.ar || '')}"></div>
        <div class="field"><label>${esc(t('categoryName'))} — EN</label><input id="cf-en" value="${esc(c.name?.en || '')}"></div>
      </div>
    </form>
    <div class="admin-modal-foot"><button class="btn ghost" type="button" data-close-admin-modal>${esc(t('cancel'))}</button><button class="btn" type="submit" form="category-form">${esc(t('save'))}</button></div>`);
  $('#category-form')?.addEventListener('submit', ev => {
    ev.preventDefault();
    const ar = $('#cf-ar').value.trim();
    if (!ar) return;
    const form = ev.target;
    const isNew = form.dataset.new === '1';
    const id = isNew ? (ar.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || StorageService.uid('cat')) : form.dataset.id;
    const cat = { id, order: isNew ? state.data.categories.length + 1 : (state.data.categories.find(x => x.id === id)?.order || 1), name: { ar, en: $('#cf-en').value.trim() || ar } };
    const cats = [...state.data.categories];
    const idx = cats.findIndex(x => x.id === id);
    if (idx === -1) cats.push(cat); else cats[idx] = cat;
    state.data.categories = cats;
    StorageService.saveCategories(cats);
    closeAdminModal();
    renderTab();
    toast(t('savedOk'), 'success');
  });
}

/* ============================ brand & OG ============================ */
function viewBrand() {
  const s = state.data.settings;
  const flashValue = s.flashSaleEnd ? new Date(num(s.flashSaleEnd) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  return `
  <div class="admin-page-head"><div><h2>${esc(t('brandTab'))}</h2><p>${esc(t('brandSub'))}</p></div>
    <div class="row" style="gap:6px"><button class="btn sm ghost" type="button" data-action="preview-intro"><svg class="ic"><use href="#i-star"/></svg>${esc(t('previewIntroBtn'))}</button><a class="btn sm ghost" href="index.html" target="_blank" rel="noopener"><svg class="ic"><use href="#i-eye"/></svg>${esc(t('previewStore'))}</a></div>
  </div>
  <div class="two-col-layout">
    <form class="panel" id="brand-form">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-settings"/></svg>${esc(t('storeSettings'))}</h3></div>
      <div class="form-grid">
        <div class="field"><label>${esc(t('storeName'))} — AR</label><input id="bf-name-ar" value="${esc(s.name?.ar || '')}"></div>
        <div class="field"><label>${esc(t('storeName'))} — EN</label><input id="bf-name-en" value="${esc(s.name?.en || '')}"></div>
        <div class="field full"><label>${esc(t('tagline'))} — AR</label><textarea id="bf-tag-ar" rows="2">${esc(s.tagline?.ar || '')}</textarea></div>
        <div class="field full"><label>${esc(t('tagline'))} — EN</label><textarea id="bf-tag-en" rows="2">${esc(s.tagline?.en || '')}</textarea></div>
        <div class="field full"><label>${esc(t('announceText'))} — AR</label><input id="bf-ann-ar" value="${esc(s.announce?.ar || '')}"></div>
        <div class="field full"><label>${esc(t('announceText'))} — EN</label><input id="bf-ann-en" value="${esc(s.announce?.en || '')}"></div>
        <div class="field"><label>${esc(t('whatsappNumber'))}</label><input id="bf-wa" dir="ltr" value="${esc(s.wa || '')}" placeholder="9665XXXXXXXX"></div>
        <div class="field"><label>${esc(t('whatsappDisplay'))}</label><input id="bf-wa-display" dir="ltr" value="${esc(s.waDisplay || '')}"></div>
        <div class="field"><label>${esc(t('flashSale'))}</label><input id="bf-flash" type="datetime-local" value="${flashValue}"></div>
        <div class="field"><label>${esc(t('currency'))}</label><input value="SAR — Base" disabled></div>
        <div class="field full row" style="gap:18px;flex-wrap:wrap">
          <label class="switch"><input type="checkbox" id="bf-ann-on" ${s.announceOn !== false ? 'checked' : ''}>${esc(t('announceOn'))}</label>
          <label class="switch"><input type="checkbox" id="bf-free" ${s.freeTrialEnabled !== false ? 'checked' : ''}>${esc(t('freeTrialToggle'))}</label>
        </div>
        <div class="field full"><label>${esc(t('socialLinks'))}</label>
          <div class="form-grid">
            <input id="bf-ig" dir="ltr" placeholder="Instagram https://" value="${esc(s.socials?.instagram || '')}">
            <input id="bf-sc" dir="ltr" placeholder="Snapchat https://" value="${esc(s.socials?.snapchat || '')}">
            <input id="bf-tt" dir="ltr" placeholder="TikTok https://" value="${esc(s.socials?.tiktok || '')}">
            <input id="bf-x" dir="ltr" placeholder="X https://" value="${esc(s.socials?.x || '')}">
          </div>
        </div>
      </div>
      <div class="btn-row" style="margin-top:14px"><button class="btn" type="submit"><svg class="ic"><use href="#i-check2"/></svg>${esc(t('saveSettings'))}</button></div>
    </form>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-share"/></svg>${esc(t('socialPreview'))}</h3><span class="pill free">1200×630</span></div>
      <p class="tiny muted" style="margin-bottom:10px">${esc(t('socialHelp'))}</p>
      <div class="og-canvas-wrap"><canvas id="og-canvas" width="1200" height="630"></canvas></div>
      <div class="og-controls" style="margin-top:12px">
        <div class="field"><label>${esc(t('ogTitle'))}</label><input id="og-title" value="${esc(pick(s.name))}" maxlength="60"></div>
        <div class="field"><label>${esc(t('ogTagline'))}</label><input id="og-tagline" value="${esc(pick(s.tagline)).slice(0, 110)}" maxlength="120"></div>
        <div class="btn-row">
          <button class="btn gold" type="button" data-action="download-og"><svg class="ic"><use href="#i-download"/></svg>${esc(t('downloadOg'))}</button>
          <button class="btn ghost" type="button" data-action="redraw-og"><svg class="ic"><use href="#i-star"/></svg>${esc(t('generateOg'))}</button>
        </div>
      </div>
    </div>
  </div>`;
}

function bindBrandForm() {
  $('#brand-form')?.addEventListener('submit', ev => {
    ev.preventDefault();
    const s = state.data.settings;
    const wa = SecurityService.safeWhatsApp($('#bf-wa').value);
    if (!wa) { toast(t('required'), 'error'); return; }
    const flash = $('#bf-flash').value ? new Date($('#bf-flash').value).getTime() : 0;
    const next = {
      ...s,
      name: { ar: $('#bf-name-ar').value.trim() || s.name.ar, en: $('#bf-name-en').value.trim() || s.name.en },
      tagline: { ar: $('#bf-tag-ar').value.trim(), en: $('#bf-tag-en').value.trim() },
      announce: { ar: $('#bf-ann-ar').value.trim(), en: $('#bf-ann-en').value.trim() },
      announceOn: $('#bf-ann-on').checked,
      freeTrialEnabled: $('#bf-free').checked,
      wa, waDisplay: $('#bf-wa-display').value.trim() || wa,
      flashSaleEnd: flash,
      socials: {
        instagram: safeImg($('#bf-ig').value.trim()),
        snapchat: safeImg($('#bf-sc').value.trim()),
        tiktok: safeImg($('#bf-tt').value.trim()),
        x: safeImg($('#bf-x').value.trim())
      }
    };
    state.data.settings = next;
    StorageService.saveSettings(next);
    renderTab();
    toast(t('savedOk'), 'success');
  });
  ['og-title', 'og-tagline'].forEach(id => $('#' + id)?.addEventListener('input', () => {
    clearTimeout(state.ogTimer);
    state.ogTimer = setTimeout(drawOgCard, 120);
  }));
}

async function initOgCanvas() {
  bindBrandForm();
  try { await document.fonts.ready; } catch { /* ignore */ }
  if (!state.ogImage) {
    state.ogImage = await new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = 'icon-512.png';
    });
  }
  drawOgCard();
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  words.forEach(w => {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; }
    else line = test;
  });
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawOgCard() {
  const canvas = $('#og-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = 1200, H = 630;
  ctx.clearRect(0, 0, W, H);
  // background
  const bg = ctx.createRadialGradient(260, 120, 30, 600, 330, 820);
  bg.addColorStop(0, '#26141a');
  bg.addColorStop(.5, '#100e11');
  bg.addColorStop(1, '#08080a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  // glows
  const g1 = ctx.createRadialGradient(1010, 90, 10, 1010, 90, 360);
  g1.addColorStop(0, 'rgba(255,15,43,.42)'); g1.addColorStop(1, 'rgba(255,15,43,0)');
  ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
  const g2 = ctx.createRadialGradient(160, 560, 10, 160, 560, 330);
  g2.addColorStop(0, 'rgba(242,193,78,.22)'); g2.addColorStop(1, 'rgba(242,193,78,0)');
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  // grid
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // frame
  ctx.strokeStyle = 'rgba(242,193,78,.26)'; ctx.lineWidth = 2;
  roundRect(ctx, 22, 22, W - 44, H - 44, 28); ctx.stroke();
  // logo
  if (state.ogImage) {
    ctx.save();
    roundRect(ctx, 62, 58, 120, 120, 24); ctx.clip();
    ctx.drawImage(state.ogImage, 62, 58, 120, 120);
    ctx.restore();
    ctx.strokeStyle = 'rgba(242,193,78,.55)'; ctx.lineWidth = 2;
    roundRect(ctx, 62, 58, 120, 120, 24); ctx.stroke();
  } else {
    ctx.fillStyle = '#141416'; roundRect(ctx, 62, 58, 120, 120, 24); ctx.fill();
    ctx.fillStyle = '#f2c14e'; ctx.font = '800 44px "Plus Jakarta Sans", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('MS', 122, 132);
  }
  ctx.textAlign = state.lang === 'ar' ? 'right' : 'left';
  ctx.direction = state.lang === 'ar' ? 'rtl' : 'ltr';
  ctx.fillStyle = '#f6f6f8';
  ctx.font = '700 26px "IBM Plex Sans Arabic", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('معصوب ستور  |  MASOUB STORE', state.lang === 'ar' ? W - 62 : 206, 110);
  ctx.fillStyle = '#93949c';
  ctx.font = '500 17px "Tajawal", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(state.lang === 'ar' ? 'متجر الاشتراكات الرقمية الرسمية' : 'Official digital subscriptions', state.lang === 'ar' ? W - 62 : 206, 146);

  // headline
  const title = $('#og-title')?.value || pick(state.data.settings.name);
  const tagline = $('#og-tagline')?.value || pick(state.data.settings.tagline);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = state.lang === 'ar' ? '700 58px "IBM Plex Sans Arabic", "Tajawal", sans-serif' : '800 54px "Plus Jakarta Sans", sans-serif';
  const titleLines = wrapLines(ctx, title, 900);
  let ty = 292 - (titleLines.length - 1) * 34;
  titleLines.forEach(line => { ctx.fillText(line, 600, ty); ty += 68; });
  // gold underline
  const grad = ctx.createLinearGradient(480, 0, 720, 0);
  grad.addColorStop(0, '#ff4d5e'); grad.addColorStop(1, '#f2c14e');
  ctx.fillStyle = grad; roundRect(ctx, 540, ty - 18, 120, 5, 3); ctx.fill();
  // tagline
  ctx.fillStyle = '#b9bac2';
  ctx.font = state.lang === 'ar' ? '500 24px "Tajawal", sans-serif' : '500 22px "Plus Jakarta Sans", sans-serif';
  const tagLines = wrapLines(ctx, tagline, 880);
  let gy = ty + 44;
  tagLines.forEach(line => { ctx.fillText(line, 600, gy); gy += 32; });
  // trust pills
  const pills = state.lang === 'ar'
    ? ['تسليم فوري 24/7', 'اشتراكات رسمية', 'ضمان ذهبي']
    : ['Instant 24/7', 'Official plans', 'Gold warranty'];
  ctx.font = state.lang === 'ar' ? '700 19px "IBM Plex Sans Arabic", sans-serif' : '700 17px "Plus Jakarta Sans", sans-serif';
  const widths = pills.map(p => ctx.measureText(p).width + 46);
  const total = widths.reduce((a, b) => a + b, 0) + 18 * (pills.length - 1);
  let px = 600 - total / 2;
  pills.forEach((p, i) => {
    const w = widths[i];
    ctx.fillStyle = i === 2 ? 'rgba(242,193,78,.12)' : 'rgba(255,255,255,.055)';
    ctx.strokeStyle = i === 2 ? 'rgba(242,193,78,.55)' : 'rgba(255,77,94,.4)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, px, 506, w, 44, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = i === 2 ? '#f2c14e' : '#f6f6f8';
    ctx.textAlign = 'center';
    ctx.fillText(p, px + w / 2, 534);
    px += w + 18;
  });
  // footer url
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2c14e';
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText('MASOUBSTORE.NETLIFY.APP', 600, 588);
}

function downloadOg() {
  const canvas = $('#og-canvas');
  if (!canvas) return;
  drawOgCard();
  try {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url; a.download = 'og-image.png';
    document.body.appendChild(a); a.click(); a.remove();
    toast(t('savedOk'), 'success');
  } catch { toast(t('ogFailed'), 'error'); }
}

/* ============================ promos ============================ */
function viewPromos() {
  return `
  <div class="admin-page-head"><div><h2>${esc(t('promosTab'))}</h2><p>${esc(t('promosSub'))}</p></div>
    <button class="btn sm" type="button" data-action="add-promo"><svg class="ic"><use href="#i-plus"/></svg>${esc(t('addPromo'))}</button></div>
  <div class="panel">
    ${state.data.promos.length ? `<div class="admin-table-wrap"><table class="admin-table"><thead><tr>
      <th>${esc(t('code'))}</th><th>${esc(t('type'))}</th><th>${esc(t('value'))}</th><th>${esc(t('minOrder'))}</th><th>${esc(t('uses'))}</th><th>${esc(t('active'))}</th><th>${esc(t('actions'))}</th>
    </tr></thead><tbody>
      ${state.data.promos.map(p => `<tr>
        <td><span class="mono">${esc(p.code)}</span></td>
        <td>${esc(p.type === 'percent' ? t('percent') : t('fixed'))}</td>
        <td><b>${esc(p.type === 'percent' ? num(p.value) + '%' : SAR(p.value))}</b></td>
        <td>${esc(SAR(p.min))}</td>
        <td>${num(p.uses)} / ${num(p.maxUses) || '∞'}</td>
        <td>${p.active !== false ? `<span class="pill completed">${esc(t('active'))}</span>` : `<span class="pill cancelled">${esc(t('no'))}</span>`}</td>
        <td><div class="row-actions">
          <button class="icon-tiny" type="button" data-action="edit-promo" data-id="${esc(p.code)}"><svg class="ic"><use href="#i-edit"/></svg></button>
          <button class="icon-tiny danger" type="button" data-action="delete-promo" data-id="${esc(p.code)}"><svg class="ic"><use href="#i-trash"/></svg></button>
        </div></td>
      </tr>`).join('')}
    </tbody></table></div>` : `<div class="empty-state"><svg class="ic"><use href="#i-tag"/></svg><b>${esc(t('noPromos'))}</b></div>`}
  </div>`;
}

function openPromoEditor(code) {
  const existing = code ? state.data.promos.find(p => p.code === code) : null;
  const p = existing || { code: '', type: 'percent', value: 10, min: 0, active: true, uses: 0, maxUses: 100 };
  openAdminModal(`
    <div class="admin-modal-head"><h3>${esc(existing ? t('edit') : t('addPromo'))}</h3><button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button></div>
    <form class="admin-modal-body" id="promo-form" data-code="${esc(p.code)}" data-new="${existing ? '0' : '1'}">
      <div class="form-grid">
        <div class="field"><label>${esc(t('code'))}</label><input id="pr-code" dir="ltr" required maxlength="24" value="${esc(p.code)}" style="text-transform:uppercase;font-family:var(--font-mono)"></div>
        <div class="field"><label>${esc(t('type'))}</label><select id="pr-type"><option value="percent" ${p.type === 'percent' ? 'selected' : ''}>${esc(t('percent'))}</option><option value="fixed" ${p.type === 'fixed' ? 'selected' : ''}>${esc(t('fixed'))}</option></select></div>
        <div class="field"><label>${esc(t('value'))}</label><input id="pr-value" type="number" min="0" step="1" value="${num(p.value)}"></div>
        <div class="field"><label>${esc(t('minOrder'))}</label><input id="pr-min" type="number" min="0" step="1" value="${num(p.min)}"></div>
        <div class="field"><label>${esc(t('maxUses'))}</label><input id="pr-max" type="number" min="0" step="1" value="${num(p.maxUses)}"></div>
        <div class="field"><label class="switch"><input type="checkbox" id="pr-active" ${p.active !== false ? 'checked' : ''}>${esc(t('active'))}</label></div>
      </div>
    </form>
    <div class="admin-modal-foot"><button class="btn ghost" type="button" data-close-admin-modal>${esc(t('cancel'))}</button><button class="btn" type="submit" form="promo-form">${esc(t('save'))}</button></div>`);
  $('#promo-form')?.addEventListener('submit', ev => {
    ev.preventDefault();
    const form = ev.target;
    const codeVal = $('#pr-code').value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (!codeVal) { toast(t('required'), 'error'); return; }
    const promo = {
      code: codeVal,
      type: $('#pr-type').value,
      value: Math.max(0, num($('#pr-value').value)),
      min: Math.max(0, num($('#pr-min').value)),
      maxUses: Math.max(0, num($('#pr-max').value)),
      active: $('#pr-active').checked,
      uses: existing ? num(existing.uses) : 0
    };
    let list = [...state.data.promos];
    const idx = list.findIndex(x => x.code === form.dataset.code);
    if (idx === -1) list.push(promo);
    else list[idx] = promo;
    state.data.promos = list;
    StorageService.savePromos(list);
    closeAdminModal();
    renderTab();
    toast(t('savedOk'), 'success');
  });
}

/* ============================ content ============================ */
function viewContent() {
  return `
  <div class="admin-page-head"><div><h2>${esc(t('contentTab'))}</h2><p>${esc(t('contentSub'))}</p></div></div>
  <div class="two-col-layout">
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-star"/></svg>${esc(t('reviewsAdmin'))}</h3><button class="btn xs" type="button" data-action="add-review">+ ${esc(t('addReview'))}</button></div>
      <div class="mini-list">
        ${(state.data.reviews || []).map(r => `<div class="review-admin-item">
          <div class="ra-head"><div class="row"><b>${esc(pick(r.name))}</b><span class="stars-mini">${'★'.repeat(Math.max(1, Math.min(5, num(r.rating) || 5)))}</span></div>
            <div class="row-actions"><button class="icon-tiny" type="button" data-action="edit-review" data-id="${esc(r.id)}"><svg class="ic"><use href="#i-edit"/></svg></button><button class="icon-tiny danger" type="button" data-action="delete-review" data-id="${esc(r.id)}"><svg class="ic"><use href="#i-trash"/></svg></button></div>
          </div>
          <p>${esc(pick(r.text))}</p>
        </div>`).join('') || `<p class="muted tiny">${esc(t('none'))}</p>`}
      </div>
    </div>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-head"/></svg>${esc(t('faqAdmin'))}</h3><button class="btn xs" type="button" data-action="add-faq">+ ${esc(t('addFaq'))}</button></div>
      <div class="mini-list">
        ${(state.data.faqs || []).map(f => `<div class="faq-admin-item">
          <div class="ra-head"><b style="font-size:.8rem">${esc(pick(f.q))}</b>
            <div class="row-actions"><button class="icon-tiny" type="button" data-action="edit-faq" data-id="${esc(f.id)}"><svg class="ic"><use href="#i-edit"/></svg></button><button class="icon-tiny danger" type="button" data-action="delete-faq" data-id="${esc(f.id)}"><svg class="ic"><use href="#i-trash"/></svg></button></div>
          </div>
          <p class="muted tiny">${esc(pick(f.a)).slice(0, 140)}</p>
        </div>`).join('') || `<p class="muted tiny">${esc(t('none'))}</p>`}
      </div>
    </div>
  </div>`;
}

function openReviewEditor(id) {
  const existing = id ? state.data.reviews.find(r => r.id === id) : null;
  const r = existing || { id: StorageService.uid('r'), name: { ar: '', en: '' }, rating: 5, text: { ar: '', en: '' }, product: '' };
  openAdminModal(`
    <div class="admin-modal-head"><h3>${esc(existing ? t('edit') : t('addReview'))}</h3><button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button></div>
    <form class="admin-modal-body" id="review-form" data-id="${esc(r.id)}" data-new="${existing ? '0' : '1'}">
      <div class="form-grid">
        <div class="field"><label>${esc(t('reviewer'))} — AR</label><input id="rv-name-ar" required value="${esc(r.name?.ar || '')}"></div>
        <div class="field"><label>${esc(t('reviewer'))} — EN</label><input id="rv-name-en" value="${esc(r.name?.en || '')}"></div>
        <div class="field"><label>${esc(t('rating'))}</label><input id="rv-rating" type="number" min="1" max="5" value="${num(r.rating) || 5}"></div>
        <div class="field"><label>${esc(t('product'))}</label><input id="rv-product" value="${esc(r.product || '')}"></div>
        <div class="field full"><label>${esc(t('reviewText'))} — AR</label><textarea id="rv-text-ar" rows="2" required>${esc(r.text?.ar || '')}</textarea></div>
        <div class="field full"><label>${esc(t('reviewText'))} — EN</label><textarea id="rv-text-en" rows="2">${esc(r.text?.en || '')}</textarea></div>
      </div>
    </form>
    <div class="admin-modal-foot"><button class="btn ghost" type="button" data-close-admin-modal>${esc(t('cancel'))}</button><button class="btn" type="submit" form="review-form">${esc(t('save'))}</button></div>`);
  $('#review-form')?.addEventListener('submit', ev => {
    ev.preventDefault();
    const ar = $('#rv-name-ar').value.trim();
    if (!ar) return;
    const review = {
      id: ev.target.dataset.id,
      name: { ar, en: $('#rv-name-en').value.trim() || ar },
      rating: Math.max(1, Math.min(5, num($('#rv-rating').value) || 5)),
      product: $('#rv-product').value.trim(),
      text: { ar: $('#rv-text-ar').value.trim(), en: $('#rv-text-en').value.trim() || $('#rv-text-ar').value.trim() }
    };
    const list = [...state.data.reviews];
    const idx = list.findIndex(x => x.id === review.id);
    if (idx === -1) list.push(review); else list[idx] = review;
    state.data.reviews = list;
    StorageService.saveReviews(list);
    closeAdminModal();
    renderTab();
    toast(t('savedOk'), 'success');
  });
}

function openFaqEditor(id) {
  const existing = id ? state.data.faqs.find(f => f.id === id) : null;
  const f = existing || { id: StorageService.uid('f'), q: { ar: '', en: '' }, a: { ar: '', en: '' } };
  openAdminModal(`
    <div class="admin-modal-head"><h3>${esc(existing ? t('edit') : t('addFaq'))}</h3><button class="close-btn" type="button" data-close-admin-modal><svg class="ic"><use href="#i-x"/></svg></button></div>
    <form class="admin-modal-body" id="faq-form" data-id="${esc(f.id)}" data-new="${existing ? '0' : '1'}">
      <div class="field"><label>${esc(t('question'))} — AR</label><input id="fq-ar" required value="${esc(f.q?.ar || '')}"></div>
      <div class="field"><label>${esc(t('question'))} — EN</label><input id="fq-en" value="${esc(f.q?.en || '')}"></div>
      <div class="field"><label>${esc(t('answer'))} — AR</label><textarea id="fa-ar" rows="3" required>${esc(f.a?.ar || '')}</textarea></div>
      <div class="field"><label>${esc(t('answer'))} — EN</label><textarea id="fa-en" rows="3">${esc(f.a?.en || '')}</textarea></div>
    </form>
    <div class="admin-modal-foot"><button class="btn ghost" type="button" data-close-admin-modal>${esc(t('cancel'))}</button><button class="btn" type="submit" form="faq-form">${esc(t('save'))}</button></div>`);
  $('#faq-form')?.addEventListener('submit', ev => {
    ev.preventDefault();
    const q = $('#fq-ar').value.trim();
    if (!q) return;
    const faq = { id: ev.target.dataset.id, q: { ar: q, en: $('#fq-en').value.trim() || q }, a: { ar: $('#fa-ar').value.trim(), en: $('#fa-en').value.trim() || $('#fa-ar').value.trim() } };
    const list = [...state.data.faqs];
    const idx = list.findIndex(x => x.id === faq.id);
    if (idx === -1) list.push(faq); else list[idx] = faq;
    state.data.faqs = list;
    StorageService.saveFaqs(list);
    closeAdminModal();
    renderTab();
    toast(t('savedOk'), 'success');
  });
}

/* ============================ backup ============================ */
function viewBackup() {
  const bytes = new Blob([StorageService.exportAll()]).size;
  return `
  <div class="admin-page-head"><div><h2>${esc(t('backupTab'))}</h2><p>${esc(t('backupHelp'))}</p></div></div>
  <div class="three-col">
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-download"/></svg>${esc(t('exportBackup'))}</h3></div>
      <p class="tiny muted">${esc(t('backupSub'))}</p>
      <button class="btn block" type="button" data-action="export-backup" style="margin-top:12px"><svg class="ic"><use href="#i-download"/></svg>${esc(t('exportBackup'))}</button>
      <p class="tiny muted" style="margin-top:8px">${(bytes / 1024).toFixed(1)} KB • ${state.data.products.length} ${esc(t('productsTab'))} • ${StorageService.getOrders().length} ${esc(t('orders'))}</p>
    </div>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-up"/></svg>${esc(t('importBackup'))}</h3></div>
      <p class="tiny muted">${esc(t('importSub'))}</p>
      <label class="btn ghost block file-btn" style="margin-top:12px"><svg class="ic"><use href="#i-download"/></svg>${esc(t('importBackup'))}<input type="file" id="backup-file" accept="application/json,.json"></label>
    </div>
    <div class="panel">
      <div class="panel-title"><h3 style="color:var(--brand-primary-soft)"><svg class="ic"><use href="#i-trash"/></svg>${esc(t('resetData'))}</h3></div>
      <p class="tiny muted">${esc(t('resetWarn'))}</p>
      <button class="btn danger block" type="button" data-action="reset-data" style="margin-top:12px">${esc(t('resetData'))}</button>
    </div>
  </div>
  <div class="panel">
    <div class="panel-title"><h3><svg class="ic"><use href="#i-shield"/></svg>${esc(t('dataHealth'))}</h3></div>
    <div class="mini-list">
      <div class="ml-item"><span>JSON</span><b>OK</b></div>
      <div class="ml-item"><span>localStorage</span><b>${esc(t('statusOk'))}</b></div>
      <div class="ml-item"><span>${esc(t('failedAttempts'))}</span><b>${SecurityService.getLockState().fails}</b></div>
      <div class="ml-item"><span>${esc(t('lockLevel'))}</span><b>${SecurityService.getLockState().level}</b></div>
    </div>
    <div class="status-banner" style="margin-top:12px"><svg class="ic"><use href="#i-check"/></svg>${esc(t('backupProtection'))}</div>
  </div>`;
}

function bindBackupImport() {
  $('#backup-file')?.addEventListener('change', async ev => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      StorageService.importAll(text);
      refreshData();
      renderTab();
      toast(t('importDone'), 'success');
    } catch (err) {
      console.warn(err);
      toast(t('importError'), 'error');
    }
  });
}

/* ============================ security ============================ */
function viewSecurity() {
  const lock = SecurityService.getLockState();
  const left = Math.max(0, lock.until - Date.now());
  return `
  <div class="admin-page-head"><div><h2>${esc(t('securityTab'))}</h2><p>${esc(t('securityNote'))}</p></div></div>
  <div class="two-col-layout">
    <form class="panel" id="pin-form">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-lock"/></svg>${esc(t('changePin'))}</h3></div>
      <div class="form-grid">
        <div class="field full"><label>${esc(t('currentPin'))}</label><input id="pin-current" type="password" inputmode="numeric" maxlength="6" autocomplete="current-password" required></div>
        <div class="field"><label>${esc(t('newPin'))}</label><input id="pin-new" type="password" inputmode="numeric" maxlength="6" required></div>
        <div class="field"><label>${esc(t('confirmPin'))}</label><input id="pin-confirm" type="password" inputmode="numeric" maxlength="6" required></div>
      </div>
      <div class="btn-row" style="margin-top:14px"><button class="btn" type="submit"><svg class="ic"><use href="#i-shield"/></svg>${esc(t('changePin'))}</button></div>
    </form>
    <div class="panel">
      <div class="panel-title"><h3><svg class="ic"><use href="#i-shield"/></svg>${esc(t('securityTab'))}</h3></div>
      <div class="mini-list">
        <div class="ml-item"><span>SHA-256 + Salt</span><b>✓</b></div>
        <div class="ml-item"><span>${esc(t('failedAttempts'))}</span><b>${lock.fails}</b></div>
        <div class="ml-item"><span>${esc(t('lockLevel'))}</span><b>${lock.level} / 3</b></div>
        <div class="ml-item"><span>${esc(t('lockStatus'))}</span><b style="color:${left > 0 ? 'var(--brand-primary-soft)' : 'var(--success)'}">${left > 0 ? Math.ceil(left / 1000) + 's' : esc(t('statusOk'))}</b></div>
        <div class="ml-item"><span>${esc(t('sessionTimeout'))}</span><b>15 min</b></div>
      </div>
      <div class="btn-row" style="margin-top:14px">
        <button class="btn danger" type="button" data-action="lock-now"><svg class="ic"><use href="#i-lock"/></svg>${esc(t('lockNow'))}</button>
      </div>
      <div class="status-banner" style="margin-top:12px"><svg class="ic"><use href="#i-shield"/></svg>${esc(t('securityNote'))}</div>
    </div>
  </div>`;
}

function bindPinForm() {
  $('#pin-form')?.addEventListener('submit', async ev => {
    ev.preventDefault();
    const cur = $('#pin-current').value.trim();
    const next = $('#pin-new').value.trim();
    const confirm = $('#pin-confirm').value.trim();
    if (!/^\d{6}$/.test(next)) { toast(t('pinLength'), 'error'); return; }
    if (next !== confirm) { toast(t('pinMismatch'), 'error'); return; }
    const result = await SecurityService.changePin(cur, next, confirm);
    if (result.ok) {
      ev.target.reset();
      toast(t('pinChanged'), 'success');
      renderTab();
    } else {
      toast(result.reason === 'mismatch' ? t('pinMismatch') : result.reason === 'length' ? t('pinLength') : t('wrongPin'), 'error');
    }
  });
}

/* ============================ modal helpers ============================ */
function openAdminModal(inner) {
  const root = $('#admin-modal-root');
  root.innerHTML = `<div class="admin-modal on"><div class="admin-modal-card">${inner}</div></div>`;
  const overlay = root.querySelector('.admin-modal');
  overlay.addEventListener('click', ev => { if (ev.target === overlay) closeAdminModal(); });
  document.body.classList.add('no-scroll');
}
function closeAdminModal() {
  const root = $('#admin-modal-root');
  if (root) root.innerHTML = '';
  if (!document.querySelector('.drawer.on, .modal.on')) document.body.classList.remove('no-scroll');
}

/* ============================ global events ============================ */
function bindShell() {
  $('#login-form')?.addEventListener('submit', handleLogin);
  $('#logout-btn')?.addEventListener('click', () => { lockNow(); toast(t('logout')); });
  $('#sidebar-toggle')?.addEventListener('click', () => $('#admin-sidebar')?.classList.toggle('on'));
  $('#admin-theme')?.addEventListener('click', () => applyTheme(state.theme === 'light' ? 'dark' : 'light'));
  $$('[data-admin-lang]').forEach(b => b.addEventListener('click', () => applyAdminLang(b.dataset.adminLang)));
  $$('#sidebar-nav button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));

  document.addEventListener('click', ev => {
    const close = ev.target.closest('[data-close-admin-modal]');
    if (close) { closeAdminModal(); return; }
    const tabBtn = ev.target.closest('[data-action="tab"]');
    if (tabBtn) { setTab(tabBtn.dataset.tab); return; }
    const filterBtn = ev.target.closest('[data-order-filter]');
    if (filterBtn) { state.orderFilter = filterBtn.dataset.orderFilter; renderTab(); return; }
    const preset = ev.target.closest('[data-action="preset-badge"]');
    if (preset) return; // handled by product form listener
    const actionEl = ev.target.closest('#admin-main [data-action], .admin-modal [data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;
    switch (action) {
      case 'add-product': openProductEditor(null); break;
      case 'edit-product': openProductEditor(id); break;
      case 'delete-product':
        if (confirm(t('confirmDelete'))) {
          state.data.products = state.data.products.filter(p => p.id !== id);
          StorageService.saveProducts(state.data.products);
          renderTab(); toast(t('savedOk'), 'success');
        }
        break;
      case 'pin-product': moveProduct(id, 'top'); break;
      case 'up-product': moveProduct(id, 'up'); break;
      case 'down-product': moveProduct(id, 'down'); break;
      case 'toggle-sold': toggleSold(id); break;
      case 'toggle-featured': toggleFeatured(id); break;
      case 'add-category': openCategoryEditor(null); break;
      case 'edit-category': openCategoryEditor(id); break;
      case 'delete-category':
        if (confirm(t('confirmDeleteCategory'))) {
          state.data.categories = state.data.categories.filter(c => c.id !== id);
          StorageService.saveCategories(state.data.categories);
          renderTab(); toast(t('savedOk'), 'success');
        }
        break;
      case 'pin-category': moveCategory(id, 'top'); break;
      case 'up-category': moveCategory(id, 'up'); break;
      case 'down-category': moveCategory(id, 'down'); break;
      case 'add-promo': openPromoEditor(null); break;
      case 'edit-promo': openPromoEditor(id); break;
      case 'delete-promo':
        if (confirm(t('confirmDelete'))) {
          state.data.promos = state.data.promos.filter(p => p.code !== id);
          StorageService.savePromos(state.data.promos);
          renderTab(); toast(t('savedOk'), 'success');
        }
        break;
      case 'add-review': openReviewEditor(null); break;
      case 'edit-review': openReviewEditor(id); break;
      case 'delete-review':
        if (confirm(t('confirmDelete'))) {
          state.data.reviews = state.data.reviews.filter(r => r.id !== id);
          StorageService.saveReviews(state.data.reviews);
          renderTab();
        }
        break;
      case 'add-faq': openFaqEditor(null); break;
      case 'edit-faq': openFaqEditor(id); break;
      case 'delete-faq':
        if (confirm(t('confirmDelete'))) {
          state.data.faqs = state.data.faqs.filter(f => f.id !== id);
          StorageService.saveFaqs(state.data.faqs);
          renderTab();
        }
        break;
      case 'view-order': openOrderDetail(id); break;
      case 'delete-order':
        if (confirm(t('confirmDelete'))) {
          StorageService.saveOrders(StorageService.getOrders().filter(o => o.id !== id));
          refreshData(); renderTab(); toast(t('savedOk'), 'success');
        }
        break;
      case 'copy-order': {
        const order = StorageService.getOrders().find(o => o.id === id);
        if (order) copyText(orderText(order)).then(ok => toast(ok ? t('copied') : t('copied')));
        break;
      }
      case 'download-og': downloadOg(); break;
      case 'redraw-og': drawOgCard(); break;
      case 'preview-intro': window.open('index.html?intro=1', '_blank', 'noopener'); break;
      case 'export-backup': {
        const blob = new Blob([StorageService.exportAll()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `masoub-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
        toast(t('savedOk'), 'success');
        break;
      }
      case 'reset-data':
        if (confirm(t('resetWarn'))) {
          StorageService.resetAll();
          refreshData();
          renderTab();
          toast(t('savedOk'), 'success');
        }
        break;
      case 'lock-now': lockNow(); break;
      default: break;
    }
  });

  document.addEventListener('change', ev => {
    const status = ev.target.closest('[data-order-status]');
    if (status) {
      const id = status.dataset.orderStatus;
      const newStatus = status.value;
      if (StorageService.updateOrder(id, { status: newStatus })) {
        refreshData();
        updateNavCounts();
        toast(t('statusUpdated'), 'success');
      }
    }
    if (ev.target.id === 'backup-file') bindBackupImport();
  });

  document.addEventListener('input', ev => {
    if (ev.target.id === 'admin-product-search') {
      const q = ev.target.value.toLowerCase();
      $$('#admin-product-list .admin-product').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    }
    if (ev.target.id === 'order-search') {
      const q = ev.target.value.toLowerCase();
      $$('#orders-table tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
      });
    }
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') closeAdminModal();
  });

  // bind forms that are rendered per-tab
  const observer = new MutationObserver(() => {
    if ($('#brand-form') && !$('#brand-form').dataset.bound) { $('#brand-form').dataset.bound = '1'; bindBrandForm(); }
    if ($('#pin-form') && !$('#pin-form').dataset.bound) { $('#pin-form').dataset.bound = '1'; bindPinForm(); }
    if ($('#backup-file') && !$('#backup-file').dataset.bound) { $('#backup-file').dataset.bound = '1'; bindBackupImport(); }
    if ($('#product-form') && !$('#product-form').dataset.bound) { $('#product-form').dataset.bound = '1'; }
  });
  observer.observe($('#admin-main'), { childList: true, subtree: true });
}

/* ============================ boot ============================ */
async function boot() {
  const prefs = StorageService.getPrefs();
  applyTheme(prefs.theme === 'light' ? 'light' : 'dark');
  setLang('ar');
  applyAdminLang('ar');
  bindShell();
  await initAuth();
  if (sessionStorage.getItem('msb2.adminSession') === '1') enterAdmin(true);
  // login theme button shares #admin-theme only inside app; theme applied already
}

boot().catch(err => {
  console.error(err);
  const sub = $('#login-sub');
  if (sub) sub.textContent = 'تعذر تهيئة اللوحة. حدّث الصفحة للمحاولة مرة أخرى.';
});
