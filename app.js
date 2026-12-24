import { SECTIONS, SPEC } from "./data.js";

/* ================= البيانات: دروس حقيقية لتانية بكالوريا ================= */
const SEC = {health:"الطب وعلوم الحياة",eng:"الهندسة وعلوم الحاسب",business:"إدارة الأعمال",arts:"الأدب"};
const LESSONS = [
{id:"l1",img:"code",vid:true,sub:"البرمجة",sec:"eng",type:"فيديو",dur:"1:48",
 title:"الحلقة for: ٣ سطور بدل ١٠٠ سطر",
 body:"تخيل عندك ١٠٠ طالب وعايز تطبع اسم كل واحد. مش هتكتب print مية مرة — بتكتب الحلقة مرة واحدة وهي تلف لوحدها.\n\nfor name in names:\n    print(name)\n\nاللي بيحصل: بايثون بتاخد أول اسم، تنفّذ اللي جوه البلوك، ترجع للاسم اللي بعده... لحد آخر القايمة. الحلقة بتخلص لوحدها، وانت كتبت سطرين.",
 teacher:"BAK BOK · البرمجة",handle:"@bakbok.code",likes:12480,cmts:412,saves:3120,
 comments:[{n:"يوسف",t:"أنا كنت بكتب print لكل طالب بصراحة 😂",l:34},{n:"مريم",t:"شرح أسرع من الحصة بمراحل",l:21},{n:"أحمد",t:"طب لو عايز أطبع رقم كل طالب كمان؟",l:12}],
 quiz:[{q:"إيه اللي بيعيد تنفيذ الكود جوه الحلقة for؟",o:["الشرط اللي جوه print","كل عنصر في القايمة بالترتيب","أول عنصر بس","السطر الأخير في الملف"],a:1,why:"الحلقة بتلف على عناصر القايمة واحد واحد، وفي كل لفة بتنفّذ البلوك اللي جواها على العنصر الحالي."},
  {q:"names فيها ٥ أسماء. الحلقة هتنفّذ اللي جواها كام مرة؟",o:["مرة واحدة","٥ مرات","٦ مرات","على حسب سرعة الجهاز"],a:1,why:"عدد اللفات = عدد عناصر القايمة = ٥."},
  {q:"إزاي نطبع اسم كل طالب مع رقمه؟",o:["print(names)","for i, name in enumerate(names): print(i, name)","print(len(names))","names.print()"],a:1,why:"enumerate بترجع الرقم والاسم مع بعض في كل لفة."}]},

{id:"l2",img:"book",vid:false,sub:"اللغة العربية",sec:"eng",type:"شرح",dur:"0:38",
 title:"إعراب الفعل المضارع في ٣٠ ثانية",
 body:"المضارع عنده ٣ حالات بس، وكل حالة ليها علامة:\n\n١) مرفوع بالضمة: «الطالبُ يذاكرُ» — مفيش أداة قبله.\n٢) منصوب بالفتحة: لو قبله (أن، لن، كي، حتى، لام التعليل): «لن يذاكرَ».\n٣) مجزوم بالسكون: لو قبله (لم، لا الناهية، لام الأمر): «لم يذاكرْ».\n\nالقاعدة الذهبية: بصّ على اللي قبل الفعل، مش على الفعل نفسه.",
 teacher:"BAK BOK · العربي",handle:"@bakbok.arabic",likes:8930,cmts:276,saves:5210,
 comments:[{n:"سلمى",t:"«حتى» دي اللي كانت بتوقعني دايمًا",l:44},{n:"كريم",t:"يعني «لا تهملْ» مجزوم؟",l:18},{n:"نور",t:"لا الناهية جزمت الفعل، صح.",l:9}],
 quiz:[{q:"«لن ينجحَ» — إعراب ينجح؟",o:["مرفوع بالضمة","منصوب بالفتحة","مجزوم بالسكون","مبني على الفتح"],a:1,why:"«لن» من أدوات النصب، فالفعل منصوب بالفتحة الظاهرة."},
  {q:"«لم يكتبْ» — علامة الإعراب؟",o:["الضمة","الفتحة","السكون","حذف النون"],a:2,why:"«لم» أداة جزم، والفعل مجزوم بالسكون."},
  {q:"إمتى المضارع يبقى مرفوع بالضمة؟",o:["لو قبله لم","لو قبله أن","لو مفيش أداة نصب أو جزم قبله","لو كان في آخر الكلام"],a:2,why:"الأصل في المضارع الرفع، وبيتغير بس لو قبله أداة نصب أو جزم."}]},

{id:"l3",img:"history",vid:true,sub:"التاريخ المصري",sec:"eng",type:"فيديو",dur:"2:05",
 title:"ثورة ١٩١٩: ليه الإنجليز نفوا سعد زغلول؟",
 body:"في ١٩١٨ سعد زغلول وزمايله شكلوا «الوفد» وعايزين يروحوا مؤتمر الصلح في باريس يطالبوا باستقلال مصر.\n\nالإنجليز رفضوا، وبعدها اعتقلوا سعد وزمايله في ٨ مارس ١٩١٩ ونفوهم مالطا. النفي هو الشرارة: في أقل من أسبوع مصر كلها اتحركت — طلبة، عمال، فلاحين، وستات في المظاهرات.\n\nالنتيجة: الإنجليز أطلقوا سراحهم، وبعدها لجنة ملنر جت مصر ١٩١٩-١٩٢٠، وفي ١٩٢٢ صدر تصريح الاستقلال.",
 teacher:"BAK BOK · التاريخ",handle:"@bakbok.history",likes:15600,cmts:508,saves:2740,
 comments:[{n:"محمود",t:"معلومة النفي دي مشروحة في الكتاب في سطر واحد",l:61},{n:"هبة",t:"الستات في ١٩١٩ كانوا مش بس مظاهرات، كانوا تنظيم كامل",l:37},{n:"عمر",t:"لجنة ملنر جت سنة كام؟",l:8}],
 quiz:[{q:"سعد زغلول اتنفى في أي تاريخ؟",o:["٨ مارس ١٩١٩","١٩ نوفمبر ١٩١٨","١٩٢٢","١٩٣٦"],a:0,why:"اعتقال سعد وزمايله ونفيهم مالطا كان في ٨ مارس ١٩١٩، وده اللي فجّر الثورة."},
  {q:"ليه الوفد كان عايز يروح باريس؟",o:["للسياحة","للمطالبة باستقلال مصر في مؤتمر الصلح","لتوقيع معاهدة تجارية","لمقابلة الملك"],a:1,why:"مؤتمر الصلح بعد الحرب العالمية الأولى كان فرصة لطرح قضية الاستقلال."},
  {q:"إيه أول نتيجة مباشرة للثورة؟",o:["الاستقلال الكامل فورًا","الإفراج عن سعد وزمايله","إلغاء الحماية البريطانية في ١٩١٤","تأسيس جامعة القاهرة"],a:1,why:"الإفراج عن المنفيين كان أول استجابة، وبعدها لجنة ملنر ثم تصريح ١٩٢٢."}]},

{id:"l4",img:"science",vid:false,sub:"الرياضيات",sec:"health",type:"شرح",dur:"1:12",
 title:"النهاية: يعني إيه x تقرب من ٢؟",
 body:"النهاية مش بتسأل «x بتساوي كام؟» — بتسأل «لما x تقرّب من ٢ أوي، الدالة بتروح فين؟»\n\nمثال: f(x) = (x² − 4)/(x − 2). لو حطيت ٢ على طول: ٠/٠ — ممنوع.\n\nبس فكّك: (x−2)(x+2)/(x−2) = x+2. وطالما x ≠ ٢، الناتج 4.\n\nفنقول: النهاية لما x تقرب من ٢ = ٤، مع إن الدالة نفسها مش معرّفة عند ٢. النقطة الناقصة مش مشكلة — إحنا بنبصّ على الطريق مش على النقطة.",
 teacher:"BAK BOK · الرياضيات",handle:"@bakbok.math",likes:6120,cmts:198,saves:4410,
 comments:[{n:"زياد",t:"أول مرة أفهم ليه ٠/٠ مش نهاية",l:52},{n:"مريم",t:"يعني النهاية موجودة والدالة مش موجودة؟",l:29},{n:"أدهم",t:"بالظبط، وده الفرق بين الاتصال والنهاية",l:14}],
 quiz:[{q:"نهاية (x²−4)/(x−2) لما x تقرب من ٢ = ؟",o:["٠","٢","٤","غير موجودة"],a:2,why:"بالتحليل: (x−2)(x+2)/(x−2) = x+2، وبالتعويض عن x=2 الناتج ٤."},
  {q:"لو التعويض المباشر طلع ٠/٠، إيه التصرف الصح؟",o:["نقول النهاية غير موجودة","نحلّل البسط والمقام ونبسّط","نعوّض برقم كبير","نضرب في صفر"],a:1,why:"٠/٠ شكل غير معيّن — بيتحل بالتحليل أو الضرب في المرافق، وبعد التبسيط بنعوّض."},
  {q:"النهاية بتهتم بإيه؟",o:["قيمة الدالة عند النقطة بالظبط","سلوك الدالة لما نقرب من النقطة","الميل عند الصفر","مساحة تحت المنحنى"],a:1,why:"النهاية عن السلوك قرب النقطة، مش عن قيمة الدالة عندها."}]},

{id:"l5",img:"hero",vid:true,sub:"الفيزياء",sec:"health",type:"فيديو",dur:"1:30",
 title:"قانون أوم في سطر: V = I × R",
 body:"الجهد (V) = التيار (I) × المقاومة (R).\n\nتخيلها ماسورة مياه: الجهد هو ضغط المياه، التيار هو كمية المياه اللي بتعدي في الثانية، والمقاومة هي ضيق الماسورة. زوّد الضغط → مياه أكتر. ضيّق الماسورة → مياه أقل.\n\nوفي التوالي المقاومة بتتجمع (R = R₁ + R₂)، وفي التوازي مقلوب المقاومة الكلية = مجموع المقلوبات. سؤال الامتحان بيحب التوازي.",
 teacher:"BAK BOK · الفيزياء",handle:"@bakbok.physics",likes:7340,cmts:241,saves:3980,
 comments:[{n:"حسن",t:"ماسورة المياه دي خلت الموضوع يثبت في دماغي",l:48},{n:"ندى",t:"في التوازي التيار بيتوزع، صح؟",l:22},{n:"زياد",t:"التيار الكلي = مجموع تيارات الفروع",l:11}],
 quiz:[{q:"مقاومة ١٠ أوم والتيار ٢ أمبير. الجهد كام؟",o:["٥ فولت","١٢ فولت","٢٠ فولت","٠٫٢ فولت"],a:2,why:"V = I × R = ٢ × ١٠ = ٢٠ فولت."},
  {q:"مقاومتان ٣ و٦ أوم على التوالي. المقاومة الكلية؟",o:["٢ أوم","٤٫٥ أوم","٩ أوم","١٨ أوم"],a:2,why:"في التوالي بنجمع: ٣ + ٦ = ٩ أوم."},
  {q:"في التوازي، إيه اللي ثابت في كل الفروع؟",o:["التيار","الجهد","المقاومة","القدرة"],a:1,why:"في التوازي الجهد واحد على كل الفروع، والتيار هو اللي بيتوزع."}]},

{id:"l6",img:"english",vid:false,sub:"اللغة الإنجليزية",sec:"eng",type:"شرح",dur:"0:52",
 title:"Present Perfect: الفرق اللي بيوقّعك في الامتحان",
 body:"Present Perfect = have/has + past participle. بنستخدمه لما الحاجة ليها علاقة بالوقت الحالي.\n\nI have lost my keys → مفاتيحي ضايعة دلوقتي (النتيجة موجودة).\nI lost my keys yesterday → خلصت، وذكرت الوقت.\n\nالقاعدة العملية: لو في الجملة كلمة وقت محدد (yesterday, in 2019, last week) → past simple. لو (just, already, yet, ever, since, for) → present perfect.\n\nالامتحان بيلعب على «since» و«for»: since + نقطة بداية، for + مدة.",
 teacher:"BAK BOK · English",handle:"@bakbok.english",likes:9870,cmts:355,saves:6120,
 comments:[{n:"مصطفى",t:"since 2019 / for 5 years — أخيرًا فهمتها",l:66},{n:"دينا",t:"I have been studying since two hours — غلط؟",l:31},{n:"BAK BOK",t:"صح: for two hours — since بتيجي مع نقطة بداية مش مدة.",l:24}],
 quiz:[{q:"I ____ in Cairo since 2019.",o:["live","lived","have lived","am living"],a:2,why:"«since» مع نقطة بداية بتيجي مع present perfect."},
  {q:"She ____ her homework yesterday.",o:["has finished","finished","finishes","have finished"],a:1,why:"«yesterday» وقت محدد ماضي → past simple."},
  {q:"«for» بتجي قبل إيه؟",o:["نقطة بداية زمنية","مدة زمنية","اسم مكان","فعل"],a:1,why:"for + مدة (for three days)، وsince + نقطة بداية (since Monday)."}]},

{id:"l7",img:"chart",vid:true,sub:"المحاسبة",sec:"business",type:"فيديو",dur:"1:20",
 title:"القيد المزدوج: كل عملية ليها وشين",
 body:"مفيش جنيه بيدخل من غير ما يخرج من مكان. ده القيد المزدوج.\n\nاشتريت جهاز بـ ١٠٠٠ جنيه كاش:\nمدين: الأصول (جهاز) ١٠٠٠\nدائن: الأصول (نقدية) ١٠٠٠\n\nمجموع المدين = مجموع الدائن دايمًا. لو مش متساوي، فيه غلطة.\n\nوالفرق بين الأصول والمصروفات: الجهاز هيفضل معاك سنين (أصل)، أما الكهربا خلصت خلاص (مصروف).",
 teacher:"BAK BOK · المحاسبة",handle:"@bakbok.acc",likes:4320,cmts:143,saves:2280,
 comments:[{n:"إسلام",t:"مدين ودائن كانوا لغز بالنسبالي",l:27},{n:"سارة",t:"يعني كل عملية لازم طرفين؟",l:15},{n:"BAK BOK",t:"أيوه، ولو طرف واحد يبقى القيد ناقص.",l:19}],
 quiz:[{q:"اشتريت بضاعة بـ ٥٠٠ كاش. الطرف الدائن إيه؟",o:["البضاعة","النقدية","رأس المال","الدائنون"],a:1,why:"النقدية نقصت، فبتتسجل دائن (لأن الأصول لما تنقص تبقى دائن)."},
  {q:"لو مجموع المدين ١٠٠٠ والدائن ٩٠٠، إيه الوضع؟",o:["القيد سليم","فيه خطأ ١٠٠","نزوّد رأس المال","نلغي القيد"],a:1,why:"القيد المزدوج لازم يتساوى طرفيه، والفرق ١٠٠ معناه خطأ."},
  {q:"الفرق الأساسي بين الأصل والمصروف؟",o:["الأصل أغلى","الأصل بيفيد فترات جاية، المصروف بيستهلك في الفترة","المصروف بيبقى كاش","مفيش فرق"],a:1,why:"الأصل منفعة مستقبلية، والمصروف استهلاك لمنفعة الفترة الحالية."}]},

{id:"l8",img:"brain",vid:false,sub:"علم النفس",sec:"arts",type:"شرح",dur:"1:05",
 title:"بافلوف: إزاي الجرس بقى أكل؟",
 body:"الكلب بيسيل لعابه لما يشوف أكل — ده استجابة طبيعية مش متعلمة.\n\nبافلوف جاب جرس وضربه قبل الأكل كل مرة. بعد تكرار، الكلب بقى يسيل لعابه على الجرس لوحده، حتى من غير أكل.\n\nالمصطلحات اللي بتيجي في الامتحان:\n• مثير غير شرطي: الأكل (بيسبب الاستجابة طبيعيًا).\n• مثير شرطي: الجرس (بعد التعلم).\n• استجابة شرطية: اللعاب للجرس.\n\nوأهم شرط: التقارب الزمني — الجرس لازم ييجي قبل الأكل، مش بعده.",
 teacher:"BAK BOK · علم النفس",handle:"@bakbok.psy",likes:5210,cmts:167,saves:1930,
 comments:[{n:"ملك",t:"استجابة شرطية = متعلمة. ثبّتها في دماغي",l:33},{n:"أمير",t:"ولو الجرس بعد الأكل؟",l:14},{n:"BAK BOK",t:"مش هيتعلم — لازم المثير الشرطي يسبق.",l:21}],
 quiz:[{q:"الأكل في تجربة بافلوف هو؟",o:["مثير شرطي","مثير غير شرطي","استجابة شرطية","استجابة غير شرطية"],a:1,why:"الأكل بيسبب اللعاب طبيعيًا من غير تعلم، فهو مثير غير شرطي."},
  {q:"إيه اللي بيتعلمه الكلب؟",o:["إن الجرس أكل","إن الأكل جرس","إن اللعاب مش مهم","إن الجرس بيخوّف"],a:0,why:"الارتباط بين الجرس والأكل هو التعلم، فبيبقى الجرس مثير شرطي."},
  {q:"شرط التعلم في الاشتراط الكلاسيكي؟",o:["المثير الشرطي بعد الاستجابة","المثير الشرطي قبل المثير غير الشرطي","التكرار من غير ترتيب","معاقبة الكلب"],a:1,why:"التقارب الزمني شرط: المثير الشرطي يسبق غير الشرطي."}]},

{id:"l9",img:"business",vid:true,sub:"إدارة الأعمال",sec:"business",type:"فيديو",dur:"1:15",
 title:"الـ 4P: أول حاجة بيسألوا عليها",
 body:"أي مشروع ناجح بيتحكم فيه ٤ عناصر:\n\nProduct (المنتج): بتبيع إيه بالظبط؟\nPrice (السعر): بكام، وليه الناس هتدفع؟\nPlace (المكان): فين هيوصلها العميل؟\nPromotion (الترويج): إزاي هيعرفها؟\n\nالغلطة الشائعة: التركيز على الترويج بس. لو المنتج مش محتاج، مفيش إعلان هينقذه — والسعر الغلط بيقتل منتج كويس.",
 teacher:"BAK BOK · إدارة أعمال",handle:"@bakbok.biz",likes:3890,cmts:112,saves:1640,
 comments:[{n:"ياسمين",t:"الـ 4P دي أسهل حاجة في المنهج لو فهمتها كده",l:29},{n:"طه",t:"وفي 7P كمان في الخدمات",l:12},{n:"BAK BOK",t:"صح، الخدمات بتزوّد People وProcess وPhysical evidence.",l:17}],
 quiz:[{q:"الـ Place في المزيج التسويقي معناه؟",o:["مكان المصنع","قناة التوزيع اللي بيوصل بيها المنتج للعميل","بلد المنشأ","مقر الإدارة"],a:1,why:"Place عن قنوات التوزيع ووصول المنتج للعميل."},
  {q:"منتج كويس بإعلان ضعيف — إيه المشكلة الأساسية؟",o:["Promotion","Product","Price","مفيش مشكلة"],a:0,why:"لو المنتج كويس والإعلان ضعيف، فالمشكلة في الترويج."},
  {q:"ليه السعر الغلط خطر؟",o:["بيخلي المنتج رخيص","بيأثر على الإدراك والقدرة على المنافسة والربح","مش مهم","بيزود الترويج"],a:1,why:"السعر بيحدد الإدراك والربح والمنافسة — مش مجرد رقم."}]}
];

