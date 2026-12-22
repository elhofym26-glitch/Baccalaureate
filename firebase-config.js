/* =========================================================================
   ملف الإعدادات الوحيد
   -------------------------------------------------------------------------
   1) بيانات مشروع Firebase بتاعك (تحطها بعد ما تعمل المشروع — الخطوات في README)
   2) بيانات المساعد الذكي (مفتاح Groq أو Gemini)
   لو سبت بيانات Firebase زي ما هي (PASTE_...) الموقع بيشتغل "وضع تجربة"
   وكل البيانات بتتحفظ على جهاز الطالب بس، عشان تقدر تجرب من غير أي إعداد.
   ========================================================================= */

window.FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  storageBucket: "PASTE_PROJECT_ID.appspot.com",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
};

/* المساعد الذكي
   provider: "groq" أو "gemini"
   apiKey  : المفتاح بتاعك (Groq من console.groq.com، أو Gemini من aistudio.google.com)
   model   : سيبها فاضية وهتاخد الموديل الافتراضي (أو اكتب اسم موديل موجود في حسابك)
   dailyLimit: أقصى عدد أسئلة لكل طالب في اليوم
   ملاحظة مهمة: المفتاح ده بيبان لأي حد يفتح كود الموقع، اقرا التحذير في README. */
window.AI_CONFIG = {
  provider: "groq",
  apiKey: "",
  model: "",
  dailyLimit: 10
};
