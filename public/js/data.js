/* ==========================================================================
   MaSoub Store | معصوب ستور — Catalog & Brand Seed Data
   All merchant-editable content lives in localStorage after first boot.
   ========================================================================== */

export const STORE_VERSION = 3;

export const CURRENCIES = {
  SAR: { code: 'SAR', ar: 'ر.س', en: 'SAR', rate: 1, decimals: 0 },
  USD: { code: 'USD', ar: '$', en: '$', rate: 0.2667, decimals: 2 },
  AED: { code: 'AED', ar: 'د.إ', en: 'AED', rate: 0.98, decimals: 2 }
};

export const DEFAULT_SETTINGS = {
  name: { ar: 'معصوب ستور', en: 'MASOUB STORE' },
  tagline: {
    ar: 'اشتراكاتك الرقمية الرسمية — تسليم فوري، ضمان ذهبي، ودعم بشري على مدار الساعة.',
    en: 'Official digital subscriptions — instant delivery, gold warranty and human support around the clock.'
  },
  wa: '966578166461',
  waDisplay: '0578166461',
  email: 'support@masoubstore.netlify.app',
  domain: 'https://masoubstore.netlify.app/',
  announce: {
    ar: '⚡ عرض الافتتاح: خصم إضافي 10% بكود MASOUB10 — تسليم فوري 24/7',
    en: '⚡ Launch offer: extra 10% off with code MASOUB10 — instant delivery 24/7'
  },
  announceOn: true,
  socials: {
    instagram: 'https://instagram.com/',
    snapchat: 'https://snapchat.com/',
    tiktok: 'https://tiktok.com/',
    x: 'https://x.com/'
  },
  flashSaleEnd: 0,
  freeTrialEnabled: true,
  supportMessage: {
    ar: 'السلام عليكم معصوب ستور، عندي استفسار / أحتاج دعم فني بخصوص...',
    en: 'Hello MASOUB STORE, I have an inquiry / I need technical support regarding...'
  },
  trust: [
    { icon: 'bolt', ar: 'تسليم فوري', en: 'Instant delivery', subAr: 'نجهّز طلبك خلال دقائق', subEn: 'Activated within minutes' },
    { icon: 'shield', ar: 'ضمان ذهبي', en: 'Gold warranty', subAr: 'ضمان طوال مدة الاشتراك', subEn: 'Covered for the full term' },
    { icon: 'check', ar: 'اشتراكات رسمية', en: 'Official subscriptions', subAr: 'مصادر موثوقة 100%', subEn: '100% trusted sources' },
    { icon: 'head', ar: 'دعم مباشر', en: 'Live support', subAr: 'واتساب بشري 24/7', subEn: 'Human WhatsApp 24/7' }
  ]
};

export const DEFAULT_CATEGORIES = [
  { id: 'iptv', order: 1, name: { ar: 'البث والتلفزيون', en: 'Streaming & TV' } },
  { id: 'youtube', order: 2, name: { ar: 'يوتيوب بريميوم', en: 'YouTube Premium' } },
  { id: 'ai', order: 3, name: { ar: 'الذكاء الاصطناعي', en: 'AI Subscriptions' } },
  { id: 'usernames', order: 4, name: { ar: 'يوزرات نادرة', en: 'Rare Usernames' } },
  { id: 'automation', order: 5, name: { ar: 'الأتمتة والأعمال', en: 'AI & Automation' } },
  { id: 'nfc', order: 6, name: { ar: 'بطاقات NFC', en: 'NFC Products' } }
];

const P = (id, cat, ar, en, art, order) => ({ id, cat, order, art, name: { ar, en }, desc: { ar: '', en: '' }, img: '', badges: [], soldOut: false, featured: false, variants: [] });

