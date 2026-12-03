/* ==========================================================================
   MaSoub Store — Visual effects engine
   Motion is optional, GPU-friendly and honours prefers-reduced-motion.
   ========================================================================== */

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const FX = {
  enabled: true,
  setEnabled(on) {
    this.enabled = !!on;
    document.body.classList.toggle('fx-off', !on);
  }
};

/* ---------------- Toast ---------------- */
let toastTimer = null;
export function toast(message, type = 'info') {
  let el = document.getElementById('ms-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'ms-toast';
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.dataset.type = type;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}

/* ---------------- Reveal on scroll ---------------- */
export function initReveal() {
  const els = document.querySelectorAll('.reveal:not(.in)');
  if (!('IntersectionObserver' in window) || reduced()) {
    els.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px' });
  els.forEach(el => io.observe(el));
}

/* ---------------- 3D tilt / holo foil ---------------- */
export function bindTilt(scope = document) {
  if (reduced()) return;
  scope.querySelectorAll('[data-tilt]').forEach(card => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    let raf = 0;
    card.addEventListener('pointermove', e => {
      if (!FX.enabled) return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.style.setProperty('--rx', ((0.5 - py) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 11).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
    }, { passive: true });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

/* ---------------- Magnetic buttons ---------------- */
export function bindMagnetic(scope = document) {
  if (reduced()) return;
  scope.querySelectorAll('[data-magnetic]').forEach(el => {
    if (el.dataset.magBound) return;
    el.dataset.magBound = '1';
    el.addEventListener('pointermove', e => {
      if (!FX.enabled) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width;
      const y = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.transform = `translate(${(x * 7).toFixed(1)}px,${(y * 5).toFixed(1)}px)`;
    }, { passive: true });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
}

/* ---------------- Aurora particle canvas ---------------- */
export function initParticles(canvas) {
  if (!canvas || reduced()) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  let particles = [];
  let raf = 0;
  let running = true;

  const resize = () => {
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(54, Math.floor(w / 28));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.7 + 0.4, vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
      a: Math.random() * 0.5 + 0.15, gold: Math.random() > 0.55
    }));
  };

  const draw = () => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    if (FX.enabled) {
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; if (p.y > h + 10) p.y = -10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? `rgba(242,193,78,${p.a})` : `rgba(255,77,94,${p.a})`;
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) draw(); else cancelAnimationFrame(raf);
  });
  return { resize };
}

/* ---------------- Confetti ---------------- */
export function confettiBurst(origin) {
  if (reduced()) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'confetti-canvas';
  canvas.width = window.innerWidth * Math.min(devicePixelRatio, 2);
  canvas.height = window.innerHeight * Math.min(devicePixelRatio, 2);
  canvas.style.width = '100vw'; canvas.style.height = '100vh';
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(Math.min(devicePixelRatio, 2), Math.min(devicePixelRatio, 2));
  const W = window.innerWidth, H = window.innerHeight;
  const ox = origin ? origin.x : W / 2;
  const oy = origin ? origin.y : H * 0.35;
  const colors = ['#ff0f2b', '#ff4d5e', '#f2c14e', '#ffffff', '#25d366'];
  const pieces = Array.from({ length: 90 }, () => ({
    x: ox + (Math.random() - 0.5) * 80, y: oy + (Math.random() - 0.5) * 40,
    vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 12 - 3,
    g: 0.32 + Math.random() * 0.16, w: 5 + Math.random() * 7, h: 8 + Math.random() * 9,
    rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)], life: 150
  }));
  let frame = 0;
  const tick = () => {
    frame++;
    ctx.clearRect(0, 0, W, H);
    pieces.forEach(p => {
      p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.995; p.rot += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - frame / 150);
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (frame < 155) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}

/* ---------------- Fly-to-cart ---------------- */
export function flyToCart(fromEl, imageSrc) {
  if (reduced() || !fromEl) return;
  const target = document.getElementById('cart-btn');
  if (!target) return;
  const start = fromEl.getBoundingClientRect();
  const end = target.getBoundingClientRect();
  const node = document.createElement('div');
  node.className = 'fly-item';
  if (imageSrc) { const img = new Image(); img.src = imageSrc; img.alt = ''; node.appendChild(img); }
  node.style.left = start.left + start.width / 2 - 34 + 'px';
  node.style.top = start.top + start.height / 2 - 34 + 'px';
  document.body.appendChild(node);
  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + end.height / 2 - (start.top + start.height / 2);
  node.animate([
    { transform: 'translate(0,0) scale(1)', opacity: 1 },
    { transform: `translate(${dx * 0.55}px,${dy * 0.35 - 70}px) scale(.8)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${dx}px,${dy}px) scale(.22)`, opacity: 0.3 }
  ], { duration: 720, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => node.remove();
}

/* ---------------- Copy helper ---------------- */
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

/* ---------------- QR (vendored MIT library, window.qrcode) ---------------- */
export function qrSVG(text, options = {}) {
  if (typeof window.qrcode !== 'function') return '';
  try {
    const qr = window.qrcode(0, options.ecc || 'M');
    qr.addData(String(text));
    qr.make();
    const count = qr.getModuleCount();
    const cell = 5;
    const margin = 4;
    const size = count * cell + margin * 2;
    let path = '';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) path += `M${c * cell + margin},${r * cell + margin}h${cell}v${cell}h-${cell}z`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${options.width || 220}" height="${options.width || 220}" role="img" aria-label="QR code"><rect width="${size}" height="${size}" fill="#ffffff"/><path d="${path}" fill="${options.color || '#09090a'}"/></svg>`;
  } catch (err) {
    console.warn('QR generation failed', err);
    return '';
  }
}

/* ---------------- Page progress bar ---------------- */
export function initProgress() {
  const bar = document.getElementById('page-progress');
  if (!bar) return;
  const update = () => {
    const scroll = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (max > 0 ? Math.min(100, (scroll / max) * 100) : 0) + '%';
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------------- Count-up numbers ---------------- */
export function countUp(el, to, duration = 1100) {
  if (!el) return;
  if (reduced()) { el.textContent = String(to); return; }
  const start = performance.now();
  const from = 0;
  const step = now => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * eased).toLocaleString('en-US');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
