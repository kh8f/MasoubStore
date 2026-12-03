/* ==========================================================================
   MaSoub Store — Bespoke Product Artwork Engine
   Dependency-free layered SVG artwork in the crimson / gold / obsidian DNA.
   ========================================================================== */
let seq = 0;
const uid = () => 'a' + (++seq) + Math.random().toString(36).slice(2, 6);

const C = {
  bg: '#09090a', ink: '#111114', card: '#141416', red: '#ff0f2b', soft: '#ff4d5e',
  gold: '#f2c14e', goldDeep: '#a8700a', green: '#25d366', white: '#f6f6f8', dim: '#8c8d96'
};

function frame(id, extra = '') {
  return `
  <defs>
    <radialGradient id="bg${id}" cx="30%" cy="20%" r="90%">
      <stop offset="0" stop-color="#22161a"/><stop offset=".55" stop-color="#0e0e10"/><stop offset="1" stop-color="#08080a"/>
    </radialGradient>
    <linearGradient id="red${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff4d5e"/><stop offset=".5" stop-color="#ff0f2b"/><stop offset="1" stop-color="#a30016"/>
    </linearGradient>
    <linearGradient id="gold${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#f2c14e"/><stop offset="1" stop-color="#a8700a"/>
    </linearGradient>
    <linearGradient id="glass${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".04"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/>
    </linearGradient>
    <linearGradient id="emerald${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6dffb0"/><stop offset=".55" stop-color="#25d366"/><stop offset="1" stop-color="#0a7a45"/>
    </linearGradient>
    <pattern id="grid${id}" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0v32" fill="none" stroke="#ffffff" stroke-opacity=".045"/>
    </pattern>
    <pattern id="dots${id}" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#ffffff" fill-opacity=".10"/>
    </pattern>
    <filter id="blur${id}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="26"/></filter>
    <filter id="soft${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
    <filter id="shadow${id}" x="-40%" y="-40%" width="180%" height="180%">
      <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000" flood-opacity=".55"/>
    </filter>
    ${extra}
  </defs>
  <rect width="800" height="600" fill="url(#bg${id})"/>
  <rect width="800" height="600" fill="url(#grid${id})"/>
  <circle cx="640" cy="110" r="210" fill="${C.red}" opacity=".20" filter="url(#blur${id})"/>
  <circle cx="130" cy="500" r="190" fill="${C.gold}" opacity=".13" filter="url(#blur${id})"/>
  <path d="M-40 470 Q 200 360 420 470 T 860 430" fill="none" stroke="${C.red}" stroke-opacity=".18" stroke-width="1.5"/>`;
}

