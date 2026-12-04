/* ==========================================================================
   MaSoub Store | معصوب ستور — Catalog & Brand Seed Data
   All merchant-editable content lives in localStorage after first boot.
   ========================================================================== */

export const STORE_VERSION = 5;

export const CURRENCIES = {
  SAR: { code: 'SAR', ar: 'ر.س', en: 'SAR', rate: 1, decimals: 0 },
  USD: { code: 'USD', ar: '$', en: '$', rate: 0.2667, decimals: 2 },
  AED: { code: 'AED', ar: 'د.إ', en: 'AED', rate: 0.98, decimals: 2 }
};

export const DEFAULT_SETTINGS = {
  "name": {
    "ar": "معصوب ستور",
    "en": "MASOUB STORE"
  },
  "tagline": {
    "ar": "اشتراكاتك الرقمية الرسمية — تسليم فوري، ضمان ذهبي، ودعم بشري على مدار الساعة.",
    "en": "Official digital subscriptions — instant delivery, gold warranty and human support around the clock."
  },
  "wa": "966578166461",
  "waDisplay": "0578166461",
  "email": "masoubstore@gmail.com",
  "domain": "https://masoubstore.netlify.app/",
  "announce": {
    "ar": "⚡ عرض الافتتاح: خصم إضافي 10% بكود MASOUB10 — تسليم فوري 24/7",
    "en": "⚡ Launch offer: extra 10% off with code MASOUB10 — instant delivery 24/7"
  },
  "announceOn": true,
  "socials": {
    "instagram": "",
    "snapchat": "",
    "tiktok": "",
    "x": ""
  },
  "flashSaleEnd": 0,
  "freeTrialEnabled": true,
  "supportMessage": {
    "ar": "السلام عليكم معصوب ستور، عندي استفسار / أحتاج دعم فني بخصوص...",
    "en": "Hello MASOUB STORE, I have an inquiry / I need technical support regarding..."
  },
  "trust": [
    {
      "icon": "bolt",
      "ar": "تسليم فوري",
      "en": "Instant delivery",
      "subAr": "نجهّز طلبك خلال دقائق",
      "subEn": "Activated within minutes"
    },
    {
      "icon": "shield",
      "ar": "ضمان ذهبي",
      "en": "Gold warranty",
      "subAr": "ضمان طوال مدة الاشتراك",
      "subEn": "Covered for the full term"
    },
    {
      "icon": "check",
      "ar": "اشتراكات رسمية",
      "en": "Official subscriptions",
      "subAr": "مصادر موثوقة 100%",
      "subEn": "100% trusted sources"
    },
    {
      "icon": "head",
      "ar": "دعم مباشر",
      "en": "Live support",
      "subAr": "واتساب بشري 24/7",
      "subEn": "Human WhatsApp 24/7"
    }
  ]
};

export const DEFAULT_CATEGORIES = [
  {
    "id": "iptv",
    "order": 1,
    "name": {
      "ar": "البث والتلفزيون",
      "en": "Streaming & TV"
    }
  },
  {
    "id": "youtube",
    "order": 2,
    "name": {
      "ar": "يوتيوب بريميوم",
      "en": "YouTube Premium"
    }
  },
  {
    "id": "ai",
    "order": 3,
    "name": {
      "ar": "الذكاء الاصطناعي",
      "en": "AI Subscriptions"
    }
  },
  {
    "id": "usernames",
    "order": 4,
    "name": {
      "ar": "يوزرات نادرة",
      "en": "Rare Usernames"
    }
  },
  {
    "id": "automation",
    "order": 5,
    "name": {
      "ar": "الأتمتة والأعمال",
      "en": "AI & Automation"
    }
  }
];

