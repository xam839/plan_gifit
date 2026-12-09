/* ===========================================================
   الأقسام والمنتجات (مؤقتاً هنا — لاحقاً تُدار من لوحة المدير)
   - photos: أسماء الصور في images/products بدون الامتداد
     (لكل صورة نسختان: name.webp بعرض 1200 و name-sm.webp بعرض 600)
   - أول صورة هي الغلاف (نسخة "استوديو" بخلفية ناعمة)، والباقي يظهر كمعرض في صفحة المنتج
   - cutout: صورة مفرّغة الخلفية في images/cutouts تُستخدم في الهيرو وبطاقات الأقسام
   =========================================================== */
window.CATEGORIES = [
  { id: "bouquets",   name: "البوكيهات",     icon: "bouquet",             tone: "#fbe4ea", desc: "تنسيقات مغلّفة بعناية لكل مناسبة" },
  { id: "vases",      name: "الفازات",        icon: "vase",             tone: "#fdeee3", desc: "ورود في فازات زجاجية وسيراميك" },
  { id: "boxes",      name: "صناديق الورد",  icon: "flowerbox",        tone: "#f1e3f4", desc: "بوكسات فاخرة تدوم أطول" },
  { id: "birthday",   name: "عيد الميلاد",    icon: "cake",    tone: "#fdebe0", desc: "هدايا تفرّح صاحب اليوم" },
  { id: "valentine",  name: "الفالنتاين",     icon: "valentine",           tone: "#fbe0e6", desc: "للي في القلب" },
  { id: "graduation", name: "التخرّج",        icon: "cap",  tone: "#ece6f6", desc: "احتفل بإنجازهم" },
  { id: "getwell",    name: "سلامتك",         icon: "flower",             tone: "#eef1e6", desc: "تهنئة بالسلامة والشفاء" },
  { id: "newborn",    name: "المواليد",       icon: "baby",   tone: "#f6e6f0", desc: "استقبال المولود الجديد" },
  { id: "addons",     name: "إضافات",         icon: "gift",            tone: "#f7ece4", desc: "شوكولاتة، بالونات، كروت" }
];

// لوحات ألوان الرسومات
window.PRODUCTS = [
  {
    id: 1, name: "فازة بشائر", cats: ["vases", "getwell"], price: 450, badge: "الأكثر طلباً",
    photos: ["vase-bushra-studio", "vase-bushra"], cutout: "vase-bushra",
    desc: "تنسيق فاخر من الجوري الأبيض والأصفر والخوخي مع الليليوم والجربرا والأقحوان، في فازة زجاجية مبطّنة بورق الشجر. هدية مثالية لتهنئة السلامة والزيارات."
  },
  {
    id: 2, name: "بوكيه الجوري الأحمر", cats: ["bouquets", "valentine", "birthday"], price: 320, oldPrice: 360,
    photos: ["bouquet-red-studio", "bouquet-red"], cutout: "bouquet-red",
    desc: "قرابة 30 وردة جوري حمراء طبيعية، بتغليف بيج ناعم وشريطة عنابية من الساتان. كلاسيكي ويقول كل شيء."
  },
  {
    id: 3, name: "تنسيق ترحيب المولود", cats: ["newborn", "getwell"], price: 520, badge: "جديد",
    photos: ["newborn-white-studio", "newborn-white", "newborn-white-2"], cutout: "newborn-white",
    desc: "ليليوم أبيض وجربرا وجوري كريمي مع الأوكالبتوس، في قاعدة مغلّفة بالساتان التركوازي. يتوفر باللون الوردي للمولودة."
  },
  {
    id: 4, name: "فازة الوردي الحالم", cats: ["vases", "birthday"], price: 480,
    photos: ["vase-pink-studio", "vase-pink"], cutout: "vase-pink",
    desc: "جوري وردي وأبيض مع الأقحوان البنفسجي والليليوم والجربرا وزهرة المنثور، في فازة زجاجية. ألوان ناعمة تفرّح."
  }
];

// أحجام التنسيق (فرق السعر يُضاف على السعر الأساسي)
window.SIZES = [
  { id: "std", label: "عادي",  add: 0 },
  { id: "lg",  label: "كبير",  add: 120 },
  { id: "xl",  label: "فاخر",  add: 250 }
];
