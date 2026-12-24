// ===========================================================================
// BAK BOK — السوشيال: ستوري ٢٤ ساعة · كاميرا من جوه التطبيق · جروبات وشات
// ===========================================================================
// • بيشتغل على Firebase لو الطالب مسجل دخول (مجموعات stories / groups).
// • ولو مفيش حساب (أو فتحت التطبيق بـ ?preview=1) بيشتغل على نسخة محلية في
//   المتصفح فيها بيانات تجريبية — عشان تشوف الشكل وتجرّب من غير ما تعمل حساب.
// ===========================================================================
import { cloudinary } from "./config.js";

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const DAY = 864e5;
const PREVIEW = new URLSearchParams(location.search).has("preview");
const DEMO_ME = { uid: "preview_student", name: "محمد" };

let CTX = { F: () => null, db: () => null, me: () => null, toast: () => {}, openSheet: () => {}, closeSheets: () => {}, openAuth: () => {} };
const F = () => CTX.F();
const DB = () => CTX.db();
const me = () => CTX.me() || (PREVIEW ? DEMO_ME : null);
// اسم الطالب: من مستند users في فايربيز، وإلا أول جزء من بريده
const myName = () => {
  const n = (CTX.name && CTX.name()) || "";
  if (n) return n;
  return PREVIEW ? DEMO_ME.name : "طالب";
};
const live = () => !PREVIEW && !!F() && !!DB() && !!CTX.me();

const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = u => /^(https?:\/\/|data:image\/|assets\/)/i.test(String(u || "")) ? String(u).replace(/['"\\()]/g, "") : "";
const icon = (id, w = 22) => `<svg width="${w}" height="${w}"><use href="#${id}"/></svg>`;

function ago(ms){
  const d = Date.now() - ms;
  if (d < 60e3) return "دلوقتي";
  if (d < 3600e3) return "قبل " + Math.round(d/60e3) + " د";
  if (d < DAY) return "قبل " + Math.round(d/3600e3) + " س";
  return "امبارح";
}
const clock = ms => {
  try { return new Date(ms).toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }); }
  catch { return ""; }
};

/* ======================= التخزين المحلي (ديمو / معاينة) ======================= */
const LKEY = "bakbok_social_v2";
function seed(){
  const now = Date.now(), h = 3600e3;
  const d = {
    stories: [
      { id: "s_salma", uid: "u_salma", name: "سلمى", photo: "", text: "امتحان العربي بكرة، ادعوا لي 🤲", color: "linear-gradient(145deg,#C9FF3D,#7CE01B)", at: now - 40*60e3 },
      { id: "s_maryam", uid: "u_maryam", name: "مريم", photo: "assets/book.webp", text: "خلصت باب النحو كامل النهاردة 📚", at: now - 2*h },
      { id: "s_youssef", uid: "u_youssef", name: "يوسف", photo: "assets/code.webp", text: "٣ ساعات برمجة ومش فاهم الحلقة while 😭", at: now - 5*h }
    ],
    groups: [
      { id: "g_eng", name: "جروب الإنجليزي", owner: "u_maryam", members: ["u_maryam","u_ahmed"], lastText: "الامتحان في الـ ٣ وحدات", lastAt: now - 30*60e3 },
      { id: "g_bak", name: "جروب تانية بكالوريا", owner: "u_youssef", members: ["u_youssef","u_maryam","u_ahmed","u_salma"], lastText: "أنا لسه في الإعراب 😭", lastAt: now - 12*60e3 }
    ],
    msgs: {
      g_bak: [
        { id: "m1", uid: "u_youssef", who: "يوسف", text: "حد حل سؤال النهاية اللي في درس الرياضة؟", at: now - 55*60e3 },
        { id: "m2", uid: "u_maryam", who: "مريم", text: "أيوه، بس فكّك البسط الأول وبعدها التعويض بيطلع ٤", at: now - 52*60e3 },
        { id: "m3", uid: "u_ahmed", who: "أحمد", sticker: "📚", at: now - 40*60e3 },
        { id: "m4", uid: "u_salma", who: "سلمى", text: "أنا لسه في الإعراب 😭", at: now - 12*60e3 }
      ],
      g_eng: [
        { id: "m5", uid: "u_maryam", who: "مريم", text: "الامتحان في الـ ٣ وحدات", at: now - 30*60e3 }
      ]
    },
    views: {}, viewed: []
  };
  if (PREVIEW){
    d.groups.find(g => g.id === "g_bak").members.push(DEMO_ME.uid);
    d.stories.unshift({ id: "s_me", uid: DEMO_ME.uid, name: DEMO_ME.name, photo: "assets/hero.webp", text: "بدأت مراجعة الفيزياء 💪", at: now - 25*60e3 });
    d.views["s_me"] = [
      { name: "مريم", at: now - 20*60e3 }, { name: "يوسف", at: now - 18*60e3 }, { name: "أحمد", at: now - 9*60e3 }
    ];
  }
  return d;
}
function ldb(){
  let d = null;
  try { d = JSON.parse(localStorage.getItem(LKEY) || "null"); } catch { d = null; }
  if (!d || !d.stories){ d = seed(); lsave(d); }
  return d;
}
function lsave(d){ try { localStorage.setItem(LKEY, JSON.stringify(d)); } catch (e) { console.warn("local full", e); } }
const lviews = id => (ldb().views || {})[id] || [];