const IMG = {code:"assets/code.webp",book:"assets/book.webp",history:"assets/history.webp",science:"assets/science.webp",hero:"assets/hero.webp",english:"assets/english.webp",chart:"assets/chart.webp",brain:"assets/brain.webp",business:"assets/business.webp",globe:"assets/globe.webp",eng:"assets/eng.webp",health:"assets/health.webp",arts:"assets/arts.webp"};
const VID = {code:"assets/code.mp4",history:"assets/history.mp4",hero:"assets/hero.mp4",chart:"assets/chart.mp4",business:"assets/business.mp4"};
const posterOf = l => l.poster || IMG[l.img] || IMG.hero;
const keyOf = l => l.docId || l.id;


/* ================= الحالة ================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const S = {liked:new Set(), saved:new Set(), points:120, streak:6, section:"eng", tab:"foryou", active:0, qIdx:0, qScore:0, comments:{}};
LESSONS.forEach(l => S.comments[l.id] = l.comments.slice());
const fmt = n => n >= 1000 ? (n/1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/,"") + "K" : String(n);
const icon = (id, cls="") => `<svg width="26" height="26" class="${cls}"><use href="#${id}"/></svg>`;
let toastT;
function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(()=>t.classList.remove("on"), 1900); }

/* سطور لاتينية/كود تتعرض LTR عشان الحروف العربية متقلبهاش */
function renderBody(b){
  return b.split("\n").map(line => {
    if (!line.trim()) return "";
    const arabic = /[\u0600-\u06FF]/.test(line);
    return arabic ? line : `<span dir="ltr" style="display:block;text-align:left;white-space:pre;font-family:'Space Grotesk',ui-monospace,monospace;color:#A9E4FF;font-size:13px">${line.replace(/</g,"&lt;")}</span>`;
  }).join("<br>");
}
/* ================= بناء الفيد ================= */
function cardHTML(l, i){
  const saved = S.saved.has(keyOf(l)), liked = S.liked.has(keyOf(l));
  return `<section class="card" data-id="${l.id}" data-sec="${l.sec}" data-i="${i}">
    <div class="media" style="background-image:url('${posterOf(l)}')">${l.vid && (l.url || VID[l.img]) ? `<video muted loop playsinline preload="metadata" poster="${posterOf(l)}" src="${l.url || VID[l.img]}"></video>` : ""}</div>
    <div class="scrim"></div>
    <div class="prog" style="opacity:${l.vid?1:0}"><i></i></div>
    <div class="card-in">
      <div class="meta">
        <span class="chip type">${l.vid?icon("i-play").replace('width="26" height="26"','width="10" height="10"'):""} ${l.type} · ${l.dur}</span>
        <span class="chip sub">${l.sub}</span>
        <span class="chip sec">${SEC[l.sec]}</span>
      </div>
      <h2 class="title">${l.title}</h2>
      <p class="body" data-body>${renderBody(l.body)}</p>
      <button class="more" data-more>المزيد</button>
      <div class="teacher"><span>${l.teacher}</span><span class="dot"></span><span>${l.handle}</span></div>
      <div class="cta">
        <button class="btn-lime" data-quiz>اختبر نفسك · ٣ أسئلة</button>
        <button class="btn-ghost" data-ask>${icon("i-spark").replace('width="26" height="26"','width="15" height="15"')} اشرح أكتر</button>
      </div>
    </div>
    <div class="rail">
      <div class="avatar">BB<span class="plus">+</span></div>
      <button class="act ${liked?"liked":""}" data-like>
        <span class="ico">${icon(liked?"i-heart-f":"i-heart")}</span><span class="n" data-likes>${fmt(l.likes + (liked?1:0))}</span></button>
      <button class="act" data-comments><span class="ico">${icon("i-cmt")}</span><span class="n" data-cmts>${fmt(l.cmts)}</span></button>
      <button class="act ${saved?"saved":""}" data-save>
        <span class="ico">${icon(saved?"i-save-f":"i-save")}</span><span class="n" data-saves>${fmt(l.saves)}</span></button>
      <button class="act" data-share><span class="ico">${icon("i-share")}</span><span class="n">${fmt(Math.round(l.likes/12))}</span></button>
    </div>
  </section>`;
}
function renderFeed(){
  const list = LESSONS.filter(l => S.tab==="foryou" ? true : S.tab==="mine" ? l.sec===S.section : S.saved.has(keyOf(l)));
  const feed = $("#feed");
  feed.innerHTML = list.length ? list.map(cardHTML).join("") :
    `<section class="card"><div class="media" style="background-image:url('${IMG.hero}')"></div><div class="scrim"></div>
      <div class="card-in" style="align-items:center;text-align:center"><h2 class="title">مفيش دروس محفوظة لسه</h2>
      <p class="body" style="max-height:none">دوس على أيقونة الحفظ في أي فيديو وهتلاقيه هنا.</p></div></section>`;
  feed.scrollTop = 0;
  observe();
}

