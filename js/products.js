/* ===========================================================
   الأقسام والمنتجات
   - لإضافة صورة حقيقية لمنتج: ضع الصورة في مجلد images/
     وأضف الحقل  image: "images/اسم-الصورة.jpg"
   - بدون صورة يرسم الموقع رسمة تلقائية بالألوان المحددة في art
   =========================================================== */
window.CATEGORIES = [
  { id: "bouquets",   name: "البوكيهات",     icon: "fa-spa",             tone: "#fbe4ea", desc: "تنسيقات مغلّفة بعناية لكل مناسبة" },
  { id: "vases",      name: "الفازات",        icon: "fa-jar",             tone: "#fdeee3", desc: "ورود في فازات زجاجية وسيراميك" },
  { id: "boxes",      name: "صناديق الورد",  icon: "fa-box-open",        tone: "#f1e3f4", desc: "بوكسات فاخرة تدوم أطول" },
  { id: "birthday",   name: "عيد الميلاد",    icon: "fa-cake-candles",    tone: "#fdebe0", desc: "هدايا تفرّح صاحب اليوم" },
  { id: "valentine",  name: "الفالنتاين",     icon: "fa-heart",           tone: "#fbe0e6", desc: "للي في القلب" },
  { id: "graduation", name: "التخرّج",        icon: "fa-graduation-cap",  tone: "#ece6f6", desc: "احتفل بإنجازهم" },
  { id: "newborn",    name: "المواليد",       icon: "fa-baby-carriage",   tone: "#f6e6f0", desc: "استقبال المولود الجديد" },
  { id: "addons",     name: "إضافات",         icon: "fa-gift",            tone: "#f7ece4", desc: "شوكولاتة، بالونات، كروت" }
];

// لوحات ألوان الرسومات
window.PALETTES = {
  red:    ["#b3123a", "#d2244f", "#8e0b2c"],
  blush:  ["#f3a6b8", "#f7c4cf", "#e88aa0"],
  white:  ["#fbf7f2", "#efe6dc", "#ffffff"],
  peach:  ["#f6b38f", "#fbd2b8", "#ec9a72"],
  purple: ["#9b6bc2", "#c4a2e0", "#7b4aa6"],
  yellow: ["#f6cf5b", "#fbe39a", "#e9b733"],
  mixed:  ["#d2244f", "#f6cf5b", "#f3a6b8"],
  blue:   ["#7aa6d8", "#b8d1ef", "#5a88c0"],
  pastel: ["#f7c4cf", "#c4a2e0", "#fbe39a"]
};