export const DEFAULT_PRODUCTS = [
  {
    ...P('barq-tv', 'iptv', 'اشتراك برق TV', 'Barq TV Subscription', 'barqtv', 1),
    desc: {
      ar: 'أقوى اشتراك IPTV عربي وعالمي بجودة 4K UHD. أكثر من 20,000 قناة، مكتبة أفلام ومسلسلات ضخمة، وثبات عالٍ على جميع الأجهزة. يصلح للجوال، التلفزيون الذكي، رسيفر أندرويد والكمبيوتر.',
      en: 'The strongest Arabic & international IPTV subscription in 4K UHD. 20,000+ live channels, a massive VOD library and rock-solid stability on every device — mobile, smart TV, Android box and desktop.'
    },
    art: 'barqtv', featured: true, rating: 4.9, sold: 1840, activation: 'device',
    badges: [{ text: { ar: 'الأكثر مبيعاً', en: 'Best Seller' }, color: '#ff0f2b' }, { text: { ar: 'تسليم فوري', en: 'Instant Delivery' }, color: '#25d366' }],
    features: {
      ar: ['أكثر من 20,000 قناة مباشرة', 'جودة 4K / FHD / HD', 'مكتبة أفلام ومسلسلات VOD', 'يعمل على 5 أجهزة', 'تفعيل فوري خلال دقائق', 'دعم فني طوال الاشتراك'],
      en: ['20,000+ live channels', '4K / FHD / HD quality', 'Huge movies & series VOD', 'Works on 5 devices', 'Activated within minutes', 'Support for the full term']
    },
    variants: [
      { id: 'trial', label: { ar: 'تجربة 12 ساعة مجاناً', en: '12-Hour Free Trial' }, price: 0, old: 0, stock: '', soldOut: false, badges: [{ text: { ar: 'تجربة مجانية', en: 'Free Trial' }, color: '#25d366' }] },
      { id: '1m', label: { ar: 'شهر واحد', en: '1 Month' }, price: 35, old: 55, stock: '', soldOut: false },
      { id: '3m', label: { ar: '3 أشهر', en: '3 Months' }, price: 79, old: 129, stock: '', soldOut: false, badges: [{ text: { ar: 'أفضل سعر', en: 'Best Price' }, color: '#f2c14e' }] },
      { id: '6m', label: { ar: '6 أشهر', en: '6 Months' }, price: 129, old: 199, stock: '', soldOut: false },
      { id: '12m', label: { ar: '12 شهراً', en: '12 Months' }, price: 199, old: 329, stock: '', soldOut: false, badges: [{ text: { ar: 'الخيار الأوفر', en: 'Best Value' }, color: '#ff0f2b' }] }
    ]
  },
  {
    ...P('barq-box', 'iptv', 'اشتراك برق BOX', 'Barq BOX Subscription', 'barqbox', 2),
    desc: {
      ar: 'نسخة برق BOX المخصصة للرسيفرات وأجهزة الأندرويد مع سيرفر أسرع وتقنية Anti-Freeze. تجربة مشاهدة سينمائية بجودة 4K وتفعيل فوري مع ضمان ذهبي.',
      en: 'Barq BOX edition tuned for set-top boxes and Android devices, with a faster server and Anti-Freeze technology. A cinematic 4K experience, instant activation and a gold warranty.'
    },
    featured: true, rating: 4.8, sold: 1210, activation: 'device',
    badges: [{ text: { ar: 'ضمان ذهبي', en: 'Gold Warranty' }, color: '#f2c14e' }],
    features: {
      ar: ['سيرفر BOX المخصص للرسيفرات', 'تقنية Anti-Freeze', 'جودة 4K UHD', 'تفعيل فوري', 'ضمان ذهبي', 'دعم فني 24/7'],
      en: ['Dedicated BOX server', 'Anti-Freeze technology', '4K UHD quality', 'Instant activation', 'Gold warranty', '24/7 technical support']
    },
    variants: [
      { id: 'trial', label: { ar: 'تجربة 12 ساعة مجاناً', en: '12-Hour Free Trial' }, price: 0, old: 0, stock: '', soldOut: false, badges: [{ text: { ar: 'تجربة مجانية', en: 'Free Trial' }, color: '#25d366' }] },
      { id: '1m', label: { ar: 'شهر واحد', en: '1 Month' }, price: 35, old: 55, stock: '', soldOut: false },
      { id: '3m', label: { ar: '3 أشهر', en: '3 Months' }, price: 79, old: 129, stock: '', soldOut: false },
      { id: '6m', label: { ar: '6 أشهر', en: '6 Months' }, price: 129, old: 199, stock: '', soldOut: false },
      { id: '12m', label: { ar: '12 شهراً', en: '12 Months' }, price: 199, old: 329, stock: '', soldOut: false, badges: [{ text: { ar: 'الأكثر مبيعاً', en: 'Best Seller' }, color: '#ff0f2b' }] }
    ]
  },
  {
    ...P('youtube-premium', 'youtube', 'يوتيوب بريميوم', 'YouTube Premium', 'youtube', 3),
    desc: {
      ar: 'مشاهدة يوتيوب بدون إعلانات مع التشغيل في الخلفية والتحميل دون اتصال وYouTube Music. حسابات فردية أو عائلية رسمية على بريدك الشخصي.',
      en: 'Ad-free YouTube with background play, offline downloads and YouTube Music. Official individual or family plans on your personal Google account.'
    },
    rating: 4.9, sold: 960, activation: 'email', featured: true,
    badges: [{ text: { ar: 'بدون إعلانات', en: 'No Ads' }, color: '#ff0f2b' }, { text: { ar: '4K', en: '4K' }, color: '#f2c14e' }],
    features: {
      ar: ['بدون إعلانات نهائياً', 'تشغيل في الخلفية', 'تحميل للمشاهدة بدون اتصال', 'YouTube Music مجاناً', 'جودة 4K', 'تفعيل على بريدك الشخصي'],
      en: ['Zero ads', 'Background playback', 'Offline downloads', 'YouTube Music included', '4K streaming', 'Activated on your own email']
    },
    variants: [
      { id: 'ind-1m', label: { ar: 'فردي — شهر', en: 'Individual — 1M' }, price: 22, old: 32, stock: '', soldOut: false, badges: [{ text: { ar: 'تسليم فوري', en: 'Instant Delivery' }, color: '#25d366' }] },
      { id: 'ind-12m', label: { ar: 'فردي — 12 شهر', en: 'Individual — 12M' }, price: 129, old: 259, stock: '', soldOut: false, badges: [{ text: { ar: 'الخيار الأوفر', en: 'Best Value' }, color: '#f2c14e' }] },
      { id: 'fam-1m', label: { ar: 'عائلي — شهر', en: 'Family — 1M' }, price: 39, old: 59, stock: '', soldOut: false },
      { id: 'fam-12m', label: { ar: 'عائلي — 12 شهر', en: 'Family — 12M' }, price: 219, old: 399, stock: '', soldOut: false, badges: [{ text: { ar: 'أفضل سعر', en: 'Best Price' }, color: '#ff0f2b' }] }
    ]
  },
  {
    ...P('google-ai', 'ai', 'Google AI Plus / Gemini Plus', 'Google AI Plus / Gemini Plus', 'gemini', 4),
    desc: {
      ar: 'اشتراك Google AI Plus مع Gemini الأحدث: كتابة إبداعية، تحليل صور ومستندات، وأدوات ذكاء اصطناعي متقدمة داخل حساب Google الخاص بك مع مساحة سحابية إضافية.',
      en: 'Google AI Plus with the latest Gemini: creative writing, image & document analysis and advanced AI tools inside your own Google account, plus extra cloud storage.'
    },
    rating: 4.8, sold: 540, activation: 'email',
    badges: [{ text: { ar: 'اشتراك رسمي', en: 'Official' }, color: '#f2c14e' }],
    features: {
      ar: ['أحدث نماذج Gemini', 'مساحة تخزين سحابية إضافية', 'تحليل المستندات والصور', 'أدوات كتابة إبداعية', 'تفعيل رسمي على بريدك', 'دعم فني كامل'],
      en: ['Latest Gemini models', 'Extra cloud storage', 'Document & image analysis', 'Creative writing tools', 'Official activation on your email', 'Full technical support']
    },
    variants: [
      { id: '1m', label: { ar: 'شهر واحد', en: '1 Month' }, price: 39, old: 59, stock: '', soldOut: false },
      { id: '3m', label: { ar: '3 أشهر', en: '3 Months' }, price: 99, old: 159, stock: '', soldOut: false, badges: [{ text: { ar: 'أفضل سعر', en: 'Best Price' }, color: '#f2c14e' }] },
      { id: '12m', label: { ar: '12 شهراً', en: '12 Months' }, price: 299, old: 499, stock: '', soldOut: false, badges: [{ text: { ar: 'الخيار الأوفر', en: 'Best Value' }, color: '#ff0f2b' }] }
    ]
  },
  {
    ...P('tiktok-4l', 'usernames', 'يوزرات تيك توك رباعية', 'Rare 4-Letter TikTok Usernames', 'tiktok', 5),
    desc: {
      ar: 'مجموعة مختارة من يوزرات تيك توك رباعية الأحرف النادرة — حروف إنجليزية نظيفة بدون أرقام أو رموز. مع نقل ملكية رسمي وتوثيق كامل للعملية.',
      en: 'A curated collection of rare four-letter TikTok usernames — clean English letters, no numbers or symbols. Official ownership transfer with full documentation.'
    },
    rating: 5, sold: 74, activation: 'note',
    badges: [{ text: { ar: 'نادر', en: 'Rare' }, color: '#f2c14e' }],
    features: {
      ar: ['4 أحرف إنجليزية فقط', 'بدون أرقام أو رموز', 'نقل ملكية رسمي', 'توثيق كامل للعملية', 'خصوصية تامة', 'دعم حتى إتمام النقل'],
      en: ['Exactly 4 English letters', 'No numbers or symbols', 'Official ownership transfer', 'Full documented process', 'Total privacy', 'Support until transfer completes']
    },
    variants: [
      { id: 'u1', label: { ar: '@yuan', en: '@yuan' }, price: 899, old: 1200, stock: '', soldOut: false },
      { id: 'u2', label: { ar: '@zevn', en: '@zevn' }, price: 749, old: 990, stock: '', soldOut: false, badges: [{ text: { ar: 'متاح', en: 'Available' }, color: '#25d366' }] },
      { id: 'u3', label: { ar: '@qori', en: '@qori' }, price: 649, old: 850, stock: '', soldOut: true, badges: [{ text: { ar: 'تم البيع', en: 'Sold Out' }, color: '#ff0f2b' }] },
      { id: 'u4', label: { ar: '@niva', en: '@niva' }, price: 549, old: 700, stock: '', soldOut: false }
    ]
  },
  {
    ...P('masoub-ai', 'automation', 'MASOUB AI — رد تلقائي وCRM', 'MASOUB AI — WhatsApp Auto-Reply & CRM', 'aibot', 6),
    desc: {
      ar: 'مساعد ذكي يدير واتساب متجرك 24/7: ردود تلقائية ذكية، تأكيد الطلبات، متابعة العملاء، وتقارير مبيعات — كل ذلك عبر لوحة تحكم عربية بسيطة.',
      en: 'An AI assistant that runs your WhatsApp store 24/7: smart auto-replies, order confirmation, customer follow-up and sales reports — all from a simple dashboard.'
    },
    rating: 4.9, sold: 210, activation: 'note', featured: true,
    badges: [{ text: { ar: 'ذكاء اصطناعي', en: 'AI Powered' }, color: '#25d366' }],
    features: {
      ar: ['ردود تلقائية بذكاء اصطناعي', 'تأكيد الطلبات تلقائياً', 'لوحة CRM لمتابعة العملاء', 'تقارير مبيعات لحظية', 'ربط مباشر برقم واتساب', 'تدريب كامل على النظام'],
      en: ['AI-powered auto replies', 'Automatic order confirmation', 'CRM dashboard for customers', 'Real-time sales reports', 'Connect your WhatsApp number', 'Full onboarding & training']
    },
    variants: [
      { id: 'trial', label: { ar: 'تجربة مجانية', en: 'Free Trial' }, price: 0, old: 0, stock: '', soldOut: false, badges: [{ text: { ar: 'تجربة مجانية', en: 'Free Trial' }, color: '#25d366' }] },
      { id: '1m', label: { ar: 'شهر واحد', en: '1 Month' }, price: 49, old: 79, stock: '', soldOut: false },
      { id: '3m', label: { ar: '3 أشهر', en: '3 Months' }, price: 119, old: 189, stock: '', soldOut: false },
      { id: '6m', label: { ar: '6 أشهر', en: '6 Months' }, price: 199, old: 299, stock: '', soldOut: false, badges: [{ text: { ar: 'الأكثر مبيعاً', en: 'Best Seller' }, color: '#ff0f2b' }] },
      { id: '1y', label: { ar: 'سنة كاملة', en: '1 Year' }, price: 349, old: 549, stock: '', soldOut: false, badges: [{ text: { ar: 'الخيار الأوفر', en: 'Best Value' }, color: '#f2c14e' }] }
    ]
  },
  {
    ...P('nfc-cards', 'nfc', 'بطاقات وستاندات NFC الذكية', 'Smart NFC Cards & Stands', 'nfc', 7),
    desc: {
      ar: 'بطاقات وستاندات NFC فاخرة لتقييمات جوجل الذكية أو المنيو الرقمي. شريحة NTAG213/NTAG215 أصلية، تصميم مطفي فاخر، وبرمجة جاهزة حسب طلبك.',
      en: 'Premium NFC cards and stands for Google reviews or a digital menu. Genuine NTAG213/NTAG215 chip, luxury matte finish and custom programming included.'
    },
    rating: 4.9, sold: 380, activation: 'note',
    badges: [{ text: { ar: 'يُبرمج حسب طلبك', en: 'Custom Programmed' }, color: '#f2c14e' }],
    features: {
      ar: ['شريحة NTAG213 / NTAG215 أصلية', 'برمجة مجانية حسب طلبك', 'تصميم مطفي فاخر', 'مناسب للمطاعم والمتاجر', 'يعمل بدون تطبيق', 'شحن سريع داخل السعودية'],
      en: ['Genuine NTAG213 / NTAG215 chip', 'Free custom programming', 'Luxury matte finish', 'Perfect for restaurants & shops', 'No app required', 'Fast shipping inside Saudi Arabia']
    },
    variants: [
      { id: 'c213', label: { ar: 'بطاقة NTAG213', en: 'NTAG213 Card' }, price: 59, old: 89, stock: '', soldOut: false },
      { id: 'c215', label: { ar: 'بطاقة NTAG215', en: 'NTAG215 Card' }, price: 69, old: 99, stock: '', soldOut: false, badges: [{ text: { ar: 'الأكثر مبيعاً', en: 'Best Seller' }, color: '#ff0f2b' }] },
      { id: 's215', label: { ar: 'ستاند NTAG215', en: 'NTAG215 Stand' }, price: 89, old: 129, stock: '', soldOut: false },
      { id: 'menu', label: { ar: 'ستاند منيو رقمي', en: 'Digital Menu Stand' }, price: 109, old: 159, stock: '', soldOut: false, badges: [{ text: { ar: 'أفضل سعر', en: 'Best Price' }, color: '#f2c14e' }] }
    ]
  }
];