function spark(id, x, y, s, color = C.gold) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M0-16 4-4 16 0 4 4 0 16-4 4-16 0-4-4Z" fill="${color}" opacity=".9"/>
  <circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".8"/>`;
}

function shieldSeal(id, x, y, text = '4K') {
  return `<g filter="url(#shadow${id})" transform="translate(${x} ${y})">
    <circle r="34" fill="#0b0b0d" stroke="url(#gold${id})" stroke-width="2.5"/>
    <circle r="27" fill="none" stroke="${C.gold}" stroke-opacity=".3"/>
    <text y="6" text-anchor="middle" font-family="Arial Black, Arial" font-size="17" font-weight="900" fill="url(#gold${id})">${text}</text>
  </g>`;
}

function chromeLabel(id, x, y, w, text, color = C.gold, fill = 'rgba(9,9,10,.72)') {
  return `<g transform="translate(${x} ${y})">
    <rect width="${w}" height="34" rx="17" fill="${fill}" stroke="${color}" stroke-opacity=".5"/>
    <text x="${w / 2}" y="23" text-anchor="middle" font-family="Tajawal, Arial" font-size="15" font-weight="700" letter-spacing="1" fill="${color}">${text}</text>
  </g>`;
}

function svg(kind, label) {
  const id = uid();
  const tag = label ? String(label).replace(/[<>&"]/g, '') : '';
  let body = '';

  switch (kind) {
    case 'barqtv': {
      body = `
      <g filter="url(#shadow${id})">
        <rect x="150" y="120" width="500" height="300" rx="26" fill="#0c0c0e" stroke="url(#glass${id})" stroke-width="2"/>
        <rect x="166" y="136" width="468" height="268" rx="16" fill="#08080a" stroke="#ffffff" stroke-opacity=".06"/>
        <rect x="166" y="136" width="468" height="268" rx="16" fill="url(#glass${id})" opacity=".5"/>
        <g opacity=".9">
          <circle cx="400" cy="270" r="118" fill="none" stroke="${C.red}" stroke-opacity=".28" stroke-width="1.5"/>
          <circle cx="400" cy="270" r="152" fill="none" stroke="${C.gold}" stroke-opacity=".16" stroke-width="1.5" stroke-dasharray="4 9"/>
          <circle cx="400" cy="270" r="188" fill="none" stroke="${C.soft}" stroke-opacity=".10" stroke-width="1"/>
        </g>
        <circle cx="400" cy="270" r="74" fill="url(#red${id})" opacity=".16" filter="url(#soft${id})"/>
        <g transform="translate(400 270)">
          <circle r="64" fill="#0b0b0d" stroke="url(#gold${id})" stroke-width="2"/>
          <circle r="54" fill="url(#red${id})"/>
          <path d="M-16-27 34 0-16 27Z" fill="#fff"/>
          <g stroke="url(#gold${id})" stroke-width="3" stroke-linecap="round" opacity=".9">
            <path d="M-98-26v52"/><path d="M-84-40v80"/><path d="M84-40v80"/><path d="M98-26v52"/>
          </g>
        </g>
      </g>
      <g transform="translate(400 470)">
        <rect x="-150" y="-22" width="300" height="46" rx="23" fill="rgba(9,9,10,.8)" stroke="url(#gold${id})" stroke-opacity=".55"/>
        <text y="8" text-anchor="middle" font-family="Arial Black, Arial" font-size="20" font-weight="900" letter-spacing="4" fill="url(#gold${id})">4K ULTRA HD</text>
      </g>
      ${chromeLabel(id, 60, 520, 150, 'LIVE 20,000+', C.soft)}
      ${chromeLabel(id, 590, 520, 150, 'BARQ TV', C.gold)}
      <g transform="translate(238 470)" opacity=".9">
        ${[14, 30, 20, 38, 16, 28].map((h, i) => `<rect x="${i * 12}" y="${-h}" width="6" height="${h}" rx="3" fill="url(#red${id})"/>`).join('')}
      </g>
      ${spark(id, 660, 180, 1.1)}
      ${spark(id, 130, 210, .7, C.soft)}`;
      break;
    }
    case 'barqbox': {
      body = `
      <g filter="url(#shadow${id})" transform="translate(400 300)">
        <ellipse cx="0" cy="120" rx="200" ry="26" fill="#000" opacity=".5"/>
        <rect x="-190" y="-8" width="380" height="120" rx="26" fill="#101013" stroke="url(#glass${id})" stroke-width="2"/>
        <rect x="-170" y="10" width="340" height="10" rx="5" fill="url(#red${id})" opacity=".85"/>
        <circle cx="118" cy="72" r="7" fill="${C.gold}"/>
        <text x="-142" y="78" font-family="Arial Black, Arial" font-size="26" font-weight="900" letter-spacing="5" fill="url(#gold${id})">BARQ BOX</text>
        <g transform="translate(0 -80)">
          <rect x="-120" y="-42" width="240" height="84" rx="20" fill="url(#glass${id})" stroke="#ffffff" stroke-opacity=".1"/>
          <text y="10" text-anchor="middle" font-family="Arial Black, Arial" font-size="30" font-weight="900" letter-spacing="6" fill="#fff">4K</text>
        </g>
        <g opacity=".85">
          <path d="M-150-120a190 190 0 0 1 300 0" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
          <path d="M-105-150a265 265 0 0 1 210 0" fill="none" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round" opacity=".4"/>
          <path d="M-60-180a340 340 0 0 1 120 0" fill="none" stroke="${C.soft}" stroke-width="2" stroke-linecap="round" opacity=".3"/>
        </g>
      </g>
      ${chromeLabel(id, 60, 520, 168, 'ANTI-FREEZE', C.soft)}
      ${chromeLabel(id, 592, 520, 148, 'INSTANT', C.gold)}
      ${spark(id, 650, 170, 1)}
      <circle cx="140" cy="160" r="90" fill="${C.red}" opacity=".12" filter="url(#blur${id})"/>`;
      break;
    }
    case 'youtube': {
      body = `
      <g filter="url(#shadow${id})" transform="translate(400 290)">
        <rect x="-235" y="-150" width="470" height="300" rx="30" fill="#0d0d10" stroke="url(#glass${id})" stroke-width="2"/>
        <rect x="-235" y="-150" width="470" height="300" rx="30" fill="url(#glass${id})" opacity=".4"/>
        <circle r="104" fill="url(#red${id})" opacity=".18" filter="url(#soft${id})"/>
        <rect x="-74" y="-52" width="148" height="104" rx="30" fill="url(#red${id})"/>
        <path d="M-16-26 34 0-16 26Z" fill="#fff"/>
        <g font-family="Arial Black, Arial" text-anchor="middle">
          <text y="108" font-size="24" font-weight="900" letter-spacing="6" fill="#fff">NO ADS • 4K</text>
        </g>
      </g>
      <g transform="translate(635 445)">
        <circle r="58" fill="#0b0b0d" stroke="url(#gold${id})" stroke-width="2.5"/>
        <circle r="48" fill="none" stroke="${C.gold}" stroke-opacity=".28"/>
        <text y="-4" text-anchor="middle" font-family="Arial" font-size="12" font-weight="700" letter-spacing="1" fill="${C.gold}">METALLIC</text>
        <text y="18" text-anchor="middle" font-family="Arial Black, Arial" font-size="19" font-weight="900" fill="url(#gold${id})">SEAL</text>
      </g>
      ${chromeLabel(id, 62, 520, 160, 'PREMIUM', C.soft)}
      ${chromeLabel(id, 596, 520, 144, '12 MONTHS', C.gold)}
      ${spark(id, 650, 150, 1.1)}
      ${spark(id, 160, 175, .6, C.soft)}`;
      break;
    }
    case 'gemini': {
      body = `
      <defs>
        <linearGradient id="prism${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#7dd3fc"/><stop offset=".4" stop-color="#a78bfa"/><stop offset=".7" stop-color="#ff4d5e"/><stop offset="1" stop-color="#f2c14e"/>
        </linearGradient>
      </defs>
      <g filter="url(#shadow${id})" transform="translate(400 285)">
        <path d="M0-150 130-75 130 75 0 150-130 75-130-75Z" fill="rgba(20,20,26,.8)" stroke="url(#prism${id})" stroke-width="2"/>
        <path d="M0-150 130-75 0 0-130-75Z" fill="url(#prism${id})" opacity=".22"/>
        <path d="M0 0 130-75v150L0 150Z" fill="url(#prism${id})" opacity=".14"/>
        <g stroke="url(#prism${id})" stroke-width="1.2" opacity=".55" fill="none">
          <path d="M0-150 0 150M-130-75 130 75M130-75-130 75M0-150 130 75M-130-75 0 0"/>
        </g>
        <g fill="#fff">
          <circle cx="0" cy="0" r="7"/><circle cx="65" cy="-38" r="4" opacity=".8"/><circle cx="-65" cy="38" r="4" opacity=".8"/>
          <circle cx="-65" cy="-38" r="3" opacity=".6"/><circle cx="65" cy="38" r="3" opacity=".6"/>
        </g>
        ${spark(id, 0, 0, 1.6, '#fff')}
        ${spark(id, 190, -110, .9, C.gold)}
        ${spark(id, -200, 100, .8, C.soft)}
      </g>
      ${chromeLabel(id, 60, 520, 190, 'GEMINI AI', C.soft)}
      ${chromeLabel(id, 590, 520, 150, 'GOOGLE AI+', C.gold)}
      <circle cx="620" cy="150" r="100" fill="#a78bfa" opacity=".10" filter="url(#blur${id})"/>`;
      break;
    }
    case 'tiktok': {
      const handle = tag || '@yuan';
      body = `
      <defs>
        <linearGradient id="ti${id}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#3b3b42"/><stop offset=".25" stop-color="#a6a8b3"/><stop offset=".45" stop-color="#3c3c44"/>
          <stop offset=".65" stop-color="#b9bcc7"/><stop offset=".85" stop-color="#303038"/><stop offset="1" stop-color="#6a6c78"/>
        </linearGradient>
      </defs>
      <g filter="url(#shadow${id})" transform="translate(400 290) rotate(-4)">
        <rect x="-265" y="-150" width="530" height="300" rx="24" fill="url(#ti${id})"/>
        <rect x="-265" y="-150" width="530" height="300" rx="24" fill="#0a0a0c" opacity=".28"/>
        <rect x="-251" y="-136" width="502" height="272" rx="16" fill="#0b0b0e" opacity=".86" stroke="#fff" stroke-opacity=".1"/>
        <text x="-218" y="-88" font-family="Arial" font-size="12" font-weight="700" letter-spacing="5" fill="${C.dim}">COLLECTOR • 4 LETTER</text>
        <text x="0" y="16" text-anchor="middle" font-family="Arial Black, Arial" font-size="86" font-weight="900" letter-spacing="2" fill="url(#gold${id})">${handle}</text>
        <g transform="translate(0 78)">
          <circle cx="-112" cy="0" r="11" fill="#20d5ec"/>
          <path d="M-118-6c-5 0-8 4-8 8s4 8 9 8c1 0 2 0 3-.4V-1l8 3v-3l-8-2v7" fill="none" stroke="#fff" stroke-width="2"/>
          <text x="-92" y="5" font-family="Arial" font-size="14" font-weight="700" fill="#fff">TikTok Rare Handle</text>
          <g transform="translate(112 0)">
            <circle r="13" fill="#20d5ec"/>
            <path d="M-6 1 0 7 8-5" fill="none" stroke="#06060a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
        </g>
        <g opacity=".5">
          <path d="M-230-130 230 130M230-130-230 130" stroke="#fff" stroke-width=".6"/>
        </g>
      </g>
      ${chromeLabel(id, 60, 520, 168, 'RARE • VIP', C.gold)}
      ${chromeLabel(id, 610, 520, 130, 'VERIFIED', '#20d5ec')}
      ${spark(id, 660, 150, 1)}
      ${spark(id, 145, 165, .7, '#20d5ec')}`;
      break;
    }
    case 'aibot': {
      body = `
      <g filter="url(#shadow${id})" transform="translate(400 285)">
        <circle r="132" fill="none" stroke="url(#emerald${id})" stroke-width="2" opacity=".65"/>
        <circle r="168" fill="none" stroke="${C.gold}" stroke-width="1.2" opacity=".28" stroke-dasharray="3 10"/>
        <circle r="72" fill="url(#emerald${id})" opacity=".18" filter="url(#soft${id})"/>
        <g>
          <rect x="-58" y="-58" width="116" height="116" rx="30" fill="#0c120f" stroke="url(#emerald${id})" stroke-width="2"/>
          <g fill="${C.green}">
            <circle cx="-24" cy="-10" r="7"/><circle cx="24" cy="-10" r="7"/>
          </g>
          <path d="M-22 22q22 18 44 0" fill="none" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>
          <path d="M0-84v16M-84 0h16M84 0h-16" stroke="${C.gold}" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="0" cy="-92" r="5" fill="${C.gold}"/>
        </g>
        <g transform="translate(-170 60)" opacity=".95">
          <rect x="-70" y="-30" width="140" height="60" rx="16" fill="#101812" stroke="${C.green}" stroke-opacity=".4"/>
          <text x="0" y="6" text-anchor="middle" font-family="Arial" font-size="13" fill="${C.green}">auto-reply • 24/7</text>
        </g>
        <g transform="translate(170 -60)" opacity=".95">
          <rect x="-70" y="-30" width="140" height="60" rx="16" fill="#171408" stroke="${C.gold}" stroke-opacity=".4"/>
          <text x="0" y="6" text-anchor="middle" font-family="Arial" font-size="13" fill="${C.gold}">CRM + orders</text>
        </g>
        <g stroke="${C.green}" stroke-opacity=".35" stroke-width="1.5" fill="none">
          <path d="M-100 60  -190 100"/><path d="M100-60 190-100"/>
        </g>
      </g>
      ${chromeLabel(id, 60, 520, 180, 'MASOUB AI', C.green)}
      ${chromeLabel(id, 600, 520, 140, 'EMERALD', C.gold)}
      ${spark(id, 650, 160, 1, C.green)}`;
      break;
    }
    case 'nfc': {
      body = `
      <g filter="url(#shadow${id})" transform="translate(400 300) rotate(-8)">
        <rect x="-245" y="-150" width="490" height="300" rx="26" fill="#111114" stroke="#2a2a30" stroke-width="2"/>
        <rect x="-245" y="-150" width="490" height="300" rx="26" fill="url(#dots${id})" opacity=".6"/>
        <rect x="-245" y="-150" width="490" height="80" rx="26" fill="url(#red${id})" opacity=".85"/>
        <text x="-214" y="-98" font-family="Arial Black, Arial" font-size="22" font-weight="900" letter-spacing="4" fill="#fff">MASOUB</text>
        <text x="214" y="-98" text-anchor="end" font-family="Arial" font-size="13" letter-spacing="2" fill="#fff" opacity=".85">NFC • SMART</text>
        <g transform="translate(-160 40)">
          <rect x="-42" y="-34" width="84" height="68" rx="12" fill="url(#gold${id})" opacity=".9"/>
          <path d="M-42-10h84M-42 12h84M-14-34v68M14-34v68" stroke="#4a3406" stroke-width="1.4" opacity=".5"/>
        </g>
        <text x="0" y="34" font-family="Arial" font-size="15" letter-spacing="3" fill="${C.dim}">TAP TO CONNECT</text>
        <text x="-18" y="72" font-family="Arial Black, Arial" font-size="26" font-weight="900" fill="#fff">NTAG213 / 215</text>
        <g transform="translate(150 40)" fill="none" stroke="url(#gold${id})" stroke-width="3" stroke-linecap="round">
          <path d="M-30-24a48 48 0 0 1 0 48" opacity=".35"/>
          <path d="M-10-36a72 72 0 0 1 0 72" opacity=".55"/>
          <path d="M10-48a96 96 0 0 1 0 96" opacity=".8"/>
        </g>
      </g>
      ${chromeLabel(id, 60, 520, 170, 'GOOGLE REVIEWS', C.gold)}
      ${chromeLabel(id, 608, 520, 132, 'CUSTOM', C.soft)}
      ${spark(id, 660, 155, 1)}`;
      break;
    }
    default: {
      body = `
      <g filter="url(#shadow${id})" transform="translate(400 285)">
        <rect x="-230" y="-150" width="460" height="300" rx="32" fill="rgba(20,20,22,.9)" stroke="url(#glass${id})" stroke-width="2"/>
        <circle r="86" fill="url(#red${id})" opacity=".2" filter="url(#soft${id})"/>
        <g transform="translate(0 -6)">
          <path d="M0-78 68-39 68 39 0 78-68 39-68-39Z" fill="none" stroke="url(#gold${id})" stroke-width="2"/>
          <path d="M0-78 0 78M-68-39 68 39M68-39-68 39" stroke="${C.gold}" stroke-opacity=".25"/>
          ${spark(id, 0, 0, 1.4)}
        </g>
        <text y="128" text-anchor="middle" font-family="Arial" font-size="14" letter-spacing="5" fill="${C.dim}">DIGITAL • PREMIUM</text>
      </g>
      ${chromeLabel(id, 60, 520, 150, 'MASOUB', C.soft)}
      ${chromeLabel(id, 600, 520, 140, 'PREMIUM', C.gold)}`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600" role="img" aria-label="MASOUB STORE product artwork">
    ${frame(id)}
    <rect x="1" y="1" width="798" height="598" rx="0" fill="none" stroke="${C.gold}" stroke-opacity=".14"/>
    ${body}
    <text x="400" y="580" text-anchor="middle" font-family="Arial" font-size="11" letter-spacing="6" fill="#ffffff" opacity=".28">MASOUBSTORE.NETLIFY.APP</text>
  </svg>`;
}

export function artworkDataURI(kind, label) {
  const raw = svg(kind, label);
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(raw);
}

export function productArtwork(product, variantLabel) {
  if (product && product.img) return product.img;
  return artworkDataURI(product && product.art, variantLabel);
}

/* Canvas compression for merchant uploads → lightweight data URL. */
export function compressImage(file, maxSize = 1100, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error('Not an image'));
    if (file.size > 12 * 1024 * 1024) return reject(new Error('Image too large'));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * ratio));
        const h = Math.max(1, Math.round(img.height * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        let out = canvas.toDataURL('image/webp', quality);
        if (!out.startsWith('data:image/webp')) out = canvas.toDataURL('image/jpeg', quality);
        URL.revokeObjectURL(url);
        resolve(out);
      } catch (err) { URL.revokeObjectURL(url); reject(err); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Cannot read image')); };
    img.src = url;
  });
}

export default artworkDataURI;
