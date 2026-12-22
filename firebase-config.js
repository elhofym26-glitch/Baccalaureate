/* =========================================================================
   كوكب البكالوريا — ملف الإعدادات الوحيد
   -------------------------------------------------------------------------
   1) بيانات مشروع Firebase (الحسابات + المحتوى)   → FIREBASE_CONFIG
   2) رفع الصور من لوحة التحكم (اختياري)           → CLOUDINARY
   3) المساعد الذكي (اختياري)                      → AI_CONFIG
   لو FIREBASE_CONFIG لسه فيه PASTE_... المنصة بتشتغل "وضع تجربة" وكل حاجة
   بتتحفظ على جهازك، عشان تشوف الشكل من غير أي إعداد.
   ========================================================================= */

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBc3HMIbCz55bgJCirxaJAfcena1Is84pA",
  authDomain: "egyptian-baccalaureate.firebaseapp.com",
  projectId: "egyptian-baccalaureate",
  storageBucket: "egyptian-baccalaureate.firebasestorage.app",
  messagingSenderId: "39814837718",
  appId: "1:39814837718:web:90e9f5d06690398cb1a077",
  measurementId: "G-999TBLWGHC"
};

/* رفع الصور: حساب Cloudinary مجاني (زي كنوز).
   من Cloudinary: Dashboard → Cloud name، و Settings → Upload → Upload presets → Unsigned.
   لو سبتها فاضية: في وضع التجربة الصور بتتحفظ على الجهاز (وتصغير تلقائي)،
   وفي وضع Firebase لازم تملأها عشان رفع الصور يشتغل. */
window.CLOUDINARY = {
  cloudName: "PASTE_CLOUD_NAME",
  uploadPreset: "PASTE_UPLOAD_PRESET"
};

/* المساعد الذكي: Groq أو Gemini (الاتنين فيهم طبقة مجانية).
   المفتاح ده بيبان لأي حد يفتح كود الموقع — اقرا التحذير في README. */
window.AI_CONFIG = {
  provider: "groq",     // "groq" أو "gemini"
  apiKey: "",           // المفتاح بتاعك
  model: "",            // سيبها فاضية = الموديل الافتراضي
  dailyLimit: 10        // أقصى عدد أسئلة لكل طالب في اليوم
};