/* ================= تشغيل الفيديو + المؤشر ================= */
function observe(){
  const cards = $$(".card");
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (e.intersectionRatio > 0.6){
        const card = e.target, i = +card.dataset.i;
        S.active = i;
        cards.forEach(c => { const v = c.querySelector("video"); if (c !== card && v){ v.pause(); } });
        const v = card.querySelector("video");
        if (v){ v.play().then(()=>v.classList.add("on")).catch(()=>{}); }
        runProg(card, v);
      }
    });
  }, {threshold:[0.6]});
  cards.forEach(c => io.observe(c));
  const first = cards[0]; if (first){ const v = first.querySelector("video"); if (v) v.play().then(()=>v.classList.add("on")).catch(()=>{}); runProg(first, v); }
}
let progT;
function runProg(card, v){
  clearInterval(progT);
  if (!v) return;
  const bar = card.querySelector(".prog i");
  progT = setInterval(()=>{ if (!v.duration) return; bar.style.width = ((v.currentTime/v.duration)*100).toFixed(1)+"%"; }, 200);
}

/* ================= تفاعلات البطاقة ================= */
document.addEventListener("click", e => {
  const card = e.target.closest(".card"); if (!card) return;
  const l = LESSONS.find(x => x.id === card.dataset.id);
  const hit = sel => e.target.closest(sel);

  if (hit("[data-like]")) return toggleLike(card, l, true);
  if (hit("[data-comments]")) return openComments(l);
  if (hit("[data-save]")) { setSave(l, !S.saved.has(keyOf(l))); return; }
  if (hit("[data-share]")) {
    const data = {title:"BAK BOK", text:l.title, url:location.href.split("#")[0]};
    if (navigator.share) navigator.share(data).catch(()=>{});
    else toast("اتنسخ لينك الدرس ✓");
    return;
  }
  if (hit("[data-more]")) {
    const b = card.querySelector("[data-body]"), m = card.querySelector("[data-more]");
    b.classList.toggle("open"); m.textContent = b.classList.contains("open") ? "أقل" : "المزيد";
    return;
  }
  if (hit("[data-quiz]")) return openQuiz(l);
  if (hit("[data-ask]")) return openAssistant(l);
  if (!e.target.closest("button")) toggleLike(card, l, false);
});
function toggleLike(card, l, force){ setLike(l, !S.liked.has(keyOf(l))); }

