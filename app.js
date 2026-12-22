/* =========================================================================
   app.js — الواجهة والتوجيه
   -------------------------------------------------------------------------
   صفحة واحدة بتتغير عن طريق الـ hash: #/home، #/lesson/<id>، #/exam/<id> ...
   كل المحتوى بيتجاب من Backend (وضع تجربة أو Firebase).
   ========================================================================= */

(function () {
  'use strict';

  var app = document.getElementById('app');
  var nav = document.getElementById('main-nav');
  var banner = document.getElementById('mode-banner');
  var toastEl = document.getElementById('toast');

  var S = {
    ready: false, user: null, mode: 'demo',
    lastResult: null, askHistory: [], currentExam: null, timer: null,
    adminTab: 'subject', adminSubject: ''
  };

  /* ------------------------- أدوات صغيرة ------------------------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fv(form, name) {
    var el = form.querySelector('[name="' + name + '"]');
    return el ? el.value : '';
  }
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.add('hidden'); }, 3400);
  }
  function setHTML(html) { app.innerHTML = html; window.scrollTo(0, 0); }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function fmtDate(ts) {
    try { return new Date(ts).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }); }
    catch (e) { return ''; }
  }
  function bullets(list) {
    if (!list || !list.length) return '';
    return '<ul>' + list.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>';
  }
  function renderBody(blocks) {
    if (!blocks || !blocks.length) return '<p class="meta">الشرح لسه ما اتضافش للدرس ده.</p>';
    return blocks.map(function (b) {
      if (typeof b === 'string') return '<p>' + esc(b) + '</p>';
      if (b && b.code !== undefined) return '<pre class="code"><code>' + esc(b.code) + '</code></pre>';
      if (b && b.list) return bullets(b.list);
      return '<p>' + esc((b && (b.p || b.text)) || '') + '</p>';
    }).join('');
  }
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
  var LETTERS = ['أ', 'ب', 'ج', 'د'];

  /* ------------------------- البانر والناڤ ------------------------- */
  function renderBanner() {
    if (S.mode === 'demo') {
      banner.innerHTML = '<b>وضع التجربة:</b> البيانات محفوظة على الجهاز ده بس، وكل الحسابات تقدر تدخل لوحة التحكم. ' +
        'لما تحط بيانات Firebase في <b>firebase-config.js</b> الموقع هيبقى شغال بالحسابات والمحتوى الحقيقي.';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function renderNav() {
    if (!S.user) { nav.innerHTML = ''; return; }
    var cur = location.hash || '#/home';
    var links = [
      { h: '#/home', t: 'الرئيسية' },
      { h: '#/review', t: 'مراجعة سريعة' },
      { h: '#/ask', t: 'المساعد' },
      { h: '#/attempts', t: 'نتايجي' }
    ];
    if (S.user.isAdmin) links.push({ h: '#/admin', t: 'لوحة التحكم' });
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
    if (!S.user) { viewAuth(); return; }
    try {
      if (page === 'home' || page === 'login') await viewHome();
      else if (page === 'subject') await viewSubject(parts[1]);
      else if (page === 'lesson') await viewLesson(parts[1]);
      else if (page === 'exam') await viewExam(parts[1]);
      else if (page === 'quick') await viewQuickExam(parts[1]);
      else if (page === 'result') viewResult();
      else if (page === 'review') await viewReview(parts[1]);
      else if (page === 'ask') await viewAsk();
      else if (page === 'attempts') await viewAttempts();
      else if (page === 'admin') await viewAdmin();
      else await viewHome();
    } catch (e) {
      setHTML('<div class="wrap"><div class="card"><h3>حصل خطأ</h3><p>' + esc(e && e.message ? e.message : e) + '</p><a class="btn secondary" href="#/home">رجوع للرئيسية</a></div></div>');
    }
  }

  /* ------------------------- الدخول ------------------------- */
  function viewAuth() {
    setHTML(
      '<div class="wrap">' +
        '<div class="hero">' +
          '<h1>منصة البكالوريا</h1>' +
          '<p>قسم هندسة برمجة — تانية بكالوريا</p>' +
          '<div class="badges">' +
            '<span class="badge">ملخصات وشرح</span>' +
            '<span class="badge">أسئلة وامتحانات</span>' +
            '<span class="badge">مراجعة سريعة</span>' +
            '<span class="badge">مساعد ذكي</span>' +
          '</div>' +
        '</div>' +
        '<div class="card auth-wrap">' +
          '<div class="auth-tabs">' +
            '<button type="button" data-action="auth-tab" data-tab="login" class="active">تسجيل دخول</button>' +
            '<button type="button" data-action="auth-tab" data-tab="signup">حساب جديد</button>' +
          '</div>' +
          '<div id="auth-error"></div>' +
          '<form id="form-login">' +
            '<label class="field"><span>الإيميل</span><input type="email" name="email" dir="ltr" autocomplete="email" required></label>' +
            '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" autocomplete="current-password" required></label>' +
            '<button class="btn block" type="submit">دخول</button>' +
          '</form>' +
          '<form id="form-signup" class="hidden">' +
            '<label class="field"><span>الاسم</span><input type="text" name="name" required></label>' +
            '<label class="field"><span>الإيميل</span><input type="email" name="email" dir="ltr" autocomplete="email" required></label>' +
            '<label class="field"><span>كلمة السر</span><input type="password" name="password" dir="ltr" autocomplete="new-password" minlength="6" required></label>' +
            '<div class="form-note">كلمة السر 6 حروف على الأقل. الصف: تانية بكالوريا — قسم هندسة برمجة.</div>' +
            '<button class="btn block" type="submit">إنشاء الحساب</button>' +
          '</form>' +
        '</div>' +
      '</div>'
    );
  }

  /* ------------------------- الرئيسية ------------------------- */
  async function viewHome() {
    var data = await Promise.all([
      Backend.listSubjects(), Backend.listLessons(), Backend.listQuestions({}), Backend.listExams(), Backend.listAttempts()
    ]);
    var subjects = data[0], lessons = data[1], questions = data[2], exams = data[3], attempts = data[4];

    function countFor(arr, sid) { return arr.filter(function (x) { return x.subjectId === sid; }).length; }

    var cards = subjects.map(function (s) {
      var nl = countFor(lessons, s.id), nq = countFor(questions, s.id), ne = countFor(exams, s.id);
      return '<a class="card subject-card" href="#/subject/' + esc(s.id) + '">' +
        '<div class="top"><span class="subject-icon">' + esc(s.icon || s.title.charAt(0)) + '</span>' +
        '<div><h3>' + esc(s.title) + '</h3><div class="meta" dir="auto">' + esc(s.blurb || '') + '</div></div></div>' +
        '<div class="stats"><span>' + nl + ' دروس</span><span>' + nq + ' سؤال</span><span>' + ne + ' امتحان</span></div>' +
        '</a>';
    }).join('');

    var last = attempts[0];
    var lastCard = last ?
      '<div class="card flat"><div class="meta">آخر نتيجة</div><h3>' + esc(last.examTitle) + ' — ' + last.score + ' من ' + last.total + '</h3>' +
      '<div class="meta">' + fmtDate(last.createdAt) + '</div>' +
      '<div class="btn-row" style="margin-top:10px"><a class="btn small secondary" href="#/attempts">كل نتايجي</a></div></div>' : '';

    setHTML(
      '<div class="wrap">' +
        '<div class="hero" style="text-align:right;padding-bottom:6px">' +
          '<h1 style="font-size:1.25rem">أهلاً ' + esc(S.user.name || 'طالب') + '</h1>' +
          '<p>اختار المادة وابدأ من الدرس، أو جرّب امتحان سريع على اللي ذاكرته.</p>' +
        '</div>' +
        lastCard +
        '<div class="section-title"><h2>المواد</h2><span class="hint">' + subjects.length + ' مواد</span></div>' +
        '<div class="grid two">' + (cards || '<div class="empty">مفيش مواد لسه. ضيفها من لوحة التحكم.</div>') + '</div>' +
        '<div class="section-title"><h2>اختصارات</h2></div>' +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn secondary" href="#/review">مراجعة سريعة</a>' +
          '<a class="btn secondary" href="#/ask">اسأل المساعد</a>' +
          (S.user.isAdmin ? '<a class="btn secondary" href="#/admin">لوحة التحكم</a>' : '') +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- المادة ------------------------- */
  async function viewSubject(subjectId) {
    var subjects = await Backend.listSubjects();
    var subject = subjects.filter(function (s) { return s.id === subjectId; })[0];
    if (!subject) { setHTML('<div class="wrap"><div class="card">المادة مش موجودة. <a href="#/home">رجوع</a></div></div>'); return; }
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
        '<div class="btn-row" style="margin-top:10px"><a class="btn" href="#/exam/' + esc(ex.id) + '">ابدأ الامتحان</a></div></div>';
    }).join('');

    setHTML(
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / ' + esc(subject.title) + '</div>' +
        '<div class="lesson-head"><h1>' + esc(subject.title) + '</h1><div class="meta" dir="auto">' + esc(subject.blurb || '') + '</div></div>' +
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
      '<div class="q-feedback hidden"></div>' +
      '</div>';
  }

  async function viewLesson(lessonId) {
    var lesson = await Backend.getLesson(lessonId);
    if (!lesson) { setHTML('<div class="wrap"><div class="card">الدرس مش موجود. <a href="#/home">رجوع</a></div></div>'); return; }
    var subjects = await Backend.listSubjects();
    var subject = subjects.filter(function (s) { return s.id === lesson.subjectId; })[0] || { title: '', id: '' };
    var questions = await Backend.listQuestions({ lessonId: lessonId });
    var practice = questions.length ?
      '<div class="section-title"><h2>أسئلة على الدرس</h2><span class="hint">' + questions.length + ' سؤال</span></div>' +
      questions.map(questionCard).join('') :
      '<div class="card flat empty">مفيش أسئلة على الدرس ده لسه.</div>';

    setHTML(
      '<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / <a href="#/subject/' + esc(subject.id) + '">' + esc(subject.title) + '</a> / الدرس</div>' +
        '<div class="lesson-head"><h1>' + esc(lesson.title) + '</h1>' +
          '<div class="meta">' + (lesson.summary ? lesson.summary.length : 0) + ' نقطة في الملخص</div></div>' +
        '<div class="card flat">' +
          '<div class="summary-box"><h3>الملخص</h3>' + (bullets(lesson.summary) || '<p class="meta">مفيش ملخص لسه.</p>') + '</div>' +
          '<div class="body-text" style="margin-top:16px">' + renderBody(lesson.body) + '</div>' +
        '</div>' +
        practice +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn secondary" href="#/subject/' + esc(subject.id) + '">رجوع للمادة</a>' +
          '<a class="btn" href="#/quick/' + esc(subject.id) + '">امتحان سريع</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- الامتحان ------------------------- */
  function examFormHTML(exam, questions) {
    var body = questions.map(function (q, i) {
      var opts = (q.options || []).map(function (o, idx) {
        return '<label class="q-option" style="cursor:pointer">' +
          '<input type="radio" name="q-' + esc(q.id) + '" value="' + idx + '" style="margin:0">' +
          '<span class="opt-text">' + esc(o) + '</span></label>';
      }).join('');
      return '<div class="q-card"><div class="q-text">' + (i + 1) + '. ' + esc(q.text) + '</div><div class="q-options">' + opts + '</div></div>';
    }).join('');
    return '<form id="form-exam">' +
      '<div class="exam-bar"><span>' + esc(exam.title) + ' · ' + questions.length + ' سؤال</span>' +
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
    var subjects = await Backend.listSubjects();
    var subj = subjects.filter(function (s) { return s.id === subjectId; })[0] || {};
    startExam({ id: '', title: 'امتحان سريع — ' + (subj.title || ''), subjectId: subjectId, minutes: 0 }, picked);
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
    } catch (e) {
      toast('النتيجة مش اتحفظت: ' + (e.message || ''));
    }
    S.lastResult = {
      title: cur.title, score: score, total: cur.questions.length,
      details: details, subjectId: cur.subjectId, createdAt: savedAt
    };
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
        (d.q.explanation ? '<br><span class="meta">' + esc(d.q.explanation) + '</span>' : '') +
        '</span></div>';
    }).join('');
    setHTML(
      '<div class="wrap">' +
        '<div class="card result-hero">' +
          '<div class="score-ring" style="--p:' + pct + '"><span>' + pct + '%</span></div>' +
          '<h2>' + r.score + ' من ' + r.total + '</h2><p>' + esc(msg) + '</p>' +
          '<div class="meta">' + esc(r.title) + '</div>' +
        '</div>' +
        '<div class="section-title"><h2>التصحيح</h2></div>' +
        '<div class="card flat">' + rows + '</div>' +
        '<div class="card flat"><div class="btn-row">' +
          '<a class="btn" href="#/subject/' + esc(r.subjectId) + '">رجوع للمادة</a>' +
          '<a class="btn secondary" href="#/quick/' + esc(r.subjectId) + '">امتحان سريع تاني</a>' +
          '<a class="btn secondary" href="#/attempts">نتايجي</a>' +
        '</div></div>' +
      '</div>'
    );
  }

  /* ------------------------- المراجعة السريعة ------------------------- */
  async function viewReview(subjectId) {
    var subjects = await Backend.listSubjects();
    if (!subjectId) {
      var rows = subjects.map(function (s) {
        return '<a class="list-row" href="#/review/' + esc(s.id) + '"><span>' + esc(s.title) + '</span><span class="tag">افتح</span></a>';
      }).join('');
      setHTML('<div class="wrap">' +
        '<div class="crumbs"><a href="#/home">الرئيسية</a> / مراجعة سريعة</div>' +
        '<div class="lesson-head"><h1>المراجعة السريعة</h1><div class="meta">أهم النقاط في كل مادة في صفحة واحدة، تقدر تطبعها أو تصورها.</div></div>' +
        '<div class="card flat">' + (rows || '<div class="empty">مفيش مواد.</div>') + '</div></div>');
      return;
    }
    var subject = subjects.filter(function (s) { return s.id === subjectId; })[0] || { title: 'مراجعة' };
    var lessons = await Backend.listLessons(subjectId);
    var blocks = lessons.map(function (l, i) {
      return '<div class="review-lesson"><h3>' + (i + 1) + '. ' + esc(l.title) + '</h3>' + bullets(l.summary) + '</div>';
    }).join('');
    setHTML('<div class="wrap">' +
      '<div class="crumbs no-print"><a href="#/home">الرئيسية</a> / <a href="#/review">مراجعة سريعة</a> / ' + esc(subject.title) + '</div>' +
      '<div class="lesson-head"><h1>مراجعة: ' + esc(subject.title) + '</h1><div class="meta">' + lessons.length + ' دروس</div></div>' +
      '<div class="card">' + (blocks || '<div class="empty">مفيش دروس لسه.</div>') + '</div>' +
      '<div class="btn-row no-print" style="margin-top:12px">' +
        '<button class="btn" data-action="print">اطبع الصفحة</button>' +
        '<a class="btn secondary" href="#/review">مادة تانية</a>' +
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
      '<div class="card flat" style="background:#fdf6e7;border-color:#f0e0bd">' +
        '<h3>المساعد مش مفعّل</h3>' +
        '<p>عشان تفعّله، افتح ملف <b>firebase-config.js</b> وحط مفتاح في <b>AI_CONFIG.apiKey</b> ' +
        '(Groq من console.groq.com أو Gemini من aistudio.google.com). باقي الموقع شغال عادي من غير المفتاح.</p>' +
      '</div>';
    setHTML('<div class="wrap">' +
      '<div class="crumbs"><a href="#/home">الرئيسية</a> / المساعد</div>' +
      '<div class="section-title"><h2>اسأل المساعد</h2><span class="counter-pill">' + count + ' من ' + lim + ' أسئلة النهاردة</span></div>' +
      notice +
      '<div class="chat-log" id="chat-log">' +
        (log || '<div class="empty">اسأل أي حاجة في المنهج: شرح، معنى كلمة، خطأ في كود، أو إزاي تحل مسألة.</div>') +
      '</div>' +
      '<form id="form-ask" class="ask-box card flat">' +
        '<label class="field"><span>سؤالك</span>' +
        '<textarea name="question" placeholder="مثال: اشرح لي الفرق بين return و print بمثال"' + (on ? '' : ' disabled') + '></textarea></label>' +
        '<div class="btn-row">' +
          '<button class="btn" type="submit"' + (on ? '' : ' disabled') + '>اسأل</button>' +
          '<span class="hint meta">' + (on ? 'المساعد بيجاوب من معلوماته العامة، مش من كتابك — راجع الإجابة دايماً.' : 'المساعد متوقف لحد ما المفتاح يتحط.') + '</span>' +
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
      '<div class="lesson-head"><h1>نتايجي</h1><div class="meta">' + attempts.length + ' محاولة</div></div>' +
      '<div class="card flat">' + (rows || '<div class="empty">لسه ما عملتش أي امتحان.</div>') + '</div>' +
      '<div class="card flat"><a class="btn secondary" href="#/home">رجوع للرئيسية</a></div></div>');
  }

  /* ------------------------- لوحة التحكم ------------------------- */
  function subjectSelectHtml(subjects, selected) {
    return '<label class="field"><span>المادة</span><select name="subjectId" data-action="admin-subject">' +
      subjects.map(function (s) {
        return '<option value="' + esc(s.id) + '"' + (s.id === selected ? ' selected' : '') + '>' + esc(s.title) + '</option>';
      }).join('') + '</select></label>';
  }

  async function viewAdmin() {
    if (!S.user.isAdmin) {
      setHTML('<div class="wrap"><div class="card"><h3>لوحة التحكم للأدمن</h3>' +
        '<p>حسابك مش أدمن. الخطوة بتاعة إضافة حسابك في مجموعة admins موجودة في README.</p>' +
        '<a class="btn secondary" href="#/home">رجوع</a></div></div>');
      return;
    }
    var data = await Promise.all([Backend.listSubjects(), Backend.listLessons(), Backend.listQuestions({}), Backend.listExams()]);
    var subjects = data[0], lessons = data[1], questions = data[2], exams = data[3];
    if (!S.adminSubject && subjects.length) S.adminSubject = subjects[0].id;

    var tabs = [
      { k: 'subject', t: 'المواد' }, { k: 'lesson', t: 'الدروس' }, { k: 'question', t: 'الأسئلة' },
      { k: 'exam', t: 'الامتحانات' }, { k: 'settings', t: 'إعدادات' }
    ];
    var tabsHTML = tabs.map(function (t) {
      return '<button type="button" data-action="admin-tab" data-tab="' + t.k + '"' +
        (S.adminTab === t.k ? ' class="active"' : '') + '>' + t.t + '</button>';
    }).join('');

    var panel = '';
    if (S.adminTab === 'subject') {
      var list = subjects.map(function (s) {
        var n = lessons.filter(function (l) { return l.subjectId === s.id; }).length;
        return '<div class="list-row"><span>' + esc(s.title) + '</span><span class="tag">' + n + ' درس</span></div>';
      }).join('');
      panel = '<form id="form-subject" class="card"><h3>إضافة مادة</h3>' +
        '<label class="field"><span>اسم المادة</span><input type="text" name="title" required placeholder="مثال: اللغة العربية"></label>' +
        '<button class="btn" type="submit">إضافة المادة</button></form>' +
        '<div class="card flat"><h3>المواد الحالية (' + subjects.length + ')</h3>' + (list || '<div class="empty">مفيش مواد.</div>') + '</div>';
    } else if (S.adminTab === 'lesson') {
      if (!subjects.length) {
        panel = '<div class="card flat empty">ضيف مادة الأول من تاب «المواد».</div>';
      } else {
        var myLessons = lessons.filter(function (l) { return l.subjectId === S.adminSubject; });
        panel = '<form id="form-lesson" class="card"><h3>إضافة درس</h3>' +
          subjectSelectHtml(subjects, S.adminSubject) +
          '<label class="field"><span>عنوان الدرس</span><input type="text" name="title" required placeholder="مثال: الشروط والحلقات"></label>' +
          '<label class="field"><span>الملخص — سطر لكل نقطة</span><textarea name="summary" placeholder="نقطة أولى&#10;نقطة تانية"></textarea></label>' +
          '<label class="field"><span>الشرح</span><textarea name="body" style="min-height:180px" placeholder="اكتب الشرح هنا. سيب سطر فاضي بين كل فقرة."></textarea></label>' +
          '<div class="form-note">سطر فاضي بين كل فقرة · أي فقرة محاطة بـ ``` تتحول لكود · أي فقرة تبدأ بـ - تتحول لقايمة.</div>' +
          '<button class="btn" type="submit">إضافة الدرس</button></form>' +
          '<div class="card flat"><h3>دروس المادة (' + myLessons.length + ')</h3>' +
          (myLessons.map(function (l, i) { return '<div class="list-row"><span>' + (i + 1) + '. ' + esc(l.title) + '</span><span class="tag">' + (l.summary || []).length + ' نقطة</span></div>'; }).join('') ||
            '<div class="empty">مفيش دروس في المادة دي.</div>') + '</div>';
      }
    } else if (S.adminTab === 'question') {
      if (!subjects.length) {
        panel = '<div class="card flat empty">ضيف مادة الأول من تاب «المواد».</div>';
      } else {
        var myLess = lessons.filter(function (l) { return l.subjectId === S.adminSubject; });
        var myQ = questions.filter(function (q) { return q.subjectId === S.adminSubject; });
        var opts = [0, 1, 2, 3].map(function (i) {
          return '<label class="field" id="opt-' + i + '"><span>الاختيار ' + LETTERS[i] + '</span><input type="text" name="opt' + i + '"></label>';
        }).join('');
        panel = '<form id="form-question" class="card"><h3>إضافة سؤال</h3>' +
          subjectSelectHtml(subjects, S.adminSubject) +
          '<label class="field"><span>الدرس (اختياري)</span><select name="lessonId"><option value="">بدون درس</option>' +
          myLess.map(function (l) { return '<option value="' + esc(l.id) + '">' + esc(l.title) + '</option>'; }).join('') + '</select></label>' +
          '<label class="field"><span>نوع السؤال</span><select name="type" data-action="qtype"><option value="mcq">اختيار من متعدد</option><option value="tf">صح / خطأ</option></select></label>' +
          '<label class="field"><span>نص السؤال</span><textarea name="text" required></textarea></label>' +
          opts +
          '<label class="field"><span>الإجابة الصح</span><select name="answer">' +
          '<option value="0">أ</option><option value="1">ب</option><option value="2">ج</option><option value="3">د</option></select></label>' +
          '<label class="field"><span>تعليق التصحيح (اختياري)</span><input type="text" name="explanation"></label>' +
          '<button class="btn" type="submit">إضافة السؤال</button></form>' +
          '<div class="card flat"><h3>أسئلة المادة (' + myQ.length + ')</h3>' +
          (myQ.map(function (q) {
            return '<div class="list-row"><span>' + esc(String(q.text).slice(0, 70)) + (String(q.text).length > 70 ? '…' : '') + '</span>' +
              '<span class="tag">' + (q.type === 'tf' ? 'صح/خطأ' : 'اختيار') + '</span></div>';
          }).join('') || '<div class="empty">مفيش أسئلة في المادة دي.</div>') + '</div>';
      }
    } else if (S.adminTab === 'exam') {
      if (!subjects.length) {
        panel = '<div class="card flat empty">ضيف مادة الأول من تاب «المواد».</div>';
      } else {
        var myQ2 = questions.filter(function (q) { return q.subjectId === S.adminSubject; });
        var myEx = exams.filter(function (e) { return e.subjectId === S.adminSubject; });
        var checks = myQ2.map(function (q) {
          return '<label><input type="checkbox" name="qids" value="' + esc(q.id) + '"> <span>' + esc(String(q.text).slice(0, 80)) + '</span></label>';
        }).join('');
        panel = '<form id="form-exam-new" class="card"><h3>إضافة امتحان</h3>' +
          subjectSelectHtml(subjects, S.adminSubject) +
          '<label class="field"><span>عنوان الامتحان</span><input type="text" name="title" required placeholder="مثال: امتحان الوحدة الأولى"></label>' +
          '<label class="field"><span>المدة بالدقايق (0 = بدون مؤقت)</span><input type="number" name="minutes" min="0" value="0"></label>' +
          '<label class="field"><span>اختار الأسئلة</span><div class="check-list">' + (checks || '<div class="empty">مفيش أسئلة في المادة دي.</div>') + '</div></label>' +
          '<button class="btn" type="submit">إضافة الامتحان</button></form>' +
          '<div class="card flat"><h3>امتحانات المادة (' + myEx.length + ')</h3>' +
          (myEx.map(function (e) {
            return '<div class="list-row"><span>' + esc(e.title) + '</span><span class="tag">' + (e.questionIds || []).length + ' سؤال</span></div>';
          }).join('') || '<div class="empty">مفيش امتحانات في المادة دي.</div>') + '</div>';
      }
    } else {
      var aiStatus = AI.enabled() ? 'مفعّل — ' + AI.provider() + ' (' + AI.model() + ')' : 'مش مفعّل (مفيش مفتاح)';
      panel = '<div class="card"><h3>حالة النظام</h3>' +
        '<div class="list-row"><span>وضع البيانات</span><span class="tag">' + (S.mode === 'demo' ? 'تجربة محلية' : 'Firebase') + '</span></div>' +
        '<div class="list-row"><span>المساعد الذكي</span><span class="tag">' + esc(aiStatus) + '</span></div>' +
        '<div class="list-row"><span>حد الأسئلة اليومي</span><span class="tag">' + AI.limit() + '</span></div>' +
        '</div>' +
        (S.mode === 'firebase' ? '<div class="card"><h3>استيراد المحتوى التجريبي</h3>' +
          '<p>بيضيف المواد والدروس والأسئلة والامتحانات التجريبية لمشروع Firebase. استخدمه مرة واحدة بعد ما تربط المشروع عشان تشوف المنصة مليانة، وبعدها عدّل أو امسح من Firebase.</p>' +
          '<button class="btn" data-action="import-demo">استيراد المحتوى التجريبي</button></div>' : '') +
        (S.mode === 'demo' ? '<div class="card"><h3>إعادة ضبط بيانات التجربة</h3>' +
          '<p>بيرجع المحتوى التجريبي زي أول مرة، ويمسح الإضافات المحلية والنتايج.</p>' +
          '<button class="btn danger" data-action="reset-demo">إعادة الضبط</button></div>' : '');
    }

    setHTML('<div class="wrap">' +
      '<div class="crumbs"><a href="#/home">الرئيسية</a> / لوحة التحكم</div>' +
      '<div class="lesson-head"><h1>لوحة التحكم</h1><div class="meta">ضيف مادة أو درس أو سؤال أو امتحان من غير كود.</div></div>' +
      '<div class="admin-tabs">' + tabsHTML + '</div>' + panel + '</div>');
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
    if (action === 'admin-tab') {
      S.adminTab = el.getAttribute('data-tab');
      await viewAdmin();
      return;
    }
    if (action === 'import-demo') {
      if (!window.confirm('هيضيف 4 مواد و12 درس و24 سؤال و4 امتحانات لمشروع Firebase. نكمل؟')) return;
      el.disabled = true;
      el.textContent = 'بيستورد…';
      try {
        var res = await Backend.importDemoContent();
        toast('تم الاستيراد: ' + res.subjects + ' مواد، ' + res.lessons + ' دروس، ' + res.questions + ' سؤال.');
      } catch (err) {
        toast('الاستيراد وقف: ' + (err.message || ''));
      }
      await viewAdmin();
      return;
    }
    if (action === 'reset-demo') {
      Backend.resetDemoContent();
      toast('رجعت بيانات التجربة زي أول مرة.');
      await viewAdmin();
      return;
    }
  });

  document.addEventListener('change', async function (e) {
    var el = e.target;
    var action = el.getAttribute ? el.getAttribute('data-action') : null;
    if (action === 'admin-subject') {
      S.adminSubject = el.value;
      await viewAdmin();
      return;
    }
    if (action === 'qtype') {
      var tf = el.value === 'tf';
      var o0 = document.getElementById('opt-0'), o1 = document.getElementById('opt-1'),
        o2 = document.getElementById('opt-2'), o3 = document.getElementById('opt-3');
      if (o0) o0.querySelector('span').textContent = tf ? 'الاختيار أ (صح)' : 'الاختيار أ';
      if (o1) o1.querySelector('span').textContent = tf ? 'الاختيار ب (خطأ)' : 'الاختيار ب';
      if (o2) o2.classList.toggle('hidden', tf);
      if (o3) o3.classList.toggle('hidden', tf);
      if (tf) {
        o0.querySelector('input').value = 'صح';
        o1.querySelector('input').value = 'خطأ';
      } else {
        if (o0) o0.querySelector('input').value = '';
        if (o1) o1.querySelector('input').value = '';
      }
      return;
    }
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
          if (name.length < 2) throw new Error('اكتب اسمك.');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('صيغة الإيميل مش مظبوطة.');
          if (pass.length < 6) throw new Error('كلمة السر لازم 6 حروف على الأقل.');
          await Backend.signUp(name, email, pass);
        } else {
          await Backend.signIn(fv(form, 'email').trim(), fv(form, 'password'));
        }
        toast(id === 'form-signup' ? 'الحساب اتعمل. أهلاً بيك.' : 'أهلاً بيك تاني.');
      } catch (err) {
        box.innerHTML = '<div class="form-error">' + esc(Backend.friendlyError(err)) + '</div>';
      } finally {
        btn.disabled = false;
      }
      return;
    }

    if (id === 'form-exam') {
      e.preventDefault();
      await submitExam(form);
      return;
    }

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

    if (id === 'form-subject') {
      e.preventDefault();
      var title = fv(form, 'title').trim();
      if (!title) return;
      try {
        await Backend.addSubject({ title: title });
        toast('المادة اتضافت.');
        await viewAdmin();
      } catch (err) { toast('مش اتحفظت: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-lesson') {
      e.preventDefault();
      var ltitle = fv(form, 'title').trim();
      if (!ltitle) return;
      var summary = fv(form, 'summary').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      try {
        await Backend.addLesson({
          subjectId: S.adminSubject, title: ltitle,
          summary: summary, body: parseBody(fv(form, 'body'))
        });
        toast('الدرس اتضاف.');
        await viewAdmin();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-question') {
      e.preventDefault();
      var qtext = fv(form, 'text').trim();
      var qtype = fv(form, 'type');
      if (!qtext) return;
      var options = [];
      if (qtype === 'tf') {
        options = ['صح', 'خطأ'];
      } else {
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
          subjectId: S.adminSubject, lessonId: fv(form, 'lessonId'),
          type: qtype, text: qtext, options: options, answer: ansIdx,
          explanation: fv(form, 'explanation').trim()
        });
        toast('السؤال اتضاف.');
        await viewAdmin();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
      return;
    }

    if (id === 'form-exam-new') {
      e.preventDefault();
      var etitle = fv(form, 'title').trim();
      if (!etitle) return;
      var ids = [];
      form.querySelectorAll('input[name="qids"]:checked').forEach(function (c) { ids.push(c.value); });
      if (!ids.length) { toast('اختار سؤال واحد على الأقل.'); return; }
      try {
        await Backend.addExam({
          subjectId: S.adminSubject, title: etitle,
          questionIds: ids, minutes: Number(fv(form, 'minutes')) || 0
        });
        toast('الامتحان اتضاف.');
        await viewAdmin();
      } catch (err) { toast('مش اتحفظ: ' + (err.message || '')); }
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
