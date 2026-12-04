/* ==========================================================================
   MaSoub Store — bilingual dictionary + money/date formatting helpers
   ========================================================================== */
import { CURRENCIES } from './data.js';

export const DICT = {
  ar: {
    langName: 'العربية', switchLang: 'English', dir: 'rtl',
    metaDesc: 'معصوب ستور (معصوبستور – MASOUB STORE) متجر إلكتروني سعودي للاشتراكات الرقمية الرسمية بتسليم فوري وضمان: يوتيوب بريميوم، برق TV و IPTV، Gemini Plus، يوزرات تيك توك، MASOUB AI، MASOUB BOT وكانفا برو.',
    customers: 'عميل', ratingLabel: 'تقييم', supportLabel: 'دعم', supportShort: 'الدعم الفني',
    digitalNote: 'جميع المنتجات رقمية وتُسلّم عبر واتساب. لا توجد عناوين أو شركات شحن.',
    supportMessage: 'السلام عليكم معصوب ستور، عندي استفسار بخصوص...',
    store: 'المتجر', shop: 'المنتجات', support: 'الدعم الفني والاستفسارات', admin: 'لوحة التحكم',
    cart: 'السلة', wishlist: 'المفضلة', search: 'ابحث عن منتج أو باقة...', orderNow: 'اطلب الآن عبر واتساب',
    addToCart: 'أضف للسلة', choosePackage: 'اختر الباقة', soldOut: 'نفذت الكمية', soldOutEn: 'SOLD OUT',
    askAvailability: 'تواصل للاستفسار عن التوفر', viewDetails: 'عرض التفاصيل', from: 'ابتداءً من',
    save: 'وفّر', off: 'خصم', perMonth: 'شهرياً', monthlyEq: 'يعادل {x} شهرياً', free: 'مجاني', freeTrial: 'تجربة مجانية',
    instantDelivery: 'تسليم فوري', goldWarranty: 'ضمان ذهبي', officialSubs: 'اشتراكات رسمية', liveSupport: 'دعم مباشر',
    heroBadge: 'الاشتراكات الرقمية الرسمية', heroTitleA: 'كل اشتراكاتك الرقمية', heroTitleB: 'في مكان واحد',
    shopNow: 'تسوّق الآن', whatsappUs: 'تواصل معنا', flashEnds: 'ينتهي العرض بعد', categories: 'التصنيفات', all: 'الكل',
    sortNew: 'الترتيب المخصص', sortLow: 'الأقل سعراً', sortHigh: 'الأعلى سعراً', sortDiscount: 'الأعلى خصماً',
    emptyProducts: 'لا توجد منتجات مطابقة لبحثك.', emptyWishlist: 'قائمة المفضلة فارغة حتى الآن.',
    cartTitle: 'سلة المشتريات', cartEmpty: 'سلة المشتريات فارغة، أضف منتجات من المتجر.', subtotal: 'المجموع',
    discount: 'الخصم', total: 'الإجمالي', promoPlaceholder: 'كود الخصم', apply: 'تطبيق', name: 'الاسم الكامل *',
    phone: 'رقم الجوال (اختياري)', activationEmail: 'بريد Google الخاص بك *', activationDevice: 'نوع الجهاز / التطبيق *',
    activationNote: 'ملاحظات التفعيل (اختياري)', paymentMethod: 'طريقة الدفع المفضلة', payTrial: 'تجربة مجانية (0 ر.س) — بدون دفع',
    payBank: 'تحويل بنكي — الراجحي / SNB', payStc: 'STC Pay', payApple: 'Apple Pay عبر واتساب',
    payNote: 'نتفق على طريقة الدفع داخل واتساب بعد إرسال الطلب', gift: 'طلب كهدية؟', giftName: 'اسم المستلم',
    orderNote: 'ملاحظة إضافية (اختياري)', placeOrder: 'إرسال الطلب عبر واتساب', orderReady: 'تم تجهيز طلبك 🎉',
    orderReadySub: 'احتفظ برقم طلبك، وسنكمل معك على واتساب فوراً.', copyOrder: 'نسخ نص الطلب', openWhatsApp: 'فتح واتساب',
    newOrder: 'طلب جديد', myOrders: 'طلباتي', noOrders: 'لا توجد طلبات محفوظة على هذا الجهاز بعد.',
    supportTitle: 'الدعم الفني والاستفسارات', supportText: 'فريقنا جاهز لمساعدتك في أي وقت. اختر الموضوع وسنرد عليك على واتساب.',
    close: 'إغلاق', compare: 'مقارنة الباقات', features: 'المميزات', packages: 'الباقات المتاحة', quantity: 'الكمية',
    dark: 'الوضع الداكن', light: 'الوضع الفاتح', remove: 'حذف', addedToCart: 'تمت الإضافة للسلة ✅', maxReached: 'وصلت للحد المتاح',
    copied: 'تم النسخ ✅', installPwa: 'تثبيت التطبيق', share: 'مشاركة', shareTitle: 'شارك المتجر', qrTitle: 'امسح الرمز لفتح المتجر',
    freeSaving: 'مجاني بالكامل', savings: 'توفير', deals: 'عروض', heroTrust: 'تقييمات عملاء موثّقة', reviews: 'آراء العملاء',
    faq: 'الأسئلة الشائعة', footerRights: 'جميع الحقوق محفوظة', quickLinks: 'روابط سريعة', contact: 'تواصل معنا',
    statusNew: 'جديد', statusProcessing: 'قيد المعالجة', statusCompleted: 'مكتمل', statusCancelled: 'ملغي',
    receipt: 'فاتورة الطلب', products: 'منتجات', orderSummary: 'ملخص الطلب', freeTrialPill: 'تجربة مجانية',
    confirm: 'تأكيد', cancel: 'إلغاء', yes: 'نعم', no: 'لا', step: 'خطوة', of: 'من', checkoutSteps: 'بيانات الطلب',
    emailHint: 'سيُفعّل الاشتراك على هذا البريد', deviceHint: 'مثال: تلفزيون سامسونج / تطبيق Android',
    giftToggle: 'إرسال كهدية لشخص آخر', promoApplied: 'تم تطبيق الكود', promoInvalid: 'كود الخصم غير صالح',
    promoMin: 'الحد الأدنى لاستخدام الكود غير مكتمل', required: 'هذا الحقل مطلوب', orderSent: 'تم إنشاء الطلب',
    waFallback: 'إذا لم يفتح واتساب تلقائياً اضغط الزر وأرسل الرسالة.', announce: 'إعلان',
    stockLeft: 'باقي {x} فقط', gold: 'ذهبي', viewAll: 'عرض الكل', orderSupport: 'استفسار عن طلب', orderProduct: 'استفسار عن منتج',
    twoFactor: 'أمان متقدم', skip: 'تخطي', skipEn: 'Skip', loading: 'جاري تجهيز المتجر…', previewIntro: 'معاينة المقدمة',
    currency: 'العملة', language: 'اللغة', copyLink: 'نسخ الرابط', linkCopied: 'تم نسخ الرابط ✅',
    installHint: 'ثبّت المتجر على شاشتك الرئيسية لتجربة أسرع.', closeHint: 'إغلاق',
    bestSeller: 'الأكثر مبيعاً', bestPrice: 'أفضل سعر', bestValue: 'الخيار الأوفر', available: 'متاح للبيع', verifiedReview: 'عميل موثّق',
    important: 'مهم', digitalOnly: 'منتجات رقمية فقط — لا يوجد شحن أو عناوين.',
    loginTitle: 'دخول لوحة التحكم', loginSub: 'أدخل رمز PIN الخاص بالمتجر', pin: 'رمز PIN', login: 'دخول',
    wrongPin: 'رمز PIN غير صحيح', lockedFor: 'تم قفل الدخول مؤقتاً، حاول بعد {x}', attemptsLeft: 'محاولات متبقية: {x}',
    backToStore: 'العودة للمتجر', dashboard: 'نظرة عامة', orders: 'الطلبات', productsTab: 'المنتجات', categoriesTab: 'التصنيفات',
    brandTab: 'الهوية والمعاينة الاجتماعية', promosTab: 'أكواد الخصم', contentTab: 'المراجعات والأسئلة', backupTab: 'النسخ الاحتياطي',
    securityTab: 'الأمان', logout: 'خروج', views: 'الزيارات', conversions: 'طلبات واتساب', revenue: 'الإيرادات', avgOrder: 'متوسط الطلب',
    lowStock: 'مخزون منخفض', recentOrders: 'أحدث الطلبات', noOrdersYet: 'لا توجد طلبات بعد.', status: 'الحالة', date: 'التاريخ',
    customer: 'العميل', amount: 'المبلغ', actions: 'إجراءات', reply: 'رد واتساب', markProcessing: 'قيد المعالجة',
    markCompleted: 'مكتمل', markCancelled: 'إلغاء', pinTop: 'ثبّت في الأعلى (#1)', moveUp: 'تحريك لأعلى', moveDown: 'تحريك لأسفل',
    drag: 'اسحب للترتيب', edit: 'تعديل', delete: 'حذف', addProduct: 'إضافة منتج', addCategory: 'إضافة تصنيف',
    inStock: 'متاح للبيع', markSoldOut: 'نفذت الكمية', customOrder: 'الترتيب المخصص', productName: 'اسم المنتج',
    productDesc: 'الوصف', category: 'التصنيف', artwork: 'رسم المنتج', customImage: 'صورة مخصصة', imageUrl: 'رابط صورة https://',
    uploadImage: 'رفع صورة من الجهاز', removeImage: 'إزالة الصورة', badges: 'الشارات', addBadge: 'إضافة شارة', badgeText: 'نص الشارة',
    badgeColor: 'لون الشارة', packagesEditor: 'الباقات والأسعار', addPackage: 'إضافة باقة', packageName: 'اسم الباقة',
    price: 'السعر (ر.س)', oldPrice: 'السعر قبل الخصم', stock: 'المخزون (فارغ = غير محدود)', packageSoldOut: 'الباقة غير متاحة',
    saveProduct: 'حفظ المنتج', savedOk: 'تم الحفظ بنجاح ✅', confirmDelete: 'هل أنت متأكد من الحذف؟ لا يمكن التراجع.',
    invalidUrl: 'الرابط غير مسموح — استخدم https فقط أو صورة مرفوعة.', socialPreview: 'معاينة المشاركة الاجتماعية',
    socialHelp: 'ولّد بطاقة 1200×630 ثم حمّلها باسم og-image.png وضعها في جذر مجلد الجديد بجانب index.html.',
    downloadOg: 'تحميل صورة المعاينة og-image.png', ogTitle: 'العنوان على المعاينة', ogTagline: 'العبارة التعريفية',
    previewIntroBtn: 'معاينة المقدمة السينمائية', storeSettings: 'إعدادات المتجر', whatsappNumber: 'رقم واتساب (بصيغة دولية)',
    whatsappDisplay: 'الرقم المعروض', announceText: 'شريط الإعلان', announceOn: 'إظهار شريط الإعلان', saveSettings: 'حفظ الإعدادات',
    promos: 'أكواد الخصم', code: 'الكود', type: 'النوع', percent: 'نسبة %', fixed: 'مبلغ ثابت', value: 'القيمة', minOrder: 'أقل مبلغ',
    active: 'مفعّل', uses: 'الاستخدامات', addPromo: 'إضافة كود', reviewsAdmin: 'المراجعات', faqAdmin: 'الأسئلة الشائعة',
    addReview: 'إضافة مراجعة', addFaq: 'إضافة سؤال', reviewer: 'اسم العميل', rating: 'التقييم', question: 'السؤال', answer: 'الجواب',
    exportBackup: 'تصدير نسخة JSON', importBackup: 'استيراد نسخة JSON', resetData: 'استعادة البيانات الافتراضية',
    resetWarn: 'سيتم استبدال كل التعديلات بالبيانات الافتراضية. متابعة؟', backupHelp: 'احتفظ بنسخة آمنة من كامل بيانات المتجر.',
    changePin: 'تغيير رمز PIN', currentPin: 'الرمز الحالي', newPin: 'الرمز الجديد (6 أرقام)', confirmPin: 'تأكيد الرمز الجديد',
    pinChanged: 'تم تحديث رمز PIN ✅', pinMismatch: 'الرمز الجديد وتأكيده غير متطابقين', pinLength: 'يجب أن يكون الرمز 6 أرقام',
    lockedOut: 'الحساب مقفل مؤقتاً', sessionExpired: 'انتهت الجلسة بسبب عدم النشاط', unlock: 'فتح القفل',
    securityNote: 'يُخزّن الرمز كبصمة SHA-256 مع ملح عشوائي فقط. لا يتم حفظ الرمز نفسه أبداً.',
    failedAttempts: 'محاولات فاشلة', lockLevel: 'مستوى القفل', statusOk: 'سليم', yesDelete: 'حذف نهائي', editCategory: 'تعديل التصنيف',
    categoryName: 'اسم التصنيف', customBadge: 'شارة مخصصة', trialBadge: 'تجربة مجانية', bestSellerBadge: 'الأكثر مبيعاً',
    bestValueBadge: 'الخيار الأوفر', bestPriceBadge: 'أفضل سعر', instantBadge: 'تسليم فوري', warrantyBadge: 'ضمان ذهبي',
    freePriceGuard: 'باقة مجانية 0 ر.س — لا تُحتسب في الإجمالي وتظهر كتجربة.', adminLang: 'لغة اللوحة',
    quickStats: 'ملخص سريع', thisMonth: 'هذا الشهر', allTime: 'الإجمالي', topProducts: 'المنتجات الأعلى مبيعاً',
    orderId: 'رقم الطلب', payment: 'الدفع', items: 'العناصر', openAdmin: 'لوحة التحكم', previewOnly: 'معاينة',
    reviewPending: 'بانتظار المراجعة', makeFeatured: 'منتج مميز', featured: 'مميز', none: 'بدون', optional: 'اختياري',
    statusUpdated: 'تم تحديث الحالة ✅', orderDetails: 'تفاصيل الطلب', copy: 'نسخ', copiedShort: 'تم النسخ',
    socialLinks: 'روابط التواصل', saveSocial: 'حفظ الروابط', tagline: 'الشعار النصي', storeName: 'اسم المتجر',
    flashSale: 'نهاية العرض الخاطف (تاريخ ووقت)', freeTrialToggle: 'تفعيل باقات التجربة المجانية', offers: 'عروض',
    profile: 'الملف', settings: 'الإعدادات', previewStore: 'فتح المتجر', summary: 'الملخص', todaysOrders: 'طلبات اليوم'
  },
  en: {
    langName: 'English', switchLang: 'العربية', dir: 'ltr',
    metaDesc: 'MASOUB STORE (MASOUBSTORE) is a Saudi online store for official digital subscriptions with instant delivery and a gold warranty: YouTube Premium, Barq TV & IPTV, Gemini Plus, TikTok usernames, MASOUB AI, MASOUB BOT and Canva Pro.',
    customers: 'customers', ratingLabel: 'rating', supportLabel: 'support', supportShort: 'Support',
    digitalNote: 'All products are digital and delivered over WhatsApp. No addresses or shipping carriers.',
    supportMessage: 'Hello MASOUB STORE, I have an inquiry / I need technical support regarding...',
    store: 'Store', shop: 'Products', support: 'Support & Inquiries', admin: 'Admin',
    cart: 'Cart', wishlist: 'Wishlist', search: 'Search products or packages...', orderNow: 'Order now on WhatsApp',
    addToCart: 'Add to cart', choosePackage: 'Choose package', soldOut: 'Sold Out', soldOutEn: 'SOLD OUT',
    askAvailability: 'Ask availability on WhatsApp', viewDetails: 'View details', from: 'From',
    save: 'Save', off: 'off', perMonth: 'per month', monthlyEq: '≈ {x} / month', free: 'FREE', freeTrial: 'Free Trial',
    instantDelivery: 'Instant delivery', goldWarranty: 'Gold warranty', officialSubs: 'Official subscriptions', liveSupport: 'Live support',
    heroBadge: 'Official digital subscriptions', heroTitleA: 'All your digital subscriptions', heroTitleB: 'in one place',
    shopNow: 'Shop now', whatsappUs: 'Chat with us', flashEnds: 'Offer ends in', categories: 'Categories', all: 'All',
    sortNew: 'Custom order', sortLow: 'Lowest price', sortHigh: 'Highest price', sortDiscount: 'Biggest discount',
    emptyProducts: 'No products match your search.', emptyWishlist: 'Your wishlist is empty.',
    cartTitle: 'Shopping cart', cartEmpty: 'Your cart is empty. Add something from the store.', subtotal: 'Subtotal',
    discount: 'Discount', total: 'Total', promoPlaceholder: 'Promo code', apply: 'Apply', name: 'Full name *',
    phone: 'Phone (optional)', activationEmail: 'Your Google email *', activationDevice: 'Device / app type *',
    activationNote: 'Activation notes (optional)', paymentMethod: 'Preferred payment method', payTrial: 'Free trial (0 SAR) — no payment',
    payBank: 'Bank transfer — Al Rajhi / SNB', payStc: 'STC Pay', payApple: 'Apple Pay via WhatsApp',
    payNote: 'We agree on payment inside WhatsApp after you send the order', gift: 'Send as a gift?', giftName: 'Recipient name',
    orderNote: 'Extra note (optional)', placeOrder: 'Send order on WhatsApp', orderReady: 'Your order is ready 🎉',
    orderReadySub: 'Keep your order ID; we will continue with you on WhatsApp right away.', copyOrder: 'Copy order text',
    openWhatsApp: 'Open WhatsApp', newOrder: 'New order', myOrders: 'My orders', noOrders: 'No saved orders on this device yet.',
    supportTitle: 'Support & Inquiries', supportText: 'Our team is ready to help anytime. Pick a topic and we will reply on WhatsApp.',
    close: 'Close', compare: 'Compare packages', features: 'Features', packages: 'Available packages', quantity: 'Quantity',
    dark: 'Dark mode', light: 'Light mode', remove: 'Remove', addedToCart: 'Added to cart ✅', maxReached: 'Maximum available reached',
    copied: 'Copied ✅', installPwa: 'Install app', share: 'Share', shareTitle: 'Share the store', qrTitle: 'Scan to open the store',
    freeSaving: 'Completely free', savings: 'savings', deals: 'Deals', heroTrust: 'Verified customer reviews', reviews: 'Customer reviews',
    faq: 'Frequently asked questions', footerRights: 'All rights reserved', quickLinks: 'Quick links', contact: 'Contact',
    statusNew: 'New', statusProcessing: 'Processing', statusCompleted: 'Completed', statusCancelled: 'Cancelled',
    receipt: 'Order receipt', products: 'products', orderSummary: 'Order summary', freeTrialPill: 'Free Trial',
    confirm: 'Confirm', cancel: 'Cancel', yes: 'Yes', no: 'No', step: 'Step', of: 'of', checkoutSteps: 'Order details',
    emailHint: 'The subscription will be activated on this email', deviceHint: 'e.g. Samsung TV / Android app',
    giftToggle: 'Send it as a gift', promoApplied: 'Promo code applied', promoInvalid: 'Invalid promo code',
    promoMin: 'Cart does not reach the promo minimum', required: 'This field is required', orderSent: 'Order created',
    waFallback: 'If WhatsApp did not open automatically, press the button and send the message.', announce: 'Announcement',
    stockLeft: 'Only {x} left', gold: 'Gold', viewAll: 'View all', orderSupport: 'Order inquiry', orderProduct: 'Product inquiry',
    twoFactor: 'Advanced security', skip: 'Skip', skipEn: 'Skip', loading: 'Preparing the store…', previewIntro: 'Preview intro',
    currency: 'Currency', language: 'Language', copyLink: 'Copy link', linkCopied: 'Link copied ✅',
    installHint: 'Install the store on your home screen for a faster experience.', closeHint: 'Close',
    bestSeller: 'Best Seller', bestPrice: 'Best Price', bestValue: 'Best Value', available: 'In Stock', verifiedReview: 'Verified customer',
    important: 'Important', digitalOnly: 'Digital products only — no shipping or addresses.',
    loginTitle: 'Admin access', loginSub: 'Enter your store PIN', pin: 'PIN code', login: 'Sign in',
    wrongPin: 'Incorrect PIN', lockedFor: 'Temporarily locked. Try again in {x}', attemptsLeft: 'Attempts left: {x}',
    backToStore: 'Back to store', dashboard: 'Overview', orders: 'Orders', productsTab: 'Products', categoriesTab: 'Categories',
    brandTab: 'Brand & Social Preview', promosTab: 'Promo codes', contentTab: 'Reviews & FAQs', backupTab: 'Backup & Restore',
    securityTab: 'Security', logout: 'Sign out', views: 'Views', conversions: 'WhatsApp orders', revenue: 'Revenue', avgOrder: 'Avg. order',
    lowStock: 'Low stock', recentOrders: 'Recent orders', noOrdersYet: 'No orders yet.', status: 'Status', date: 'Date',
    customer: 'Customer', amount: 'Amount', actions: 'Actions', reply: 'WhatsApp reply', markProcessing: 'Processing',
    markCompleted: 'Completed', markCancelled: 'Cancel', pinTop: 'Pin to top (#1)', moveUp: 'Move up', moveDown: 'Move down',
    drag: 'Drag to reorder', edit: 'Edit', delete: 'Delete', addProduct: 'Add product', addCategory: 'Add category',
    inStock: 'In stock', markSoldOut: 'Sold out', customOrder: 'Custom order', productName: 'Product name',
    productDesc: 'Description', category: 'Category', artwork: 'Product artwork', customImage: 'Custom image', imageUrl: 'https:// image URL',
    uploadImage: 'Upload from device', removeImage: 'Remove image', badges: 'Badges', addBadge: 'Add badge', badgeText: 'Badge text',
    badgeColor: 'Badge color', packagesEditor: 'Packages & pricing', addPackage: 'Add package', packageName: 'Package name',
    price: 'Price (SAR)', oldPrice: 'Compare-at price', stock: 'Stock (empty = unlimited)', packageSoldOut: 'Package unavailable',
    saveProduct: 'Save product', savedOk: 'Saved successfully ✅', confirmDelete: 'Delete permanently? This cannot be undone.',
    invalidUrl: 'URL not allowed — use https only or an uploaded image.', socialPreview: 'Social share preview',
    socialHelp: 'Generate the 1200×630 card, download it as og-image.png and place it in the root of the الجديد folder next to index.html.',
    downloadOg: 'Download og-image.png', ogTitle: 'Preview headline', ogTagline: 'Preview tagline',
    previewIntroBtn: 'Preview cinematic intro', storeSettings: 'Store settings', whatsappNumber: 'WhatsApp number (international)',
    whatsappDisplay: 'Displayed number', announceText: 'Announcement bar', announceOn: 'Show announcement bar', saveSettings: 'Save settings',
    promos: 'Promo codes', code: 'Code', type: 'Type', percent: 'Percent %', fixed: 'Fixed amount', value: 'Value', minOrder: 'Minimum',
    active: 'Active', uses: 'Uses', addPromo: 'Add code', reviewsAdmin: 'Reviews', faqAdmin: 'FAQs',
    addReview: 'Add review', addFaq: 'Add question', reviewer: 'Customer name', rating: 'Rating', question: 'Question', answer: 'Answer',
    exportBackup: 'Export JSON backup', importBackup: 'Import JSON backup', resetData: 'Reset to default data',
    resetWarn: 'All customizations will be replaced with defaults. Continue?', backupHelp: 'Keep a safe copy of the entire store data.',
    changePin: 'Change admin PIN', currentPin: 'Current PIN', newPin: 'New PIN (6 digits)', confirmPin: 'Confirm new PIN',
    pinChanged: 'PIN updated ✅', pinMismatch: 'New PIN and confirmation do not match', pinLength: 'PIN must be 6 digits',
    lockedOut: 'Account temporarily locked', sessionExpired: 'Session locked due to inactivity', unlock: 'Unlock',
    securityNote: 'The PIN is stored only as a SHA-256 digest with a random salt. The plaintext is never saved.',
    failedAttempts: 'Failed attempts', lockLevel: 'Lock level', statusOk: 'Healthy', yesDelete: 'Delete', editCategory: 'Edit category',
    categoryName: 'Category name', customBadge: 'Custom badge', trialBadge: 'Free Trial', bestSellerBadge: 'Best Seller',
    bestValueBadge: 'Best Value', bestPriceBadge: 'Best Price', instantBadge: 'Instant Delivery', warrantyBadge: 'Gold Warranty',
    freePriceGuard: 'A 0 SAR package — excluded from totals and shown as a free trial.', adminLang: 'Admin language',
    quickStats: 'Quick summary', thisMonth: 'This month', allTime: 'All time', topProducts: 'Top products',
    orderId: 'Order ID', payment: 'Payment', items: 'Items', openAdmin: 'Admin panel', previewOnly: 'Preview',
    reviewPending: 'Pending review', makeFeatured: 'Featured product', featured: 'Featured', none: 'None', optional: 'Optional',
    statusUpdated: 'Status updated ✅', orderDetails: 'Order details', copy: 'Copy', copiedShort: 'Copied',
    socialLinks: 'Social links', saveSocial: 'Save links', tagline: 'Tagline', storeName: 'Store name',
    flashSale: 'Flash sale end (date & time)', freeTrialToggle: 'Enable 0 SAR free-trial packages', offers: 'Offers',
    profile: 'Profile', settings: 'Settings', previewStore: 'Open storefront', summary: 'Summary', todaysOrders: 'Today’s orders'
  }
};