export const DEFAULT_PROMOS = [
  { code: 'MASOUB10', type: 'percent', value: 10, min: 0, active: true, uses: 0, maxUses: 500 },
  { code: 'GOLD25', type: 'fixed', value: 25, min: 99, active: true, uses: 0, maxUses: 200 }
];

export const DEFAULT_REVIEWS = [
  { id: 'r1', name: { ar: 'mystore1409', en: 'mystore1409' }, rating: 5, date: '2026/11/04', text: { ar: 'متعاون جدا ومتابع لطلبي اول باول كل الشكر والتقدير 💐', en: 'متعاون جدا ومتابع لطلبي اول باول كل الشكر والتقدير 💐' } },
  { id: 'r2', name: { ar: 'خالد 799 7761', en: 'خالد 799 7761' }, rating: 5, date: '2026/10/26', text: { ar: 'مشاءالله تبارك الله اخذت منه اشتراك قنوات سنه الخدمه سريعه ومافيه مشاكل وتقطيع', en: 'مشاءالله تبارك الله اخذت منه اشتراك قنوات سنه الخدمه سريعه ومافيه مشاكل وتقطيع' } },
  { id: 'r3', name: { ar: 'ساهر9995', en: 'ساهر9995' }, rating: 5, date: '2026/10/13', text: { ar: 'كانت تجربه ممتازه وسريعه اشتركت معه tv سنه واموره طيبه لاتعليق ماشاءالله تبارك', en: 'كانت تجربه ممتازه وسريعه اشتركت معه tv سنه واموره طيبه لاتعليق ماشاءالله تبارك' } },
  { id: 'r4', name: { ar: 'captttain', en: 'captttain' }, rating: 5, date: '2026/10/11', text: { ar: 'الرجال ماقصر معي خدمني بسرعة ولا تأخر علي وأشكر مجهوده وحسن أخلاقـه', en: 'الرجال ماقصر معي خدمني بسرعة ولا تأخر علي وأشكر مجهوده وحسن أخلاقـه' } },
  { id: 'r5', name: { ar: 'عضو 9283 5707', en: 'عضو 9283 5707' }, rating: 5, date: '2026/10/03', text: { ar: 'ماشاء الله خدمه جميله وسرعه في الرد والتجاوب معنا ومساعدتنا 👍🏻', en: 'ماشاء الله خدمه جميله وسرعه في الرد والتجاوب معنا ومساعدتنا 👍🏻' } },
  { id: 'r6', name: { ar: 'ابوخزيم', en: 'ابوخزيم' }, rating: 5, date: '2026/09/27', text: { ar: 'ممتاز صادق ومتجاوب تم تفعيل اشتراك YouTube 👍👍❤❤👍👍❤', en: 'ممتاز صادق ومتجاوب تم تفعيل اشتراك YouTube 👍👍❤❤👍👍❤' } },
  { id: 'r7', name: { ar: 'ابو ماجد 7473584', en: 'ابو ماجد 7473584' }, rating: 5, date: '2026/09/24', text: { ar: 'خدمه سريعه وقيمه جيده .. خدمه سريعه وقيمه جيده ..', en: 'خدمه سريعه وقيمه جيده .. خدمه سريعه وقيمه جيده ..' } },
  { id: 'r8', name: { ar: '5ebh.', en: '5ebh.' }, rating: 5, date: '2026/09/24', text: { ar: 'اخذت اشتراك يوتيوب لمدة شهر وكان التعامل فوق الممتاز وسريع في الرد انصح بالتعامل منه على تحربتي وصاحب المتجر قمة في الاحترافية', en: 'اخذت اشتراك يوتيوب لمدة شهر وكان التعامل فوق الممتاز وسريع في الرد انصح بالتعامل منه على تحربتي وصاحب المتجر قمة في الاحترافية' } },
  { id: 'r9', name: { ar: 'somz1', en: 'somz1' }, rating: 5, date: '2026/09/23', text: { ar: 'افضل متجر ع الاطلاق طلبت منه يوتيوب وفنان للان 🏼 🏽', en: 'افضل متجر ع الاطلاق طلبت منه يوتيوب وفنان للان 🏼 🏽' } },
  { id: 'r10', name: { ar: 'سلمان فيصل 88', en: 'سلمان فيصل 88' }, rating: 5, date: '2026/09/22', text: { ar: 'اقوى متجر تتعامل معه والاهم انو سريع ف الرد معصوب ستور👍🏽', en: 'اقوى متجر تتعامل معه والاهم انو سريع ف الرد معصوب ستور👍🏽' } },
  { id: 'r11', name: { ar: 'العنزي b52--', en: 'العنزي b52--' }, rating: 5, date: '2026/09/03', text: { ar: 'تعاملت مع المتجر الرجل خلوق وسريع جدا وفعل لي قبل التحويل انصح بتعامل معه', en: 'تعاملت مع المتجر الرجل خلوق وسريع جدا وفعل لي قبل التحويل انصح بتعامل معه' } },
  { id: 'r12', name: { ar: 'وليد 07', en: 'وليد 07' }, rating: 5, date: '2026/08/15', text: { ar: 'ممتاز وسريع وموثوق واشكره صراحه اشتري منه يوتيوب شهري وسريع وضمان طول الشهر', en: 'ممتاز وسريع وموثوق واشكره صراحه اشتري منه يوتيوب شهري وسريع وضمان طول الشهر' } },
  { id: 'r13', name: { ar: 'عضو 81 25843', en: 'عضو 81 25843' }, rating: 5, date: '2026/08/07', text: { ar: 'سريع واهتمام بالطلب إن شاء الله استمر معاهم اشتركت شهر والتفعيل فوري', en: 'سريع واهتمام بالطلب إن شاء الله استمر معاهم اشتركت شهر والتفعيل فوري' } },
  { id: 'r14', name: { ar: 'abdulhameed18', en: 'abdulhameed18' }, rating: 5, date: '2026/08/04', text: { ar: 'سوالي الاشتراك ما اخذ 5 دقائق وبعد ما خلصنا حولت له الفلوس تعامله رهيب وسريع ماشاءالله', en: 'سوالي الاشتراك ما اخذ 5 دقائق وبعد ما خلصنا حولت له الفلوس تعامله رهيب وسريع ماشاءالله' } },
  { id: 'r15', name: { ar: 'عبدالله القرني kkssaa', en: 'عبدالله القرني kkssaa' }, rating: 5, date: '2026/07/31', text: { ar: 'ماشاءالله تبارك الله الرجال ثقه وسريع جدا بالتعامل وسلس اتعاملت معاه للمره الثانيه اشكرك كل الشكر💛', en: 'ماشاءالله تبارك الله الرجال ثقه وسريع جدا بالتعامل وسلس اتعاملت معاه للمره الثانيه اشكرك كل الشكر💛' } },
  { id: 'r16', name: { ar: 'kahled 819592', en: 'kahled 819592' }, rating: 5, date: '2026/07/10', text: { ar: 'سريع و مضمون وخلوق شريت منه اشتراك بي ان سبورت و فنااان و ما يقطع أنصحكم تاخذو منه', en: 'سريع و مضمون وخلوق شريت منه اشتراك بي ان سبورت و فنااان و ما يقطع أنصحكم تاخذو منه' } },
  { id: 'r17', name: { ar: 'ابو ريان ff', en: 'ابو ريان ff' }, rating: 5, date: '2026/07/10', text: { ar: 'أنصح بالتعامل معه. شخص محترم صادق في الوصف سريع في الرد وتمت الصفقة بكل سلاسة. أسأل الله أن يبارك له في رزقه وأتمنى له التوفيق', en: 'أنصح بالتعامل معه. شخص محترم صادق في الوصف سريع في الرد وتمت الصفقة بكل سلاسة. أسأل الله أن يبارك له في رزقه وأتمنى له التوفيق' } }
];