export const DEFAULT_PRODUCTS = [
  {
    "id": "p_4b3h4k183n",
    "cat": "iptv",
    "order": 1,
    "art": "default",
    "img": "img/products/p_4b3h4k183n-1b54c3412c.webp",
    "name": {
      "ar": "BARQ TV | مسلسلات و افلام وقنوات رياضية",
      "en": "BARQ TV | Series, Movies, and Sports Channels"
    },
    "desc": {
      "ar": "استمتع بتجربة مشاهدة متكاملة بدون تقطيع مع اشتراك BARQ TV من معصوب ستور، يجمع لك أهم القنوات الرياضية والترفيهية وأضخم مكتبة أفلام ومسلسلات في تطبيق واحد.\n\nمميزات الاشتراك:\n• بث رياضي مباشر: تغطية شاملة لأهم البطولات والدوريات العالمية بجودات متعددة (4K / FHD / HD) وثبات عالٍ وقت المباريات.\n• مكتبة أفلام ومسلسلات متجددة: أحدث الإنتاجات العربية والعالمية والبرامج الوثائقية مع تحديث يومي للمحتوى.\n• قنوات متنوعة لجميع الأذواق: باقة واسعة من القنوات الترفيهية، الإخبارية، وقنوات الأطفال.\n• يعمل على جميع أجهزتك: متوافق مع الشاشات الذكية (Smart TV)، الجوالات (iOS و Android)، أجهزة TV Box، والكمبيوتر.\n• تفعيل سريع ودعم مستمر: تصلك بيانات التفعيل وخطوات التشغيل على جهازك أو تطبيقك فور إتمام الطلب مع دعم فني طوال فترة الاشتراك.",
      "en": "Enjoy a seamless, buffer-free streaming experience with BARQ TV from MaSoub Store, bringing together top live sports channels and a massive library of movies and series in one app.\n\nSubscription Features:\n• Live Sports Streaming: Full coverage of major leagues and tournaments in multiple resolutions (4K / FHD / HD) with high stability during live matches.\n• Updated Movies & Series Library: The latest Arabic and international releases and documentaries with daily content updates.\n• Diverse Channel Lineup: A wide selection of entertainment, news, and family-friendly channels.\n• Multi-Device Compatibility: Works smoothly on Smart TVs, smartphones (iOS & Android), TV Boxes, and PCs.\n• Fast Activation & Support: Receive your activation details and setup instructions for your device or app right after ordering, backed by continuous support."
    },
    "soldOut": false,
    "featured": true,
    "activation": "device",
    "badges": [
      {
        "text": {
          "ar": "تجربة مجانية",
          "en": "تجربة مجانية"
        },
        "color": "#25d366"
      },
      {
        "text": {
          "ar": "أفضل سعر",
          "en": "أفضل سعر"
        },
        "color": "#f2c14e"
      }
    ],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_33121y2n39",
        "label": {
          "ar": "شهر",
          "en": "1 Month"
        },
        "price": 19,
        "old": 40,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 1
      },
      {
        "id": "v_1n2550564c",
        "label": {
          "ar": "3 اشهر",
          "en": "3 Month"
        },
        "price": 39,
        "old": 60,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 3
      },
      {
        "id": "v_323p1e2315",
        "label": {
          "ar": "6 اشهر",
          "en": "6 Month"
        },
        "price": 59,
        "old": 100,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 6
      },
      {
        "id": "v_436k234r0f",
        "label": {
          "ar": "سنة",
          "en": "12 Month"
        },
        "price": 99,
        "old": 150,
        "stock": "",
        "soldOut": false,
        "badges": [
          {
            "text": {
              "ar": "الاوفر",
              "en": "الاوفر"
            },
            "color": "#ff0f2b"
          }
        ],
        "months": 12
      }
    ]
  },
  {
    "id": "p_6q1r606k13",
    "cat": "ai",
    "order": 2,
    "art": "default",
    "img": "img/products/p_6q1r606k13-8547d519be.webp",
    "name": {
      "ar": "معصوب ai",
      "en": "MASOUB AI"
    },
    "desc": {
      "ar": "نظام MASOUB AI لإدارة والرد التلقائي على واتساب المتاجر بالذكاء الاصطناعي 🤖✨\n\nتخسر عملاء لأنك تتأخر بالرد على الواتساب وقت انشغالك أو نومك؟ تعبت من تكرار نفس الإجابات والأسعار لكل زبون؟ 📉\n\nنقدم لك نظام MASOUB AI (Smart WhatsApp) — الحل المتكامل لإدارة مبيعات وخدمة عملاء متجرك على الواتساب بالذكاء الاصطناعي، مصمم ليشتغل كأنه موظف محترف عندك 24 ساعة! 🚀\n\n🔥 ليش نظام MASOUB AI يتفوق على أي بوت ثاني؟\n\n1 ذكاء اصطناعي بشري يفهم لهجتك (مو ردود آلية جامدة):\n• يتكلم بلهجة سعودية بيضاء راقية ولطيفة (أو أي أسلوب وشخصية تحددها له).\n• يسمع ويفهم الرسائل الصوتية: إذا العميل أرسل لك فويس، البوت يسمعه ويفهمه ويرد عليه بكل ذكاء!\n• تجميع الرسائل الذكي: ينتظر ثواني إذا العميل قاعد يكتب عدة رسائل متتالية عشان يجمعها ويرد عليها برد واحد مرتب بدل الإزعاج.\n• قاعدة \"الصدق وعدم الاختراع\": مستحيل يألف سعر أو منتج من راسه، يلتزم ببيانات وأسعار متجرك فقط.\n\n2 تحويل ذكي للمبيعات وتنبيهات فورية على جوالك:\n• بمجرد ما العميل يطلب \"تأكيد طلب\" أو \"دفع\" أو يطلب موظف، البوت يوقف الرد التلقائي في هذي المحادثة فوراً.\n• يرسل لك تنبيه على رقمك الشخصي مع ملخص آخر 6 رسائل من محادثة العميل عشان تدخل تكمل البيعة وأنت فاهم السالفة كاملة!\n• وإذا تدخلت أنت ورديت يدوي على أي عميل من جوالك، البوت يفهم ويوقف تلقائياً، وتقدر ترجعه بكتابة كلمة وحدة (-كمل).\n\n3 تحكم كامل في النظام من جوالك (عن بُعد):\nتقدر تتحكم في البرنامج وأنت برا البيت عن طريق إرسال أوامر سريعة لنفسك في الواتساب:\n• تشغيل أو إيقاف البوت بالكامل (ai on / ai off).\n• طلب تقرير حالة البوت وإحصائيات اليوم (ai status).\n• إيقاف أو حظر أي رقم مزعج بضغطة زر.\n\n4 مرونة، أمان، وبدون أي تكاليف إضافية للرسائل:\n• ربط سهل وآمن: تربط رقم متجرك عن طريق كود ربط من 8 أرقام أو عبر QR Code بضغطة زر.\n• بدون سيرفرات وسيطة: محادثات عملائك محفوظة على جهازك بخصوصية 100%.\n• توفير عالي: يدعم الربط بمفتاحك من Google AI Studio (أو OpenAI / Groq وغيرها)، يعني ما تدفع ولا هللة على عدد الرسائل مهما زاد ضغط العملاء!\n• تحديث فوري: عدل أسعارك ومنتجاتك أو أضف تعليمات جديدة وتتحدث في عقل البوت فوراً بدون إعادة تشغيل.\n• مزايا إضافية: تحديد أوقات العمل برسالة تلقائية خارج الدوام، حماية من السبام، نظام انتقال تلقائي بين نماذج الذكاء الاصطناعي لضمان عدم التوقف، وتشغيل تلقائي مع الويندوز.\n\n🎁 متوفر نسخة تجريبية مجانية لمدة 24 ساعة (يوم كامل) عشان تجرب البرنامج على متجرك وتشوف قوته بنفسك قبل الاشتراك!\n نساعدك في التركيب والإعداد خطوة بخطوة مع شرح كامل لكل المميزات.",
      "en": "MASOUB AI: An AI-Powered Management and Automated Response System for WhatsApp Business 🤖✨\n\nAre you losing customers because you’re too busy—or asleep—to reply to their WhatsApp messages? Tired of repeating the same answers and pricing information to every single customer? 📉\n\nIntroducing MASOUB AI (Smart WhatsApp)—the all-in-one solution for managing your store’s sales and customer service on WhatsApp. Powered by artificial intelligence, it acts just like a professional staff member, working for you 24/7! 🚀\n\n🔥 Why does MASOUB AI outperform other bots?\n\n1. Human-like AI that understands your dialect (no rigid, robotic responses):\n• It communicates in a refined, friendly, and accessible Saudi dialect (or any other style and persona you choose).\n• It understands voice notes: If a customer sends an audio message, the bot listens, comprehends it, and responds intelligently!\n• Smart message grouping: If a customer sends several consecutive messages, the bot waits a few seconds to consolidate them into one organized, coherent response—avoiding a cluttered chat.\n• \"Honesty & Accuracy\" protocol: It will never invent prices or products; it strictly adheres to your store’s actual data and pricing.\n\n2. Intelligent sales hand-off and instant mobile alerts:\n• As soon as a customer requests to \"confirm an order,\" \"make a payment,\" or asks to speak with a human representative, the bot immediately pauses its automated responses for that conversation.\n• It sends an alert to your personal phone, including a summary of the last 6 messages from the conversation—so you can step in and finalize the sale fully informed of the context! • If you intervene and reply to a customer manually from your mobile, the bot will understand and pause automatically. You can resume its operation by simply typing one word: \"-continue\" (-كمل).\n\n3. Full remote control of the system from your mobile:\nYou can manage the software while away from home by sending quick commands to your own WhatsApp:\n• Enable or disable the entire bot (ai on / ai off).\n• Request a bot status report and daily statistics (ai status).\n• Block or restrict any unwanted/annoying number with the press of a button.\n\n4. Flexibility, security, and no additional messaging costs:\n• Easy and secure connection: Link your business number using an 8-digit code or a QR code with a single click.\n• No intermediary servers: Your customer conversations remain stored on your own device, ensuring 100% privacy.\n• Significant cost savings: Connect using your own API key from Google AI Studio (or OpenAI, Groq, etc.)—meaning you pay absolutely nothing for the volume of messages, regardless of how high customer demand becomes!\n• Instant updates: Modify your prices, products, or add new instructions; the bot’s \"brain\" updates immediately without requiring a restart.\n• Additional features: Set business hours with automated \"out-of-office\" replies, spam protection, an auto-switching system between AI models to ensure continuous operation, and automatic startup with Windows.\n\n🎁 A 24-hour (full-day) free trial is available, allowing you to test the software on your store and experience its power firsthand before subscribing!\nWe provide step-by-step assistance with installation and setup, along with a comprehensive guide to all features."
    },
    "soldOut": false,
    "featured": true,
    "activation": "note",
    "badges": [],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_280a1o2m5w",
        "label": {
          "ar": "شهر واحد",
          "en": "1 Month"
        },
        "price": 49,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 1
      },
      {
        "id": "v_5h3k003j4v",
        "label": {
          "ar": "3 اشهر",
          "en": "3 Month"
        },
        "price": 119,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 3
      },
      {
        "id": "v_0i212y3z1r",
        "label": {
          "ar": "6 اشهر",
          "en": "6 Month"
        },
        "price": 199,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 6
      },
      {
        "id": "v_4g5n3n2t1y",
        "label": {
          "ar": "سنة",
          "en": "12 Month"
        },
        "price": 348,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 12
      }
    ]
  },
  {
    "id": "p_2c694u2k4l",
    "cat": "ai",
    "order": 3,
    "art": "default",
    "img": "img/products/p_2c694u2k4l-488566ea61.webp",
    "name": {
      "ar": "جيمناي بلس",
      "en": "Gemini Plus"
    },
    "desc": {
      "ar": "🔥 عرض حصري ولأول مرة من معصوب ستور | Masoub Store! 🔥\n\nتبي كل أدوات الذكاء الاصطناعي ومساحة تخزين ضخمة لسنة كاملة وبأقل سعر؟ 🤖✨\n\nوفرنا لكم اشتراك Google AI Plus (12 شهر) بمميزات خيالية! 🚀\n\n-\n\n💎 ايش راح تستفيد من الاشتراك؟\n\n قوة أداء مضاعفة مع نموذج Gemini المتقدم ونموذج Flash المفكّر (Gemini 3) لحل الأكواد والتحليل بلمح البصر.\n مساحة 400 جيجابايت مشتركة لـ (Google Photos, Drive, Gmail) نَسّى فيها مشكلة الميموري!\n🎬 صناعة المحتوى والسينما باستخدام Google Flow.\n🎵 استوديو الموسيقى الذكي Google Flow Music.\n💻 بيئة تطوير برمجية أقوى مع Google Colab (50 وحدة حوسبة شهرياً).\n📚 تلخيص المحاضرات والملفات والفيديوهات عبر Gemini Notebook.\n✉ مساعدك الذكي المباشر داخل بريد Gmail وبحث Google.\n\n-\n\n🏷 السعر و\n\n🗓 المدة: سنة كاملة (12 شهر).\n💵 السعر: 25ريال فقط! 🔥\n🔒 الضمان: تفعيل آمن ومضمون 100%.\n\n-\n\n📥 طريقة الطلب:\n\nاضغط على زر التواصل واطلب حسابك فوراً عبر الواتساب! 📱\n\n🚀 معصوب ستور | بوابتك لعالم الخدمات الرقمية",
      "en": "🔥 An exclusive, first-time offer from Masoub Store! 🔥\n\nWant access to a full suite of AI tools plus massive storage for an entire year—at the lowest price? 🤖✨\n\nWe’re offering a Google AI Plus subscription (12 months) packed with incredible features! 🚀\n\n-\n\n💎 What do you get with this subscription?\n\nEnhanced performance powered by the advanced Gemini model and the reasoning-capable Flash model (Gemini 3)—perfect for coding and rapid analysis.\n400 GB of shared storage (across Google Photos, Drive, and Gmail)—say goodbye to running out of space!\n🎬 Content creation and cinematic tools via Google Flow.\n🎵 Smart music production with Google Flow Music.\n💻 A powerful software development environment with Google Colab (50 compute units per month).\n📚 Summarize lectures, documents, and videos using Gemini Notebook.\n✉ An integrated AI assistant right inside Gmail and Google Search.\n\n-\n\n🏷 Price and\n\n🗓 Duration: One full year (12 months).\n💵 Price: Only 25 SAR! 🔥\n🔒 Guarantee: 100% safe and secure activation.\n\n-\n\n📥 How to order:\n\nClick the contact button to request your account immediately via WhatsApp! 📱\n\n🚀 Masoub Store | Your gateway to the world of digital services"
    },
    "soldOut": false,
    "featured": false,
    "activation": "note",
    "badges": [],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_6j0i1q5f6e",
        "label": {
          "ar": "سنة",
          "en": "1 year"
        },
        "price": 25,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 12
      }
    ]
  },
  {
    "id": "p_5d175s2v0c",
    "cat": "automation",
    "order": 4,
    "art": "aibot",
    "img": "img/products/p_5d175s2v0c-742da08122.webp",
    "name": {
      "ar": "معصوب بوت",
      "en": "MASOUB BOT"
    },
    "desc": {
      "ar": "تعبت من كثرة رسائل العملاء وتأخر الرد؟ ⏳\n\nقدّم لعملائك تجربة احترافية واستقبل طلباتك على مدار الساعة مع MASOUB BOT 🤖✨\n\nأبرز المميزات:\n🔹 ردود ذكية: تحديد كلمات مفتاحية (كالأسعار، الموقع) والرد عليها فوراً.\n🔹 تنبيه \"شخص يبي يكلمك\": إشعار فوري على رقمك الشخصي عند دخول عميل جديد لضمان إتمام الصفقات.\n🔹 ترحيب تلقائي: رسائل مخصصة للعملاء الجدد أو المنقطعين.\n🔹 تحكم وأمان: ضبط زمن التأخير وفترة التهدئة للحماية من الحظر.\n🔹 إحصائيات وسجل: متابعة عدد الرسائل، الكلمات الأكثر استخداماً، وسجل كامل للمحادثات.",
      "en": "Tired of being overwhelmed by customer messages and slow response times? ⏳\n\nProvide your customers with a professional experience and handle inquiries 24/7 with MASOUB BOT! 🤖✨\n\nKey Features:\n🔹 Smart Responses: Set up keywords (e.g., pricing, location) for instant automated replies.\n🔹 \"New Lead\" Alerts: Receive an immediate notification on your personal number whenever a new customer reaches out, ensuring you never miss a sale.\n🔹 Automated Greetings: Send personalized messages to new customers or those returning after a period of inactivity.\n🔹 Control & Security: Customize response delays and \"cool-down\" periods to keep your account safe from being banned.\n🔹 Analytics & Logs: Track message volume, identify frequently used keywords, and access a complete history of all conversations.\n\n📲 Contact us via WhatsApp today to check our pricing and place your order!"
    },
    "soldOut": false,
    "featured": false,
    "activation": "note",
    "badges": [
      {
        "text": {
          "ar": "أفضل سعر",
          "en": "أفضل سعر"
        },
        "color": "#f2c14e"
      }
    ],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_714k3d6j4h",
        "label": {
          "ar": "شهر واحد",
          "en": "1 Month"
        },
        "price": 29,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 1
      },
      {
        "id": "v_3x3f6h0m2u",
        "label": {
          "ar": "3 اشهر",
          "en": "3 Month"
        },
        "price": 59,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 3
      },
      {
        "id": "v_124v2u0r0t",
        "label": {
          "ar": "سنة",
          "en": "1 year"
        },
        "price": 149,
        "old": 0,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 12
      }
    ]
  },
  {
    "id": "p_0u4m0q5m54",
    "cat": "usernames",
    "order": 5,
    "art": "tiktok",
    "img": "",
    "name": {
      "ar": "يوزرات تيك توك",
      "en": "TikTok user"
    },
    "desc": {
      "ar": "يوزرات تيك توك رباعية مميزة | بـ 30 ريال فقط!\n\nتبغى حسابك يطلع شكله فخم وسهل بالبحث؟ متوفر يوزرات تيك توك رباعية قصيرة وسهلة الحفظ، مناسبة للمتاجر وصنّاع المحتوى والحسابات الشخصية.\n\n✨ ليش تاخذ يوزر رباعي؟\n- اسم قصير وسهل ينحفظ ومميز بالبحث.\n- يعطي انطباع احترافي وموثوق لحسابك.\n\n💰 السعر: 30 ريال فقط (سعر لفترة محدودة).",
      "en": "Unique 4-character TikTok usernames | Only 30 SAR!\n\nWant your account to look premium and be easy to find? We offer short, memorable 4-character TikTok usernames—perfect for online stores, content creators, and personal accounts.\n\n✨ Why choose a 4-character username?\n- It’s short, easy to remember, and stands out in search results.\n- It gives your account a professional and credible impression.\n\n💰 Price: Only 30 SAR (limited-time offer)."
    },
    "soldOut": false,
    "featured": false,
    "activation": "note",
    "badges": [],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_4r3b2n7036",
        "label": {
          "ar": "رباعي",
          "en": "Four letters"
        },
        "price": 30,
        "old": 43,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 1
      }
    ]
  },
  {
    "id": "youtube-premium",
    "cat": "youtube",
    "order": 6,
    "art": "youtube",
    "name": {
      "ar": "يوتيوب بريميوم",
      "en": "YouTube Premium"
    },
    "desc": {
      "ar": "مشاهدة يوتيوب بدون إعلانات مع التشغيل في الخلفية والتحميل دون اتصال وYouTube Music. حسابات فردية أو عائلية رسمية على بريدك الشخصي.",
      "en": "Ad-free YouTube with background play, offline downloads and YouTube Music. Official individual or family plans on your personal Google account."
    },
    "img": "img/products/youtube-premium-467ce13f0e.webp",
    "badges": [
      {
        "text": {
          "ar": "بدون إعلانات",
          "en": "No Ads"
        },
        "color": "#ff0f2b"
      },
      {
        "text": {
          "ar": "4K",
          "en": "4K"
        },
        "color": "#f2c14e"
      }
    ],
    "soldOut": true,
    "featured": false,
    "variants": [
      {
        "id": "ind-1m",
        "label": {
          "ar": "فردي — شهر",
          "en": "Individual — 1M"
        },
        "price": 5,
        "old": 29,
        "stock": "",
        "soldOut": false,
        "badges": [
          {
            "text": {
              "ar": "تسليم فوري",
              "en": "Instant Delivery"
            },
            "color": "#25d366"
          }
        ],
        "months": 1
      },
      {
        "id": "fam-1m",
        "label": {
          "ar": "عائلي — شهر",
          "en": "Family — 1M"
        },
        "price": 15,
        "old": 57,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 1
      }
    ],
    "rating": 4.9,
    "sold": 960,
    "activation": "email",
    "features": {
      "ar": [
        "بدون إعلانات نهائياً",
        "تشغيل في الخلفية",
        "تحميل للمشاهدة بدون اتصال",
        "YouTube Music مجاناً",
        "جودة 4K",
        "تفعيل على بريدك الشخصي"
      ],
      "en": [
        "Zero ads",
        "Background playback",
        "Offline downloads",
        "YouTube Music included",
        "4K streaming",
        "Activated on your own email"
      ]
    }
  },
  {
    "id": "p_5k096v3p4f",
    "cat": "automation",
    "order": 7,
    "art": "default",
    "img": "img/products/p_2c694u2k4l-488566ea61.webp",
    "name": {
      "ar": "كانفا برو",
      "en": "canva pro"
    },
    "desc": {
      "ar": "🔥 اشتراك كانفا برو Canva Pro لمدة سنة كاملة (12 شهر) بـ 15ريال بس! 🚀 تبي تصمم مثل المحترفين وبدون قيود؟ احصل على اشتراك كانفا برو الرسمي على إيميلك الشخصي واستمتع بكل المميزات المدفوعة بأقل سعر في السوق! 👑 مميزات الاشتراك:\n✅ تفعيل رسمي وآمن 100%: يتم التفعيل على حسابك الشخصي (لا نطلب كلمة المرور أبداً).\n🎨 وصول كامل للمكتبة الشاملة: أكثر من 100 مليون صورة، فيديو، وقالب مدفوع.\n✂ إزالة الخلفية بنقرة واحدة: أداة إزالة الخلفية الذكية للصور والفيديوهات.\n💾 مساحة تخزين سحابية كبيرة: لجميع تصاميمك وملفاتك.\n📐 تغيير المقاسات بضغطة زر: تعديل أبعاد التصميم لتناسب جميع منصات السوشال ميديا فوراً.\n💎 تحميل بدقة عالية: تصدير التصاميم بصيغ PNG شفاف، PDF للمطبوعات، و4K. 💰 السعر: 15 ريال سعودي فقط! 📲",
      "en": "🔥 Get a full-year (12-month) Canva Pro subscription for just 15 SAR! 🚀 Want to design like a pro with no limitations? Get an official Canva Pro subscription linked to your personal email and enjoy all premium features at the best price on the market! 👑 Subscription Benefits:\n✅ 100% Official and Secure Activation: Activated directly on your personal account (we never ask for your password).\n🎨 Full Access to an Extensive Library: Over 100 million premium images, videos, and templates.\n✂ One-Click Background Removal: Smart tool for removing backgrounds from images and videos.\n💾 Generous Cloud Storage: Plenty of space for all your designs and files.\n📐 Instant Resizing: Adjust design dimensions to fit any social media platform with a single click.\n💎 High-Resolution Downloads: Export designs in various formats, including transparent PNGs, print-ready PDFs, and 4K quality. 💰 Price: Only 15 Saudi Riyals! 📲"
    },
    "soldOut": true,
    "featured": false,
    "activation": "note",
    "badges": [],
    "features": {
      "ar": [],
      "en": []
    },
    "rating": 4.9,
    "sold": 0,
    "variants": [
      {
        "id": "v_0359212s03",
        "label": {
          "ar": "سنة",
          "en": "year 1"
        },
        "price": 15,
        "old": 100,
        "stock": "",
        "soldOut": false,
        "badges": [],
        "months": 12
      }
    ]
  }
];

