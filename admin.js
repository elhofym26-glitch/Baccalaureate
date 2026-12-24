import { firebaseConfig, isConfigured, cloudinary } from "./config.js";
import { SECTIONS, SPEC, SEC_NAMES as SECN } from "./data.js";

const $ = s => document.querySelector(s);
const note = (el, t, k="") => { el.textContent = t; el.className = "note " + k; };
const SDK = "https://www.gstatic.com/firebasejs/10.12.0/";
let A, FS, auth, db, me, lessons = [];

async function boot(){
  if (!isConfigured()) { note($("#loginNote"), "إعدادات Firebase ناقصة في js/config.js", "err"); return; }
  const [appM, authM, fsM] = await Promise.all([
    import(SDK+"firebase-app.js"), import(SDK+"firebase-auth.js"), import(SDK+"firebase-firestore.js")
  ]);
  A = authM; FS = fsM;
  const app = appM.initializeApp(firebaseConfig);
  auth = A.getAuth(app); db = FS.getFirestore(app);
  A.onAuthStateChanged(auth, async u => {
    me = u || null;
    if (!u) { $("#app").classList.add("hide"); $("#loginCard").classList.remove("hide"); return; }
    let ok = false;
    try { const s = await FS.getDoc(FS.doc(db,"admins",u.uid)); ok = s.exists() && s.data().active === true; } catch {}
    if (!ok) { note($("#loginNote"), "الحساب ده مش أدمن. ضيف الـ UID بتاعه في Firebase → Firestore → admins بالشكل: { role: \"owner\", active: true }", "err"); await A.signOut(auth); return; }
    $("#who").textContent = u.email; $("#loginCard").classList.add("hide"); $("#app").classList.remove("hide");
    fillSelects(); await loadLessons(); fillLessonSelect(); loadStats();
  });
  $("#loginBtn").onclick = async () => {
    note($("#loginNote"), "");
    try { await A.signInWithEmailAndPassword(auth, $("#email").value.trim(), $("#pass").value); }
    catch (e) { note($("#loginNote"), "بيانات الدخول غلط أو الحساب مش موجود.", "err"); }
  };
  $("#logoutBtn").onclick = () => A.signOut(auth);
  $$(".tab").forEach(t => t.onclick = () => {
    $$(".tab").forEach(x=>x.classList.toggle("on", x===t));
    ["lesson","quiz","list","students","comments","imp"].forEach(k => $("#tab-"+k).classList.toggle("hide", k !== t.dataset.tab));
    if (t.dataset.tab === "students") loadStudents();
    if (t.dataset.tab === "comments") loadComments();
  });
  $("#lSection").onchange = fillSubjects;
  $("#saveLesson").onclick = saveLesson;
  $("#addQ").onclick = () => addQuestion();
  $("#saveQ").onclick = saveQuiz;
  $("#impBtn").onclick = importOld;
}
function $$(s){ return [...document.querySelectorAll(s)]; }

function fillSelects(){
  $("#lSection").innerHTML = SECTIONS.map(s=>`<option value="${s.k}">${s.n}</option>`).join("");
  fillSubjects();
}
function fillSubjects(){
  const sec = $("#lSection").value || "eng";
  $("#lSubject").innerHTML = (SPEC[sec]||[]).map(x=>`<option value="${x.n}">${x.n}</option>`).join("");
}

