/* =========================================================================
   backend.js — طبقة البيانات لكوكب البكالوريا
   -------------------------------------------------------------------------
   وضعين:
   1) وضع تجربة (Demo): لو بيانات Firebase لسه PASTE_... → البيانات في
      localStorage على الجهاز. أول حساب يتعمل بيبقى أدمن، والباقي طلبة.
   2) وضع Firebase: Auth + Firestore (بعد ما تحط بيانات مشروعك).
   الهيكل: sections → subjects → lessons → questions / exams
   ========================================================================= */

window.Backend = (function () {
  var CFG = window.FIREBASE_CONFIG || {};
  var configured = !isPlaceholder(CFG.apiKey) && !isPlaceholder(CFG.projectId);

  function isPlaceholder(v) { return !v || /PASTE|YOUR_|REPLACE_/i.test(String(v)); }

  var LS = 'bacc.v2.';
  function lsGet(k, d) { try { var raw = localStorage.getItem(LS + k); return raw === null ? d : JSON.parse(raw); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch (e) {} }
  function newId(p) { return (p || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }
  function dayKey() { return new Date().toISOString().slice(0, 10); }
  function sortByOrder(a, b) { return (a.order || 0) - (b.order || 0); }

  async function hashPassword(pw) {
    if (window.crypto && window.crypto.subtle) {
      var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw + '|planet-bacc'));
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
    'auth/network-request-failed': 'مشكلة في الاتصال، جرّب تاني.',
    'auth/api-key-not-valid': 'بيانات Firebase مش مظبوطة. راجع القيم في firebase-config.js.',
    'auth/invalid-api-key': 'بيانات Firebase مش مظبوطة. راجع القيم في firebase-config.js.',
    'auth/configuration-not-found': 'مشروع Firebase مش متظبط: فعّل Email/Password في Authentication.',
    'auth/operation-not-allowed': 'تسجيل الدخول بالإيميل مش مفعّل. فعّله من Firebase → Authentication → Sign-in method.',
    'auth/unauthorized-domain': 'النطاق ده مش مسموح في Firebase. ضيفه في Authentication → Settings → Authorized domains.',
    'auth/internal-error': 'خطأ داخلي من Firebase، جرّب تاني.',
    'failed-precondition': 'قاعدة البيانات Firestore لسه ما اتعملتش في المشروع. اعملها من Firebase → Firestore Database → Create database.',
    'unavailable': 'مش قادر أوصل لـFirestore. راجع الاتصال بالنت وإعدادات المشروع.',
    'not-found': 'البيانات المطلوبة مش موجودة في Firestore.',
    'permission-denied': 'مش من صلاحياتك. راجع قواعد Firestore أو حسابك.'
  };
  function friendly(e) {
    var code = String((e && (e.code || e.message)) || '');
    if (AUTH_ERRORS[code]) return AUTH_ERRORS[code];
    var m = code.match(/^(auth\/[a-z0-9-]+)/i);
    if (m && AUTH_ERRORS[m[1]]) return AUTH_ERRORS[m[1]];
    if (/permission|insufficient/i.test(code)) return AUTH_ERRORS['permission-denied'];
    if (/does not exist|has not been used|firestore.*not.*(enabled|created)/i.test(code)) return AUTH_ERRORS['failed-precondition'];
    return (e && e.message) ? e.message : 'حصل خطأ غير متوقع.';
  }

  /* ======================= وضع التجربة ======================= */
  var demo = {
    seed: function () {
      if (lsGet('seeded')) return;
      var d = window.DEMO_DATA || { sections: [], subjects: [], lessons: [], questions: [], exams: [] };
      lsSet('sections', d.sections || []);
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
    signUp: async function (name, email, password, sectionId) {
      var users = demo.users();
      if (users.some(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); })) {
        throw new Error('الإيميل ده متسجل قبل كده، جرّب تدخل بيه.');
      }
      var user = {
        uid: newId('u'), name: name, email: email, sectionId: sectionId || '',
        isAdmin: users.length === 0, pass: await hashPassword(password), createdAt: Date.now()
      };
      users.push(user); lsSet('users', users);
      var session = { uid: user.uid, name: user.name, email: user.email, isAdmin: user.isAdmin, sectionId: user.sectionId };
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
      var session = { uid: found.uid, name: found.name, email: found.email, isAdmin: !!found.isAdmin, sectionId: found.sectionId || '' };
      lsSet('session', session);
      emit(session);
      return session;
    },
    signOut: async function () { localStorage.removeItem(LS + 'session'); },
    resetContent: function () {
      ['seeded', 'sections', 'subjects', 'lessons', 'questions', 'exams', 'attempts'].forEach(function (k) { localStorage.removeItem(LS + k); });
      demo.seed();
    }
  };

  /* ======================= وضع Firebase ======================= */
  var fb = { ready: false, auth: null, db: null };
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('مش قادر يحمّل ' + src)); };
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

  async function fbProfile(u) {
    var isAdmin = false, profile = {};
    try {
      var s = await fb.db.collection('admins').doc(u.uid).get();
      isAdmin = s.exists && s.data().active === true;
    } catch (e) {}
    try {
      var p = await fb.db.collection('users').doc(u.uid).get();
      if (p.exists) profile = p.data() || {};
    } catch (e) {}
    return {
      uid: u.uid,
      name: u.displayName || profile.name || (u.email || '').split('@')[0],
      email: u.email,
      isAdmin: isAdmin,
      sectionId: profile.sectionId || ''
    };
  }

  /* ======================= الحالة ======================= */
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
        emit(await fbProfile(u));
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

  async function signUp(name, email, password, sectionId) {
    if (!configured) return demo.signUp(name, email, password, sectionId);
    await fbInit();
    var cred = await fb.auth.createUserWithEmailAndPassword(email, password);
    try { await cred.user.updateProfile({ displayName: name }); } catch (e) {}
    try {
      await fb.db.collection('users').doc(cred.user.uid).set(
        { name: name, email: email, sectionId: sectionId || '', createdAt: Date.now() }, { merge: true }
      );
    } catch (e) {}
    return fbProfile(cred.user);
  }

  async function signIn(email, password) {
    if (!configured) return demo.signIn(email, password);
    await fbInit();
    var cred = await fb.auth.signInWithEmailAndPassword(email, password);
    return fbProfile(cred.user);
  }

  async function signOut() {
    if (!configured) { await demo.signOut(); emit(null); return; }
    await fbInit();
    await fb.auth.signOut();
    emit(null);
  }

  // إنشاء حساب أدمن للتجربة (وضع التجربة بس)
  async function createDemoAdmin(name, email, password) {
    if (configured) throw new Error('في وضع Firebase الأدمن بيتضاف من Firebase Console (خطواتها في README).');
    var users = demo.users();
    if (users.some(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); })) {
      throw new Error('الإيميل ده متسجل قبل كده.');
    }
    var user = {
      uid: newId('u'), name: name, email: email, sectionId: '', isAdmin: true,
      pass: await hashPassword(password), createdAt: Date.now()
    };
    users.push(user); lsSet('users', users);
    var session = { uid: user.uid, name: user.name, email: user.email, isAdmin: true, sectionId: '' };
    lsSet('session', session);
    emit(session);
    return session;
  }

  /* ======================= المحتوى ======================= */
  async function listSections() {
    if (!configured) return lsGet('sections', []).slice().sort(sortByOrder);
    await fbInit();
    return snapDocs(await col('sections').get()).sort(sortByOrder);
  }

  async function addSection(data) {
    var doc = { title: data.title, blurb: data.blurb || '', icon: data.icon || 'book', accent: data.accent || '#5ad2ff', createdAt: Date.now() };
    if (!configured) {
      var list = lsGet('sections', []);
      doc.id = newId('sec'); doc.order = list.length + 1;
      list.push(doc); lsSet('sections', list);
      return doc;
    }
    await fbInit();
    doc.order = (await col('sections').get()).size + 1;
    var ref = await col('sections').add(doc);
    doc.id = ref.id;
    return doc;
  }

  async function listSubjects(sectionId) {
    var all;
    if (!configured) {
      all = lsGet('subjects', []).slice();
    } else {
      await fbInit();
      all = snapDocs(await col('subjects').get());
    }
    all.sort(sortByOrder);
    if (!sectionId) return all;
    return all.filter(function (s) { return s.sectionId === sectionId || s.sectionId === 'all'; });
  }

  async function getSubject(id) {
    if (!configured) return lsGet('subjects', []).filter(function (s) { return s.id === id; })[0] || null;
    await fbInit();
    var d = await col('subjects').doc(id).get();
    if (!d.exists) return null;
    var o = d.data(); o.id = d.id; return o;
  }

  async function addSubject(data) {
    var doc = {
      title: data.title, sectionId: data.sectionId || 'all',
      icon: data.icon || 'book', blurb: data.blurb || '', createdAt: Date.now()
    };
    if (!configured) {
      var list = lsGet('subjects', []);
      doc.id = newId('subj'); doc.order = list.length + 1;
      list.push(doc); lsSet('subjects', list);
      return doc;
    }
    await fbInit();
    doc.order = (await col('subjects').get()).size + 1;
    var ref = await col('subjects').add(doc);
    doc.id = ref.id;
    return doc;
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

  async function addLesson(data) {
    var doc = {
      subjectId: data.subjectId, title: data.title,
      summary: data.summary || [], body: data.body || [], createdAt: Date.now()
    };
    if (!configured) {
      var list = lsGet('lessons', []);
      doc.id = newId('les');
      doc.order = list.filter(function (l) { return l.subjectId === doc.subjectId; }).length + 1;
      list.push(doc); lsSet('lessons', list);
      return doc;
    }
    await fbInit();
    doc.order = (await col('lessons').where('subjectId', '==', doc.subjectId).get()).size + 1;
    var ref = await col('lessons').add(doc);
    doc.id = ref.id;
    return doc;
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

  async function addQuestion(data) {
    var doc = {
      subjectId: data.subjectId, lessonId: data.lessonId || '',
      type: data.type || 'mcq', text: data.text, options: data.options || [],
      answer: Number(data.answer) || 0, explanation: data.explanation || '', createdAt: Date.now()
    };
    if (!configured) {
      var list = lsGet('questions', []);
      doc.id = newId('q'); list.push(doc); lsSet('questions', list);
      return doc;
    }
    await fbInit();
    var ref = await col('questions').add(doc);
    doc.id = ref.id;
    return doc;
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

  async function addExam(data) {
    var doc = {
      subjectId: data.subjectId, title: data.title,
      questionIds: data.questionIds || [], minutes: Number(data.minutes) || 0, createdAt: Date.now()
    };
    if (!configured) {
      var list = lsGet('exams', []);
      doc.id = newId('exam'); list.push(doc); lsSet('exams', list);
      return doc;
    }
    await fbInit();
    var ref = await col('exams').add(doc);
    doc.id = ref.id;
    return doc;
  }

  /* ======================= النتايج ======================= */
  async function saveAttempt(data) {
    var user = state.user;
    if (!user) throw new Error('لازم تسجل دخول الأول.');
    var doc = {
      uid: user.uid, userName: user.name || '',
      examId: data.examId || '', examTitle: data.examTitle || '', subjectId: data.subjectId || '',
      score: data.score, total: data.total, answers: data.answers || [], createdAt: Date.now()
    };
    if (!configured) {
      var list = lsGet('attempts', []);
      doc.id = newId('att'); list.push(doc); lsSet('attempts', list);
      return doc;
    }
    await fbInit();
    var ref = await col('attempts').add(doc);
    doc.id = ref.id;
    return doc;
  }

  async function listAttempts() {
    var user = state.user;
    if (!user) return [];
    if (!configured) {
      return lsGet('attempts', []).filter(function (a) { return a.uid === user.uid; })
        .sort(function (a, b) { return b.createdAt - a.createdAt; });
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
    if (!configured) return lsGet('askLogs', {})[key] || 0;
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

  /* ======================= الإعدادات والصور ======================= */
  async function getSettings() {
    if (!configured) return lsGet('settings', {});
    await fbInit();
    var d = await col('settings').doc('app').get();
    return d.exists ? (d.data() || {}) : {};
  }

  async function setSetting(key, value) {
    if (!configured) {
      var st = lsGet('settings', {});
      st[key] = value;
      lsSet('settings', st);
      return st;
    }
    await fbInit();
    var patch = {};
    patch[key] = value;
    await col('settings').doc('app').set(patch, { merge: true });
    return patch;
  }

  async function setImage(kind, id, url) {
    if (['sections', 'subjects', 'lessons'].indexOf(kind) < 0) throw new Error('نوع غير معروف.');
    if (!configured) {
      var list = lsGet(kind, []);
      var found = list.filter(function (x) { return x.id === id; })[0];
      if (!found) throw new Error('العنصر مش موجود.');
      found.image = url;
      lsSet(kind, list);
      return found;
    }
    await fbInit();
    await col(kind).doc(id).set({ image: url }, { merge: true });
    return { id: id, image: url };
  }

  /* ======================= استيراد المحتوى التجريبي ======================= */
  async function importDemoContent() {
    var d = window.DEMO_DATA || {};
    var secmap = {}, smap = {}, lmap = {}, qmap = {};
    var i, j, k, m;
    for (i = 0; i < (d.sections || []).length; i++) {
      var sec = d.sections[i];
      var ns = await addSection({ title: sec.title, blurb: sec.blurb, icon: sec.icon, accent: sec.accent });
      secmap[sec.id] = ns.id;
    }
    for (i = 0; i < (d.subjects || []).length; i++) {
      var s = d.subjects[i];
      var sectionId = s.sectionId === 'all' ? 'all' : (secmap[s.sectionId] || 'all');
      var nsub = await addSubject({ title: s.title, sectionId: sectionId, icon: s.icon, blurb: s.blurb });
      smap[s.id] = nsub.id;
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
    return { sections: Object.keys(secmap).length, subjects: Object.keys(smap).length, lessons: Object.keys(lmap).length, questions: Object.keys(qmap).length };
  }

  return {
    get mode() { return configured ? 'firebase' : 'demo'; },
    get warning() { return warning; },
    get user() { return state.user; },
    init: init, onAuth: onAuth,
    signUp: signUp, signIn: signIn, signOut: signOut,
    createDemoAdmin: createDemoAdmin,
    friendlyError: friendly,
    resetDemoContent: demo.resetContent,
    listSections: listSections, addSection: addSection,
    listSubjects: listSubjects, getSubject: getSubject, addSubject: addSubject,
    listLessons: listLessons, getLesson: getLesson, addLesson: addLesson,
    listQuestions: listQuestions, getQuestionsByIds: getQuestionsByIds, addQuestion: addQuestion,
    listExams: listExams, getExam: getExam, addExam: addExam,
    saveAttempt: saveAttempt, listAttempts: listAttempts,
    getAskCount: getAskCount, bumpAskCount: bumpAskCount,
    importDemoContent: importDemoContent,
    getSettings: getSettings, setSetting: setSetting, setImage: setImage
  };
})();