/* Additional admin labels (kept separate so the core dictionary stays readable). */
Object.assign(DICT.ar, {
  activationDeviceOpt: 'جهاز / تطبيق', activationEmailOpt: 'بريد إلكتروني', activationNoteOpt: 'ملاحظة نصية فقط',
  activationType: 'طريقة التفعيل المطلوبة', adminTitle: 'لوحة التحكم',
  backupProtection: 'تُحفظ النسخة محلياً على جهازك. لا تشاركها لأنها تحتوي بيانات المتجر.',
  backupSub: 'صدّر نسخة كاملة من بيانات المتجر أو استعدها على جهاز آخر.',
  brandSub: 'خصّص اسم المتجر والشعار وبطاقة المشاركة الاجتماعية 1200×630.',
  categoriesSub: 'أضف وعدّل التصنيفات، ورتّبها بالسحب أو الأسهم.',
  confirmDeleteCategory: 'حذف هذا التصنيف؟ ستبقى المنتجات لكن بدون تصنيف.',
  contentSub: 'أدر مراجعات العملاء والأسئلة الشائعة التي تظهر في المتجر.',
  dashboardSub: 'ملخص مباشر للمبيعات والطلبات وأداء المتجر.', dataHealth: 'سلامة البيانات',
  editProduct: 'تعديل المنتج', generateOg: 'إعادة توليد بطاقة المعاينة',
  imageHint: 'ارفع صورة (تُضغط تلقائياً) أو استخدم رابط https مباشر.',
  importDone: 'تم استيراد النسخة الاحتياطية بنجاح ✅', importError: 'تعذّر استيراد الملف — تأكد أنه نسخة JSON صحيحة.',
  importSub: 'اختر ملف نسخة احتياطية .json لاستعادة المنتجات والإعدادات والطلبات.',
  last7: 'آخر 7 أيام', lockNow: 'قفل الجلسة الآن', lockStatus: 'حالة القفل',
  maxUses: 'أقصى عدد استخدامات (0 = غير محدود)', newProduct: 'منتج جديد',
  noProducts: 'لا توجد منتجات بعد.', noPromos: 'لا توجد أكواد خصم بعد.', noSalesYet: 'لا مبيعات بعد.',
  ogFailed: 'تعذّر توليد بطاقة المعاينة، حاول مرة أخرى.', orderNotFound: 'لم يتم العثور على الطلب.',
  orderPipeline: 'مسار الطلبات', ordersSub: 'تابع الطلبات، حدّث حالتها، وتواصل مع العملاء عبر واتساب.',
  outOfStock: 'غير متوفر حالياً', product: 'المنتج', productBadges: 'شارات المنتج',
  productsSub: 'أضف المنتجات والباقات والأسعار، وتحكم بالتوفر والترتيب.',
  promosSub: 'أنشئ أكواد خصم بنسبة أو مبلغ ثابت مع حد أدنى وعدد استخدامات.',
  reviewText: 'نص المراجعة', searchOrders: 'ابحث برقم الطلب أو اسم العميل…',
  sessionTimeout: 'مهلة القفل بسبب عدم النشاط',
  storageFull: 'مساحة التخزين ممتلئة — احذف بعض الصور أو صدّر نسخة احتياطية.',
  tooLarge: 'حجم الصورة كبير جداً، اختر صورة أصغر من 4 ميجابايت.',
  uploadDone: 'تم رفع الصورة ✅', uploading: 'جاري رفع الصورة…'
});
Object.assign(DICT.en, {
  activationDeviceOpt: 'Device / app', activationEmailOpt: 'Email address', activationNoteOpt: 'Text note only',
  activationType: 'Required activation method', adminTitle: 'Admin panel',
  backupProtection: 'The backup is saved locally on your device. Do not share it — it contains store data.',
  backupSub: 'Export a complete copy of the store data or restore it on another device.',
  brandSub: 'Customise the store name, logo and the 1200×630 social share card.',
  categoriesSub: 'Add and edit categories, then reorder them by drag or arrow buttons.',
  confirmDeleteCategory: 'Delete this category? Products stay but become uncategorised.',
  contentSub: 'Manage customer reviews and FAQ entries shown in the storefront.',
  dashboardSub: 'A live summary of sales, orders and store performance.', dataHealth: 'Data health',
  editProduct: 'Edit product', generateOg: 'Regenerate preview card',
  imageHint: 'Upload an image (compressed automatically) or use a direct https URL.',
  importDone: 'Backup imported successfully ✅', importError: 'Could not import the file — make sure it is valid JSON.',
  importSub: 'Choose a .json backup file to restore products, settings and orders.',
  last7: 'Last 7 days', lockNow: 'Lock session now', lockStatus: 'Lock status',
  maxUses: 'Maximum uses (0 = unlimited)', newProduct: 'New product',
  noProducts: 'No products yet.', noPromos: 'No promo codes yet.', noSalesYet: 'No sales yet.',
  ogFailed: 'Could not generate the preview card. Please try again.', orderNotFound: 'Order not found.',
  orderPipeline: 'Order pipeline', ordersSub: 'Track orders, update their status and message customers on WhatsApp.',
  outOfStock: 'Currently unavailable', product: 'Product', productBadges: 'Product badges',
  productsSub: 'Add products, packages and prices; control availability and order.',
  promosSub: 'Create percentage or fixed-amount discount codes with a minimum and usage limit.',
  reviewText: 'Review text', searchOrders: 'Search by order ID or customer name…',
  sessionTimeout: 'Inactivity lock timeout',
  storageFull: 'Storage is full — remove some images or export a backup.',
  tooLarge: 'Image is too large. Choose a file smaller than 4 MB.',
  uploadDone: 'Image uploaded ✅', uploading: 'Uploading image…'
});