export const DEFAULT_FAQS = [
  { id: 'f1', q: { ar: 'كيف أطلب من المتجر؟', en: 'How do I place an order?' }, a: { ar: 'اختر المنتج والباقة، أضفها للسلة، أدخل اسمك وطريقة الدفع المفضلة ثم أرسل الطلب عبر واتساب. نؤكد الطلب ونفعّله مباشرة.', en: 'Pick a product and package, add it to the cart, enter your name and preferred payment method, then send the order on WhatsApp. We confirm and activate it right away.' } },
  { id: 'f2', q: { ar: 'هل الدفع يتم داخل الموقع؟', en: 'Do I pay inside the website?' }, a: { ar: 'لا. الموقع لا يستقبل أي مدفوعات. نتفق معك على طريقة الدفع (تحويل بنكي، STC Pay أو Apple Pay) داخل واتساب بعد استلام الطلب.', en: 'No. The website never receives payments. We agree on the payment method (bank transfer, STC Pay or Apple Pay) on WhatsApp after receiving your order.' } },
  { id: 'f3', q: { ar: 'هل توجد تجربة مجانية؟', en: 'Are there free trials?' }, a: { ar: 'نعم، تتوفر باقات تجريبية بسعر 0 ر.س لمنتجات محددة مثل برق TV و MASOUB AI. تُطلب بنفس الطريقة وبدون أي دفع.', en: 'Yes. Selected products such as Barq TV and MASOUB AI include 0 SAR trial packages. Order them the same way with no payment at all.' } },
  { id: 'f4', q: { ar: 'كيف أستخدم كود الخصم؟', en: 'How do I use a promo code?' }, a: { ar: 'اكتب الكود في خانة كود الخصم داخل السلة ثم اضغط تطبيق، وسيُحدّث الإجمالي فوراً.', en: 'Enter the code in the cart promo field and press Apply; the total updates instantly.' } },
  { id: 'f5', q: { ar: 'متى يتم التسليم؟', en: 'When is delivery?' }, a: { ar: 'معظم الطلبات تُسلّم خلال دقائق من التأكيد. أوقات الذروة قد تصل إلى 30 دقيقة كحد أقصى، وسنخبرك بالوقت بدقة.', en: 'Most orders are delivered minutes after confirmation. Peak times may take up to 30 minutes, and we will tell you the exact time.' } }
];
