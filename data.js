// الأقسام والمواد — مصدر واحد للحقيقة (بيستخدمه التطبيق ولوحة التحكم)
export const SECTIONS = [
  {k:"health", n:"الطب وعلوم الحياة", d:"رياضيات أو فيزياء + عربي وتاريخ وإنجليزي", img:"health", c:"#22E3C8"},
  {k:"eng", n:"الهندسة وعلوم الحاسب", d:"برمجة أو كيمياء + عربي وتاريخ وإنجليزي", img:"eng", c:"#4F8CFF"},
  {k:"business", n:"إدارة الأعمال", d:"محاسبة أو إدارة أعمال + عربي وتاريخ وإنجليزي", img:"business", c:"#FFB020"},
  {k:"arts", n:"الأدب", d:"لغة ثانية أو علم نفس + عربي وتاريخ وإنجليزي", img:"arts", c:"#8B7CFF"}
];
export const SPEC = {
  health:[{k:"math",n:"الرياضيات"},{k:"physics",n:"الفيزياء"}],
  eng:[{k:"programming",n:"البرمجة"},{k:"chemistry",n:"الكيمياء"}],
  business:[{k:"accounting",n:"المحاسبة"},{k:"business_admin",n:"إدارة الأعمال"}],
  arts:[{k:"second_lang",n:"لغة ثانية"},{k:"psychology",n:"علم النفس"}]
};
export const CORE = [
  {k:"arabic",n:"اللغة العربية"},{k:"history",n:"التاريخ المصري"},{k:"english",n:"اللغة الإنجليزية"}
];
export const SEC_NAMES = Object.fromEntries(SECTIONS.map(s=>[s.k,s.n]));
