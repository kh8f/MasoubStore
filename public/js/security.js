/* ==========================================================================
   MaSoub Store — SecurityService
   Salted SHA-256 PIN auth, persistent brute-force lockout, inactivity lock,
   XSS sanitization, URL protocol allowlisting.
   ========================================================================== */
const AUTH_KEY = 'msb2.auth';
const LOCK_KEY = 'msb2.lock';
const INITIAL_PIN = '050582';
const LOCK_STEPS = [30, 120, 600]; // seconds: 30s -> 2m -> 10m
const SESSION_MS = 15 * 60 * 1000;

const enc = new TextEncoder();

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
}

function randomSalt() {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return toHex(salt);
}

async function digest(salt, pin) {
  return toHex(await crypto.subtle.digest('SHA-256', enc.encode(salt + '::' + pin + '::masoub')));
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

export const SecurityService = {
  INITIAL_PIN,
  SESSION_MS,

  async initAdminAuth() {
    const existing = readJSON(AUTH_KEY, null);
    if (existing && existing.salt && existing.hash) return { created: false };
    const salt = randomSalt();
    const hash = await digest(salt, INITIAL_PIN);
    localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash, algo: 'SHA-256', createdAt: Date.now() }));
    return { created: true };
  },

  hasCredential() {
    const rec = readJSON(AUTH_KEY, null);
    return !!(rec && rec.salt && rec.hash);
  },

  getLockState() {
    const s = readJSON(LOCK_KEY, { fails: 0, until: 0, level: 0 });
    return { fails: Number(s.fails) || 0, until: Number(s.until) || 0, level: Number(s.level) || 0 };
  },

  isLocked() {
    const lock = this.getLockState();
    return lock.until > Date.now() ? lock : null;
  },

  remainingAttempts() {
    const lock = this.getLockState();
    return Math.max(0, 3 - (lock.fails % 3 || (lock.fails > 0 ? 3 : 0)));
  },

  async verifyPin(pin) {
    const lock = this.getLockState();
    if (lock.until > Date.now()) return { ok: false, locked: true, until: lock.until };
    if (!/^\d{6}$/.test(String(pin || ''))) return { ok: false, reason: 'format' };
    const rec = readJSON(AUTH_KEY, null);
    if (!rec) { await this.initAdminAuth(); }
    const store = readJSON(AUTH_KEY, null);
    if (!store) return { ok: false, reason: 'no-credential' };
    const hash = await digest(store.salt, String(pin));
    if (constantTimeEqual(hash, store.hash)) {
      localStorage.setItem(LOCK_KEY, JSON.stringify({ fails: 0, until: 0, level: 0 }));
      return { ok: true };
    }
    const fails = lock.fails + 1;
    let level = lock.level;
    let until = 0;
    if (fails % 3 === 0) {
      level = Math.min(level + 1, LOCK_STEPS.length);
      until = Date.now() + LOCK_STEPS[level - 1] * 1000;
    }
    localStorage.setItem(LOCK_KEY, JSON.stringify({ fails, until, level }));
    return { ok: false, locked: until > 0, until, attemptsLeft: 3 - (fails % 3 || 3) };
  },

  async changePin(currentPin, newPin, confirmPin) {
    if (!/^\d{6}$/.test(newPin || '')) return { ok: false, reason: 'length' };
    if (newPin !== confirmPin) return { ok: false, reason: 'mismatch' };
    const check = await this.verifyPin(currentPin);
    if (!check.ok) return { ok: false, reason: 'current' };
    const salt = randomSalt();
    const hash = await digest(salt, newPin);
    localStorage.setItem(AUTH_KEY, JSON.stringify({ salt, hash, algo: 'SHA-256', updatedAt: Date.now() }));
    localStorage.setItem(LOCK_KEY, JSON.stringify({ fails: 0, until: 0, level: 0 }));
    return { ok: true };
  },

  /* ---------------- XSS / URL hardening ---------------- */
  escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  },

  stripTags(value) {
    return String(value ?? '').replace(/<[^>]*>/g, '').slice(0, 2000);
  },

  safeUrl(url) {
    const raw = String(url || '').trim();
    if (!raw) return '';
    if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i.test(raw)) return raw;
    try {
      const parsed = new URL(raw, location.href);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    } catch { /* invalid */ }
    return '';
  },

  safeImageUrl(url) {
    const safe = this.safeUrl(url);
    if (!safe) return '';
    return safe;
  },

  safeWhatsApp(number) {
    let n = String(number || '').replace(/\D/g, '');
    if (n.startsWith('00')) n = n.slice(2);
    if (n.startsWith('0')) n = '966' + n.slice(1);
    else if (n.length === 9 && n.startsWith('5')) n = '966' + n;
    return n.slice(0, 15);
  },

  /* Auto-lock after inactivity. Returns a disposer. */
  createSessionGuard(onLock, ms = SESSION_MS) {
    let timer = null;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => { try { sessionStorage.removeItem('msb2.adminSession'); } catch { /* ignore */ } onLock && onLock(); }, ms);
    };
    ['pointerdown', 'keydown', 'touchstart', 'visibilitychange'].forEach(evt => document.addEventListener(evt, reset, { passive: true }));
    reset();
    return {
      refresh: reset,
      dispose() {
        clearTimeout(timer);
        ['pointerdown', 'keydown', 'touchstart', 'visibilitychange'].forEach(evt => document.removeEventListener(evt, reset));
      }
    };
  }
};

export default SecurityService;