/* ======================= طبقة البيانات ======================= */
const Store = {
  async stories(){
    if (!live()){
      const now = Date.now();
      return ldb().stories.filter(s => s.at + DAY > now).sort((a, b) => b.at - a.at);
    }
    try {
      const snap = await F().getDocs(F().query(F().collection(DB(), "stories"), F().orderBy("ms", "desc"), F().limit(60)));
      const now = Date.now();
      return snap.docs.map(d => {
        const x = d.data() || {};
        const ms = typeof x.ms === "number" ? x.ms : now;
        return { id: d.id, uid: x.uid || "", name: x.name || "طالب", photo: x.photo || "", text: x.text || "", color: x.color || "", at: ms };
      }).filter(s => s.at + DAY > now);
    } catch (e) { console.warn("stories", e); return []; }
  },

  async addStory(s){
    const u = me(); if (!u) throw new Error("no_user");
    if (!live()){
      const d = ldb();
      d.stories.push({ id: "ls_" + Date.now(), uid: u.uid, name: myName(), photo: s.photo || "", text: s.text || "", color: s.color || "", at: Date.now() });
      lsave(d); return "ls_ok";
    }
    const ref = F().doc(F().collection(DB(), "stories"));
    await F().setDoc(ref, {
      uid: u.uid, name: myName(), photo: s.photo || "", text: (s.text || "").slice(0, 140),
      color: s.color || "", ms: Date.now(), at: F().serverTimestamp(),
      expiresAt: F().Timestamp.fromMillis(Date.now() + DAY)
    });
    return ref.id;
  },

  async delStory(id){
    if (!live()){ const d = ldb(); d.stories = d.stories.filter(s => s.id !== id); lsave(d); return; }
    try { await F().deleteDoc(F().doc(DB(), "stories", id)); } catch (e) { console.warn(e); }
  },

  async markView(id){
    const u = me(); if (!u) return;
    if (!live()){ const d = ldb(); d.viewed = [...new Set([...(d.viewed || []), id])]; lsave(d); return; }
    try { await F().setDoc(F().doc(DB(), "stories", id, "views", u.uid), { name: myName(), at: F().serverTimestamp() }); } catch (e) { console.warn(e); }
  },
  viewedSet(){ try { return new Set(ldb().viewed || []); } catch { return new Set(); } },

  async viewers(id){
    if (!live()) return lviews(id).map(v => v.name);
    try {
      const snap = await F().getDocs(F().collection(DB(), "stories", id, "views"));
      return snap.docs.map(d => (d.data() || {}).name || "طالب");
    } catch (e) { console.warn(e); return []; }
  },

  async groups(){
    if (!live()){
      return ldb().groups.map(g => ({ ...g })).sort((a, b) => (b.lastAt || 0) - (a.lastAt || 0));
    }
    try {
      const snap = await F().getDocs(F().query(F().collection(DB(), "groups"), F().orderBy("lastAt", "desc"), F().limit(40)));
      return snap.docs.map(d => {
        const x = d.data() || {};
        return { id: d.id, name: x.name || "جروب", owner: x.owner || "", members: x.members || [], lastText: x.lastText || "", lastAt: (x.lastAt && x.lastAt.toMillis) ? x.lastAt.toMillis() : 0 };
      });
    } catch (e) { console.warn("groups", e); return []; }
  },

  async createGroup(name){
    const u = me(); if (!u) throw new Error("no_user");
    if (!live()){
      const d = ldb(); const id = "lg_" + Date.now();
      d.groups.unshift({ id, name, owner: u.uid, members: [u.uid], lastText: "", lastAt: Date.now() });
      d.msgs[id] = []; lsave(d); return id;
    }
    const ref = await F().addDoc(F().collection(DB(), "groups"), {
      name, owner: u.uid, ownerName: myName(), members: [u.uid],
      lastText: "", lastAt: F().serverTimestamp(), createdAt: F().serverTimestamp()
    });
    return ref.id;
  },

  async joinGroup(id){
    const u = me(); if (!u) throw new Error("no_user");
    if (!live()){
      const d = ldb(); const g = d.groups.find(x => x.id === id);
      if (g && !g.members.includes(u.uid)){ g.members.push(u.uid); lsave(d); }
      return;
    }
    await F().updateDoc(F().doc(DB(), "groups", id), { members: F().arrayUnion(u.uid) });
  },

  async send(gid, m){
    const u = me(); if (!u) throw new Error("no_user");
    const text = (m.text || "").slice(0, 500), sticker = m.sticker || "";
    if (!live()){
      const d = ldb(); d.msgs[gid] = d.msgs[gid] || [];
      d.msgs[gid].push({ id: "lm_" + Date.now(), uid: u.uid, who: myName(), text, sticker, at: Date.now() });
      const g = d.groups.find(x => x.id === gid);
      if (g){ g.lastText = text || "استيكر"; g.lastAt = Date.now(); }
      lsave(d); return;
    }
    const ref = await F().addDoc(F().collection(DB(), "groups", gid, "messages"), {
      uid: u.uid, who: myName(), text, sticker, ms: Date.now(), at: F().serverTimestamp()
    });
    await F().updateDoc(F().doc(DB(), "groups", gid), {
      lastText: text || "استيكر", lastAt: F().serverTimestamp(), lastUid: u.uid
    });
    return ref.id;
  },

  watchMsgs(gid, cb){
    if (!live()){
      const d = ldb();
      cb((d.msgs[gid] || []).slice());
      return () => {};
    }
    try {
      return F().onSnapshot(F().query(F().collection(DB(), "groups", gid, "messages"), F().orderBy("ms", "desc"), F().limit(80)),
        snap => cb(snap.docs.map(x => {
          const v = x.data() || {};
          return { id: x.id, uid: v.uid || "", who: v.who || "طالب", text: v.text || "", sticker: v.sticker || "", at: typeof v.ms === "number" ? v.ms : Date.now() };
        }).reverse()),
        err => { console.warn("msgs", err); });
    } catch (e) { console.warn(e); return () => {}; }
  }
};

