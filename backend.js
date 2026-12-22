/* =========================================================================
   backend.js — طبقة البيانات
   -------------------------------------------------------------------------
   الموقع بيشتغل بوضعين:
   1) وضع تجربة (Demo): لو بيانات Firebase لسه فيها PASTE_...  → البيانات
      بتتحفظ في localStorage على جهاز الطالب، وكل الحسابات تقدر تدخل لوحة
      التحكم. ده للتجربة والعرض بس.
   2) وضع Firebase: أول ما تحط بيانات المشروع في firebase-config.js،
      الحساب والبيانات بتبقى على Firebase (Firestore + Auth).
   كل الدوال بترجع Promise، فالواجهة مش بتفرق بين الوضعين.
   ========================================================================= */

window.Backend = (function () {
  var CFG = window.FIREBASE_CONFIG || {};
  var AI_CFG = window.AI_CONFIG || {};

  function isPlaceholder(v) { return !v || /PASTE|YOUR_|REPLACE_/i.test(String(v)); }
  var configured = !isPlaceholder(CFG.apiKey) && !isPlaceholder(CFG.projectId);

  var LS = 'bacc.v1.';
  function lsGet(k, d) { try { var raw = localStorage.getItem(LS + k); return raw === null ? d : JSON.parse(raw); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }

  function newId(p) { return (p || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }
  function dayKey() { return new Date().toISOString().slice(0, 10); }
  function sortByOrder(a, b) { return (a.order || 0) - (b.order || 0); }

  async function hashPassword(pw) {
    if (window.crypto && window.crypto.subtle) {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw + '|bacc'));
      return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    }
    var h = 0;
    for (var i = 0; i < pw.length; i++) { h = (h * 31 + pw.charCodeAt(i)) | 0; }
    return 'weak-' + h;
  }

  var AUTH_ERRORS = {
    'auth/email-already-in-use': 'الإيميل ده متسجل قبل كده، جرّب تدخل بيه.',
    'auth/invalid-email': 'صيغة الإيميل مش مظبوطة.',
    'auth/weak-password': 'كلمة السر ضعيفة، لازم 6 حروف على الأقل.',
    'auth/user-not-found': 'مفيش حساب بالإيميل ده.',
    'auth/wrong-password': 'كلمة السر غلط.',
    'auth/invalid-credential': 'الإيميل أو كلمة السر غلط.',
    'auth/invalid-login-credentials': 'الإيميل أو كلمة السر غلط.',
    'auth/too-many-requests': 'محاولات كتير، استنى شوية وجرّب تاني.',
    'auth/api-key-not-valid': 'بيانات Firebase مش مظبوطة. راجع القيم في firebase-config.js.',
    'auth/invalid-api-key': 'بيانات Firebase مش مظبوطة. راجع القيم في firebase-config.js.',
    'auth/configuration-not-found': 'مشروع Firebase مش متظبط: فعّل Email/Password في Authentication.',
    'auth/operation-not-allowed': 'تسجيل الدخول بالإيميل مش مفعّل. فعّله من Firebase → Authentication → Sign-in method.',
    'auth/unauthorized-domain': 'النطاق ده مش مسموح في Firebase. ضيفه في Authentication → Settings → Authorized domains.',
    'auth/internal-error': 'خطأ داخلي من Firebase، جرّب تاني.',
    'auth/network-request-failed-2': 'مشكلة في الاتصال، جرّب تاني.',
    'auth/network-request-failed': 'مشكلة في الاتصال، جرّب تاني.',
    'permission-denied': 'مش من صلاحياتك. راجع قواعد Firestore أو حسابك.',
    'unavailable': 'الخدمة مش متاحة دلوقتي، جرّب تاني.'
  };
  function friendly(e) {
    var code = String((e && (e.code || e.message)) || '');
    if (AUTH_ERRORS[code]) return AUTH_ERRORS[code];
    var m = code.match(/^(auth\/[a-z0-9-]+)/i);
    if (m && AUTH_ERRORS[m[1]]) return AUTH_ERRORS[m[1]];
    if (/permission|insufficient/i.test(code)) return AUTH_ERRORS['permission-denied'];
    return (e && e.message) ? e.message : 'حصل خطأ غير متوقع.';
  }

  /* ======================= وضع التجربة ======================= */
  var demo = {
    seed: function () {
      if (lsGet('seeded')) return;
      var d = window.DEMO_DATA || { subjects: [], lessons: [], questions: [], exams: [] };
      lsSet('subjects', d.subjects || []);
      lsSet('lessons', d.lessons || []);
      lsSet('questions', d.questions || []);
      lsSet('exams', d.exams || []);
      lsSet('attempts', []);
      lsSet('askLogs', {});
      lsSet('seeded', true);
    },
    users: function () { return lsGet('users', []); },
    session: function () { return lsGet('session', null); },
    signUp: async function (name, email, password) {
      var users = demo.users();
      if (users.some(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); })) {
        throw new Error('الإيميل ده متسجل قبل كده، جرّب تدخل بيه.');
      }
      var user = { uid: newId('u'), name: name, email: email, pass: await hashPassword(password), createdAt: Date.now() };
      users.push(user); lsSet('users', users);
      var session = { uid: user.uid, name: user.name, email: user.email, isAdmin: true };
      lsSet('session', session);
      emit(session);
      return session;
    },
    signIn: async function (email, password) {
      var users = demo.users();
      var found = users.filter(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); })[0];
      if (!found) throw new Error('مفيش حساب بالإيميل ده، اعمل حساب جديد.');
      var pass = await hashPassword(password);
      if (found.pass !== pass) throw new Error('كلمة السر غلط.');
      var session = { uid: found.uid, name: found.name, email: found.email, isAdmin: true };
      lsSet('session', session);
      emit(session);
      return session;
    },
    signOut: async function () { localStorage.removeItem(LS + 'session'); },
    resetContent: function () {
      ['seeded', 'subjects', 'lessons', 'questions', 'exams', 'attempts'].forEach(function (k) { localStorage.removeItem(LS + k); });
      demo.seed();
    }
  };

  /* ======================= وضع Firebase ======================= */
  var fb = { ready: false, auth: null, db: null };
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = function () { res(); }; s.onerror = function () { rej(new Error('مش قادر يحمّل ' + src)); };
      document.head.appendChild(s);
    });
  }
  async function fbInit() {
    if (fb.ready) return fb;
    var V = '10.12.2';
    await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-app-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-auth-compat.js');
    await loadScript('https://www.gstatic.com/firebasejs/' + V + '/firebase-firestore-compat.js');
    if (!window.firebase) throw new Error('مكتبة Firebase مش محمّلة');
    if (!window.firebase.apps || !window.firebase.apps.length) window.firebase.initializeApp(CFG);
    fb.auth = window.firebase.auth();
    fb.db = window.firebase.firestore();
    fb.ready = true;
    return fb;
  }
  function col(name) { return fb.db.collection(name); }
  function snapDocs(qs) { return qs.docs.map(function (d) { var o = d.data() || {}; o.id = d.id; return o; }); }

  /* ======================= الحالة والجلسة ======================= */
  var authCallback = null;
  var state = { user: null };
  var warning = null;

  function emit(user) { state.user = user; if (authCallback) authCallback(user); }

  async function init() {
    if (!configured) {
      demo.seed();
      emit(demo.session());
      return { mode: 'demo' };
    }
    try {
      await fbInit();
      fb.auth.onAuthStateChanged(async function (u) {
        if (!u) { emit(null); return; }
        var isAdmin = false;
        try {
          var s = await fb.db.collection('admins').doc(u.uid).get();
          isAdmin = s.exists && s.data().active === true;
        } catch (e) { isAdmin = false; }
        emit({ uid: u.uid, name: u.displayName || (u.email || '').split('@')[0], email: u.email, isAdmin: isAdmin });
      });
      return { mode: 'firebase' };
    } catch (e) {
      warning = 'تعذر تحميل Firebase (' + (e.message || 'خطأ') + ') — اشتغلنا وضع التجربة المحلي مؤقتاً.';
      configured = false;
      demo.seed();
      emit(demo.session());
      return { mode: 'demo', warning: warning };
    }
  }

  function onAuth(cb) { authCallback = cb; }

  async function signUp(name, email, password) {
    if (!configured) return demo.signUp(name, email, password);
    await fbInit();
    var cred = await fb.auth.createUserWithEmailAndPassword(email, password);
    try { await cred.user.updateProfile({ displayName: name }); } catch (e) {}
    try {
      await fb.db.collection('users').doc(cred.user.uid).set({ name: name, email: email, createdAt: Date.now() }, { merge: true });
    } catch (e) {}
    var isAdmin = false;
    try { var s = await fb.db.collection('admins').doc(cred.user.uid).get(); isAdmin = s.exists && s.data().active === true; } catch (e) {}
    return { uid: cred.user.uid, name: name, email: email, isAdmin: isAdmin };
  }

  async function signIn(email, password) {
    if (!configured) return demo.signIn(email, password);
    await fbInit();
    var cred = await fb.auth.signInWithEmailAndPassword(email, password);
    var isAdmin = false;
    try { var s = await fb.db.collection('admins').doc(cred.user.uid).get(); isAdmin = s.exists && s.data().active === true; } catch (e) {}
    return { uid: cred.user.uid, name: cred.user.displayName || (cred.user.email || '').split('@')[0], email: cred.user.email, isAdmin: isAdmin };
  }

  async function signOut() {
    if (!configured) { await demo.signOut(); emit(null); return; }
    await fbInit();
    await fb.auth.signOut();
    emit(null);
  }

  /* ======================= المحتوى ======================= */
  async function listSubjects() {
    if (!configured) return lsGet('subjects', []).slice().sort(sortByOrder);
    await fbInit();
    return snapDocs(await col('subjects').get()).sort(sortByOrder);
  }

  async function listLessons(subjectId) {
    if (!configured) return lsGet('lessons', []).filter(function (l) { return !subjectId || l.subjectId === subjectId; }).sort(sortByOrder);
    await fbInit();
    var qs = subjectId ? await col('lessons').where('subjectId', '==', subjectId).get() : await col('lessons').get();
    return snapDocs(qs).sort(sortByOrder);
  }

  async function getLesson(id) {
    if (!configured) return lsGet('lessons', []).filter(function (l) { return l.id === id; })[0] || null;
    await fbInit();
    var d = await col('lessons').doc(id).get();
    if (!d.exists) return null;
    var o = d.data(); o.id = d.id; return o;
  }

  async function listQuestions(filter) {
    filter = filter || {};
    if (!configured) {
      return lsGet('questions', []).filter(function (q) {
        if (filter.subjectId && q.subjectId !== filter.subjectId) return false;
        if (filter.lessonId && q.lessonId !== filter.lessonId) return false;
        return true;
      });
    }
    await fbInit();
    var ref = col('questions');
    var qs;
    if (filter.subjectId && filter.lessonId) qs = await ref.where('subjectId', '==', filter.subjectId).where('lessonId', '==', filter.lessonId).get();
    else if (filter.subjectId) qs = await ref.where('subjectId', '==', filter.subjectId).get();
    else if (filter.lessonId) qs = await ref.where('lessonId', '==', filter.lessonId).get();
    else qs = await ref.get();
    return snapDocs(qs);
  }

  async function getQuestionsByIds(ids) {
    ids = ids || [];
    if (!ids.length) return [];
    if (!configured) {
      var all = lsGet('questions', []);
      return ids.map(function (id) { return all.filter(function (q) { return q.id === id; })[0]; }).filter(Boolean);
    }
    await fbInit();
    var out = [];
    for (var i = 0; i < ids.length; i++) {
      var d = await col('questions').doc(ids[i]).get();
      if (d.exists) { var o = d.data(); o.id = d.id; out.push(o); }
    }
    return out;
  }

  async function listExams(subjectId) {
    if (!configured) return lsGet('exams', []).filter(function (e) { return !subjectId || e.subjectId === subjectId; });
    await fbInit();
    var qs = subjectId ? await col('exams').where('subjectId', '==', subjectId).get() : await col('exams').get();
    return snapDocs(qs);
  }

  async function getExam(id) {
    if (!configured) return lsGet('exams', []).filter(function (e) { return e.id === id; })[0] || null;
    await fbInit();
    var d = await col('exams').doc(id).get();
    if (!d.exists) return null;
    var o = d.data(); o.id = d.id; return o;
  }

  /* ======================= الإضافة (لوحة التحكم) ======================= */
  async function addSubject(data) {
    var doc = { title: data.title, order: data.order || (Date.now() % 100000), createdAt: Date.now() };
    if (data.icon) doc.icon = data.icon;
    if (data.blurb) doc.blurb = data.blurb;
    if (!configured) {
      var subjects = lsGet('subjects', []);
      doc.id = newId('subj'); doc.order = subjects.length + 1;
      subjects.push(doc); lsSet('subjects', subjects);
      return doc;
    }
    await fbInit();
    doc.order = data.order || ((await col('subjects').get()).size + 1);
    var ref = await col('subjects').add(doc);
    doc.id = ref.id; return doc;
  }

  async function addLesson(data) {
    var doc = {
      subjectId: data.subjectId, title: data.title,
      summary: data.summary || [], body: data.body || [],
      order: data.order || 0, createdAt: Date.now()
    };
    if (!configured) {
      var lessons = lsGet('lessons', []);
      doc.id = newId('les');
      doc.order = lessons.filter(function (l) { return l.subjectId === doc.subjectId; }).length + 1;
      lessons.push(doc); lsSet('lessons', lessons);
      return doc;
    }
    await fbInit();
    var existing = await col('lessons').where('subjectId', '==', doc.subjectId).get();
    doc.order = existing.size + 1;
    var ref = await col('lessons').add(doc);
    doc.id = ref.id; return doc;
  }

  async function addQuestion(data) {
    var doc = {
      subjectId: data.subjectId, lessonId: data.lessonId || '',
      type: data.type || 'mcq', text: data.text,
      options: data.options || [], answer: Number(data.answer) || 0,
      explanation: data.explanation || '', createdAt: Date.now()
    };
    if (!configured) {
      var qs = lsGet('questions', []);
      doc.id = newId('q'); qs.push(doc); lsSet('questions', qs);
      return doc;
    }
    await fbInit();
    var ref = await col('questions').add(doc);
    doc.id = ref.id; return doc;
  }

  async function addExam(data) {
    var doc = {
      subjectId: data.subjectId, title: data.title,
      questionIds: data.questionIds || [], minutes: Number(data.minutes) || 0, createdAt: Date.now()
    };
    if (!configured) {
      var ex = lsGet('exams', []);
      doc.id = newId('exam'); ex.push(doc); lsSet('exams', ex);
      return doc;
    }
    await fbInit();
    var ref = await col('exams').add(doc);
    doc.id = ref.id; return doc;
  }

  /* ======================= المحاولات (النتايج) ======================= */
  async function saveAttempt(data) {
    var user = state.user;
    if (!user) throw new Error('لازم تسجل دخول الأول.');
    var doc = {
      uid: user.uid, userName: user.name || '',
      examId: data.examId || '', examTitle: data.examTitle || '',
      subjectId: data.subjectId || '', score: data.score, total: data.total,
      answers: data.answers || [], createdAt: Date.now()
    };
    if (!configured) {
      var all = lsGet('attempts', []);
      doc.id = newId('att'); all.push(doc); lsSet('attempts', all);
      return doc;
    }
    await fbInit();
    var ref = await col('attempts').add(doc);
    doc.id = ref.id; return doc;
  }

  async function listAttempts() {
    var user = state.user;
    if (!user) return [];
    if (!configured) {
      return lsGet('attempts', []).filter(function (a) { return a.uid === user.uid; }).sort(function (a, b) { return b.createdAt - a.createdAt; });
    }
    await fbInit();
    var qs = await col('attempts').where('uid', '==', user.uid).get();
    return snapDocs(qs).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
  }

  /* ======================= عدّاد المساعد ======================= */
  async function getAskCount() {
    var user = state.user;
    if (!user) return 0;
    var key = user.uid + '_' + dayKey();
    if (!configured) {
      var logs = lsGet('askLogs', {});
      return logs[key] || 0;
    }
    await fbInit();
    var d = await col('askLogs').doc(key).get();
    return d.exists ? (d.data().count || 0) : 0;
  }

  async function bumpAskCount() {
    var user = state.user;
    if (!user) return 0;
    var key = user.uid + '_' + dayKey();
    if (!configured) {
      var logs = lsGet('askLogs', {});
      logs[key] = (logs[key] || 0) + 1;
      lsSet('askLogs', logs);
      return logs[key];
    }
    await fbInit();
    var ref = col('askLogs').doc(key);
    return fb.db.runTransaction(async function (tx) {
      var snap = await tx.get(ref);
      var count = snap.exists ? (snap.data().count || 0) : 0;
      tx.set(ref, { uid: user.uid, day: dayKey(), count: count + 1 }, { merge: true });
      return count + 1;
    });
  }

  /* ======================= استيراد المحتوى التجريبي ======================= */
  async function importDemoContent() {
    var d = window.DEMO_DATA || { subjects: [], lessons: [], questions: [], exams: [] };
    var smap = {}, lmap = {}, qmap = {};
    var i, j, k, m;
    for (i = 0; i < (d.subjects || []).length; i++) {
      var s = d.subjects[i];
      var ns = await addSubject({ title: s.title, order: s.order, icon: s.icon, blurb: s.blurb });
      smap[s.id] = ns.id;
    }
    for (j = 0; j < (d.lessons || []).length; j++) {
      var l = d.lessons[j];
      if (!smap[l.subjectId]) continue;
      var nl = await addLesson({ subjectId: smap[l.subjectId], title: l.title, summary: l.summary, body: l.body });
      lmap[l.id] = nl.id;
    }
    for (k = 0; k < (d.questions || []).length; k++) {
      var q = d.questions[k];
      if (!smap[q.subjectId]) continue;
      var nq = await addQuestion({
        subjectId: smap[q.subjectId], lessonId: lmap[q.lessonId] || '',
        type: q.type, text: q.text, options: q.options, answer: q.answer, explanation: q.explanation
      });
      qmap[q.id] = nq.id;
    }
    for (m = 0; m < (d.exams || []).length; m++) {
      var e = d.exams[m];
      if (!smap[e.subjectId]) continue;
      var ids = (e.questionIds || []).map(function (id) { return qmap[id]; }).filter(Boolean);
      if (!ids.length) continue;
      await addExam({ subjectId: smap[e.subjectId], title: e.title, questionIds: ids, minutes: e.minutes });
    }
    return { subjects: Object.keys(smap).length, lessons: Object.keys(lmap).length, questions: Object.keys(qmap).length };
  }

  return {
    get mode() { return configured ? 'firebase' : 'demo'; },
    get warning() { return warning; },
    get user() { return state.user; },
    init: init, onAuth: onAuth,
    signUp: signUp, signIn: signIn, signOut: signOut, friendlyError: friendly,
    resetDemoContent: demo.resetContent,
    listSubjects: listSubjects, listLessons: listLessons, getLesson: getLesson,
    listQuestions: listQuestions, getQuestionsByIds: getQuestionsByIds,
    listExams: listExams, getExam: getExam,
    addSubject: addSubject, addLesson: addLesson, addQuestion: addQuestion, addExam: addExam,
    saveAttempt: saveAttempt, listAttempts: listAttempts,
    importDemoContent: importDemoContent,
    getAskCount: getAskCount, bumpAskCount: bumpAskCount
  };
})();
