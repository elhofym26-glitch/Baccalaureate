// ===========================================================================
// قسم المساعد الذكي — شات بسيط للطالب.
// الإعدادات والمفتاح: firebase-config.js → كتلة assistant (ملف واحد بس).
// نص الـsystem prompt: assistant-prompt.js (زي ما وصل، من غير تعديل).
// عدد الأسئلة اليومية بيتسجل في Firestore: assistantUsage/{uid}/days/{YYYY-MM-DD}
// ===========================================================================

import { assistant as CFG } from "./firebase-config.js";
import { ASSISTANT_SYSTEM_PROMPT } from "./assistant-prompt.js";

const MAX_TURNS = 12;      // كام رسالة قديمة تتبعت مع السؤال الجديد (سياق المحادثة)
const MAX_SAVED = 40;      // كام رسالة تتحفظ على جهاز الطالب
const MAX_CHARS = 1500;    // أقصى طول للسؤال

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function mdToHtml(text) {
  const lines = esc(text).split("\n");
  let html = "", inList = false;
  for (const raw of lines) {
    const line = raw.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    const li = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (li) { if (!inList) { html += "<ul>"; inList = true; } html += "<li>" + li[1] + "</li>"; continue; }
    if (inList) { html += "</ul>"; inList = false; }
    if (line.trim()) html += "<p>" + line + "</p>";
  }
  if (inList) html += "</ul>";
  return html || "<p></p>";
}

const dayKey = () => {
  const d = new Date(), p = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
};

function providerModel() {
  const p = (CFG.provider || "groq").toLowerCase();
  if (CFG.model) return { provider: p, model: CFG.model };
  return p === "gemini"
    ? { provider: p, model: "gemini-2.0-flash" }
    : { provider: p, model: "llama-3.3-70b-versatile" };
}

// قراءة رد المزوّد وتحويله نص واحد، مع رسالة خطأ مفهومة بالعربي
function providerError(status) {
  if (status === 401 || status === 403) return "مفتاح المساعد مش مقبول. راجع المفتاح في firebase-config.js.";
  if (status === 429) return "المساعد وصل لحد الاستخدام المسموح من المزوّد دلوقتي. جرّب تاني بعد شوية.";
  if (status === 404) return "اسم الموديل مش موجود عند المزوّد. راجع model في firebase-config.js.";
  if (status >= 500) return "خدمة المساعد مش متاحة دلوقتي. جرّب تاني بعد دقيقة.";
  return "المساعد مردّش (" + status + "). جرّب تاني.";
}

async function callProvider(history, question, contextLabel) {
  const { provider, model } = providerModel();
  const ctx = contextLabel ? "[سياق الطالب: " + contextLabel + "]" : "";
  const messages = history
    .filter(m => m.role === "user" || m.role === "assistant")
    .slice(-MAX_TURNS)
    .map(m => ({ role: m.role, content: m.content }));
  messages.push({ role: "user", content: (ctx ? ctx + "\n" : "") + question });

  // ١) لو في وسيط (Worker) بيخفي المفتاح — بنكلمه هو
  if (CFG.proxyUrl) {
    const r = await fetch(CFG.proxyUrl, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, model, system: ASSISTANT_SYSTEM_PROMPT, messages })
    });
    if (!r.ok) throw new Error(providerError(r.status));
    const d = await r.json();
    const text = d.text || d.reply || (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "";
    if (!text) throw new Error("رد فاضي من الوسيط.");
    return String(text).trim();
  }

  if (!CFG.apiKey) throw { code: "no-key" };

  // ٢) Groq (متوافق مع OpenAI)
  if (provider === "groq") {
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + CFG.apiKey },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: ASSISTANT_SYSTEM_PROMPT }].concat(messages),
        temperature: 0.6,
        max_tokens: 1400
      })
    });
    if (!r.ok) throw new Error(providerError(r.status));
    const d = await r.json();
    const text = d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
    if (!text) throw new Error("رد فاضي من المساعد.");
    return String(text).trim();
  }

  // ٣) Gemini
  if (provider === "gemini") {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(CFG.apiKey), {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: ASSISTANT_SYSTEM_PROMPT }] },
        contents: messages.map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { temperature: 0.6, maxOutputTokens: 1400 }
      })
    });
    if (!r.ok) throw new Error(providerError(r.status));
    const d = await r.json();
    const cand = d.candidates && d.candidates[0];
    const text = cand && cand.content && cand.content.parts ? cand.content.parts.map(p => p.text || "").join("") : "";
    if (!text) throw new Error("رد فاضي من المساعد.");
    return String(text).trim();
  }

  throw new Error("المزوّد «" + provider + "» مش مدعوم. اختار groq أو gemini في firebase-config.js.");
}

