/* =========================================================================
   app.js — واجهة الطالب في كوكب البكالوريا
   -------------------------------------------------------------------------
   صفحة واحدة بالـ hash: #/home · #/section/<id> · #/subject/<id>
   #/lesson/<id> · #/exam/<id> · #/review · #/ask · #/attempts
   لوحة المعلم في صفحة منفصلة: admin.html
   ========================================================================= */

(function () {
  'use strict';

  var app = document.getElementById('app');
  var nav = document.getElementById('main-nav');
  var banner = document.getElementById('mode-banner');
  var toastEl = document.getElementById('toast');

  var S = {
    ready: false, user: null, mode: 'demo', heroImage: '',
    lastResult: null, askHistory: [], currentExam: null, timer: null
  };

  /* ------------------------- أيقونات ------------------------- */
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
    arrow: '<path d="M14 6l-6 6 6 6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>'
  };
  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || ICONS.book) + '</svg>';
  }

  /* ------------------------- أدوات ------------------------- */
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
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  function bullets(list) {
    if (!list || !list.length) return '';
    return '<ul>' + list.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
  }
  function renderBody(blocks) {
    if (!blocks || !blocks.length) return '<p class="muted">الشرح لسه ما اتضافش للدرس ده.</p>';
    return blocks.map(function (b) {
      if (typeof b === 'string') return '<p>' + esc(b) + '</p>';
      if (b && b.code !== undefined) return '<pre class="code"><code>' + esc(b.code) + '</code></pre>';
      if (b && b.list) return bullets(b.list);
      return '<p>' + esc((b && (b.p || b.text)) || '') + '</p>';
    }).join('');
  }
  var LETTERS = ['أ', 'ب', 'ج', 'د'];

  // صورة العنصر أو بديل مصمم بنفس لون القسم
  function cover(item, opts) {
    opts = opts || {};
    var accent = opts.accent || '#5ad2ff';
    var img = item && item.image ? String(item.image) : '';
    return '<div class="cover ' + (opts.cls || '') + '" style="--a:' + esc(accent) + '">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy">' : '<span class="cover-ico">' + icon(opts.icon || 'book') + '</span>') +
      '</div>';
  }
  function accentOf(section) { return (section && section.accent) || '#5ad2ff'; }

  /* ------------------------- البانر والناڤ ------------------------- */
  function renderBanner() {
    if (S.mode === 'demo') {
      banner.innerHTML = '<b>وضع التجربة:</b> البيانات على الجهاز ده بس، وأول حساب بيدخل لوحة التحكم. ' +
        'لما تحط بيانات Firebase في <b>firebase-config.js</b> يبقى الحساب والمحتوى حقيقي.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function renderNav() {
    if (!S.user) { nav.innerHTML = ''; return; }
    var cur = location.hash || '#/home';
    var links = [
      { h: '#/home', t: 'الرئيسية', i: 'home' },
      { h: '#/review', t: 'مراجعة سريعة', i: 'spark' },
      { h: '#/ask', t: 'المساعد', i: 'layers' },
      { h: '#/attempts', t: 'نتايجي', i: 'chart' }
    ];
    nav.innerHTML = links.map(function (l) {
      return '<a class="nav-link' + (cur.indexOf(l.h) === 0 ? ' active' : '') + '" href="' + l.h + '">' + esc(l.t) + '</a>';
    }).join('') + '<button class="nav-link ghost" data-action="signout">خروج</button>';
  }

  /* ------------------------- التوجيه ------------------------- */
  async function route() {
    if (!S.ready) return;
    renderNav();
    var hash = location.hash.replace(/^#\/?/, '');
    var parts = hash.split('/').filter(Boolean);
    var page = parts[0] || 'home';
    clearInterval(S.timer);
    if (!S.user) { await viewAuth(); return; }
    try {
      if (page === 'home' || page === 'login') await viewHome();
      else if (page === 'section') await viewSection(parts[1]);
      else if (page === 'subject') await viewSubject(parts[1]);
      else if (page === 'lesson') await viewLesson(parts[1]);
      else if (page === 'exam') await viewExam(parts[1]);
      else if (page === 'quick') await viewQuickExam(parts[1]);
      else if (page === 'result') viewResult();
      else if (page === 'review') await viewReview(parts[1]);
      else if (page === 'ask') await viewAsk();
      else if (page === 'attempts') await viewAttempts();
      else await viewHome();
    } catch (e) {
      setHTML('<div class="wrap"><div class="card"><h3>حصل خطأ</h3><p>' + esc(e && e.message ? e.message : e) +
        '</p><a class="btn secondary" href="#/home">رجوع للرئيسية</a></div></div>');
    }
  }

  /* ------------------------- الدخول ------------------------- */
  async function viewAuth() {
    var sections = [], sectionsError = '';
    try { sections = await Backend.listSections(); }
    catch (e) { sections = []; sectionsError = Backend.friendlyError(e); }
    var sectionOpts = sections.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.title) + '</option>';
    }).join('');
    setHTML(
      '<div class="wrap">' +
        '<div class="auth-page">' +
          '<div class="reveal">' +
            '<span class="eyebrow">' + icon('spark') + ' منصة تانية بكالوريا</span>' +
            '<h1 class="hero-title">كوكب <span>البكالوريا</span></h1>' +
            '<p class="tagline">أربع أقسام، كل قسم بمواده وتخصصه. ملخصات وشرح، أسئلة على كل درس، ' +
              'امتحانات بتصحيح فوري، مراجعة سريعة في صفحة واحدة، ومساعد ذكي يجاوب على أسئلتك.</p>' +
            '<div class="hero-badges">' +
              '<span class="badge">' + sections.length + ' أقسام</span>' +
              '<span class="badge">ملخصات وشرح</span>' +
              '<span class="badge">امتحانات بتصحيح</span>' +
              '<span class="badge">مراجعة سريعة</span>' +
            '</div>' +
            '<div class="planet-stage">' +
              '<div class="planet"><span class="orbit-dot"></span></div>' +
            '</div>' +
          '</div>' +
          '<div class="auth-card reveal" style="--d:1">' +
            '<div class="auth-tabs">' +
              '<button type="button" data-action="auth-tab" data-tab="login" class="active">دخول</button>' +
              '<button type="button" data-action="auth-tab" data-tab="signup">حساب جديد</button>' +
            '</div>' +
            '<div id="auth-error"></div>' +
            (sectionsError ? '<div class="form-error">مش قادر أحمّل الأقسام من قاعدة البيانات: ' + esc(sectionsError) + '</div>' : '') +
            '<form id="form-login">' +
              '<label class="field"><span>الإيميل</span><input type="email" name="email" dir="ltr" autocomplete="email" required></label>' +
              '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" autocomplete="current-password" required></label>' +
              '<button class="btn block" type="submit">ادخل الكوكب</button>' +
            '</form>' +
            '<form id="form-signup" class="hidden">' +
              '<label class="field"><span>اسمك</span><input type="text" name="name" required></label>' +
              '<label class="field"><span>الإيميل</span><input type="email" name="email" dir="ltr" autocomplete="email" required></label>' +
              '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" autocomplete="new-password" minlength="6" required></label>' +
              '<label class="field"><span>قسمك</span><select name="sectionId" required>' +
                '<option value="">اختار القسم</option>' + sectionOpts +
              '</select></label>' +
              '<button class="btn block" type="submit">اعمل حساب</button>' +
            '</form>' +
            '<div class="auth-foot">معلم؟ <a href="admin.html">دخول لوحة التحكم من هنا</a></div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ------------------------- الرئيسية ------------------------- */
  async function viewHome() {
    var data = await Promise.all([
      Backend.listSections(), Backend.listSubjects(), Backend.listLessons(),
      Backend.listExams(), Backend.listAttempts()
    ]);
    var sections = data[0], subjects = data[1], lessons = data[2], exams = data[3], attempts = data[4];

    var mine = sections.filter(function (s) { return s.id === S.user.sectionId; })[0] || null;
    function subjectsOf(secId) { return subjects.filter(function (s) { return s.sectionId === secId || s.sectionId === 'all'; }); }
    function countFor(arr, sid) { return arr.filter(function (x) { return x.subjectId === sid; }).length; }

    var sectionCards = sections.map(function (s, i) {
      var n = subjectsOf(s.id).length;
      return '<a class="section-card reveal" style="--a:' + esc(accentOf(s)) + ';--d:' + i + '" href="#/section/' + esc(s.id) + '">' +
        cover(s, { accent: accentOf(s), icon: s.icon || 'book', cls: 'section-cover' }) +
        '<div class="top"><span class="section-icon">' + icon(s.icon || 'book') + '</span>' +
          '<div><h3>' + esc(s.title) + '</h3><div class="meta">' + n + ' مواد</div></div></div>' +
        '<div class="blurb">' + esc(s.blurb || '') + '</div>' +
        '<div class="foot"><span class="chip">افتح القسم</span><span class="arrow">' + icon('arrow') + '</span></div>' +
      '</a>';
    }).join('');

    var mineBlock = '';
    if (mine) {
      var mineSubjects = subjectsOf(mine.id).map(function (s) {
        return subjectCard(s, mine, countFor(lessons, s.id), countFor(exams, s.id));
      }).join('');
      mineBlock =
        '<div class="section-title"><h2>مواد قسمك — ' + esc(mine.title) + '</h2><span class="hint">' + subjectsOf(mine.id).length + ' مواد</span></div>' +
        '<div class="grid two">' + mineSubjects + '</div>';
    }

    var last = attempts[0];
    var lastCard = last ?
      '<div class="card flat reveal"><div class="meta">آخر نتيجة</div><h3>' + esc(last.examTitle) + ' — ' + last.score + ' من ' + last.total + '</h3>' +
      '<div class="meta">' + fmtDate(last.createdAt) + '</div>' +
      '<div class="btn-row" style="margin-top:10px"><a class="btn small secondary" href="#/attempts">كل نتايجي</a></div></div>' : '';

    var heroVisual = S.heroImage
      ? '<div class="hero-photo"><img src="' + esc(S.heroImage) + '" alt=""></div>'
      : '<div class="planet"><span class="orbit-dot"></span></div>';

    setHTML(
      '<div class="wrap">' +
        '<section class="hero">' +
          '<div class="hero-inner">' +
            '<div class="reveal">' +
              '<span class="eyebrow">' + icon('spark') + ' تانية بكالوريا</span>' +
              '<h1 class="hero-title">أهلاً ' + esc((S.user.name || '').split(' ')[0] || 'يا بطل') + '</h1>' +
              '<p class="tagline">' + (mine ? 'قسمك: <b style="color:#ffd98a">' + esc(mine.title) + '</b>. ' : '') +
                'اختار مادة وابدأ من الدرس، أو جرّب امتحان سريع على اللي ذاكرته.</p>' +
              '<div class="btn-row">' +
                '<a class="btn" href="#/review">مراجعة سريعة</a>' +
                '<a class="btn secondary" href="#/ask">اسأل المساعد</a>' +
              '</div>' +
            '</div>' +
            '<div class="planet-stage reveal" style="--d:1">' + heroVisual + '</div>' +
          '</div>' +
        '</section>' +
        lastCard +
        '<div class="section-title"><h2>الأقسام</h2><span class="hint">' + sections.length + ' أقسام</span></div>' +
        '<div class="grid two">' + (sectionCards || '<div class="empty">مفيش أقسام لسه.</div>') + '</div>' +
        mineBlock +
      '</div>'
    );
  }

  function subjectCard(s, section, lessonsCount, examsCount) {
    return '<a class="subject-card reveal" href="#/subject/' + esc(s.id) + '">' +
      cover(s, { accent: accentOf(section), icon: s.icon || 'book', cls: 'subject-cover' }) +
      '<div class="body"><h3>' + esc(s.title) + '</h3>' +
        '<div class="sub" dir="auto">' + esc(s.blurb || '') + '</div>' +
        '<div class="counts"><span>' + lessonsCount + ' دروس</span><span>' + examsCount + ' امتحان</span></div>' +
      '</div>' +
      '<span class="go">' + icon('arrow') + '</span></a>';
  }

  /* ------------------------- القسم ------------------------- */
  async function viewSection(sectionId) {
    var sections = await Backend.listSections();
    var section = sections.filter(function (s) { return s.id === sectionId; })[0];
    if (!section) { setHTML('<div class="wrap"><div class="card">القسم مش موجود. <a href="#/home">رجوع</a></div></div>'); return; }
    var subjects = await Backend.listSubjects(sectionId);
    var lessons = await Backend.listLessons();
    var exams = await Backend.listExams();

    var cards = subjects.map(function (s) {
      var n = lessons.filter(function (l) { return l.subjectId === s.id; }).length;
      var e = exams.filter(function (x) { return x.subjectId === s.id; }).length;
      return subjectCard(s, section, n, e);
    }).join('');

    setHTML(
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / ' + esc(section.title) + '</div>' +
        cover(section, { accent: accentOf(section), icon: section.icon || 'book', cls: 'section-hero' }) +
        '<div class="page-head"><h1>' + esc(section.title) + '</h1><div class="meta">' + esc(section.blurb || '') + '</div></div>' +
        '<div class="section-title"><h2>المواد</h2><span class="hint">' + subjects.length + ' مواد</span></div>' +
        '<div class="grid two">' + (cards || '<div class="empty">مفيش مواد في القسم ده لسه.</div>') + '</div>' +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn secondary" href="#/review/' + esc(section.id) + '">مراجعة القسم كله</a>' +
          '<a class="btn ghost" href="#/home">رجوع للأقسام</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- المادة ------------------------- */
  async function viewSubject(subjectId) {
    var subject = await Backend.getSubject(subjectId);
    if (!subject) { setHTML('<div class="wrap"><div class="card">المادة مش موجودة. <a href="#/home">رجوع</a></div></div>'); return; }
    var sections = await Backend.listSections();
    var section = sections.filter(function (s) { return s.id === subject.sectionId; })[0] || null;
    var lessons = await Backend.listLessons(subjectId);
    var exams = await Backend.listExams(subjectId);
    var questions = await Backend.listQuestions({ subjectId: subjectId });

    var lessonRows = lessons.map(function (l, i) {
      var nq = questions.filter(function (q) { return q.lessonId === l.id; }).length;
      return '<a class="list-row" href="#/lesson/' + esc(l.id) + '">' +
        '<span><b>' + (i + 1) + '.</b> ' + esc(l.title) + '</span>' +
        '<span class="tag">' + nq + ' سؤال</span></a>';
    }).join('');

    var examCards = exams.map(function (ex) {
      return '<div class="card"><h3>' + esc(ex.title) + '</h3>' +
        '<div class="meta">' + (ex.questionIds ? ex.questionIds.length : 0) + ' سؤال' + (ex.minutes ? ' · ' + ex.minutes + ' دقيقة' : '') + '</div>' +
        '<div class="btn-row" style="margin-top:10px"><a class="btn small" href="#/exam/' + esc(ex.id) + '">ابدأ الامتحان</a></div></div>';
    }).join('');

    setHTML(
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / <a href="#/section/' + esc(section ? section.id : '') + '">' +
          esc(section ? section.title : 'القسم') + '</a> / ' + esc(subject.title) + '</div>' +
        cover(subject, { accent: accentOf(section), icon: subject.icon || 'book', cls: 'subject-hero' }) +
        '<div class="page-head"><h1>' + esc(subject.title) + '</h1><div class="meta" dir="auto">' + esc(subject.blurb || '') + '</div></div>' +
        '<div class="section-title"><h2>الدروس</h2><span class="hint">' + lessons.length + ' دروس</span></div>' +
        '<div class="card flat">' + (lessonRows || '<div class="empty">مفيش دروس لسه.</div>') + '</div>' +
        '<div class="section-title"><h2>الامتحانات</h2></div>' +
        (examCards || '<div class="card flat empty">مفيش امتحان جاهز للمادة دي.</div>') +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn" href="#/quick/' + esc(subject.id) + '">امتحان سريع (5 أسئلة)</a>' +
          '<a class="btn secondary" href="#/review/' + esc(subject.id) + '">مراجعة سريعة</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- الدرس ------------------------- */
  function questionCard(q, i) {
    var opts = (q.options || []).map(function (o, idx) {
      return '<button type="button" class="q-option" data-action="practice-answer" data-idx="' + idx + '">' +
        '<span class="bullet">' + LETTERS[idx] + '</span><span class="opt-text">' + esc(o) + '</span></button>';
    }).join('');
    return '<div class="q-card" data-answer="' + Number(q.answer || 0) + '" data-explanation="' + esc(q.explanation || '') + '">' +
      '<div class="q-text">' + (i + 1) + '. ' + esc(q.text) + '</div>' +
      '<div class="q-options">' + opts + '</div>' +
      '<div class="q-feedback hidden"></div></div>';
  }

  async function viewLesson(lessonId) {
    var lesson = await Backend.getLesson(lessonId);
    if (!lesson) { setHTML('<div class="wrap"><div class="card">الدرس مش موجود. <a href="#/home">رجوع</a></div></div>'); return; }
    var subject = await Backend.getSubject(lesson.subjectId);
    var sections = await Backend.listSections();
    var section = subject ? sections.filter(function (s) { return s.id === subject.sectionId; })[0] : null;
    var questions = await Backend.listQuestions({ lessonId: lessonId });

    var practice = questions.length ?
      '<div class="section-title"><h2>أسئلة على الدرس</h2><span class="hint">' + questions.length + ' سؤال</span></div>' +
      questions.map(questionCard).join('') :
      '<div class="card flat empty">مفيش أسئلة على الدرس ده لسه.</div>';

    setHTML(
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / <a href="#/section/' + esc(section ? section.id : '') + '">' +
          esc(section ? section.title : 'القسم') + '</a> / <a href="#/subject/' + esc(subject ? subject.id : '') + '">' +
          esc(subject ? subject.title : 'المادة') + '</a> / الدرس</div>' +
        cover(lesson, { accent: accentOf(section), icon: (subject && subject.icon) || 'book', cls: 'lesson-hero' }) +
        '<div class="page-head"><h1>' + esc(lesson.title) + '</h1>' +
          '<div class="meta">' + (lesson.summary ? lesson.summary.length : 0) + ' نقطة في الملخص</div></div>' +
        '<div class="summary-box"><h3>' + icon('spark') + ' الملخص</h3>' +
          (bullets(lesson.summary) || '<p class="muted">مفيش ملخص لسه.</p>') + '</div>' +
        '<div class="card flat"><div class="body-text">' + renderBody(lesson.body) + '</div></div>' +
        practice +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn secondary" href="#/subject/' + esc(subject ? subject.id : '') + '">رجوع للمادة</a>' +
          '<a class="btn" href="#/quick/' + esc(subject ? subject.id : '') + '">امتحان سريع</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- الامتحان ------------------------- */
  function examFormHTML(exam, questions) {
    var body = questions.map(function (q, i) {
      var opts = (q.options || []).map(function (o, idx) {
        return '<label class="q-option" style="cursor:pointer">' +
          '<input type="radio" name="q-' + esc(q.id) + '" value="' + idx + '" style="margin:0;accent-color:#f7b955">' +
          '<span class="opt-text">' + esc(o) + '</span></label>';
      }).join('');
      return '<div class="q-card"><div class="q-text">' + (i + 1) + '. ' + esc(q.text) + '</div>' +
        '<div class="q-options">' + opts + '</div></div>';
    }).join('');
    return '<form id="form-exam">' +
      '<div class="exam-bar"><span>' + icon('clock') + ' ' + esc(exam.title) + ' · ' + questions.length + ' سؤال</span>' +
        (exam.minutes ? '<span class="timer" id="exam-timer">' + exam.minutes + ':00</span>' : '') + '</div>' +
      body +
      '<button class="btn block" type="submit">سلّم الامتحان</button>' +
      '</form>';
  }

  function startTimer(minutes) {
    var left = minutes * 60;
    var el = document.getElementById('exam-timer');
    clearInterval(S.timer);
    S.timer = setInterval(function () {
      left--;
      if (el) el.textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0');
      if (left <= 0) {
        clearInterval(S.timer);
        var f = document.getElementById('form-exam');
        if (f) { toast('الوقت خلص — بنسلّم الامتحان.'); submitExam(f); }
      }
    }, 1000);
  }

  function startExam(exam, questions) {
    S.currentExam = {
      examId: exam.id || '', title: exam.title, subjectId: exam.subjectId || '',
      questions: questions, minutes: Number(exam.minutes) || 0
    };
    var back = exam.subjectId ? '<a href="#/subject/' + esc(exam.subjectId) + '">رجوع للمادة</a>' : '<a href="#/home">الرئيسية</a>';
    setHTML('<div class="wrap"><div class="crumbs">' + back + ' / امتحان</div>' + examFormHTML(exam, questions) + '</div>');
    if (exam.minutes) startTimer(Number(exam.minutes));
  }

  async function viewExam(examId) {
    var exam = await Backend.getExam(examId);
    if (!exam) { setHTML('<div class="wrap"><div class="card">الامتحان مش موجود. <a href="#/home">رجوع</a></div></div>'); return; }
    var questions = await Backend.getQuestionsByIds(exam.questionIds || []);
    if (!questions.length) {
      setHTML('<div class="wrap"><div class="card">الامتحان ده مفيهوش أسئلة لسه. <a href="#/home">رجوع</a></div></div>');
      return;
    }
    startExam(exam, questions);
  }

  async function viewQuickExam(subjectId) {
    var all = await Backend.listQuestions({ subjectId: subjectId });
    if (!all.length) {
      setHTML('<div class="wrap"><div class="card">مفيش أسئلة في المادة دي لسه. <a href="#/home">رجوع</a></div></div>');
      return;
    }
    var picked = all.slice().sort(function () { return Math.random() - 0.5; }).slice(0, Math.min(5, all.length));
    var subject = await Backend.getSubject(subjectId);
    startExam({ id: '', title: 'امتحان سريع — ' + ((subject && subject.title) || ''), subjectId: subjectId, minutes: 0 }, picked);
  }

  async function submitExam(form) {
    var cur = S.currentExam;
    if (!cur) return;
    clearInterval(S.timer);
    var details = [], score = 0;
    cur.questions.forEach(function (q) {
      var picked = form.querySelector('input[name="q-' + q.id + '"]:checked');
      var chosen = picked ? Number(picked.value) : -1;
      var correct = Number(q.answer || 0);
      if (chosen === correct) score++;
      details.push({ q: q, chosen: chosen, correct: correct });
    });
    var attempt = {
      examId: cur.examId, examTitle: cur.title, subjectId: cur.subjectId,
      score: score, total: cur.questions.length,
      answers: details.map(function (d) { return { qid: d.q.id, chosen: d.chosen }; })
    };
    var savedAt = Date.now();
    try {
      var saved = await Backend.saveAttempt(attempt);
      if (saved && saved.createdAt) savedAt = saved.createdAt;
    } catch (e) { toast('النتيجة مش اتحفظت: ' + (e.message || '')); }
    S.lastResult = { title: cur.title, score: score, total: cur.questions.length, details: details, subjectId: cur.subjectId, createdAt: savedAt };
    go('#/result');
  }

  function viewResult() {
    var r = S.lastResult;
    if (!r) { setHTML('<div class="wrap"><div class="card">مفيش نتيجة معروضة. <a href="#/home">الرئيسية</a></div></div>'); return; }
    var pct = r.total ? Math.round((r.score / r.total) * 100) : 0;
    var msg = pct >= 80 ? 'ممتاز، كمّل كده.' : pct >= 50 ? 'تمام، بس فيه نقط محتاجة مراجعة.' : 'محتاج ترجع للدروس تاني قبل ما تعيد.';
    var rows = r.details.map(function (d, i) {
      var ok = d.chosen === d.correct;
      var chosenText = d.chosen >= 0 ? (d.q.options || [])[d.chosen] : 'مفيش إجابة';
      var correctText = (d.q.options || [])[d.correct];
      return '<div class="answer-row"><span class="mark ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓' : '✕') + '</span>' +
        '<span><b>' + (i + 1) + '. ' + esc(d.q.text) + '</b><br>' +
        '<span class="meta">إجابتك: ' + esc(chosenText) + (ok ? '' : ' · الصح: ' + esc(correctText)) + '</span>' +
        (d.q.explanation ? '<br><span class="meta">' + esc(d.q.explanation) + '</span>' : '') + '</span></div>';
    }).join('');
    setHTML(
      '<div class="wrap">' +
        '<div class="card result-hero">' +
          '<div class="score-ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
          '<h2>' + r.score + ' من ' + r.total + '</h2><p class="muted">' + esc(msg) + '</p>' +
          '<div class="meta">' + esc(r.title) + '</div>' +
        '</div>' +
        '<div class="section-title"><h2>التصحيح</h2></div>' +
        '<div class="card flat">' + rows + '</div>' +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn" href="#/subject/' + esc(r.subjectId) + '">رجوع للمادة</a>' +
          '<a class="btn secondary" href="#/quick/' + esc(r.subjectId) + '">امتحان سريع تاني</a>' +
          '<a class="btn ghost" href="#/attempts">نتايجي</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- المراجعة السريعة ------------------------- */
  async function viewReview(targetId) {
    var sections = await Backend.listSections();

    if (!targetId) {
      var subjects = await Backend.listSubjects();
      var cards = sections.map(function (s) {
        var n = subjects.filter(function (x) { return x.sectionId === s.id || x.sectionId === 'all'; }).length;
        return '<a class="section-card reveal" style="--a:' + esc(accentOf(s)) + '" href="#/review/' + esc(s.id) + '">' +
          '<div class="top"><span class="section-icon">' + icon(s.icon || 'book') + '</span>' +
            '<div><h3>' + esc(s.title) + '</h3><div class="meta">' + n + ' مواد</div></div></div>' +
          '<div class="blurb">مراجعة كل مواد القسم في صفحة واحدة.</div>' +
          '<div class="foot"><span class="chip">افتح المراجعة</span><span class="arrow">' + icon('arrow') + '</span></div></a>';
      }).join('');
      setHTML('<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / مراجعة سريعة</div>' +
        '<div class="page-head"><h1>المراجعة السريعة</h1>' +
          '<div class="meta">أهم النقاط في كل درس في صفحة واحدة. تقدر تطبعها أو تصورها.</div></div>' +
        '<div class="grid two">' + (cards || '<div class="empty">مفيش أقسام.</div>') + '</div></div>');
      return;
    }

    var section = sections.filter(function (s) { return s.id === targetId; })[0];
    var subjectsList, title, crumb;
    if (section) {
      subjectsList = await Backend.listSubjects(section.id);
      title = 'مراجعة: ' + section.title;
      crumb = '<a href="#/review">مراجعة سريعة</a> / ' + esc(section.title);
    } else {
      var subj = await Backend.getSubject(targetId);
      if (!subj) { setHTML('<div class="wrap"><div class="card">مش موجود. <a href="#/review">رجوع</a></div></div>'); return; }
      subjectsList = [subj];
      title = 'مراجعة: ' + subj.title;
      crumb = '<a href="#/review">مراجعة سريعة</a> / ' + esc(subj.title);
    }

    var blocks = '';
    for (var i = 0; i < subjectsList.length; i++) {
      var s = subjectsList[i];
      var lessons = await Backend.listLessons(s.id);
      if (!lessons.length) continue;
      blocks += '<div class="card"><div class="section-title" style="margin:0 0 10px"><h2>' + esc(s.title) + '</h2>' +
        '<span class="hint">' + lessons.length + ' دروس</span></div>' +
        lessons.map(function (l, idx) {
          return '<div class="review-lesson"><h3>' + (idx + 1) + '. ' + esc(l.title) + '</h3>' + bullets(l.summary) + '</div>';
        }).join('') + '</div>';
    }

    setHTML('<div class="wrap">' +
      '<div class="crumbs no-print"><a href="#/home">الرئيسية</a> / ' + crumb + '</div>' +
      '<div class="page-head"><h1>' + esc(title) + '</h1></div>' +
      (blocks || '<div class="card empty">مفيش دروس لسه.</div>') +
      '<div class="btn-row no-print" style="margin-top:12px">' +
        '<button class="btn" data-action="print">اطبع الصفحة</button>' +
        '<a class="btn secondary" href="#/review">قسم تاني</a>' +
      '</div></div>');
  }

  /* ------------------------- المساعد ------------------------- */
  async function viewAsk() {
    var count = await Backend.getAskCount();
    var lim = AI.limit();
    var on = AI.enabled();
    var log = S.askHistory.map(function (m) {
      return '<div class="msg ' + (m.role === 'user' ? 'user' : 'bot') + '">' +
        (m.role === 'user' ? '' : '<span class="who">المساعد</span>') + esc(m.text) + '</div>';
    }).join('');
    var notice = on ? '' :
      '<div class="card flat" style="border-color:rgba(247,185,85,.3)">' +
        '<h3>' + icon('spark') + ' المساعد مش مفعّل</h3>' +
        '<p class="muted">عشان تفعّله، افتح ملف <b>firebase-config.js</b> وحط مفتاح في <b>AI_CONFIG.apiKey</b> ' +
        '(Groq من console.groq.com أو Gemini من aistudio.google.com). باقي المنصة شغالة عادي من غير المفتاح.</p></div>';
    setHTML('<div class="wrap">' +
      '<div class="crumbs"><a href="#/home">الرئيسية</a> / المساعد</div>' +
      '<div class="section-title"><h2>اسأل المساعد</h2><span class="counter-pill">' + count + ' من ' + lim + ' أسئلة النهاردة</span></div>' +
      notice +
      '<div class="chat-log" id="chat-log">' +
        (log || '<div class="empty">اسأل أي حاجة في المنهج: شرح، معنى كلمة، خطأ في كود، أو إزاي تحل مسألة.</div>') + '</div>' +
      '<form id="form-ask" class="ask-box card flat">' +
        '<label class="field"><span>سؤالك</span>' +
        '<textarea name="question" placeholder="مثال: اشرح لي الفرق بين return و print بمثال"' + (on ? '' : ' disabled') + '></textarea></label>' +
        '<div class="btn-row">' +
          '<button class="btn" type="submit"' + (on ? '' : ' disabled') + '>اسأل</button>' +
          '<span class="meta">' + (on ? 'المساعد بيجاوب من معلوماته العامة، مش من كتابك — راجع الإجابة دايماً.' : 'المساعد متوقف لحد ما المفتاح يتحط.') + '</span>' +
        '</div>' +
      '</form></div>');
  }

  /* ------------------------- نتايجي ------------------------- */
  async function viewAttempts() {
    var attempts = await Backend.listAttempts();
    var rows = attempts.map(function (a) {
      var pct = a.total ? Math.round((a.score / a.total) * 100) : 0;
      return '<div class="list-row"><span><b>' + esc(a.examTitle) + '</b><br>' +
        '<span class="meta">' + fmtDate(a.createdAt) + '</span></span>' +
        '<span class="tag">' + a.score + '/' + a.total + ' · ' + pct + '%</span></div>';
    }).join('');
    setHTML('<div class="wrap">' +
      '<div class="crumbs"><a href="#/home">الرئيسية</a> / نتايجي</div>' +
      '<div class="page-head"><h1>نتايجي</h1><div class="meta">' + attempts.length + ' محاولة</div></div>' +
      '<div class="card flat">' + (rows || '<div class="empty">لسه ما عملتش أي امتحان.</div>') + '</div>' +
      '<div class="card flat"><a class="btn secondary" href="#/home">رجوع للرئيسية</a></div></div>');
  }

  /* ------------------------- الأحداث ------------------------- */
  document.addEventListener('click', async function (e) {
    var el = e.target.closest('[data-action]');
    if (!el) return;
    var action = el.getAttribute('data-action');

    if (action === 'signout') {
      await Backend.signOut();
      S.user = null;
      renderNav();
      if (history.replaceState) history.replaceState(null, '', '#/login');
      route();
      return;
    }
    if (action === 'auth-tab') {
      var tab = el.getAttribute('data-tab');
      var tabs = document.querySelectorAll('[data-action="auth-tab"]');
      for (var i = 0; i < tabs.length; i++) tabs[i].classList.toggle('active', tabs[i] === el);
      document.getElementById('form-login').classList.toggle('hidden', tab !== 'login');
      document.getElementById('form-signup').classList.toggle('hidden', tab !== 'signup');
      return;
    }
    if (action === 'practice-answer') {
      var card = el.closest('.q-card');
      if (!card || el.disabled) return;
      var idx = Number(el.getAttribute('data-idx'));
      var answer = Number(card.getAttribute('data-answer'));
      var opts = card.querySelectorAll('.q-option');
      for (var j = 0; j < opts.length; j++) opts[j].disabled = true;
      el.classList.add(idx === answer ? 'correct' : 'wrong');
      if (idx !== answer && opts[answer]) opts[answer].classList.add('correct');
      var fb = card.querySelector('.q-feedback');
      var rightText = opts[answer] ? opts[answer].querySelector('.opt-text').textContent : '';
      fb.className = 'q-feedback ' + (idx === answer ? 'ok' : 'no');
      fb.innerHTML = (idx === answer ? '✔ إجابة صح. ' : '✘ الإجابة الصح: <b>' + esc(rightText) + '</b>. ') +
        esc(card.getAttribute('data-explanation') || '');
      fb.classList.remove('hidden');
      return;
    }
    if (action === 'print') { window.print(); return; }
  });

  document.addEventListener('submit', async function (e) {
    var form = e.target;
    var id = form.id;

    if (id === 'form-login' || id === 'form-signup') {
      e.preventDefault();
      var box = document.getElementById('auth-error');
      var btn = form.querySelector('button[type="submit"]');
      box.innerHTML = '';
      btn.disabled = true;
      try {
        if (id === 'form-signup') {
          var name = fv(form, 'name').trim();
          var email = fv(form, 'email').trim();
          var pass = fv(form, 'password');
          var sec = fv(form, 'sectionId');
          if (name.length < 2) throw new Error('اكتب اسمك.');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('صيغة الإيميل مش مظبوطة.');
          if (pass.length < 6) throw new Error('كلمة السر لازم 6 حروف على الأقل.');
          if (!sec) throw new Error('اختار قسمك.');
          await Backend.signUp(name, email, pass, sec);
        } else {
          await Backend.signIn(fv(form, 'email').trim(), fv(form, 'password'));
        }
        toast(id === 'form-signup' ? 'أهلاً بيك في كوكب البكالوريا.' : 'أهلاً بيك تاني.');
      } catch (err) {
        box.innerHTML = '<div class="form-error">' + esc(Backend.friendlyError(err)) + '</div>';
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (id === 'form-exam') { e.preventDefault(); await submitExam(form); return; }

    if (id === 'form-ask') {
      e.preventDefault();
      var q = fv(form, 'question').trim();
      if (!q) return;
      if (!AI.enabled()) { toast('المساعد مش مفعّل. حط المفتاح في firebase-config.js.'); return; }
      var used = await Backend.getAskCount();
      if (used >= AI.limit()) { toast('وصلت لحد ' + AI.limit() + ' أسئلة النهاردة. جرّب بكرة.'); return; }
      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      S.askHistory.push({ role: 'user', text: q });
      await viewAsk();
      try {
        var answer = await AI.ask(q, S.askHistory.slice(0, -1));
        S.askHistory.push({ role: 'assistant', text: answer });
        await Backend.bumpAskCount();
      } catch (err) {
        S.askHistory.push({ role: 'assistant', text: '⚠️ ' + (err.message || 'حصل خطأ في الاتصال بالمساعد.') });
      }
      await viewAsk();
      return;
    }
  });

  /* ------------------------- التشغيل ------------------------- */
  async function boot() {
    Backend.onAuth(function (u) {
      S.user = u;
      if (u && (!location.hash || location.hash === '#/login') && history.replaceState) {
        history.replaceState(null, '', '#/home');
      }
      renderNav();
      if (S.ready) route();
    });
    var info = await Backend.init();
    S.mode = info.mode;
    S.user = Backend.user;
    try { var st = await Backend.getSettings(); S.heroImage = st.heroImage || ''; } catch (e) {}
    renderBanner();
    if (info.warning) toast(info.warning);
    S.ready = true;
    if (!location.hash) location.hash = '#/home';
    renderNav();
    route();
  }

  window.addEventListener('hashchange', route);
  boot();
})();