window.PRODUCTS = [
  { id: 1,  name: "بوكيه الحب الأحمر",       cats: ["bouquets", "valentine"], price: 289, oldPrice: 339, badge: "الأكثر طلباً", art: { type: "bouquet", palette: "red",    wrap: "#1f1a17" }, desc: "25 وردة جوري حمراء طبيعية مغلّفة بورق أسود فاخر وشريطة ساتان." },
  { id: 2,  name: "بوكيه نسمة الربيع",        cats: ["bouquets", "birthday"],  price: 199, art: { type: "bouquet", palette: "pastel", wrap: "#f4ece1" }, desc: "تنسيق ملوّن من الجوري والقرنفل وزهور الموسم بألوان باستيل هادئة." },
  { id: 3,  name: "بوكيه الأبيض النقي",       cats: ["bouquets", "newborn", "graduation"], price: 239, art: { type: "bouquet", palette: "white", wrap: "#a9b8a3" }, desc: "جوري أبيض مع أوكالبتوس وجبسوفيلا بتغليف أخضر زيتي." },
  { id: 4,  name: "بوكيه الخوخ",              cats: ["bouquets"], price: 179, art: { type: "bouquet", palette: "peach", wrap: "#efe2d3" }, desc: "جوري بلون الخوخ مع لمسات من الكريمي، أنيق ومناسب لكل الأوقات." },
  { id: 5,  name: "بوكيه الشمس",              cats: ["bouquets", "birthday", "graduation"], price: 159, art: { type: "bouquet", palette: "yellow", wrap: "#2f3b34" }, desc: "زهور صفراء مشرقة تنشر الفرح، مثالية للتهنئة." },
  { id: 6,  name: "بوكيه 100 وردة",           cats: ["bouquets", "valentine"], price: 899, badge: "فاخر", art: { type: "bouquet", palette: "red", wrap: "#f4ece1", big: true }, desc: "100 وردة جوري حمراء بتنسيق دائري ضخم لمن يستحق الأفضل." },

  { id: 7,  name: "فازة كريستال جوري",        cats: ["vases", "valentine"], price: 349, art: { type: "vase", palette: "red", vase: "glass" }, desc: "فازة كريستال شفافة مع 20 وردة جوري حمراء وأوراق خضراء." },
  { id: 8,  name: "فازة السيراميك الهادئة",   cats: ["vases"], price: 279, oldPrice: 320, art: { type: "vase", palette: "blush", vase: "#efe6dc" }, desc: "فازة سيراميك بيج مع جوري وردي فاتح وقرنفل." },
  { id: 9,  name: "فازة الأوركيد",            cats: ["vases", "newborn"], price: 399, badge: "جديد", art: { type: "vase", palette: "purple", vase: "#2c2c2c" }, desc: "أوركيد بنفسجي في فازة سوداء مطفية، يدوم لأسابيع." },
  { id: 10, name: "فازة التوليب",             cats: ["vases", "birthday"], price: 259, art: { type: "vase", palette: "peach", vase: "glass" }, desc: "توليب هولندي بلون الخوخ في فازة زجاجية أسطوانية." },
  { id: 11, name: "فازة الأبيض والأخضر",      cats: ["vases", "graduation"], price: 299, art: { type: "vase", palette: "white", vase: "#9db29a" }, desc: "ورود بيضاء وأوكالبتوس في فازة خضراء زيتية." },

  { id: 12, name: "بوكس القلب",               cats: ["boxes", "valentine"], price: 449, badge: "الأكثر طلباً", art: { type: "box", palette: "red", box: "#1f1a17" }, desc: "صندوق أسود دائري مع جوري أحمر مرصوص على شكل قلب." },
  { id: 13, name: "بوكس الوردي الملكي",       cats: ["boxes", "birthday"], price: 389, art: { type: "box", palette: "blush", box: "#f4ece1" }, desc: "صندوق كريمي فاخر مع جوري وردي طبيعي." },
  { id: 14, name: "بوكس الأبيض الفاخر",       cats: ["boxes", "newborn"], price: 379, art: { type: "box", palette: "white", box: "#b38a5a" }, desc: "صندوق ذهبي مع جوري أبيض، هدية راقية للمواليد والتهاني." },
  { id: 15, name: "بوكس الألوان",             cats: ["boxes", "birthday"], price: 359, oldPrice: 410, art: { type: "box", palette: "mixed", box: "#2f3b34" }, desc: "صندوق أخضر داكن بتشكيلة ورود ملوّنة." },

  { id: 16, name: "باقة عيد الميلاد + بالون", cats: ["birthday"], price: 249, art: { type: "balloon", palette: "pastel", balloon: "#f3a6b8" }, desc: "بوكيه ملوّن مع بالون هيليوم مكتوب عليه (Happy Birthday)." },
  { id: 17, name: "سلّة التهنئة",             cats: ["birthday", "graduation"], price: 329, art: { type: "basket", palette: "yellow" }, desc: "سلة خوص بالورود وشوكولاتة فاخرة." },
  { id: 18, name: "باقة التخرّج",             cats: ["graduation"], price: 219, badge: "موسمي", art: { type: "bouquet", palette: "blue", wrap: "#1f2a44" }, desc: "ورود زرقاء وبيضاء بتغليف كحلي مع كرت تهنئة." },
  { id: 19, name: "بالون المولود + ورد",      cats: ["newborn"], price: 269, art: { type: "balloon", palette: "blue", balloon: "#b8d1ef" }, desc: "باقة ناعمة مع بالون (Welcome Baby) — اختر أزرق أو وردي." },
  { id: 20, name: "سلّة المولودة",            cats: ["newborn"], price: 339, art: { type: "basket", palette: "blush" }, desc: "سلة ورد وردي مع دمية صغيرة وكرت ترحيب." },

  { id: 21, name: "شوكولاتة بلجيكية فاخرة",   cats: ["addons", "valentine", "birthday"], price: 89, art: { type: "choco" }, desc: "علبة 16 قطعة شوكولاتة بلجيكية مشكّلة." },
  { id: 22, name: "بالون هيليوم",             cats: ["addons", "birthday"], price: 45, art: { type: "single-balloon", balloon: "#d2244f" }, desc: "بالون هيليوم بالشكل واللون اللي تختاره (نكتب عليه حسب طلبك)." },
  { id: 23, name: "كرت إهداء مطبوع",          cats: ["addons"], price: 15, art: { type: "card" }, desc: "كرت فاخر مطبوع برسالتك الخاصة." },
  { id: 24, name: "دبدوب صغير",               cats: ["addons", "valentine", "newborn"], price: 69, art: { type: "teddy" }, desc: "دبدوب ناعم بطول 25 سم." }
];

// أحجام متاحة لمنتجات الورد (فرق السعر يُضاف على السعر الأساسي)
window.SIZES = [
  { id: "std", label: "عادي",  add: 0 },
  { id: "lg",  label: "كبير",  add: 80 },
  { id: "xl",  label: "فاخر",  add: 180 }
];