/* اللايك والحفظ: دالة واحدة بتمسك الفيد والليستات مع بعض */
function setLike(l, on){
  on ? S.liked.add(keyOf(l)) : S.liked.delete(keyOf(l));
  const card = $$(".card").find(c => c.dataset.id === l.id);
  if (card){
    const b = card.querySelector("[data-like]");
    if (b){ b.classList.toggle("liked", on); b.querySelector(".ico").innerHTML = icon(on ? "i-heart-f" : "i-heart"); }
    const n = card.querySelector("[data-likes]"); if (n) n.textContent = fmt(l.likes + (on?1:0));
    if (on){
      const p = document.createElement("div"); p.className = "heartpop"; p.innerHTML = icon("i-heart-f");
      p.style.cssText = "left:50%;top:40%;transform:translate(-50%,-50%)"; p.style.animation = "hb .9s ease-out forwards";
      card.appendChild(p); setTimeout(()=>p.remove(), 900);
      if (navigator.vibrate) navigator.vibrate(8);
    }
  }
  if (typeof fbLike === "function" && me) fbLike(l, on);
}
function setSave(l, on){
  on ? S.saved.add(keyOf(l)) : S.saved.delete(keyOf(l));
  const card = $$(".card").find(c => c.dataset.id === l.id);
  if (card){
    const b = card.querySelector("[data-save]");
    if (b){ b.classList.toggle("saved", on); b.querySelector(".ico").innerHTML = icon(on ? "i-save-f" : "i-save"); }
    const n = card.querySelector("[data-saves]"); if (n) n.textContent = fmt(l.saves + (on?1:0));
  }
  toast(on ? "اتحفظ في محفوظاتك ✓" : "اتشال من المحفوظات");
  if (typeof fbSave === "function" && me) fbSave(l, on);
}


/* ================= الشيتس ================= */
const SHEETS = {auth:"#sh-auth", account:"#sh-account", comments:"#sh-comments", quiz:"#sh-quiz", assistant:"#sh-assistant", sections:"#sh-sections", exams:"#sh-exams", profile:"#sh-profile", search:"#sh-search", mylist:"#sh-mylist",
  storynew:"#sh-storynew", camera:"#sh-camera", storytext:"#sh-storytext", groups:"#sh-groups", chat:"#sh-chat"};
function openSheet(k){ $$(".sheet-wrap").forEach(s=>s.classList.remove("on")); const el = $(SHEETS[k]); if (el) el.classList.add("on"); }
function closeSheets(){ $$(".sheet-wrap").forEach(s=>s.classList.remove("on")); }
document.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeSheets(); });

/* --- تعليقات --- */
let curLesson = null;
async function openComments(l){
  curLesson = l;
  if (l.remote && typeof fbComments === "function"){
    const rows = await fbComments(l);
    if (rows) S.comments[l.id] = rows;
  }
  if (!S.comments[l.id]) S.comments[l.id] = [];
  $("#cmtTitle").textContent = "التعليقات · " + S.comments[l.id].length;
  drawComments(); openSheet("comments");
}
let pendingDel = null;
const mineCmt = c => (c.uid && me) ? c.uid === me.uid : !!(c.mine || c.n === "محمد");
const heartSm = icon("i-heart-f").replace('width="26" height="26"','width="15" height="15"');
const heartOut = icon("i-heart").replace('width="26" height="26"','width="15" height="15"');
const trashSm = icon("i-trash").replace('width="26" height="26"','width="15" height="15"');
function drawComments(){
  const l = curLesson, box = $("#cmtBody");
  const colors = ["#C9FF3D","#22E3C8","#8B7CFF","#FFB020","#FF2E5B","#4F8CFF"];
  const rows = S.comments[l.id] || [];
  box.innerHTML = rows.length ? rows.map((c,i)=>{
    const mine = mineCmt(c);
    const del = !mine ? "" : pendingDel === i
      ? `<div class="cdel-confirm"><button class="cyes" data-cyes="${i}">احذف</button><button class="cno" data-cno="${i}">لأ</button></div>`
      : `<button class="cdel" data-cdel="${i}" aria-label="حذف تعليقي">${trashSm}</button>`;
    return `<div class="cmt" data-ci="${i}">
      <div class="av" style="background:${colors[i%colors.length]}">${(c.n||"ط")[0]}</div>
      <div class="txt"><div class="nm">@${c.n}${mine?'<span class="you">انت</span>':""}</div>${c.t}</div>
      <div class="cmt-acts">
        <button class="lk ${c.liked?"on":""}" data-clike="${i}" aria-label="لايك على التعليق">${c.liked?heartSm:heartOut}<span>${c.l||0}</span></button>
        ${del}
      </div></div>`;
  }).join("") : `<p class="cmt-empty">مفيش تعليقات لسه — كن أول واحد يعلّق.</p>`;
}
$("#cmtSend").onclick = () => {
  const v = $("#cmtInput").value.trim(); if (!v || !curLesson) return;
  const mineName = (myDoc && myDoc.name) || "محمد";
  const row = {n:mineName, t:v, l:0, uid:me?me.uid:"", mine:true, liked:false};
  S.comments[curLesson.id].unshift(row);
  $("#cmtInput").value = ""; drawComments();
  $("#cmtTitle").textContent = "التعليقات · " + S.comments[curLesson.id].length;
  toast("تعليقك اتنشر ✓"); S.points += 2;
  if (typeof fbAddComment === "function" && me) fbAddComment(curLesson, v).then(id => { if (id) row.cid = id; });
};

