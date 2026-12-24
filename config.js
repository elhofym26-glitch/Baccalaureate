// ===========================================================================
// إعدادات BAK BOK — كل حاجة تتظبط من الملف ده.
// ===========================================================================

// 1) Firebase: Project settings > General > Your apps > Web app > Config
//    (القيم دي عامة بطبيعتها، والحماية الحقيقية من firestore.rules)
export const firebaseConfig = {
  apiKey: "AIzaSyBc3HMIbCz55bgJCirxaJAfcena1Is84pA",
  authDomain: "egyptian-baccalaureate.firebaseapp.com",
  projectId: "egyptian-baccalaureate",
  storageBucket: "egyptian-baccalaureate.firebasestorage.app",
  messagingSenderId: "39814837718",
  appId: "1:39814837718:web:90e9f5d06690398cb1a077",
  measurementId: "G-999TBLWGHC"
};
export const isConfigured = () => ["apiKey", "authDomain", "projectId", "appId"].every(k => firebaseConfig[k]);

// 2) الهوية
export const brand = {
  name: "BAK BOK",
  tagline: "بكالوريا في جيبك",
  handle: "@bakbok"
};

// 3) كلاوديناري (رفع الفيديوهات والصور من موبايل المعلم)
export const cloudinary = {
  cloud: "wydjfqec",              // Cloud name
  preset: "bakbok_admin",          // Unsigned upload preset خاص بالمشروع ده
  folder: "bakbok"
};

// 4) المساعد الذكي (Gemini)
// السيرفر بيحتفظ بمفتاح Gemini، والتطبيق بيكلّمه من هنا. المفتاح عمره ما بيتحط في الملف ده.
// سيبه فاضي ("") لو لسه ماعملتش السيرفر: المساعد هيرجع يدوّر في الدروس زي الأول،
// وأول ما تحط اللينك هيشتغل الذكاء الاصطناعي لوحده.
// خطوات السيرفر كلها في README اللي جوه مجلد bakbok-ai-server.
export const assistantCfg = {
  proxyUrl: "",             // مثال: "https://bakbok-ai-production-xxxx.up.railway.app"
  dailyLimit: 25            // لازم يكون نفس DAILY_LIMIT اللي على السيرفر
};