/* ---------- كلاوديناري ---------- */
function upload(file, onPct){
  return new Promise((res, rej) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", cloudinary.preset);
    if (cloudinary.folder) fd.append("folder", cloudinary.folder);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudinary.cloud}/auto/upload`);
    xhr.upload.onprogress = e => { if (e.lengthComputable) onPct(Math.round(e.loaded/e.total*100)); };
    xhr.onload = () => { try { const j = JSON.parse(xhr.responseText); j.secure_url ? res(j) : rej(new Error(j.error?.message||"فشل الرفع")); } catch(e){ rej(e); } };
    xhr.onerror = () => rej(new Error("الشبكة قطعت أثناء الرفع"));
    xhr.send(fd);
  });
}

/* ---------- الدروس ---------- */
async function loadLessons(){
  try {
    const snap = await FS.getDocs(FS.query(FS.collection(db,"lessons"), FS.orderBy("createdAt","desc"), FS.limit(100)));
    lessons = snap.docs.map(d => ({ id:d.id, ...d.data() }));
    drawList();
  } catch (e) { $("#listBox").innerHTML = `<p class="note err">${e.message}</p>`; }
}
function drawList(){
  const box = $("#listBox");
  if (!lessons.length) { box.innerHTML = `<p class="note">مفيش دروس لسه. انشر أول درس من «درس جديد».</p>`; return; }
  box.innerHTML = lessons.map(l=>`<div class="item">
    <span class="badge ${l.published?"on":""}">${l.published?"منشور":"مخفي"}</span>
    <span class="t">${l.title}</span>
    <button class="mini" data-toggle="${l.id}">${l.published?"إخفاء":"نشر"}</button>
    <button class="mini" data-del="${l.id}" style="color:#FF8AA0">حذف</button></div>`).join("");
  box.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=async()=>{
    const l = lessons.find(x=>x.id===b.dataset.toggle);
    await FS.updateDoc(FS.doc(db,"lessons",l.id), {published: !l.published});
    await loadLessons(); fillLessonSelect();
  });
  box.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{
    if (!confirm("حذف الدرس نهائيًا؟")) return;
    await FS.deleteDoc(FS.doc(db,"lessons",b.dataset.del));
    await FS.deleteDoc(FS.doc(db,"quizzes",b.dataset.del)).catch(()=>{});
    await loadLessons(); fillLessonSelect();
  });
}
function fillLessonSelect(){
  $("#qLesson").innerHTML = lessons.map(l=>`<option value="${l.id}">${l.title}</option>`).join("") || `<option value="">انشر درس الأول</option>`;
}

async function saveLesson(){
  const btn = $("#saveLesson"), pr = $("#lProg"), bar = pr.querySelector("i");
  note($("#lNote"), "");
  const title = $("#lTitle").value.trim(), body = $("#lBody").value.trim();
  if (!title) return note($("#lNote"), "اكتب عنوان الدرس.", "err");
  if (!body) return note($("#lNote"), "اكتب الشرح.", "err");
  btn.disabled = true;
  try {
    let url = $("#lUrl").value.trim(), poster = "";
    const vf = $("#lVideo").files[0], pf = $("#lPoster").files[0];
    if (vf){ pr.classList.add("on"); note($("#lNote"), "بيرفع الفيديو…"); const r = await upload(vf, p=>bar.style.width=p+"%"); url = r.secure_url; }
    if (pf){ pr.classList.add("on"); note($("#lNote"), "بيرفع الصورة…"); const r = await upload(pf, p=>bar.style.width=p+"%"); poster = r.secure_url; }
    pr.classList.remove("on"); bar.style.width = "0";
    const type = $("#lType").value;
    await FS.addDoc(FS.collection(db,"lessons"), {
      title, body, section: $("#lSection").value, subject: $("#lSubject").value,
      type: vf || (type==="video" && url) ? "video" : "slide",
      url: url || "", poster, duration: $("#lDur").value.trim(),
      teacher: "BAK BOK", handle: "@bakbok",
      published: $("#lPub").checked, likes:0, saves:0, commentsCount:0,
      order: Date.now(), createdAt: FS.serverTimestamp()
    });
    note($("#lNote"), "اتحفظ ✓ الدرس بقى في الفيد.", "ok");
    $("#lTitle").value = ""; $("#lBody").value = ""; $("#lDur").value = ""; $("#lVideo").value = ""; $("#lPoster").value = ""; $("#lUrl").value = "";
    await loadLessons(); fillLessonSelect();
  } catch (e) { note($("#lNote"), "فشل: " + e.message, "err"); }
  finally { btn.disabled = false; }
}

/* ---------- الامتحان ---------- */
function addQuestion(q){
  const box = $("#qBox"), n = box.children.length + 1;
  const d = document.createElement("div");
  d.className = "q";
  d.innerHTML = `<div class="qn">سؤال ${n}</div>
    <label class="f"><span>السؤال</span><input class="qq" placeholder="نص السؤال"></label>
    ${[0,1,2,3].map(i=>`<label class="f"><span>اختيار ${"أبجد"[i]}</span><input class="qo" placeholder="الاختيار ${i+1}"></label>`).join("")}
    <div class="row"><label class="f"><span>الصح رقم</span><select class="qa"><option value="0">أ</option><option value="1">ب</option><option value="2">ج</option><option value="3">د</option></select></label></div>
    <label class="f"><span>ليه الإجابة دي صح</span><input class="qw" placeholder="شرح قصير"></label>`;
  box.appendChild(d);
  if (q){ d.querySelector(".qq").value = q.q||""; q.o.forEach((o,i)=>d.querySelectorAll(".qo")[i].value=o); d.querySelector(".qa").value = q.a; d.querySelector(".qw").value = q.why||""; }
}
async function loadQuiz(id){
  $("#qBox").innerHTML = "";
  try { const s = await FS.getDoc(FS.doc(db,"quizzes",id)); if (s.exists()) (s.data().questions||[]).forEach(addQuestion); } catch {}
  if (!$("#qBox").children.length) addQuestion();
}
async function saveQuiz(){
  const id = $("#qLesson").value; if (!id) return note($("#qNote"), "مفيش درس.", "err");
  const qs = [...$("#qBox").children].map(c=>({
    q: c.querySelector(".qq").value.trim(),
    o: [...c.querySelectorAll(".qo")].map(i=>i.value.trim()),
    a: +c.querySelector(".qa").value,
    why: c.querySelector(".qw").value.trim()
  })).filter(x=>x.q && x.o.filter(Boolean).length>=2);
  if (!qs.length) return note($("#qNote"), "ضيف سؤال واحد على الأقل.", "err");
  try { await FS.setDoc(FS.doc(db,"quizzes",id), {questions: qs, at: FS.serverTimestamp()}); note($("#qNote"), "الأسئلة اتحفظت ✓", "ok"); }
  catch (e) { note($("#qNote"), "فشل: " + e.message, "err"); }
}
$("#qLesson").addEventListener("change", e => { if (e.target.value) loadQuiz(e.target.value); });

/* ---------- استيراد ---------- */
async function importOld(){
  note($("#impNote"), "بيقرا المحاضرات القديمة…");
  try {
    const snap = await FS.getDocs(FS.query(FS.collection(db,"lectures"), FS.where("published","==",true)));
    let n = 0;
    for (const d of snap.docs){
      const l = d.data();
      if (l.kind === "video") continue;
      let url = "", body = l.description || "";
      try { const c = await FS.getDoc(FS.doc(db,"lectureContent",d.id)); if (c.exists()) { url = c.data().url || ""; body = c.data().body || body; } } catch {}
      await FS.addDoc(FS.collection(db,"lessons"), {
        title: l.title || "درس", body: body || "—",
        section: l.grade || "eng", subject: "", type: url ? "video" : "slide",
        url, poster: "", duration: "", teacher: "BAK BOK", handle: "@bakbok",
        published: true, likes:0, saves:0, commentsCount:0, order: Date.now() - n, createdAt: FS.serverTimestamp()
      });
      n++;
    }
    note($("#impNote"), `اتنقل ${n} درس ✓`, "ok");
    await loadLessons(); fillLessonSelect();
  } catch (e) { note($("#impNote"), "فشل الاستيراد: " + e.message, "err"); }
}


/* ---------- إحصائيات ---------- */
async function count(coll){
  try { const c = await FS.getCountFromServer(FS.collection(db, coll)); return c.data().count; } catch { return "–"; }
}
async function loadStats(){
  const [students, lessonsN, commentsN] = await Promise.all([count("users"), count("lessons"), count("comments")]);
  $("#stStudents").textContent = students;
  $("#stLessons").textContent = lessonsN;
  $("#stComments").textContent = commentsN;
  let attempts = "–";
  try {
    const snap = await FS.getDocs(FS.query(FS.collectionGroup(db,"attempts"), FS.limit(300)));
    attempts = snap.size;
  } catch { attempts = "–"; }
  $("#stAttempts").textContent = attempts;
}

/* ---------- الطلبة ---------- */
async function loadStudents(){
  const box = $("#studentsBox");
  box.innerHTML = `<p class="note">جاري التحميل…</p>`;
  try {
    const snap = await FS.getDocs(FS.query(FS.collection(db,"users"), FS.orderBy("points","desc"), FS.limit(100)));
    if (snap.empty) { box.innerHTML = `<p class="note">مفيش طلبة مسجلين لسه.</p>`; return; }
    box.innerHTML = snap.docs.map(d => {
      const u = d.data();
      return `<div class="item"><span class="t">${u.name || u.email || "طالب"}</span>
        <span class="badge">${(SECN[u.section] || "")}</span>
        <span class="badge on">${u.points || 0} نقطة</span></div>`;
    }).join("");
  } catch (e) { box.innerHTML = `<p class="note err">${e.message}</p>`; }
}

/* ---------- التعليقات ---------- */
async function loadComments(){
  const box = $("#commentsBox");
  box.innerHTML = `<p class="note">جاري التحميل…</p>`;
  try {
    const snap = await FS.getDocs(FS.query(FS.collection(db,"comments"), FS.orderBy("at","desc"), FS.limit(40)));
    if (snap.empty) { box.innerHTML = `<p class="note">مفيش تعليقات لسه.</p>`; return; }
    box.innerHTML = snap.docs.map(d => {
      const c = d.data();
      return `<div class="item" style="align-items:flex-start;flex-direction:column;gap:4px">
        <div style="display:flex;gap:8px;width:100%;align-items:center">
          <span class="badge">${c.name || "طالب"}</span>
          <span class="t" style="font-weight:400;font-size:12px;color:var(--muted)">${c.lessonTitle || ""}</span>
          <button class="mini" data-delc="${d.id}" style="color:#FF8AA0">حذف</button>
        </div>
        <div style="font-size:13px;line-height:1.7">${c.text || ""}</div></div>`;
    }).join("");
    box.querySelectorAll("[data-delc]").forEach(b => b.onclick = async () => {
      if (!confirm("حذف التعليق؟")) return;
      const id = b.dataset.delc;
      try {
        const c = (await FS.getDoc(FS.doc(db,"comments",id))).data();
        await FS.deleteDoc(FS.doc(db,"comments",id));
        if (c && c.lessonId) await FS.deleteDoc(FS.doc(db,"lessons",c.lessonId,"comments",id)).catch(()=>{});
        loadComments(); loadStats();
      } catch (e) { alert(e.message); }
    });
  } catch (e) { box.innerHTML = `<p class="note err">${e.message}</p>`; }
}

boot();