/* ======================= رفع الصور ======================= */
function shrink(dataUrl, max, q){
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const r = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", q || .78));
    };
    img.onerror = () => res(dataUrl);
    img.src = dataUrl;
  });
}
async function uploadPhoto(dataUrl){
  if (!live()) return await shrink(dataUrl, 760, .72);      // معاينة: الصورة تتخزن على الجهاز بس
  const fd = new FormData();
  fd.append("file", dataUrl);
  fd.append("upload_preset", cloudinary.preset);
  fd.append("folder", (cloudinary.folder || "bakbok") + "/stories");
  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloudinary.cloud}/image/upload`, { method: "POST", body: fd });
  const j = await r.json().catch(() => null);
  if (!j || !j.secure_url) throw new Error("upload_failed");
  return j.secure_url;
}

/* ======================= شريط الستوري ======================= */
async function paintStories(){
  const box = $("#storiesIn"); if (!box) return;
  const u = me();
  let groups = [];
  try { groups = await buildGroups(); } catch (e) { console.warn(e); }
  const seen = Store.viewedSet();
  const add = `<button class="st st-add" id="stAdd"><span class="st-ring"><i>${icon("i-plus", 20)}</i></span><em>ستوريك</em></button>`;
  const rail = groups.map(g => {
    const first = g.items[g.items.length - 1] || {};
    const img = safeUrl(first.photo);
    const allSeen = g.items.every(i => seen.has(i.id));
    return `<button class="st" data-st="${esc(g.uid)}">
      <span class="st-ring ${allSeen ? "seen" : ""}"><i style="${img ? `background-image:url('${img}')` : ""}">${img ? "" : esc((g.name || "ط")[0])}</i></span>
      <em>${g.uid === (u && u.uid) ? "ستوريك" : esc(g.name)}</em></button>`;
  }).join("");
  box.innerHTML = add + rail;
  const addBtn = $("#stAdd"); if (addBtn) addBtn.onclick = openStoryNew;
  $$("#storiesIn [data-st]").forEach(b => b.onclick = () => openStoryViewer(b.dataset.st));
}

async function buildGroups(){
  const list = await Store.stories();
  const map = new Map();
  list.forEach(s => {
    if (!map.has(s.uid)) map.set(s.uid, { uid: s.uid, name: s.name, items: [] });
    map.get(s.uid).items.push(s);
  });
  const arr = [...map.values()];
  arr.forEach(g => g.items.sort((a, b) => a.at - b.at));
  const u = me();
  arr.sort((a, b) => (b.uid === (u && u.uid) ? 1 : 0) - (a.uid === (u && u.uid) ? 1 : 0));
  return arr;
}

/* ======================= ستوري جديد: اختيار النوع ======================= */
function openStoryNew(){
  if (!me()){ CTX.toast("سجّل دخولك الأول عشان تنشر ستوري"); CTX.openAuth("login"); return; }
  CTX.openSheet("storynew");
}

/* ======================= الكاميرا ======================= */
const cam = { stream: null, facing: "environment", shot: null };

function camReset(){
  cam.shot = null;
  const shot = $("#camShot"); if (shot){ shot.classList.remove("on"); shot.removeAttribute("src"); }
  const pub = $("#camPub"); if (pub) pub.hidden = true;
  const cap = $("#camCap"); if (cap) cap.value = "";
  $("#camShoot").hidden = false; $("#camRetake").hidden = true;
  const hint = $("#camHint"); if (hint) hint.hidden = true;
}
function stopCam(){
  if (cam.stream){ cam.stream.getTracks().forEach(t => t.stop()); cam.stream = null; }
  const v = $("#camVid"); if (v){ try { v.srcObject = null; } catch {} v.classList.remove("on"); }
}
async function openCamera(){
  if (!me()){ CTX.toast("سجّل دخولك الأول عشان تنشر ستوري"); CTX.openAuth("login"); return; }
  camReset(); CTX.openSheet("camera");
  await startCam();
}
async function startCam(){
  const v = $("#camVid");
  try {
    stopCam();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no_cam");
    cam.stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: cam.facing }, width: { ideal: 1080 }, height: { ideal: 1440 } }, audio: false
    });
    v.srcObject = cam.stream; v.classList.add("on");
    await v.play().catch(() => {});
    $("#camHint").hidden = true;
  } catch (e) {
    v.classList.remove("on");
    const hint = $("#camHint");
    hint.hidden = false;
    hint.innerHTML = "مش قادر أفتح الكاميرا من المتصفح ده.<br>دوس على أيقونة الصورة تحت واختار صورة من جهازك.";
  }
}
function shoot(){
  const v = $("#camVid");
  if (!cam.stream || !v.videoWidth){ $("#camFile").click(); return; }
  const W = 1080, H = Math.max(1, Math.round(v.videoHeight / v.videoWidth * W));
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  c.getContext("2d").drawImage(v, 0, 0, W, H);
  cam.shot = c.toDataURL("image/jpeg", .82);
  showShot();
}
function showShot(){
  const img = $("#camShot");
  img.src = cam.shot; img.classList.add("on");
  $("#camPub").hidden = false;
  $("#camShoot").hidden = true; $("#camRetake").hidden = false;
  stopCam();
  if (navigator.vibrate) navigator.vibrate(14);
}
async function publishPhoto(){
  if (!cam.shot) return;
  const btn = $("#camPublish");
  btn.disabled = true; const old = btn.textContent; btn.textContent = "بنشر...";
  try {
    const photo = await uploadPhoto(cam.shot);
    await Store.addStory({ photo, text: ($("#camCap").value || "").trim() });
    CTX.toast("ستوريك اتنشر ✓");
    closeCam();
    await paintStories();
    const u = me(); if (u) setTimeout(() => openStoryViewer(u.uid), 250);
  } catch (e) {
    console.warn(e);
    CTX.toast("الرفع فشل — جرّب تاني");
  } finally { btn.disabled = false; btn.textContent = old; }
}
function closeCam(){ stopCam(); camReset(); CTX.closeSheets(); }

/* ======================= كارت مذاكرة (ستوري كلام) ======================= */
const CARD_COLORS = [
  "linear-gradient(145deg,#C9FF3D,#7CE01B)",
  "linear-gradient(145deg,#22E3C8,#0E9C8B)",
  "linear-gradient(145deg,#8B7CFF,#5B4BD6)",
  "linear-gradient(145deg,#FFB020,#E08000)"
];
let cardColor = CARD_COLORS[0];
function openStoryText(){
  if (!me()){ CTX.toast("سجّل دخولك الأول عشان تنشر ستوري"); CTX.openAuth("login"); return; }
  $("#stcardText").value = "";
  paintCardPreview();
  CTX.openSheet("storytext");
  setTimeout(() => $("#stcardText").focus(), 300);
}
function paintCardPreview(){
  const t = ($("#stcardText").value || "").trim();
  const p = $("#stcardPrev");
  p.textContent = t || "اكتب حاجة عن مذاكرتك...";
  p.style.background = cardColor;
  $$("#stcardColors .swatch").forEach(s => s.classList.toggle("on", s.dataset.c === cardColor));
}
async function publishCard(){
  const t = ($("#stcardText").value || "").trim();
  if (!t){ CTX.toast("اكتب حاجة الأول"); return; }
  const btn = $("#stcardPublish");
  btn.disabled = true;
  try {
    await Store.addStory({ photo: "", text: t, color: cardColor });
    CTX.toast("ستوريك اتنشر ✓");
    CTX.closeSheets(); await paintStories();
    const u = me(); if (u) setTimeout(() => openStoryViewer(u.uid), 250);
  } catch (e) { console.warn(e); CTX.toast("مش قادر ينشر — جرّب تاني"); }
  finally { btn.disabled = false; }
}

/* ======================= مشاهدة الستوري ======================= */
const SV = { groups: [], gi: 0, ii: 0, tick: null, ms: 0, len: 5000 };

async function openStoryViewer(uid){
  SV.groups = await buildGroups();
  if (!SV.groups.length){ openStoryNew(); return; }
  let gi = SV.groups.findIndex(g => g.uid === uid);
  if (gi < 0) gi = 0;
  SV.gi = gi;
  const g0 = SV.groups[gi], u0 = me();
  const own0 = !!(u0 && g0 && g0.uid === u0.uid);
  const seen0 = Store.viewedSet();
  const firstNew = g0 ? g0.items.findIndex(i => !seen0.has(i.id)) : 0;
  SV.ii = own0 ? Math.max(0, (g0 ? g0.items.length : 1) - 1) : (firstNew < 0 ? 0 : firstNew);
  $("#storyView").classList.add("on");
  drawStory();
}
function closeStoryViewer(){
  clearInterval(SV.tick); SV.tick = null;
  $("#storyView").classList.remove("on");
}
function drawStory(){
  const g = SV.groups[SV.gi];
  if (!g) return closeStoryViewer();
  const it = g.items[SV.ii];
  if (!it) return nextStory();
  const u = me();
  const own = !!(u && it.uid === u.uid);

  $("#svBars").innerHTML = g.items.map((_, i) => `<div class="sv-bar"><i style="width:${i < SV.ii ? 100 : 0}%"></i></div>`).join("");
  $("#svNm").textContent = own ? "ستوريك" : (g.name || "طالب");
  $("#svTm").textContent = ago(it.at);
  const av = $("#svAv");
  const img = safeUrl(it.photo);
  if (img){ av.style.backgroundImage = `url('${img}')`; av.textContent = ""; }
  else { av.style.backgroundImage = "none"; av.textContent = (g.name || "ط")[0]; }

  const m = $("#svMedia");
  if (img){ m.style.backgroundImage = `url('${img}')`; m.innerHTML = ""; }
  else {
    m.style.backgroundImage = "none";
    m.innerHTML = `<div class="sv-card" style="background:${it.color || CARD_COLORS[0]}">${esc(it.text)}</div>`;
  }
  $("#svText").textContent = img ? (it.text || "") : "";
  const delBtn = $("#svDel");
  delBtn.hidden = !own;
  delBtn.classList.remove("armed");
  delBtn.onclick = async () => {
    if (!delBtn.classList.contains("armed")){
      delBtn.classList.add("armed");
      CTX.toast("دوس تاني عشان تحذف الستوري");
      return;
    }
    await Store.delStory(it.id);
    g.items.splice(SV.ii, 1);
    if (!g.items.length){ SV.groups.splice(SV.gi, 1); SV.ii = 0; if (!SV.groups.length){ closeStoryViewer(); paintStories(); return; } }
    drawStory(); paintStories();
  };

  const vbox = $("#svViews");
  vbox.innerHTML = own ? `<span>بيتشاف...</span>` : "";
  if (own) Store.viewers(it.id).then(names => {
    if (!vbox) return;
    vbox.innerHTML = names.length
      ? `${icon("i-eye", 14)} شاهدها ${names.length}${names.length ? ` · <span>${esc(names.slice(0, 4).join("، "))}${names.length > 4 ? " وغيرهم" : ""}</span>` : ""}`
      : `${icon("i-eye", 14)} لسه محدش شافها`;
  });

  Store.markView(it.id);
  startStoryTimer();
}
function startStoryTimer(){
  clearInterval(SV.tick);
  const bar = $("#svBars .sv-bar i");
  SV.ms = 0;
  if (bar) bar.style.width = "0%";
  SV.tick = setInterval(() => {
    SV.ms += 50;
    if (bar) bar.style.width = Math.min(100, SV.ms / SV.len * 100) + "%";
    if (SV.ms >= SV.len) nextStory();
  }, 50);
}
function nextStory(){
  const g = SV.groups[SV.gi];
  if (g && SV.ii + 1 < g.items.length){ SV.ii++; drawStory(); return; }
  if (SV.gi + 1 < SV.groups.length){ SV.gi++; SV.ii = 0; drawStory(); return; }
  closeStoryViewer(); paintStories();
}
function prevStory(){
  const g = SV.groups[SV.gi];
  if (g && SV.ii > 0){ SV.ii--; drawStory(); return; }
  if (SV.gi > 0){ SV.gi--; SV.ii = Math.max(0, SV.groups[SV.gi].items.length - 1); drawStory(); }
}

/* ======================= الجروبات ======================= */
async function openGroups(){
  CTX.openSheet("groups");
  paintGroups();
}
async function paintGroups(){
  const box = $("#groupsBody"); if (!box) return;
  box.innerHTML = `<p class="gempty">بنجيب الجروبات...</p>`;
  const list = await Store.groups();
  const u = me();
  box.innerHTML = list.length ? list.map(g => {
    const inIt = !!(u && g.members.includes(u.uid));
    return `<div class="grow" data-gid="${esc(g.id)}">
      <div class="gav">${esc((g.name || "ج")[0])}</div>
      <div class="gmeta"><b>${esc(g.name)}</b><span>${g.members.length} طالب · ${esc(g.lastText || "لسه مفيش رسايل")}</span></div>
      ${inIt ? `<span class="gjoin" style="background:rgba(201,255,61,.14);color:var(--lime)">افتح</span>`
             : `<button class="gjoin" data-gjoin="${esc(g.id)}">انضم</button>`}
    </div>`;
  }).join("") : `<p class="gempty">مفيش جروبات لسه — اعمل أول جروب من تحت.</p>`;

  $$("#groupsBody [data-gjoin]").forEach(b => b.onclick = async ev => {
    ev.stopPropagation();
    if (!me()){ CTX.toast("سجّل دخولك عشان تنضم"); CTX.openAuth("login"); return; }
    b.disabled = true;
    try { await Store.joinGroup(b.dataset.gjoin); CTX.toast("انضميت للجروب ✓"); paintGroups(); }
    catch (e) { console.warn(e); CTX.toast("مش قادر ينضم — جرّب تاني"); b.disabled = false; }
  });
  $$("#groupsBody .grow").forEach(row => row.onclick = () => {
    const g = list.find(x => x.id === row.dataset.gid);
    if (!g) return;
    if (!u || !g.members.includes(u.uid)){ CTX.toast("انضم للجروب الأول عشان تدخل"); return; }
    openChat(g);
  });
}
async function createGroup(){
  const inp = $("#groupName");
  const name = (inp.value || "").trim();
  if (name.length < 3){ CTX.toast("اكتب اسم جروب من ٣ حروف على الأقل"); return; }
  if (!me()){ CTX.toast("سجّل دخولك عشان تعمل جروب"); CTX.openAuth("login"); return; }
  const btn = $("#groupCreate"); btn.disabled = true;
  try {
    const id = await Store.createGroup(name.slice(0, 40));
    inp.value = "";
    await paintGroups();
    const list = await Store.groups();
    const g = list.find(x => x.id === id);
    if (g) openChat(g);
  } catch (e) { console.warn(e); CTX.toast("مش قادر يعمل جروب — جرّب تاني"); }
  finally { btn.disabled = false; }
}

/* ======================= الشات ======================= */
const CH = { gid: null, name: "", unsub: null, members: 0 };
const STICKERS = ["📚","🔥","💪","🥳","🎯","☕","🧠","✅","🚀","🙏","👏","🌙","⚡","📝","❤️","🏆"];

function openChat(g){
  CH.gid = g.id; CH.name = g.name; CH.members = g.members.length;
  $("#chatName").textContent = g.name;
  $("#chatSub").textContent = g.members.length + " طالب في الجروب";
  $("#msgs").innerHTML = "";
  $("#stickerBar").hidden = true;
  CTX.openSheet("chat");
  if (CH.unsub) { try { CH.unsub(); } catch {} }
  CH.unsub = Store.watchMsgs(g.id, renderMsgs);
  const lv = $("#chatLive");
  if (lv) lv.classList.toggle("on", live());
  setTimeout(() => { const b = $("#msgs"); if (b) b.scrollTop = b.scrollHeight; }, 250);
}
function renderMsgs(rows){
  const box = $("#msgs"); if (!box) return;
  const u = me();
  box.innerHTML = rows.length ? rows.map(m => {
    const mine = !!(u && m.uid === u.uid);
    if (m.sticker) return `<div class="msg sticker ${mine ? "me" : ""}" style="align-self:${mine ? "flex-start" : "flex-end"}">
      ${(!mine && m.who) ? `<div class="who">${esc(m.who)}</div>` : ""}<div>${m.sticker}</div><span class="tm">${clock(m.at)}</span></div>`;
    return `<div class="msg ${mine ? "me" : ""}">
      ${(!mine && m.who) ? `<div class="who">${esc(m.who)}</div>` : ""}${esc(m.text)}<span class="tm">${clock(m.at)}</span></div>`;
  }).join("") : `<p class="gempty">ابعت أول رسالة في الجروب.</p>`;
  box.scrollTop = box.scrollHeight;
}
async function sendMsg(text, sticker){
  if (!me()){ CTX.toast("سجّل دخولك عشان تبعت في الجروب"); CTX.openAuth("login"); return; }
  if (!CH.gid) return;
  try {
    await Store.send(CH.gid, { text: text || "", sticker: sticker || "" });
    if (!live()) renderMsgs(ldb().msgs[CH.gid] || []);   // الديمو: نعيد الرسم على طول
  }
  catch (e) { console.warn(e); CTX.toast("الرسالة مابعتتش — جرّب تاني"); }
}
function toggleStickers(force){
  const bar = $("#stickerBar");
  const show = typeof force === "boolean" ? force : bar.hidden;
  bar.hidden = !show;
  if (show && !bar.dataset.ready){
    bar.innerHTML = STICKERS.map(s => `<button data-sticker="${s}">${s}</button>`).join("");
    $$("#stickerBar [data-sticker]").forEach(b => b.onclick = () => { sendMsg("", b.dataset.sticker); bar.hidden = true; });
    bar.dataset.ready = "1";
  }
}

/* ======================= الربط ======================= */
function wire(){
  // ستوري جديد
  const on = (sel, ev, fn) => { const el = $(sel); if (el) el[ev] = fn; };

  on("#snewCam", "onclick", () => { CTX.closeSheets(); setTimeout(openCamera, 180); });
  on("#snewGal", "onclick", () => { CTX.closeSheets(); setTimeout(openCamera, 180); });
  on("#snewText", "onclick", () => { CTX.closeSheets(); setTimeout(openStoryText, 180); });

  // كاميرا
  on("#camClose", "onclick", closeCam);
  on("#camShoot", "onclick", shoot);
  on("#camRetake", "onclick", () => { camReset(); startCam(); });
  on("#camFlip", "onclick", async () => { cam.facing = cam.facing === "environment" ? "user" : "environment"; camReset(); await startCam(); });
  on("#camGallery", "onclick", () => $("#camFile").click());
  on("#camPublish", "onclick", publishPhoto);
  const file = $("#camFile");
  if (file) file.onchange = async () => {
    const f = file.files && file.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = async () => { cam.shot = await shrink(String(rd.result), 1080, .82); showShot(); };
    rd.readAsDataURL(f);
    file.value = "";
  };

  // كارت المذاكرة
  const txt = $("#stcardText");
  if (txt) txt.oninput = paintCardPreview;
  const colors = $("#stcardColors");
  if (colors){
    colors.innerHTML = CARD_COLORS.map(c => `<button class="swatch" data-c="${c}" style="background:${c}"></button>`).join("");
    $$("#stcardColors .swatch").forEach(b => b.onclick = () => { cardColor = b.dataset.c; paintCardPreview(); });
  }
  on("#stcardPublish", "onclick", publishCard);

  // لو الكاميرا اتقفلت من بره، نقفل الكاميرا
  document.addEventListener("click", e => {
    if (!e.target.closest("[data-close]")) return;
    if ($("#sh-camera") && $("#sh-camera").classList.contains("on")) stopCam();
    if (CH.unsub){ try { CH.unsub(); } catch {} CH.unsub = null; CH.gid = null; }
  });

  // مشاهدة الستوري
  on("#svClose", "onclick", () => { closeStoryViewer(); paintStories(); });
  on("#svNext", "onclick", nextStory);
  on("#svPrev", "onclick", prevStory);
  document.addEventListener("keydown", e => {
    if (!$("#storyView").classList.contains("on")) return;
    if (e.key === "Escape") { closeStoryViewer(); paintStories(); }
    if (e.key === "ArrowLeft") nextStory();
    if (e.key === "ArrowRight") prevStory();
  });

  // الجروبات والشات
  on("#groupCreate", "onclick", createGroup);
  const gn = $("#groupName");
  if (gn) gn.onkeydown = e => { if (e.key === "Enter") createGroup(); };
  on("#chatBack", "onclick", () => { if (CH.unsub) { try { CH.unsub(); } catch {} CH.unsub = null; } CTX.closeSheets(); setTimeout(openGroups, 200); });
  on("#msgSend", "onclick", () => { const v = ($("#msgInput").value || "").trim(); if (!v) return; $("#msgInput").value = ""; sendMsg(v); });
  const mi = $("#msgInput");
  if (mi) mi.onkeydown = e => { if (e.key === "Enter"){ const v = (e.target.value || "").trim(); if (!v) return; e.target.value = ""; sendMsg(v); } };
  on("#stickerBtn", "onclick", () => toggleStickers());
}

/* ======================= التهيئة ======================= */
export function initSocial(ctx){
  if (ctx) CTX = { ...CTX, ...ctx };
  wire();
  paintStories();
}
export function refreshSocial(){ paintStories(); }
export { openGroups, openCamera, openStoryNew, paintStories };
