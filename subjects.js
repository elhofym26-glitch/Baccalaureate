// ===========================================================================
// المواد — مصدر واحد للحقيقة.
// كل قسم ليه ٣ مواد مشتركة (عربي، تاريخ، إنجليزي) + مادة تخصص بيختارها الطالب،
// وفي قسم الأدب المادة الرابعة «لغة ثانية» وبعدها يختار اللغة نفسها.
// ===========================================================================

export const SUBJECTS = {
  arabic: "اللغة العربية",
  history: "التاريخ المصري",
  english: "اللغة الإنجليزية",
  math: "الرياضيات",
  physics: "الفيزياء",
  programming: "البرمجة",
  chemistry: "الكيمياء",
  accounting: "المحاسبة",
  business_admin: "إدارة الأعمال",
  second_lang: "لغة ثانية",
  psychology: "علم النفس",
  german: "الألمانية",
  french: "الفرنساوي"
};

export const CORE_SUBJECTS = ["arabic", "history", "english"];

// المادة الرابعة المتاحة لكل قسم
export const SECTION_SUBJECTS = {
  health: ["math", "physics"],
  eng: ["programming", "chemistry"],
  business: ["accounting", "business_admin"],
  arts: ["second_lang", "psychology"]
};

export const LANGUAGES = { german: "الألمانية", french: "الفرنساوي" };

export function specialtyChoices(grade) {
  return (SECTION_SUBJECTS[grade] || []).map(k => ({ key: k, name: SUBJECTS[k] }));
}

// اسم المادة كما يظهر للطالب (لغة ثانية بتظهر مع اسم اللغة)
export function subjectName(key, language) {
  if (!key) return "";
  if (key === "second_lang") return LANGUAGES[language] ? "لغة ثانية (" + LANGUAGES[language] + ")" : "لغة ثانية";
  return SUBJECTS[key] || "";
}

// مواد الطالب الأربعة
export function mySubjects(grade, subject, language) {
  const list = CORE_SUBJECTS.map(k => ({ key: k, name: SUBJECTS[k] }));
  if (subject && SUBJECTS[subject]) list.push({ key: subject, name: subjectName(subject, language) });
  return list;
}

// هل المحتوى ده يظهر للطالب؟ (المحتوى من غير مادة = لكل مواد القسم)
export function subjectOk(item, subject) {
  const s = item && item.subject ? item.subject : "";
  return !s || !subject || s === subject;
}

// صورة الغلاف لكل مادة (ملفات في assets/subjects/)
export const SUBJECT_IMAGE = {
  arabic: "book", history: "history", english: "english",
  math: "science", physics: "science", chemistry: "science",
  programming: "code", accounting: "chart", business_admin: "chart",
  psychology: "brain", second_lang: "globe", german: "globe", french: "globe"
};

export function subjectImage(key) {
  return "assets/subjects/" + (SUBJECT_IMAGE[key] || "book") + ".jpg";
}
