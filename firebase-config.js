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
  name: "كوكب البكالوريا",
  logo: "assets/logo.png",
  hero: "assets/hero.jpg",
  // بنرات إضافية جاهزة للاستخدام لاحقًا (بنر عمودي للموبايل):
  banners: ["assets/banner-1.jpg", "assets/banner-2.jpg"]
};