/* حذف تعليقي / لايك على تعليق */
document.addEventListener("click", e => {
  const hit = s => e.target.closest(s);
  if (!e.target.closest("#cmtBody")) return;
  const del = hit("[data-cdel]"), yes = hit("[data-cyes]"), no = hit("[data-cno]"), lk = hit("[data-clike]");
  if (del){ pendingDel = +del.dataset.cdel; drawComments(); return; }
  if (no){ pendingDel = null; drawComments(); return; }
  if (yes){ deleteComment(+yes.dataset.cyes); return; }
  if (lk){ likeComment(+lk.dataset.clike); return; }
});
function deleteComment(i){
  const l = curLesson, c = (S.comments[l.id]||[])[i]; if (!c) return;
  S.comments[l.id].splice(i,1); pendingDel = null;
  $("#cmtTitle").textContent = "التعليقات · " + S.comments[l.id].length;
  drawComments(); toast("التعليق اتحذف");
  if (c.cid && typeof fbDelComment === "function" && me) fbDelComment(l, c.cid);
}
function likeComment(i){
  const l = curLesson, c = (S.comments[l.id]||[])[i]; if (!c) return;
  const on = !c.liked;
  c.liked = on; c.l = Math.max(0, (c.l||0) + (on?1:-1));
  drawComments();
  if (on && navigator.vibrate) navigator.vibrate(6);
  if (c.cid && typeof fbLikeComment === "function" && me) fbLikeComment(l, c.cid, on);
}

/* --- كويز --- */
function openQuiz(l){
  curLesson = l; S.qIdx = 0; S.qScore = 0; S.loggedAttempt = false; drawQuiz(); openSheet("quiz");
}
function drawQuiz(){
  const l = curLesson, q = l.quiz[S.qIdx], box = $("#quizBody");
  if (!q){
    if (typeof fbAttempt === "function" && me && !S.loggedAttempt){ S.loggedAttempt = true; fbAttempt(l, S.qScore, l.quiz.length); }
    box.innerHTML = `<div class="score"><div class="big">${S.qScore}/${l.quiz.length}</div>
      <p>${S.qScore === l.quiz.length ? "كامل العدد! الدرس ده اتحفظ 🔥" : S.qScore >= 2 ? "كويس — راجع اللي غلط وارجع تاني." : "ارجع للفيديو تاني، وبعدين جرّب."}</p>
      <div class="qbar"><button class="btn-lime" id="quizAgain" style="margin-top:16px">جرّب تاني</button></div></div>`;
    box.querySelector("#quizAgain").onclick = () => { S.qIdx=0; S.qScore=0; S.loggedAttempt=false; drawQuiz(); };
    return;
  }
  box.innerHTML = `<div class="quiz">
    <div class="qcount"><span>سؤال ${S.qIdx+1} من ${l.quiz.length}</span><span>${l.sub}</span></div>
    <div class="qtext">${q.q}</div>
    ${q.o.map((o,i)=>`<button class="opt" data-opt="${i}"><span class="k">${"أبجد"[i]}</span><span>${o}</span></button>`).join("")}
    <div class="qwhy" id="qwhy"></div>
    <div class="qbar" id="qnext"></div></div>`;
  box.querySelectorAll("[data-opt]").forEach(b => b.onclick = () => answer(+b.dataset.opt));
}
function answer(i){
  const l = curLesson, q = l.quiz[S.qIdx];
  const opts = $$("#quizBody [data-opt]");
  opts.forEach((b,idx)=>{ b.disabled = true; if (idx===q.a) b.classList.add("ok"); else if (idx===i) b.classList.add("bad"); });
  const why = $("#qwhy"); why.innerHTML = `<b style="color:var(--lime)">${i===q.a?"صح ✓":"الاجابة الصح: "+q.o[q.a]}</b><br>${q.why}`; why.classList.add("on");
  if (i===q.a){ S.qScore++; S.points += 10; if (navigator.vibrate) navigator.vibrate(12); }
  const next = $("#qnext");
  next.innerHTML = `<button class="btn-lime" style="margin-top:4px">${S.qIdx+1 < l.quiz.length ? "السؤال اللي بعده" : "شوف نتيجتك"}</button>`;
  next.querySelector("button").onclick = () => { S.qIdx++; drawQuiz(); };
}