/* ================= الطالب ================= */
export function initStudentAssistant(fb, user, data, h) {
  const { F, db } = fb;
  const { $, notice, SECTIONS } = h;
  const log = $("#asLog"), form = $("#asForm"), input = $("#asInput"),
        sendBtn = $("#asSend"), note = $("#asNotice"), quota = $("#asQuota"),
        resetBtn = $("#asReset"), suggest = $("#asSuggest");
  if (!log || !form || !input) return;

  const sectionName = (SECTIONS && data && SECTIONS[data.grade]) || "";
  const subjectLabel = (h.subjectName && data && data.subject) ? h.subjectName(data.subject, data.language) : "";
  const contextLabel = [
    sectionName ? "القسم «" + sectionName + "»" : "",
    subjectLabel ? "المادة الرابعة «" + subjectLabel + "»" : ""
  ].filter(Boolean).join(" · ");
  const storeKey = "bacctoday-assistant-" + user.uid;
  let messages = [];
  let busy = false;

  const ready = !!(CFG && CFG.enabled !== false && (CFG.apiKey || CFG.proxyUrl));
  const limit = Math.max(1, Number(CFG && CFG.dailyLimit) || 20);

  /* ---- التخزين على الجهاز ---- */
  function load() {
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) { const arr = JSON.parse(raw); if (Array.isArray(arr)) messages = arr.slice(-MAX_SAVED); }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(storeKey, JSON.stringify(messages.slice(-MAX_SAVED))); } catch (e) {}
  }

  /* ---- عرض الرسائل ---- */
  function bubble(m) {
    const wrap = document.createElement("div");
    wrap.className = "msg " + (m.role === "user" ? "user" : "bot");
    const who = document.createElement("div");
    who.className = "msg-who";
    who.textContent = m.role === "user" ? "أنت" : "المساعد";
    const body = document.createElement("div");
    body.className = "msg-body";
    if (m.role === "user") body.textContent = m.content; else body.innerHTML = mdToHtml(m.content);
    wrap.append(who, body);
    return wrap;
  }
  function paint() {
    log.innerHTML = "";
    if (!messages.length) {
      const p = document.createElement("p");
      p.className = "empty";
      p.textContent = "ابدأ بسؤالك: اشرحلي درس، ولّدلي أسئلة، أو ساعدني أحل مسألة خطوة بخطوة.";
      log.append(p);
    } else {
      messages.forEach(m => log.append(bubble(m)));
    }
    log.scrollTop = log.scrollHeight;
  }
  function thinking(on) {
    const old = $("#asThinking");
    if (old) old.remove();
    if (!on) return;
    const d = document.createElement("div");
    d.id = "asThinking"; d.className = "msg bot";
    d.innerHTML = '<div class="msg-who">المساعد</div><div class="msg-body typing"><span></span><span></span><span></span></div>';
    log.append(d); log.scrollTop = log.scrollHeight;
  }

  /* ---- عدّاد الأسئلة اليومي (Firestore) ---- */
  const dayRef = () => F.doc(db, "assistantUsage", user.uid, "days", dayKey());

  async function readUsage() {
    try {
      const s = await F.getDoc(dayRef());
      return s.exists() ? Number(s.data().count || 0) : 0;
    } catch (e) { return localToday(); }
  }
  // عدّاد احتياطي على الجهاز: لو Firestore مش متاحة (قواعد قديمة أو نت واقف)
  // المساعد يفضل شغال والعدّاد يتحسب محليًا بدل ما الصفحة تتقفل.
  const localQuotaKey = storeKey + "-quota";
  function localToday() {
    try {
      const raw = JSON.parse(localStorage.getItem(localQuotaKey) || "{}");
      return raw.date === dayKey() ? Number(raw.count || 0) : 0;
    } catch (e) { return 0; }
  }
  function setLocal(n) {
    try { localStorage.setItem(localQuotaKey, JSON.stringify({ date: dayKey(), count: Math.max(0, n) })); } catch (e) {}
  }

  async function reserveOne() {
    try {
      return await F.runTransaction(db, async tx => {
        const ref = dayRef();
        const snap = await tx.get(ref);
        const used = snap.exists() ? Number(snap.data().count || 0) : 0;
        if (used >= limit) return { ok: false, used, limit };
        tx.set(ref, { uid: user.uid, date: dayKey(), count: used + 1, updatedAt: F.serverTimestamp() }, { merge: true });
        return { ok: true, used: used + 1, limit };
      });
    } catch (e) {
      console.warn("assistantUsage: العدّاد في Firestore مش متاح، هنعدّ على الجهاز.", e && e.code);
      const used = localToday();
      if (used >= limit) return { ok: false, used, limit };
      setLocal(used + 1);
      return { ok: true, used: used + 1, limit, local: true };
    }
  }
  async function releaseOne(reserved) {
    if (reserved && reserved.local) { setLocal((reserved.used || 1) - 1); return; }
    try {
      await F.runTransaction(db, async tx => {
        const ref = dayRef();
        const snap = await tx.get(ref);
        const used = snap.exists() ? Number(snap.data().count || 0) : 0;
        if (used > 0) tx.set(ref, { uid: user.uid, date: dayKey(), count: used - 1, updatedAt: F.serverTimestamp() }, { merge: true });
        return null;
      });
    } catch (e) {}
  }
  async function paintQuota(used) {
    if (!quota) return;
    if (!ready) { quota.textContent = ""; return; }
    const u = used == null ? await readUsage() : used;
    const left = Math.max(0, limit - u);
    quota.textContent = "أسئلتك النهاردة: " + u + " من " + limit + " — فاضل " + left + ".";
  }

  /* ---- الإرسال ---- */
  async function ask(text) {
    if (busy) return;
    const q = String(text || "").trim();
    if (!q) return;
    if (q.length > MAX_CHARS) { notice(note, "السؤال طويل أوي. اختصره في " + MAX_CHARS + " حرف.", "error"); return; }
    if (!ready) { notice(note, "المساعد مش مفعّل حاليًا.", "error"); return; }

    notice(note, "");
    const reserved = await reserveOne();
    if (!reserved.ok) {
      notice(note, "وصلت للحد اليومي (" + reserved.limit + " سؤال). جرّب تاني بكرة.", "error");
      paintQuota(reserved.used);
      return;
    }
    paintQuota(reserved.used);

    busy = true;
    if (sendBtn) { sendBtn.disabled = true; sendBtn.dataset.label = sendBtn.textContent; sendBtn.textContent = "بيبعت..."; }
    const history = messages.slice();
    messages.push({ role: "user", content: q });
    paint(); thinking(true);
    input.value = "";

    try {
      const answer = await callProvider(history, q, contextLabel);
      messages.push({ role: "assistant", content: answer });
      save(); thinking(false); paint();
    } catch (err) {
      thinking(false);
      if (err && err.code === "no-key") {
        notice(note, "المساعد مش مفعّل حاليًا.", "error");
      } else {
        notice(note, (err && err.message) || "حصلت مشكلة في الاتصال بالمساعد. جرّب تاني.", "error");
      }
      // السؤال اللي ما اتردّش عليه ما يتحسبش في العدّاد
      messages = messages.filter(m => !(m.role === "user" && m.content === q));
      paint(); await releaseOne(reserved); paintQuota();
    } finally {
      busy = false;
      if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = sendBtn.dataset.label || "إرسال"; }
    }
  }

  /* ---- التهيئة ---- */
  load(); paint();
  if (!ready) {
    notice(note, "المساعد مش مفعّل حاليًا. لازم صاحب المنصة يحط مفتاح الخدمة في ملف الإعداد.", "error");
    if (sendBtn) sendBtn.disabled = true;
    input.disabled = true;
    if (quota) quota.textContent = "";
  } else {
    paintQuota();
  }

  form.onsubmit = e => {
    e.preventDefault();
    ask(input.value);
  };
  input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); ask(input.value); }
  });
  if (resetBtn) resetBtn.onclick = () => {
    if (!messages.length) return;
    messages = []; save(); paint(); notice(note, "اتمسحت المحادثة من الجهاز.", "success");
  };
  if (suggest) suggest.querySelectorAll("[data-q]").forEach(b => {
    b.addEventListener("click", () => { input.value = b.dataset.q; input.focus(); });
  });
}
