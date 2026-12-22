/* =========================================================================
   admin.js — لوحة تحكم كوكب البكالوريا (صفحة منفصلة: admin.html)
   -------------------------------------------------------------------------
   دخول المعلم لوحده هنا، والطلبة بيدخلوا من index.html.
   الأدمن = حساب موجود في مجموعة admins (أو أول حساب في وضع التجربة).
   ========================================================================= */

(function () {
  'use strict';

  var app = document.getElementById('admin-app');
  var topBar = document.getElementById('admin-top');
  var banner = document.getElementById('mode-banner');
  var toastEl = document.getElementById('toast');

  var S = {
    ready: false, user: null, mode: 'demo', tab: 'section',
    sectionId: '', subjectId: '', imgKind: 'sections', imgId: ''
  };

  var ICONS = {
    health: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M4 9h3M4 15h3M17 9h3M17 15h3M9 4v3M15 4v3M9 17v3M15 17v3"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 12h18"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1a3 3 0 0 0 0-6h-1a2 2 0 0 1 0-4h4a3 3 0 0 0 3-3 5 5 0 0 0-5-5z"/><circle cx="8" cy="9" r="1"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h8M8 11h8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    arrow: '<path d="M14 6l-6 6 6 6"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || ICONS.book) + '</svg>';
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fv(form, name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value : ''; }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.add('hidden'); }, 3400);
  }
  function setHTML(html) { app.innerHTML = html; window.scrollTo(0, 0); }

  function renderBanner() {
    if (S.mode === 'demo') {
      banner.innerHTML = '<b>وضع التجربة:</b> البيانات على الجهاز ده بس. أول حساب بيدخل اللوحة دي تلقائياً. ' +
        'لما تحط بيانات Firebase في <b>firebase-config.js</b> الحسابات والمحتوى بيبقوا حقيقيين.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  /* ======================= دخول المعلم ======================= */
  function renderLogin() {
    topBar.innerHTML = '<a class="nav-link" href="index.html">الموقع للطلبة</a>';
    setHTML(
      '<div class="wrap">' +
        '<div class="auth-page">' +
          '<div class="reveal">' +
            '<span class="eyebrow">' + icon('settings') + ' منطقة المعلم</span>' +
            '<h1 class="hero-title">لوحة تحكم <span>كوكب البكالوريا</span></h1>' +
            '<p class="tagline">من هنا تضيف الأقسام والمواد والدروس والأسئلة والامتحانات، ' +
              'وتبدّل صور الأقسام والمواد والدروس من غير كود.</p>' +
            '<div class="hero-badges">' +
              '<span class="badge">أقسام ومواد</span>' +
              '<span class="badge">دروس وأسئلة</span>' +
              '<span class="badge">امتحانات</span>' +
              '<span class="badge">صور</span>' +
            '</div>' +
            '<div class="planet-stage"><div class="planet"><span class="orbit-dot"></span></div></div>' +
          '</div>' +
          '<div class="auth-card reveal" style="--d:1">' +
            '<h3 style="margin-bottom:14px">دخول المعلم</h3>' +
            '<div id="admin-error"></div>' +
            '<form id="form-admin-login">' +
              '<label class="field"><span>إيميل المعلم</span><input type="email" name="email" dir="ltr" autocomplete="email" required></label>' +
              '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" autocomplete="current-password" required></label>' +
              '<button class="btn block" type="submit">دخول لوحة التحكم</button>' +
            '</form>' +
            '<div class="auth-foot">طالب؟ <a href="index.html">ادخل من هنا</a></div>' +
            '<div id="demo-admin-box" class="' + (S.mode === 'demo' ? '' : 'hidden') + '" style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(140,170,240,.14)">' +
              '<div class="meta" style="margin-bottom:8px">أول مرة في وضع التجربة؟ اعمل حساب أدمن هنا:</div>' +
              '<form id="form-demo-admin">' +
                '<label class="field"><span>الاسم</span><input type="text" name="name" required></label>' +
                '<label class="field"><span>الإيميل</span><input type="email" name="email" dir="ltr" required></label>' +
                '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" minlength="6" required></label>' +
                '<button class="btn secondary block" type="submit">إنشاء حساب أدمن للتجربة</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ======================= اللوحة ======================= */
  function renderTop() {
    topBar.innerHTML =
      '<span class="badge">' + esc(S.user.name || S.user.email || '') + '</span>' +
      '<a class="nav-link" href="index.html">الموقع للطلبة</a>' +
      '<button class="nav-link ghost" data-action="signout">خروج</button>';
  }

  function statCard(n, label) {
    return '<div class="stat"><b>' + n + '</b><span>' + esc(label) + '</span></div>';
  }

  async function renderDash() {
    renderTop();
    var data = await Promise.all([
      Backend.listSections(), Backend.listSubjects(), Backend.listLessons(),
      Backend.listQuestions({}), Backend.listExams(), Backend.getSettings()
    ]);
    var sections = data[0], subjects = data[1], lessons = data[2], questions = data[3], exams = data[4], settings = data[5];

    if (!S.sectionId && sections.length) S.sectionId = sections[0].id;
    if (!S.subjectId && subjects.length) S.subjectId = subjects[0].id;

    var tabs = [
      { k: 'section', t: 'الأقسام' }, { k: 'subject', t: 'المواد' }, { k: 'lesson', t: 'الدروس' },
      { k: 'question', t: 'الأسئلة' }, { k: 'exam', t: 'الامتحانات' }, { k: 'image', t: 'الصور' },
      { k: 'settings', t: 'إعدادات' }
    ];
    var tabsHTML = tabs.map(function (t) {
      return '<button type="button" data-action="tab" data-tab="' + t.k + '"' + (S.tab === t.k ? ' class="active"' : '') + '>' + t.t + '</button>';
    }).join('');

    var panel = '';
    if (S.tab === 'section') panel = panelSection(sections, subjects);
    else if (S.tab === 'subject') panel = panelSubject(sections, subjects, lessons);
    else if (S.tab === 'lesson') panel = panelLesson(sections, subjects, lessons);
    else if (S.tab === 'question') panel = panelQuestion(sections, subjects, lessons, questions);
    else if (S.tab === 'exam') panel = panelExam(subjects, questions, exams);
    else if (S.tab === 'image') panel = panelImage(sections, subjects, lessons, settings);
    else panel = panelSettings();

    setHTML('<div class="wrap">' +
      '<div class="crumbs"><a href="index.html">الموقع</a> / لوحة التحكم</div>' +
      '<div class="page-head"><h1>لوحة التحكم</h1><div class="meta">ضيف وعدّل من غير كود.</div></div>' +
      '<div class="stat-grid" style="margin-bottom:18px">' +
        statCard(sections.length, 'أقسام') + statCard(subjects.length, 'مواد') +
        statCard(lessons.length, 'دروس') + statCard(questions.length, 'أسئلة') +
      '</div>' +
      '<div class="admin-tabs">' + tabsHTML + '</div>' + panel + '</div>');
  }

  /* ---------- الأقسام ---------- */
  function panelSection(sections, subjects) {
    var rows = sections.map(function (s) {
      var n = subjects.filter(function (x) { return x.sectionId === s.id; }).length;
      return '<div class="list-row"><span><b>' + esc(s.title) + '</b><br><span class="meta" dir="auto">' + esc(s.blurb || '') + '</span></span>' +
        '<span class="tag">' + n + ' مواد</span></div>';
    }).join('');
    var iconNames = { health: 'نبض / صحة', chip: 'شريحة / حاسب', briefcase: 'شنطة / أعمال', palette: 'باليتة / فنون', book: 'كتاب', spark: 'نجمة' };
    var iconOpts = ['health', 'chip', 'briefcase', 'palette', 'book', 'spark'].map(function (k) {
      return '<option value="' + k + '">' + iconNames[k] + '</option>';
    }).join('');
    return '<form id="form-section" class="card"><h3>إضافة قسم</h3>' +
      '<label class="field"><span>اسم القسم</span><input type="text" name="title" required placeholder="مثال: طب وعلوم حياة"></label>' +
      '<label class="field"><span>وصف قصير</span><input type="text" name="blurb" placeholder="سطر واحد يظهر في كارت القسم"></label>' +
      '<div class="grid two">' +
        '<label class="field"><span>الأيقونة</span><select name="icon">' + iconOpts + '</select></label>' +
        '<label class="field"><span>لون القسم</span><input type="color" name="accent" value="#5ad2ff" style="height:46px;padding:4px"></label>' +
      '</div>' +
      '<button class="btn" type="submit">إضافة القسم</button></form>' +
      '<div class="card flat"><h3>الأقسام الحالية (' + sections.length + ')</h3>' +
      (rows || '<div class="empty">مفيش أقسام.</div>') + '</div>';
  }

  /* ---------- المواد ---------- */
  function panelSubject(sections, subjects, lessons) {
    var sectionOpts = '<option value="all">كل الأقسام (مادة أساسية)</option>' +
      sections.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.title) + '</option>'; }).join('');
    var rows = subjects.map(function (s) {
      var sec = sections.filter(function (x) { return x.id === s.sectionId; })[0];
      var n = lessons.filter(function (l) { return l.subjectId === s.id; }).length;
      return '<div class="list-row"><span><b>' + esc(s.title) + '</b><br><span class="meta">' +
        esc(sec ? sec.title : 'كل الأقسام') + '</span></span><span class="tag">' + n + ' دروس</span></div>';
    }).join('');
    return '<form id="form-subject" class="card"><h3>إضافة مادة</h3>' +
      '<label class="field"><span>اسم المادة</span><input type="text" name="title" required placeholder="مثال: اللغة العربية"></label>' +
      '<label class="field"><span>القسم</span><select name="sectionId">' + sectionOpts + '</select></label>' +
      '<label class="field"><span>وصف قصير</span><input type="text" name="blurb" placeholder="سطر واحد"></label>' +
      '<button class="btn" type="submit">إضافة المادة</button></form>' +
      '<div class="card flat"><h3>المواد الحالية (' + subjects.length + ')</h3>' +
      (rows || '<div class="empty">مفيش مواد.</div>') + '</div>';
  }

  /* ---------- الدروس ---------- */
  function panelLesson(sections, subjects, lessons) {
    var mySubjects = subjects.filter(function (s) { return s.sectionId === S.sectionId || s.sectionId === 'all'; });
    if (!mySubjects.length) mySubjects = subjects;
    var mine = lessons.filter(function (l) { return l.subjectId === S.subjectId; });
    var rows = mine.map(function (l, i) {
      return '<div class="list-row"><span>' + (i + 1) + '. ' + esc(l.title) + '</span>' +
        '<span class="tag">' + (l.summary || []).length + ' نقطة</span></div>';
    }).join('');
    return '<div class="card"><h3>اختار المادة</h3>' +
      '<label class="field"><span>القسم</span><select data-action="pick-section">' +
      sections.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.sectionId ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>المادة</span><select data-action="pick-subject">' +
      mySubjects.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.subjectId ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') +
      '</select></label></div>' +
      '<form id="form-lesson" class="card"><h3>إضافة درس</h3>' +
      '<label class="field"><span>عنوان الدرس</span><input type="text" name="title" required placeholder="مثال: الشروط والحلقات"></label>' +
      '<label class="field"><span>الملخص — سطر لكل نقطة</span><textarea name="summary" placeholder="نقطة أولى&#10;نقطة تانية"></textarea></label>' +
      '<label class="field"><span>الشرح</span><textarea name="body" style="min-height:180px" placeholder="اكتب الشرح. سيب سطر فاضي بين كل فقرة."></textarea></label>' +
      '<div class="form-note">سطر فاضي بين كل فقرة · أي فقرة بين ثلاث علامات backtick تتحول لكود · أي فقرة تبدأ بـ - تتحول لقايمة.</div>' +
      '<button class="btn" type="submit">إضافة الدرس</button></form>' +
      '<div class="card flat"><h3>دروس المادة (' + mine.length + ')</h3>' +
      (rows || '<div class="empty">مفيش دروس في المادة دي.</div>') + '</div>';
  }

  /* ---------- الأسئلة ---------- */
  function panelQuestion(sections, subjects, lessons, questions) {
    var mineLessons = lessons.filter(function (l) { return l.subjectId === S.subjectId; });
    var mineQ = questions.filter(function (q) { return q.subjectId === S.subjectId; });
    var opts = [0, 1, 2, 3].map(function (i) {
      return '<label class="field" id="opt-' + i + '"><span>الاختيار ' + ['أ', 'ب', 'ج', 'د'][i] + '</span>' +
        '<input type="text" name="opt' + i + '"></label>';
    }).join('');
    var rows = mineQ.map(function (q) {
      return '<div class="list-row"><span>' + esc(String(q.text).slice(0, 70)) + (String(q.text).length > 70 ? '…' : '') +
        '</span><span class="tag">' + (q.type === 'tf' ? 'صح/خطأ' : 'اختيار') + '</span></div>';
    }).join('');
    return '<div class="card"><h3>اختار المادة</h3>' +
      '<label class="field"><span>القسم</span><select data-action="pick-section">' +
      sections.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.sectionId ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') +
      '</select></label>' +
      '<label class="field"><span>المادة</span><select data-action="pick-subject">' +
      subjects.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.subjectId ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') +
      '</select></label></div>' +
      '<form id="form-question" class="card"><h3>إضافة سؤال</h3>' +
      '<label class="field"><span>الدرس (اختياري)</span><select name="lessonId"><option value="">بدون درس</option>' +
      mineLessons.map(function (l) { return '<option value="' + esc(l.id) + '">' + esc(l.title) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>نوع السؤال</span><select name="type" data-action="qtype"><option value="mcq">اختيار من متعدد</option><option value="tf">صح / خطأ</option></select></label>' +
      '<label class="field"><span>نص السؤال</span><textarea name="text" required></textarea></label>' +
      opts +
      '<label class="field"><span>الإجابة الصح</span><select name="answer"><option value="0">أ</option><option value="1">ب</option><option value="2">ج</option><option value="3">د</option></select></label>' +
      '<label class="field"><span>تعليق التصحيح (اختياري)</span><input type="text" name="explanation"></label>' +
      '<button class="btn" type="submit">إضافة السؤال</button></form>' +
      '<div class="card flat"><h3>أسئلة المادة (' + mineQ.length + ')</h3>' +
      (rows || '<div class="empty">مفيش أسئلة في المادة دي.</div>') + '</div>';
  }

  /* ---------- الامتحانات ---------- */
  function panelExam(subjects, questions, exams) {
    var mineQ = questions.filter(function (q) { return q.subjectId === S.subjectId; });
    var mineEx = exams.filter(function (e) { return e.subjectId === S.subjectId; });
    var checks = mineQ.map(function (q) {
      return '<label><input type="checkbox" name="qids" value="' + esc(q.id) + '"> <span>' + esc(String(q.text).slice(0, 80)) + '</span></label>';
    }).join('');
    var rows = mineEx.map(function (e) {
      return '<div class="list-row"><span>' + esc(e.title) + '</span><span class="tag">' + (e.questionIds || []).length + ' سؤال</span></div>';
    }).join('');
    return '<div class="card"><h3>اختار المادة</h3>' +
      '<label class="field"><span>المادة</span><select data-action="pick-subject">' +
      subjects.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === S.subjectId ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') +
      '</select></label></div>' +
      '<form id="form-exam-new" class="card"><h3>إضافة امتحان</h3>' +
      '<label class="field"><span>عنوان الامتحان</span><input type="text" name="title" required placeholder="مثال: امتحان الوحدة الأولى"></label>' +
      '<label class="field"><span>المدة بالدقايق (0 = بدون مؤقت)</span><input type="number" name="minutes" min="0" value="0"></label>' +
      '<label class="field"><span>اختار الأسئلة</span><div class="check-list">' + (checks || '<div class="empty">مفيش أسئلة في المادة دي.</div>') + '</div></label>' +
      '<button class="btn" type="submit">إضافة الامتحان</button></form>' +
      '<div class="card flat"><h3>امتحانات المادة (' + mineEx.length + ')</h3>' +
      (rows || '<div class="empty">مفيش امتحانات.</div>') + '</div>';
  }

  /* ---------- الصور ---------- */
  function panelImage(sections, subjects, lessons, settings) {
    var kind = S.imgKind;
    var items = [];
    if (kind === 'sections') items = sections.map(function (s) { return { id: s.id, title: s.title, image: s.image }; });
    else if (kind === 'subjects') items = subjects.map(function (s) {
      var sec = sections.filter(function (x) { return x.id === s.sectionId; })[0];
      return { id: s.id, title: s.title + ' — ' + (sec ? sec.title : 'كل الأقسام'), image: s.image };
    });
    else if (kind === 'lessons') items = lessons.map(function (l) {
      var sub = subjects.filter(function (x) { return x.id === l.subjectId; })[0];
      return { id: l.id, title: (sub ? sub.title + ' · ' : '') + l.title, image: l.image };
    });
    else items = [{ id: 'hero', title: 'صورة الصفحة الرئيسية', image: settings.heroImage }];

    if (!S.imgId || !items.some(function (x) { return x.id === S.imgId; })) S.imgId = items.length ? items[0].id : '';
    var current = items.filter(function (x) { return x.id === S.imgId; })[0] || {};
    var preview = current.image
      ? '<img src="' + esc(current.image) + '" alt="">'
      : '<div class="img-empty">' + icon('image') + '<span>مفيش صورة — بيظهر بديل مصمم</span></div>';

    var kindOpts = [
      { k: 'sections', t: 'أقسام' }, { k: 'subjects', t: 'مواد' },
      { k: 'lessons', t: 'دروس' }, { k: 'hero', t: 'الصفحة الرئيسية' }
    ].map(function (o) {
      return '<option value="' + o.k + '"' + (o.k === kind ? ' selected' : '') + '>' + o.t + '</option>';
    }).join('');

    return '<div class="card"><h3>' + icon('image') + ' صور التصميم</h3>' +
      '<div class="grid two">' +
        '<label class="field"><span>النوع</span><select data-action="img-kind">' + kindOpts + '</select></label>' +
        '<label class="field"><span>العنصر</span><select data-action="img-item">' +
          items.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === S.imgId ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') +
        '</select></label>' +
      '</div>' +
      '<div class="img-preview">' + preview + '</div>' +
      '<div class="btn-row" style="margin:12px 0">' +
        '<label class="btn secondary" style="cursor:pointer;margin:0">' +
          'ارفع صورة من جهازك<input type="file" id="img-file" accept="image/*" style="display:none">' +
        '</label>' +
        '<button class="btn danger" data-action="img-clear">امسح الصورة</button>' +
      '</div>' +
      '<div class="form-note">الصورة بتتصغر تلقائياً قبل الرفع. لو Cloudinary متظبط في firebase-config.js بتترفع عليه، غير كده بتتحفظ محلياً في وضع التجربة.</div>' +
      '<label class="field"><span>أو حط رابط صورة</span><input type="text" name="imgUrl" dir="ltr" placeholder="https://..."></label>' +
      '<button class="btn secondary" data-action="img-url">حفظ الرابط</button>' +
      '</div>' +
      '<div class="card flat"><h3>فين الصور بتظهر؟</h3>' +
        '<div class="list-row"><span>القسم</span><span class="tag">كارت القسم + رأس صفحة القسم</span></div>' +
        '<div class="list-row"><span>المادة</span><span class="tag">كارت المادة + رأس صفحة المادة</span></div>' +
        '<div class="list-row"><span>الدرس</span><span class="tag">غلاف أعلى صفحة الدرس</span></div>' +
        '<div class="list-row"><span>الصفحة الرئيسية</span><span class="tag">بدل الكوكب في أول الصفحة</span></div>' +
      '</div>';
  }

  /* ---------- إعدادات ---------- */
  function panelSettings() {
    var aiStatus = AI.enabled() ? 'مفعّل — ' + AI.provider() + ' (' + AI.model() + ')' : 'مش مفعّل (مفيش مفتاح)';
    var cloudStatus = (window.CLOUDINARY && window.CLOUDINARY.cloudName && !/PASTE/i.test(window.CLOUDINARY.cloudName))
      ? 'متظبط' : 'مش متظبط (الصور بتتحفظ محلياً)';
    return '<div class="card"><h3>حالة النظام</h3>' +
      '<div class="list-row"><span>وضع البيانات</span><span class="tag">' + (S.mode === 'demo' ? 'تجربة محلية' : 'Firebase') + '</span></div>' +
      '<div class="list-row"><span>المساعد الذكي</span><span class="tag">' + esc(aiStatus) + '</span></div>' +
      '<div class="list-row"><span>رفع الصور (Cloudinary)</span><span class="tag">' + esc(cloudStatus) + '</span></div>' +
      '<div class="list-row"><span>حد الأسئلة اليومي</span><span class="tag">' + AI.limit() + '</span></div>' +
      '</div>' +
      (S.mode === 'firebase'
        ? '<div class="card"><h3>استيراد المحتوى التجريبي</h3>' +
          '<p class="muted">بيضيف الأقسام والمواد والدروس والأسئلة والامتحانات التجريبية لمشروع Firebase. استخدمه مرة واحدة بعد الربط.</p>' +
          '<button class="btn" data-action="import-demo">استيراد المحتوى التجريبي</button></div>'
        : '<div class="card"><h3>إعادة ضبط بيانات التجربة</h3>' +
          '<p class="muted">بيرجع المحتوى التجريبي زي أول مرة ويمسح الإضافات والنتايج المحلية.</p>' +
          '<button class="btn danger" data-action="reset-demo">إعادة الضبط</button></div>');
  }

  /* ======================= رفع الصور ======================= */
  function cloudReady() {
    var c = window.CLOUDINARY || {};
    return c.cloudName && c.uploadPreset && !/PASTE/i.test(c.cloudName);
  }

  function resizeToDataUrl(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var scale = Math.min(1, maxW / img.width);
          var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
          var canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality || 0.82));
        };
        img.onerror = function () { reject(new Error('الملف مش صورة صالحة.')); };
        img.src = reader.result;
      };
      reader.onerror = function () { reject(new Error('مش قادر يقرا الملف.')); };
      reader.readAsDataURL(file);
    });
  }

  async function uploadImage(file) {
    if (cloudReady()) {
      var fd = new FormData();
      fd.append('file', file);
      fd.append('upload_preset', window.CLOUDINARY.uploadPreset);
      var r = await fetch('https://api.cloudinary.com/v1_1/' + window.CLOUDINARY.cloudName + '/image/upload', { method: 'POST', body: fd });
      var j = null;
      try { j = await r.json(); } catch (e) {}
      if (!r.ok || !j || !j.secure_url) throw new Error((j && j.error && j.error.message) || 'الرفع فشل. راجع إعدادات Cloudinary.');
      return j.secure_url;
    }
    return resizeToDataUrl(file, 1200, 0.82);
  }

  /* ======================= الأحداث ======================= */
  document.addEventListener('click', async function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'signout') {
      await Backend.signOut();
      S.user = null;
      renderLogin();
      return;
    }
    if (action === 'tab') {
      S.tab = el.getAttribute('data-tab');
      await renderDash();
      return;
    }
    if (action === 'reset-demo') {
      Backend.resetDemoContent();
      toast('رجعت بيانات التجربة زي أول مرة.');
      await renderDash();
      return;
    }
    if (action === 'import-demo') {
      if (!window.confirm('هيضيف الأقسام والمواد والدروس والأسئلة والامتحانات التجريبية لمشروع Firebase. نكمل؟')) return;
      el.disabled = true;
      el.textContent = 'بيستورد…';
      try {
        var res = await Backend.importDemoContent();
        toast('تم الاستيراد: ' + res.sections + ' أقسام، ' + res.subjects + ' مواد، ' + res.lessons + ' دروس، ' + res.questions + ' سؤال.');
      } catch (err) { toast('الاستيراد وقف: ' + (err.message || '')); }
      await renderDash();
      return;
    }
    if (action === 'img-clear') {
      try {
        if (S.imgKind === 'hero') await Backend.setSetting('heroImage', '');
        else await Backend.setImage(S.imgKind, S.imgId, '');
        toast('الصورة اتمسحت.');
      } catch (err) { toast('مش اتمسحت: ' + (err.message || '')); }
      await renderDash();
      return;
    }
    if (action === 'img-url') {
      var urlEl = document.querySelector('[name="imgUrl"]');
      var url = urlEl ? urlEl.value.trim() : '';
      if (!url) { toast('حط رابط الصورة الأول.'); return; }
      await saveImage(url);
      return;
    }
  });

  async function saveImage(url) {
    try {
      if (S.imgKind === 'hero') await Backend.setSetting('heroImage', url);
      else await Backend.setImage(S.imgKind, S.imgId, url);
      toast('الصورة اتحفظت.');
    } catch (err) {
      toast('مش اتحفظت: ' + (err.message || ''));
    }
    await renderDash();
  }

  document.addEventListener('change', async function (e) {
    var el = e.target;
    var action = el.getAttribute ? el.getAttribute('data-action') : null;

    if (el.id === 'img-file') {
      var file = el.files && el.files[0];
      if (!file) return;
      toast('بيرفع الصورة…');
      try {
        var url = await uploadImage(file);
        await saveImage(url);
      } catch (err) {
        toast('الرفع فشل: ' + (err.message || ''));
      }
      return;
    }
    if (action === 'pick-section') {
      S.sectionId = el.value;
      var subs = await Backend.listSubjects(S.sectionId);
      S.subjectId = subs.length ? subs[0].id : '';
      await renderDash();
      return;
    }
    if (action === 'pick-subject') { S.subjectId = el.value; await renderDash(); return; }
    if (action === 'img-kind') { S.imgKind = el.value; S.imgId = ''; await renderDash(); return; }
    if (action === 'img-item') { S.imgId = el.value; await renderDash(); return; }
    if (action === 'qtype') {
      var tf = el.value === 'tf';
      var o0 = document.getElementById('opt-0'), o1 = document.getElementById('opt-1'),
        o2 = document.getElementById('opt-2'), o3 = document.getElementById('opt-3');
      if (o0) { o0.querySelector('span').textContent = tf ? 'الاختيار أ (صح)' : 'الاختيار أ'; o0.querySelector('input').value = tf ? 'صح' : ''; }
      if (o1) { o1.querySelector('span').textContent = tf ? 'الاختيار ب (خطأ)' : 'الاختيار ب'; o1.querySelector('input').value = tf ? 'خطأ' : ''; }
      if (o2) o2.classList.toggle('hidden', tf);
      if (o3) o3.classList.toggle('hidden', tf);
      return;
    }
  });

  document.addEventListener('submit', async function (e) {
    var form = e.target;
    var id = form.id;

    if (id === 'form-admin-login' || id === 'form-demo-admin') {
      e.preventDefault();
      var box = document.getElementById('admin-error');
      var btn = form.querySelector('button[type="submit"]');
      box.innerHTML = '';
      btn.disabled = true;
      try {
        if (id === 'form-demo-admin') {
          await Backend.createDemoAdmin(fv(form, 'name').trim() || 'المعلم', fv(form, 'email').trim(), fv(form, 'password'));
        } else {
          var u = await Backend.signIn(fv(form, 'email').trim(), fv(form, 'password'));
          if (!u || !u.isAdmin) {
            await Backend.signOut();
            throw new Error('الحساب ده مش أدمن. في وضع التجربة اعمل حساب أدمن من تحت، وفي Firebase ضيف الـUID في مجموعة admins.');
          }
        }
      } catch (err) {
        box.innerHTML = '<div class="form-error">' + esc(Backend.friendlyError(err)) + '</div>';
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (id === 'form-section') {
      e.preventDefault();
      var title = fv(form, 'title').trim();
      if (!title) return;
      try {
        await Backend.addSection({ title: title, blurb: fv(form, 'blurb').trim(), icon: fv(form, 'icon'), accent: fv(form, 'accent') });
        toast('القسم اتضاف.');
        await renderDash();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-subject') {
      e.preventDefault();
      var st = fv(form, 'title').trim();
      if (!st) return;
      try {
        await Backend.addSubject({ title: st, sectionId: fv(form, 'sectionId'), blurb: fv(form, 'blurb').trim() });
        toast('المادة اتضافت.');
        await renderDash();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-lesson') {
      e.preventDefault();
      var lt = fv(form, 'title').trim();
      if (!lt) return;
      var summary = fv(form, 'summary').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      try {
        await Backend.addLesson({ subjectId: S.subjectId, title: lt, summary: summary, body: parseBody(fv(form, 'body')) });
        toast('الدرس اتضاف.');
        await renderDash();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-question') {
      e.preventDefault();
      var qtext = fv(form, 'text').trim();
      var qtype = fv(form, 'type');
      if (!qtext) return;
      var options = [];
      if (qtype === 'tf') options = ['صح', 'خطأ'];
      else {
        for (var k = 0; k < 4; k++) {
          var v = fv(form, 'opt' + k).trim();
          if (v) options.push(v);
        }
        if (options.length < 2) { toast('لازم اختيارين على الأقل.'); return; }
      }
      var ansIdx = Number(fv(form, 'answer'));
      if (ansIdx >= options.length) { toast('الإجابة الصح لازم تكون من الاختيارات اللي كتبتها.'); return; }
      try {
        await Backend.addQuestion({
          subjectId: S.subjectId, lessonId: fv(form, 'lessonId'), type: qtype,
          text: qtext, options: options, answer: ansIdx, explanation: fv(form, 'explanation').trim()
        });
        toast('السؤال اتضاف.');
        await renderDash();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-exam-new') {
      e.preventDefault();
      var et = fv(form, 'title').trim();
      if (!et) return;
      var ids = [];
      form.querySelectorAll('input[name="qids"]:checked').forEach(function (c) { ids.push(c.value); });
      if (!ids.length) { toast('اختار سؤال واحد على الأقل.'); return; }
      try {
        await Backend.addExam({ subjectId: S.subjectId, title: et, questionIds: ids, minutes: Number(fv(form, 'minutes')) || 0 });
        toast('الامتحان اتضاف.');
        await renderDash();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }
  });

  function parseBody(text) {
    return String(text || '').split(/\n\s*\n/).map(function (chunk) {
      var t = chunk.trim();
      if (!t) return null;
      if (t.indexOf('```') === 0) return { code: t.replace(/```/g, '').trim() };
      if (/^[-•]/.test(t.split('\n')[0])) {
        return { list: t.split('\n').map(function (l) { return l.replace(/^[-•]\s*/, '').trim(); }).filter(Boolean) };
      }
      return { p: t.replace(/\n/g, ' ') };
    }).filter(Boolean);
  }

  /* ======================= التشغيل ======================= */
  async function boot() {
    Backend.onAuth(function (u) {
      S.user = u;
      if (!S.ready) return;
      if (u && u.isAdmin) renderDash(); else renderLogin();
    });
    var info = await Backend.init();
    S.mode = info.mode;
    S.user = Backend.user;
    renderBanner();
    if (info.warning) toast(info.warning);
    S.ready = true;
    if (S.user && S.user.isAdmin) await renderDash();
    else renderLogin();
  }

  boot();
})();