/* --- المساعد --- */
let chatHistory = [], guestHint = false;
function openAssistant(l){
  const box = $("#chat"); box.innerHTML = ""; chatHistory = [];
  const hello = l ? `أنا مساعد BAK BOK. الدرس اللي قدامك: «${l.title}». اسألني في أي حاجة فيه أو في المنهج.`
                  : "أنا مساعد BAK BOK. اسألني عن أي حاجة في منهج تانية بكالوريا.";
  addBub(hello, "ai");
  const chips = l ? ["اشرحها أبسط","مثال تاني","إيه اللي بييجي في الامتحان ده؟"] : ["إعراب المضارع","قانون أوم","Present Perfect"];
  $("#chatChips").innerHTML = chips.map(c=>`<button class="qchip">${c}</button>`).join("");
  $$("#chatChips .qchip").forEach(b => b.onclick = () => askAI(b.textContent));
  openSheet("assistant");
}
function addBub(text, who){
  const d = document.createElement("div"); d.className = "bub " + who; d.innerHTML = text; $("#chat").appendChild(d);
  $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
}
const escHtml = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function textToHtml(t){
  return String(t || "").split(/```/).map((p, i) => i % 2
    ? `<pre class="ai-code">${escHtml(p.replace(/^[a-zA-Z0-9+#]*\n/, ""))}</pre>`
    : escHtml(p).replace(/\n/g, "<br>")).join("");
}
function askAI(q){
  addBub(escHtml(q), "me"); $("#chatInput").value = "";
  const l = curLesson || LESSONS[0];
  const wait = document.createElement("div"); wait.className = "bub ai"; wait.textContent = "…"; $("#chat").appendChild(wait);
  $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
  (async () => {
    const r = await aiReply(q, l);
    wait.innerHTML = r.html + (r.note ? `<div class="ai-note">${escHtml(r.note)}</div>` : "");
    $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
    if (r.plain) {
      chatHistory.push({role:"user", text:q}, {role:"assistant", text:r.plain});
      if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);
    }
  })();
}
$("#chatSend").onclick = () => { const v = $("#chatInput").value.trim(); if (v) askAI(v); };
$("#chatInput").addEventListener("keydown", e => { if (e.key === "Enter"){ const v = e.target.value.trim(); if (v) askAI(v); } });

/* --- إعجاباتي ومحفوظاتي (حذف لايك أو حفظ من هنا) --- */
function openMyList(kind){
  const isL = kind === "likes";
  $("#mylistTitle").textContent = isL ? "الإعجابات" : "المحفوظات";
  drawMyList(kind); openSheet("mylist");
}
function drawMyList(kind){
  const isL = kind === "likes";
  const list = LESSONS.filter(l => (isL ? S.liked : S.saved).has(keyOf(l)));
  const box = $("#mylistBody");
  box.innerHTML = list.length ? list.map(l=>`<div class="mlrow">
      <div class="mlimg" style="background-image:url('${posterOf(l)}')"></div>
      <div class="mltxt"><b>${l.title}</b><span>${l.sub} · ${l.type}</span></div>
      <button class="mlrm" data-mlrm="${l.id}" data-kind="${kind}">${trashSm}</button>
    </div>`).join("")
    : `<p class="cmt-empty">${isL ? "لسه معملتش لايك على حاجة." : "لسه مفيش دروس محفوظة."}</p>`;
  $$("#mylistBody [data-mlrm]").forEach(b => b.onclick = () => {
    const l = LESSONS.find(x=>x.id===b.dataset.mlrm); if (!l) return;
    if (b.dataset.kind === "likes"){ setLike(l,false); toast("شيلت لايكك"); } else { setSave(l,false); }
    drawMyList(b.dataset.kind);
  });
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-mylist]");
  if (b) openMyList(b.dataset.mylist);
});

/* --- أقسام --- */
function drawSections(){
  $("#secGrid").innerHTML = SECTIONS.map(s=>`<button class="seccard ${S.section===s.k?"on":""}" data-sec="${s.k}">
    <div class="bg" style="background-image:url('${posterOf({img:s.img})}')"></div><div class="sh"></div>
    <div><h4 style="color:${s.c}">${s.n}</h4><p>${s.d}</p></div></button>`).join("");
  $$("#secGrid .seccard").forEach(b => b.onclick = () => {
    S.section = b.dataset.sec; drawSections(); drawExams();
    toast("قسمك بقى: " + SEC[S.section]); setTimeout(()=>{ closeSheets(); S.tab="mine"; setTab("mine"); }, 600);
  });
}

/* --- امتحانات --- */
function drawExams(){
  const list = LESSONS.filter(l => l.sec === S.section);
  $("#examBody").innerHTML = `<p style="font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:12px">امتحان سريع على دروس قسم ${SEC[S.section]} — ٣ أسئلة لكل درس، وبتاخد ١٠ نقط صح.</p>` +
    list.map(l=>`<button class="seccard" data-exam="${l.id}" style="height:76px;margin-bottom:9px">
      <div class="bg" style="background-image:url('${posterOf(l)}');opacity:.32"></div><div class="sh"></div>
      <div style="flex:1"><h4 style="font-size:14px">${l.title}</h4><p>${l.sub} · ${l.quiz.length} أسئلة</p></div>
      <span style="position:relative;color:var(--lime);font-weight:900;font-size:12px">ابدأ</span></button>`).join("");
  $$("#examBody [data-exam]").forEach(b => b.onclick = () => {
    const l = LESSONS.find(x=>x.id===b.dataset.exam); closeSheets(); setTimeout(()=>openQuiz(l), 220);
  });
}

/* --- حسابي --- */
function drawProfile(){
  const mine = LESSONS.filter(l=>l.sec===S.section).length;
  $("#profBody").innerHTML = `<div class="phead">
    <div class="pav">م</div>
    <div><div class="pname">محمد</div><div class="psub">قسم ${SEC[S.section]} · تانية بكالوريا</div></div></div>
    <div class="stats"><div class="stat"><b>${S.points}</b><span>نقطة</span></div>
      <div class="stat"><b>${S.saved.size}</b><span>محفوظ</span></div><div class="stat"><b>${S.streak}</b><span>يوم متواصل</span></div></div>
    <div class="ring"><div class="r"><i>${Math.round(3/Math.max(mine,1)*100)}%</i></div><div><b>تقدّمك في القسم</b><p>خلصت 3 من ${mine} دروس في قسمك. كمّل النهاردة وهتعدّي النص.</p></div></div>
    <div style="font-size:12.5px;color:var(--muted);line-height:1.8">محفوظاتك: ${S.saved.size ? LESSONS.filter(l=>S.saved.has(l.id)).map(l=>l.title).join(" · ") : "لسه فاضية — احفظ درس من الفيد."}</div>`;
}

/* --- بحث --- */
$("#searchBtn").onclick = () => { openSheet("search"); setTimeout(()=>$("#searchInput").focus(), 300); drawSearch(""); };
$("#searchInput").oninput = e => drawSearch(e.target.value.trim());
function drawSearch(q){
  const list = LESSONS.filter(l => !q || (l.title+l.sub+l.body).includes(q));
  $("#searchResults").innerHTML = list.map(l=>`<button class="seccard" data-go-lesson="${l.id}" style="height:66px;margin-bottom:8px">
    <div class="bg" style="background-image:url('${posterOf(l)}');opacity:.3"></div><div class="sh"></div>
    <div><h4 style="font-size:13px">${l.title}</h4><p>${l.sub} · ${l.type}</p></div></button>`).join("") || `<p style="color:var(--muted);font-size:13px">مفيش نتايج.</p>`;
  $$("#searchResults [data-go-lesson]").forEach(b => b.onclick = () => { closeSheets(); jumpTo(b.dataset.goLesson); });
}
function jumpTo(id, instant){
  const i = LESSONS.findIndex(l=>l.id===id); if (i<0) return;
  if (S.tab !== "foryou"){ S.tab="foryou"; setTab("foryou"); }
  const go = () => { const f = $("#feed"); const c = $$(".card")[i]; if (!c) return;
    if (instant) f.scrollTo({top:i*f.clientHeight, behavior:"instant"}); else c.scrollIntoView({behavior:"smooth"}); };
  if (instant) go(); else setTimeout(go, 60);
}

/* --- تابات + ناف --- */
function setTab(k){ S.tab = k; $$(".tab").forEach(t=>t.classList.toggle("on", t.dataset.tab===k)); renderFeed(); }
$$(".tab").forEach(t => t.onclick = () => setTab(t.dataset.tab));
$$(".navitem").forEach(b => b.onclick = () => {
  const go = b.dataset.go;
  $$(".navitem").forEach(x=>x.classList.toggle("on", x===b));
  if (go === "feed"){ closeSheets(); S.tab="foryou"; setTab("foryou"); return; }
  if (go === "sections"){ drawSections(); openSheet("sections"); }
  if (go === "exam"){ drawExams(); openSheet("exams"); }
  if (go === "assistant"){ curLesson = LESSONS[S.active]; openAssistant(curLesson); }
  if (go === "profile"){ paintAcct(); openSheet("account"); }
  if (go === "groups"){ openGroups(); return; }
  setTimeout(()=>$$(".navitem").forEach(x=>x.classList.toggle("on", x.dataset.go==="feed")), 2400);
});


import { firebaseConfig, isConfigured, cloudinary, brand, assistantCfg } from "./config.js";
import { initSocial, refreshSocial, openGroups } from "./social.js";

const SDK = "https://www.gstatic.com/firebasejs/10.12.0/";
let FB = null, auth = null, db = null, F = null;
let me = null, myDoc = null, isAdminUser = false;
const state = { ready:false, likes:new Set(), saves:new Set() };

async function initFB(){
  if (!isConfigured()) return null;
  try {
    const [appM, authM, fsM] = await Promise.all([
      import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js")
    ]);
    const app = appM.initializeApp(firebaseConfig);
    auth = authM.getAuth(app); db = fsM.getFirestore(app); F = fsM;
    return true;
  } catch (e) { console.warn("firebase init failed", e); return null; }
}
const errMsg = c => ({
  "auth/invalid-credential":"البريد أو كلمة السر غلط.",
  "auth/invalid-email":"البريد مش مظبوط.",
  "auth/user-not-found":"مفيش حساب بالبريد ده.",
  "auth/wrong-password":"كلمة السر غلط.",
  "auth/email-already-in-use":"البريد مسجل قبل كده — سجّل دخول.",
  "auth/weak-password":"كلمة السر لازم ٦ حروف على الأقل.",
  "auth/too-many-requests":"محاولات كتير — استنى شوية.",
  "auth/network-request-failed":"مفيش إنترنت.",
  "permission-denied":"مش من صلاحياتك."
}[c] || "حصلت مشكلة، جرّب تاني.");

/* ---- الدروس من قاعدة البيانات ---- */
async function loadRemoteLessons(){
  if (!F) return;
  try {
    const snap = await F.getDocs(F.query(F.collection(db, "lessons"), F.where("published","==",true), F.limit(60)));
    const rows = snap.docs.map(d => ({ id:d.id, ...d.data() })).sort((a,b)=>(b.order||0)-(a.order||0));
    if (!rows.length) return;
    const quizzes = {};
    await Promise.all(rows.map(async r => {
      try { const q = await F.getDoc(F.doc(db,"quizzes",r.id)); if (q.exists()) quizzes[r.id] = q.data().questions || []; } catch {}
    }));
    const mapped = rows.map(r => ({
      id:"r_"+r.id, remote:true, docId:r.id,
      img:"", poster:r.poster||"", url:r.url||"", vid:r.type==="video",
      sub:r.subject||"", sec:r.section||"eng", type:r.type==="video"?"فيديو":(r.type==="slide"?"شرح":"شرح"),
      dur:r.duration||"", title:r.title||"", body:r.body||"",
      teacher:r.teacher||"BAK BOK", handle:r.handle||"@bakbok",
      likes:r.likes||0, cmts:r.commentsCount||0, saves:r.saves||0,
      quiz:quizzes[r.id] || [], comments:[]
    }));
    LESSONS.unshift(...mapped);
  } catch (e) { console.warn("lessons", e); }
}

/* ---- حالة الطالب ---- */
async function loadMine(){
  if (!F || !me) return;
  try {
    const p = await F.getDoc(F.doc(db,"users",me.uid));
    myDoc = p.exists() ? p.data() : null;
    const [lk, sv] = await Promise.all([
      F.getDocs(F.collection(db,"users",me.uid,"likes")), F.getDocs(F.collection(db,"users",me.uid,"saves"))
    ]);
    state.likes = new Set(lk.docs.map(d=>d.id)); state.saves = new Set(sv.docs.map(d=>d.id));
    S.liked = state.likes; S.saved = state.saves;
    try { const a = await F.getDoc(F.doc(db,"admins",me.uid)); isAdminUser = a.exists() && a.data().active === true; } catch { isAdminUser = false; }
  } catch (e) { console.warn("mine", e); }
  renderFeed();
}

/* ---- مصادقة ---- */
async function watchAuth(){
  if (!F) return;
  const authM = await import(SDK + "firebase-auth.js");
  authM.onAuthStateChanged(auth, async u => {
    me = u || null;
    if (u){ await loadMine(); toast("أهلاً " + ((myDoc && myDoc.name) || u.email.split("@")[0])); }
    else { state.likes = new Set(); state.saves = new Set(); S.liked = state.likes; S.saved = state.saves; myDoc = null; isAdminUser = false; renderFeed(); }
    paintAcct(); refreshSocial();
  });
}
function openAuth(mode){
  setAuthMode(mode || "login");
  $("#authNotice").textContent = "";
  openSheet("auth");
}
function setAuthMode(m){
  authMode = m;
  $$(".authtab").forEach(t=>t.classList.toggle("on", t.dataset.auth===m));
  $("#signupOnly").hidden = $("#signupOnly2").hidden = m === "login";
  $("#authTitle").textContent = m === "login" ? "تسجيل الدخول" : "حساب جديد";
  $("#authSubmit").textContent = m === "login" ? "دخول" : "إنشاء الحساب";
  const sel = $("#fSection");
  if (!sel.options.length) sel.innerHTML = SECTIONS.map(s=>`<option value="${s.k}">${s.n}</option>`).join("");
  fillSubjects();
}
let authMode = "login";
function fillSubjects(){
  const sec = $("#fSection").value || "eng";
  const list = (typeof SPEC !== "undefined" && SPEC[sec]) || [];
  $("#fSubject").innerHTML = list.map(x=>`<option value="${x.k}">${x.n}</option>`).join("");
}
async function doAuth(e){
  e.preventDefault();
  const note = $("#authNotice");
  note.textContent = ""; note.className = "notice";
  const email = $("#fEmail").value.trim(), pass = $("#fPass").value;
  if (!email || !pass) { note.textContent = "اكتب البريد وكلمة السر."; note.className="notice error"; return; }
  if (!F) { note.textContent = "الموقع مش متوصل بـ Firebase — راجع config.js."; note.className="notice error"; return; }
  const authM = await import(SDK + "firebase-auth.js");
  $("#authSubmit").disabled = true;
  try {
    if (authMode === "signup"){
      const cred = await authM.createUserWithEmailAndPassword(auth, email, pass);
      await F.setDoc(F.doc(db,"users",cred.user.uid), {
        name: $("#fName").value.trim() || email.split("@")[0],
        email, section: $("#fSection").value, subject: $("#fSubject").value,
        points: 0, createdAt: F.serverTimestamp()
      });
      try { await authM.sendEmailVerification(cred.user); } catch {}
      closeSheets(); toast("الحساب اتعمل — أهلاً بيك في BAK BOK");
    } else {
      await authM.signInWithEmailAndPassword(auth, email, pass);
      closeSheets();
    }
  } catch (err) {
    note.textContent = errMsg(err && err.code); note.className = "notice error";
  } finally { $("#authSubmit").disabled = false; }
}
async function doLogout(){
  if (!F) return;
  const authM = await import(SDK + "firebase-auth.js");
  await authM.signOut(auth); closeSheets(); toast("خرجت من حسابك");
}

/* ---- كتابة التفاعلات في قاعدة البيانات ---- */
async function fbLike(l, on){
  if (!F || !me) return;
  const lid = l.docId || l.id;
  try {
    const ref = F.doc(db,"users",me.uid,"likes",lid);
    if (on) await F.setDoc(ref, {at:F.serverTimestamp()}); else await F.deleteDoc(ref);
    if (l.remote) await F.updateDoc(F.doc(db,"lessons",lid), {likes: F.increment(on?1:-1)});
  } catch (e) { console.warn(e); }
}
async function fbSave(l, on){
  if (!F || !me) return;
  const lid = l.docId || l.id;
  try {
    const ref = F.doc(db,"users",me.uid,"saves",lid);
    if (on) await F.setDoc(ref, {at:F.serverTimestamp()}); else await F.deleteDoc(ref);
    if (l.remote) await F.updateDoc(F.doc(db,"lessons",lid), {saves: F.increment(on?1:-1)});
  } catch (e) { console.warn(e); }
}
async function fbComments(l){
  if (!F || !l.remote) return null;
  try {
    const snap = await F.getDocs(F.query(F.collection(db,"lessons",l.docId,"comments"), F.orderBy("at","desc"), F.limit(50)));
    const rows = snap.docs.map(d => ({ id:d.id, cid:d.id, uid:d.data().uid||"", n:(d.data().name||"طالب"), t:d.data().text||"", l:d.data().likes||0 }));
    // مين عمل لايك على كل تعليق (عشان القلب يبان مليان لو انت اللي لايكت)
    if (me && rows.length){
      await Promise.all(rows.map(async r => {
        try { const v = await F.getDoc(F.doc(db,"lessons",l.docId,"comments",r.cid,"likes",me.uid)); r.liked = v.exists(); } catch { r.liked = false; }
      }));
    }
    return rows;
  } catch (e) { console.warn(e); return null; }
}
async function fbDelComment(l, cid){
  if (!F || !me || !l.remote) return;
  try {
    await F.deleteDoc(F.doc(db,"lessons",l.docId,"comments",cid));
  } catch (e) { console.warn(e); toast("مش قادر يحذف التعليق — جرّب تاني"); return; }
  try { await F.deleteDoc(F.doc(db,"comments",cid)); } catch {}
  try { await F.updateDoc(F.doc(db,"lessons",l.docId), {commentsCount: F.increment(-1)}); } catch {}
}
async function fbLikeComment(l, cid, on){
  if (!F || !me || !l.remote) return;
  try {
    const ref = F.doc(db,"lessons",l.docId,"comments",cid,"likes",me.uid);
    if (on) await F.setDoc(ref,{at:F.serverTimestamp()}); else await F.deleteDoc(ref);
    await F.updateDoc(F.doc(db,"lessons",l.docId,"comments",cid), {likes: F.increment(on?1:-1)});
  } catch (e) { console.warn(e); }
}
async function fbAddComment(l, text){
  if (!F || !me || !l.remote) return null;
  try {
    const ref = F.doc(F.collection(db,"lessons",l.docId,"comments"));
    const data = { uid:me.uid, name:(myDoc&&myDoc.name)||"طالب", text, likes:0, at:F.serverTimestamp(), lessonId:l.docId, lessonTitle:l.title };
    await F.setDoc(ref, data);
    await F.setDoc(F.doc(db,"comments",ref.id), data);
    await F.updateDoc(F.doc(db,"lessons",l.docId), {commentsCount: F.increment(1)});
    return ref.id;
  } catch (e) { console.warn(e); return null; }
}
async function fbAttempt(l, score, total){
  if (!F || !me) return;
  try {
    await F.addDoc(F.collection(db,"users",me.uid,"attempts"), {
      lessonId: l.docId || l.id, lesson: l.title, score, total, at: F.serverTimestamp()
    });
    await F.updateDoc(F.doc(db,"users",me.uid), { points: F.increment(score*10) });
  } catch (e) { console.warn(e); }
}

/* ---- المساعد الذكي: بيجاوب من محتوى الدروس بس، من غير أي مفتاح ولا خدمة خارجية ---- */
async function aiReply(q, lesson){
  const base = String((assistantCfg && assistantCfg.proxyUrl) || "").trim().replace(/\/+$/, "");
  if (!base) return { html: localAnswer(q, lesson) };
  if (!me) {
    const note = guestHint ? "" : "سجّل دخولك عشان المساعد الذكي يجاوبك بنفسه — دلوقتي بيدوّر في الدروس بس.";
    guestHint = true;
    return { html: localAnswer(q, lesson), note };
  }
  let r;
  try {
    const token = await me.getIdToken();
    const res = await fetch(base + "/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token, question: q,
        lesson: { title: (lesson && lesson.title) || "", subject: (lesson && lesson.sub) || "", body: String((lesson && lesson.body) || "").slice(0, 1500) },
        history: chatHistory.slice(-6)
      })
    });
    const data = await res.json().catch(() => null);
    r = (res.ok && data && data.answer) ? { ok:true, ...data } : { ok:false, error: (data && data.error) || ("http_" + res.status) };
  } catch (e) { r = { ok:false, error:"network" }; }

  if (r.ok) {
    return { html: textToHtml(r.answer), plain: r.answer,
             note: (typeof r.remaining === "number" && r.remaining <= 5) ? `فاضل ${r.remaining} سؤال النهاردة` : "" };
  }
  const notes = {
    daily_limit: "خلصت أسئلتك النهاردة — جاوبتلك من الدروس. الحد بيتجدد بعد نص الليل.",
    too_fast: "استنى ثانيتين بين السؤال والتاني.",
    rate: "أسئلة كتير في وقت قصير — استنى دقيقة وجرّب تاني.",
    busy: "المساعد مشغول دلوقتي — جاوبتلك من الدروس.",
    quota: "المساعد مشغول دلوقتي — جاوبتلك من الدروس.",
    auth: "سجّل دخولك تاني عشان المساعد الذكي يشتغل.",
    not_configured: "المساعد الذكي لسه مش متظبط على السيرفر."
  };
  return { html: localAnswer(q, lesson), note: notes[r.error] || "المساعد الذكي مش متاح دلوقتي — جاوبتلك من الدروس." };
}
function localAnswer(q, lesson){
  const hit = LESSONS.find(x => (x.title + x.sub + x.body).includes(q)) || lesson || LESSONS[0];
  if (!hit) return "معرفتش ألاقي حاجة عن السؤال ده. جرّب تسأل عن درس موجود في الفيد.";
  return `<b>${hit.sub} — ${hit.title}</b><br>${hit.body.split("\n\n")[0]}<br><br>وعشان تثبّت: ${(hit.quiz[0]||{}).q || "جرّب اختبر نفسك في الدرس."}`;
}