export const DEFAULT_PROMOS = [
  {
    "code": "MASOUB10",
    "type": "percent",
    "value": 10,
    "min": 0,
    "active": true,
    "uses": 0,
    "maxUses": 500
  }
];

export const DEFAULT_REVIEWS = [
  {
    "id": "r1",
    "name": {
      "ar": "mystore1409",
      "en": "mystore1409"
    },
    "rating": 5,
    "date": "2026/11/04",
    "text": {
      "ar": "متعاون جدا ومتابع لطلبي اول باول كل الشكر والتقدير 💐",
      "en": "متعاون جدا ومتابع لطلبي اول باول كل الشكر والتقدير 💐"
    }
  },
  {
    "id": "r2",
    "name": {
      "ar": "خالد 799 7761",
      "en": "خالد 799 7761"
    },
    "rating": 5,
    "date": "2026/10/26",
    "text": {
      "ar": "مشاءالله تبارك الله اخذت منه اشتراك قنوات سنه الخدمه سريعه ومافيه مشاكل وتقطيع",
      "en": "مشاءالله تبارك الله اخذت منه اشتراك قنوات سنه الخدمه سريعه ومافيه مشاكل وتقطيع"
    }
  },
  {
    "id": "r3",
    "name": {
      "ar": "ساهر9995",
      "en": "ساهر9995"
    },
    "rating": 5,
    "date": "2026/10/13",
    "text": {
      "ar": "كانت تجربه ممتازه وسريعه اشتركت معه tv سنه واموره طيبه لاتعليق ماشاءالله تبارك",
      "en": "كانت تجربه ممتازه وسريعه اشتركت معه tv سنه واموره طيبه لاتعليق ماشاءالله تبارك"
    }
  },
  {
    "id": "r4",
    "name": {
      "ar": "captttain",
      "en": "captttain"
    },
    "rating": 5,
    "date": "2026/10/11",
    "text": {
      "ar": "الرجال ماقصر معي خدمني بسرعة ولا تأخر علي وأشكر مجهوده وحسن أخلاقـه",
      "en": "الرجال ماقصر معي خدمني بسرعة ولا تأخر علي وأشكر مجهوده وحسن أخلاقـه"
    }
  },
  {
    "id": "r5",
    "name": {
      "ar": "عضو 9283 5707",
      "en": "عضو 9283 5707"
    },
    "rating": 5,
    "date": "2026/10/03",
    "text": {
      "ar": "ماشاء الله خدمه جميله وسرعه في الرد والتجاوب معنا ومساعدتنا 👍🏻",
      "en": "ماشاء الله خدمه جميله وسرعه في الرد والتجاوب معنا ومساعدتنا 👍🏻"
    }
  },
  {
    "id": "r6",
    "name": {
      "ar": "ابوخزيم",
      "en": "ابوخزيم"
    },
    "rating": 5,
    "date": "2026/09/27",
    "text": {
      "ar": "ممتاز صادق ومتجاوب تم تفعيل اشتراك YouTube 👍👍❤❤👍👍❤",
      "en": "ممتاز صادق ومتجاوب تم تفعيل اشتراك YouTube 👍👍❤❤👍👍❤"
    }
  },
  {
    "id": "r7",
    "name": {
      "ar": "ابو ماجد 7473584",
      "en": "ابو ماجد 7473584"
    },
    "rating": 5,
    "date": "2026/09/24",
    "text": {
      "ar": "خدمه سريعه وقيمه جيده .. خدمه سريعه وقيمه جيده ..",
      "en": "خدمه سريعه وقيمه جيده .. خدمه سريعه وقيمه جيده .."
    }
  },
  {
    "id": "r8",
    "name": {
      "ar": "5ebh.",
      "en": "5ebh."
    },
    "rating": 5,
    "date": "2026/09/24",
    "text": {
      "ar": "اخذت اشتراك يوتيوب لمدة شهر وكان التعامل فوق الممتاز وسريع في الرد انصح بالتعامل منه على تحربتي وصاحب المتجر قمة في الاحترافية",
      "en": "اخذت اشتراك يوتيوب لمدة شهر وكان التعامل فوق الممتاز وسريع في الرد انصح بالتعامل منه على تحربتي وصاحب المتجر قمة في الاحترافية"
    }
  },
  {
    "id": "r9",
    "name": {
      "ar": "somz1",
      "en": "somz1"
    },
    "rating": 5,
    "date": "2026/09/23",
    "text": {
      "ar": "افضل متجر ع الاطلاق طلبت منه يوتيوب وفنان للان 🏼 🏽",
      "en": "افضل متجر ع الاطلاق طلبت منه يوتيوب وفنان للان 🏼 🏽"
    }
  },
  {
    "id": "r10",
    "name": {
      "ar": "سلمان فيصل 88",
      "en": "سلمان فيصل 88"
    },
    "rating": 5,
    "date": "2026/09/22",
    "text": {
      "ar": "اقوى متجر تتعامل معه والاهم انو سريع ف الرد معصوب ستور👍🏽",
      "en": "اقوى متجر تتعامل معه والاهم انو سريع ف الرد معصوب ستور👍🏽"
    }
  },
  {
    "id": "r11",
    "name": {
      "ar": "العنزي b52--",
      "en": "العنزي b52--"
    },
    "rating": 5,
    "date": "2026/09/03",
    "text": {
      "ar": "تعاملت مع المتجر الرجل خلوق وسريع جدا وفعل لي قبل التحويل انصح بتعامل معه",
      "en": "تعاملت مع المتجر الرجل خلوق وسريع جدا وفعل لي قبل التحويل انصح بتعامل معه"
    }
  },
  {
    "id": "r12",
    "name": {
      "ar": "وليد 07",
      "en": "وليد 07"
    },
    "rating": 5,
    "date": "2026/08/15",
    "text": {
      "ar": "ممتاز وسريع وموثوق واشكره صراحه اشتري منه يوتيوب شهري وسريع وضمان طول الشهر",
      "en": "ممتاز وسريع وموثوق واشكره صراحه اشتري منه يوتيوب شهري وسريع وضمان طول الشهر"
    }
  },
  {
    "id": "r13",
    "name": {
      "ar": "عضو 81 25843",
      "en": "عضو 81 25843"
    },
    "rating": 5,
    "date": "2026/08/07",
    "text": {
      "ar": "سريع واهتمام بالطلب إن شاء الله استمر معاهم اشتركت شهر والتفعيل فوري",
      "en": "سريع واهتمام بالطلب إن شاء الله استمر معاهم اشتركت شهر والتفعيل فوري"
    }
  },
  {
    "id": "r14",
    "name": {
      "ar": "abdulhameed18",
      "en": "abdulhameed18"
    },
    "rating": 5,
    "date": "2026/08/04",
    "text": {
      "ar": "سوالي الاشتراك ما اخذ 5 دقائق وبعد ما خلصنا حولت له الفلوس تعامله رهيب وسريع ماشاءالله",
      "en": "سوالي الاشتراك ما اخذ 5 دقائق وبعد ما خلصنا حولت له الفلوس تعامله رهيب وسريع ماشاءالله"
    }
  },
  {
    "id": "r15",
    "name": {
      "ar": "عبدالله القرني kkssaa",
      "en": "عبدالله القرني kkssaa"
    },
    "rating": 5,
    "date": "2026/07/31",
    "text": {
      "ar": "ماشاءالله تبارك الله الرجال ثقه وسريع جدا بالتعامل وسلس اتعاملت معاه للمره الثانيه اشكرك كل الشكر💛",
      "en": "ماشاءالله تبارك الله الرجال ثقه وسريع جدا بالتعامل وسلس اتعاملت معاه للمره الثانيه اشكرك كل الشكر💛"
    }
  },
  {
    "id": "r16",
    "name": {
      "ar": "kahled 819592",
      "en": "kahled 819592"
    },
    "rating": 5,
    "date": "2026/07/10",
    "text": {
      "ar": "سريع و مضمون وخلوق شريت منه اشتراك بي ان سبورت و فنااان و ما يقطع أنصحكم تاخذو منه",
      "en": "سريع و مضمون وخلوق شريت منه اشتراك بي ان سبورت و فنااان و ما يقطع أنصحكم تاخذو منه"
    }
  },
  {
    "id": "r17",
    "name": {
      "ar": "ابو ريان ff",
      "en": "ابو ريان ff"
    },
    "rating": 5,
    "date": "2026/07/10",
    "text": {
      "ar": "أنصح بالتعامل معه. شخص محترم صادق في الوصف سريع في الرد وتمت الصفقة بكل سلاسة. أسأل الله أن يبارك له في رزقه وأتمنى له التوفيق",
      "en": "أنصح بالتعامل معه. شخص محترم صادق في الوصف سريع في الرد وتمت الصفقة بكل سلاسة. أسأل الله أن يبارك له في رزقه وأتمنى له التوفيق"
    }
  }
];