let activeLang = 'ar';
export function setLang(lang) { activeLang = lang === 'en' ? 'en' : 'ar'; return activeLang; }
export function getLang() { return activeLang; }
export function t(key, vars) {
  const table = DICT[activeLang] || DICT.ar;
  let out = table[key] ?? DICT.ar[key] ?? key;
  if (vars) Object.keys(vars).forEach(k => { out = out.split('{' + k + '}').join(vars[k]); });
  return out;
}
export function pick(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return obj;
  return obj[activeLang] ?? obj.ar ?? obj.en ?? '';
}
export function formatMoney(amount, currencyCode = 'SAR', decimalsOverride) {
  const c = CURRENCIES[currencyCode] || CURRENCIES.SAR;
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return (activeLang === 'ar' ? '0 ' + c.ar : '0 ' + c.en);
  const converted = n * c.rate;
  const decimals = Number.isInteger(decimalsOverride) ? decimalsOverride : c.decimals;
  const num = converted.toLocaleString(activeLang === 'ar' ? 'ar-SA' : 'en-US', {
    minimumFractionDigits: 0, maximumFractionDigits: decimals
  });
  return activeLang === 'ar' ? `${num} ${c.ar}` : `${num} ${c.en}`;
}
export function formatNumber(n) {
  return Number(n || 0).toLocaleString(activeLang === 'ar' ? 'ar-SA' : 'en-US');
}
export function formatDate(ts) {
  if (!ts) return '—';
  try { return new Date(ts).toLocaleString(activeLang === 'ar' ? 'ar-SA' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }); }
  catch { return String(ts); }
}
export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const d = Math.floor(total / 86400), h = Math.floor((total % 86400) / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const z = n => String(n).padStart(2, '0');
  return (d ? d + (activeLang === 'ar' ? ' يوم ' : 'd ') : '') + z(h) + ':' + z(m) + ':' + z(s);
}