/* ---- ربط الأزرار ---- */
function wireAuthUI(){
  $$(".authtab").forEach(t => t.onclick = () => setAuthMode(t.dataset.auth));
  $("#fSection").onchange = fillSubjects;
  $("#authForm").onsubmit = doAuth;
  $("#authGuest").onclick = () => { closeSheets(); toast("بتتصفح من غير حساب — سجّل دخولك عشان تحفظ وتعلّق"); };
  fillSubjects();
}
function paintAcct(){
  const box = $("#acctBody"); if (!box) return;
  if (!me){
    box.innerHTML = `<p style="font-size:13px;line-height:1.7;color:var(--muted);margin-bottom:12px">سجّل دخولك عشان اللايكات والحفظ والتعليقات تتسجل باسمك، وامتحاناتك تتحفظ.</p>
      <button class="btn-lime" id="acctLogin" style="width:100%">دخول / حساب جديد</button>
      <div class="acct-rows" style="margin-top:12px">
        <button class="acct-row" data-mylist="likes"><span>${icon("i-heart").replace('width="26" height="26"','width="17" height="17"')} الإعجابات</span><b>${S.liked.size}</b></button>
        <button class="acct-row" data-mylist="saves"><span>${icon("i-save").replace('width="26" height="26"','width="17" height="17"')} المحفوظات</span><b>${S.saved.size}</b></button>
      </div>`;
    box.querySelector("#acctLogin").onclick = () => openAuth("login");
    return;
  }
  const name = (myDoc && myDoc.name) || me.email.split("@")[0];
  const pts = (myDoc && myDoc.points) || 0;
  box.innerHTML = `<div class="phead"><div class="pav">${name[0]}</div><div><div class="pname">${name}</div>
      <div class="psub">${myDoc ? SEC[myDoc.section] || "" : ""}${isAdminUser ? " · أدمن" : ""}</div></div></div>
    <div class="stats"><div class="stat"><b>${pts}</b><span>نقطة</span></div>
      <div class="stat"><b>${S.saved.size}</b><span>محفوظ</span></div><div class="stat"><b>${S.liked.size}</b><span>لايك</span></div></div>
    <div class="acct-rows">
      <button class="acct-row" data-mylist="likes"><span>${icon("i-heart").replace('width="26" height="26"','width="17" height="17"')} الإعجابات</span><b>${S.liked.size}</b></button>
      <button class="acct-row" data-mylist="saves"><span>${icon("i-save").replace('width="26" height="26"','width="17" height="17"')} المحفوظات</span><b>${S.saved.size}</b></button>
    </div>
    ${isAdminUser ? `<a class="btn-lime" href="admin.html" style="width:100%;text-decoration:none;margin-bottom:10px">افتح لوحة التحكم</a>` : ""}
    <button class="btn-ghost" id="acctOut" style="width:100%;justify-content:center">تسجيل الخروج</button>`;
  box.querySelector("#acctOut").onclick = doLogout;
}