export const DEFAULT_FAQS = [
  {
    "id": "f1",
    "q": {
      "ar": "كيف أطلب من المتجر؟",
      "en": "How do I place an order?"
    },
    "a": {
      "ar": "اختر المنتج والباقة، أضفها للسلة، أدخل اسمك وطريقة الدفع المفضلة ثم أرسل الطلب عبر واتساب. نؤكد الطلب ونفعّله مباشرة.",
      "en": "Pick a product and package, add it to the cart, enter your name and preferred payment method, then send the order on WhatsApp. We confirm and activate it right away."
    }
  },
  {
    "id": "f2",
    "q": {
      "ar": "هل الدفع يتم داخل الموقع؟",
      "en": "Do I pay inside the website?"
    },
    "a": {
      "ar": "لا. الموقع لا يستقبل أي مدفوعات. نتفق معك على طريقة الدفع (تحويل بنكي، STC Pay أو Apple Pay) داخل واتساب بعد استلام الطلب.",
      "en": "No. The website never receives payments. We agree on the payment method (bank transfer, STC Pay or Apple Pay) on WhatsApp after receiving your order."
    }
  },
  {
    "id": "f3",
    "q": {
      "ar": "هل توجد تجربة مجانية؟",
      "en": "Are there free trials?"
    },
    "a": {
      "ar": "نعم، تتوفر باقات تجريبية بسعر 0 ر.س لمنتجات محددة مثل برق TV و MASOUB AI. تُطلب بنفس الطريقة وبدون أي دفع.",
      "en": "Yes. Selected products such as Barq TV and MASOUB AI include 0 SAR trial packages. Order them the same way with no payment at all."
    }
  },
  {
    "id": "f4",
    "q": {
      "ar": "كيف أستخدم كود الخصم؟",
      "en": "How do I use a promo code?"
    },
    "a": {
      "ar": "اكتب الكود في خانة كود الخصم داخل السلة ثم اضغط تطبيق، وسيُحدّث الإجمالي فوراً.",
      "en": "Enter the code in the cart promo field and press Apply; the total updates instantly."
    }
  },
  {
    "id": "f5",
    "q": {
      "ar": "متى يتم التسليم؟",
      "en": "When is delivery?"
    },
    "a": {
      "ar": "معظم الطلبات تُسلّم خلال دقائق من التأكيد. أوقات الذروة قد تصل إلى 30 دقيقة كحد أقصى، وسنخبرك بالوقت بدقة.",
      "en": "Most orders are delivered minutes after confirmation. Peak times may take up to 30 minutes, and we will tell you the exact time."
    }
  }
];
