// إعدادات مشروع Firebase (Project settings > General > Your apps > Web app > Config).
// هذه القيم عامة بطبيعتها، والحماية الحقيقية من Security Rules.
export const firebaseConfig = {
  apiKey: "AIzaSyBc3HMIbCz55bgJCirxaJAfcena1Is84pA",
  authDomain: "egyptian-baccalaureate.firebaseapp.com",
  projectId: "egyptian-baccalaureate",
  storageBucket: "egyptian-baccalaureate.firebasestorage.app",
  messagingSenderId: "39814837718",
  appId: "1:39814837718:web:90e9f5d06690398cb1a077",
  measurementId: "G-999TBLWGHC"
};
export const isConfigured = () => ["apiKey","authDomain","projectId","appId"].every(k => firebaseConfig[k]);

// صور المنصة: غيّر المسارات فقط لتبديل الشعار والصور.
export const brand = {
  name: "بكالوريا اليوم",
  logo: "assets/logo.png",
  hero: "assets/hero.jpg",
  // بنرات إضافية جاهزة للاستخدام لاحقًا (بنر عمودي للموبايل):
  banners: []   // بنرات إضافية لو حبيت تضيفها لاحقًا
};

// ===========================================================================
// إعدادات المساعد الذكي (قسم «المساعد الذكي»)
// كل حاجة هنا في ملف واحد: المفتاح + المزوّد + الموديل + الحد اليومي.
// خطوات جيب المفتاح مكتوبة في README (قسم «المساعد الذكي»).
// ملاحظة أمنية مهمة: أي مفتاح في ملف JavaScript على موقع ثابت بيبقى ظاهر لأي حد
// يفتح الموقع. لو عايز تخفيه، حط عنوان وسيط (proxyUrl) وسيب apiKey فاضي.
// ===========================================================================
export const assistant = {
  enabled: true,                 // false = الصفحة تقول إن المساعد مش مفعّل
  provider: "groq",              // "groq" أو "gemini"
  apiKey: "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",                    // ← ضع المفتاح هنا (مثال: gsk_...)
  model: "openai/gpt-oss-120b",  // موديل Groq. فاضي = الافتراضي: openai/gpt-oss-120b أو gemini-2.0-flash
  dailyLimit: 20,                // أقصى عدد أسئلة لكل طالب في اليوم
  proxyUrl: ""                   // اختياري: Worker بيبعت له الطلب بدل ما المفتاح يبقى في المتصفح
};