/* ---- الإقلاع ---- */
async function boot(){
  renderFeed(); drawSections(); drawExams(); wireAuthUI(); paintAcct();
  initSocial({
    F: () => F, db: () => db, me: () => me,
    name: () => (myDoc && myDoc.name) || (me && me.email ? me.email.split("@")[0] : ""),
    toast, openSheet, closeSheets, openAuth
  });
  setTimeout(()=>{ const s=$("#splash"); if(s){ s.classList.add("gone"); setTimeout(()=>s.style.display="none",600); } }, 950);
  const h = location.hash.replace("#","");
  if (h){
    const [k, v] = h.split("=");
    if (k === "card" && v) setTimeout(()=>jumpTo(v, true), 300);
    if (k === "quiz"){ curLesson = LESSONS.find(l=>l.id===v) || LESSONS[0]; openQuiz(curLesson); }
    if (k === "comments"){ curLesson = LESSONS.find(l=>l.id===v) || LESSONS[0]; openComments(curLesson); }
    if (k === "assistant"){ curLesson = LESSONS.find(l=>l.id===v) || LESSONS[0]; openAssistant(curLesson); }
    if (k === "sections") openSheet("sections");
    if (k === "exams") openSheet("exams");
    if (k === "account"){ paintAcct(); openSheet("account"); }
    if (k === "auth") openAuth("signup");
  }
  const ok = await initFB();
  if (ok){ await loadRemoteLessons(); await watchAuth(); renderFeed(); }
}
window.addEventListener("load", () => {
  boot();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
    navigator.serviceWorker.register("sw.js").catch(()=>{});
});
