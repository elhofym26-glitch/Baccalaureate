/* =========================================================================
   ai.js — المساعد الذكي
   -------------------------------------------------------------------------
   بيشتغل مع Groq أو Gemini (الاتنين فيهم طبقة مجانية).
   المفتاح بيتقرا من firebase-config.js → window.AI_CONFIG.
   لو مفيش مفتاح، الدالة enabled() بترجع false والواجهة بتقول للطالب إن
   المساعد مش مفعّل بدل ما الصفحة تبوظ.
   ========================================================================= */

window.AI = (function () {
  var CFG = window.AI_CONFIG || {};
  var DEFAULTS = { groq: 'llama-3.1-8b-instant', gemini: 'gemini-2.0-flash' };

  function provider() { return String(CFG.provider || 'groq').toLowerCase() === 'gemini' ? 'gemini' : 'groq'; }
  function model() { return (CFG.model && String(CFG.model).trim()) || DEFAULTS[provider()]; }
  function limit() { return Number(CFG.dailyLimit) > 0 ? Number(CFG.dailyLimit) : 10; }
  function enabled() {
    var k = CFG.apiKey ? String(CFG.apiKey).trim() : '';
    return k.length > 10 && !/PASTE/i.test(k);
  }

  var SYSTEM_PROMPT =
    'انت مساعد دراسي لطالب في تانية بكالوريا، قسم هندسة برمجة، في مصر. ' +
    'جاوب بالعربي المصري البسيط والواضح. ' +
    'لو السؤال فيه كود، اشرحه سطر سطر. ' +
    'لو السؤال رياضيات أو منطق، ورّي الخطوات قبل النتيجة. ' +
    'خليك مختصر: أقصى حاجة 200 كلمة إلا لو الطالب طلب تفصيل. ' +
    'لو السؤال مش دراسي، رجّعه للمذاكرة بلطف. ' +
    'لو مش متأكد من معلومة، قول إنك مش متأكد وما تخترعش.';

  function withTimeout(promise, ms) {
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('الطلب خد وقت أطول من المسموح. جرّب تاني.')); }, ms);
      promise.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); });
    });
  }

  async function callGroq(question, history) {
    var messages = [{ role: 'system', content: SYSTEM_PROMPT }];
    (history || []).slice(-4).forEach(function (m) {
      messages.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text });
    });
    messages.push({ role: 'user', content: question });

    var r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + String(CFG.apiKey).trim() },
      body: JSON.stringify({ model: model(), messages: messages, temperature: 0.4, max_tokens: 900 })
    });
    var data = null;
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) {
      var msg = (data && data.error && data.error.message) || ('خطأ ' + r.status);
      if (r.status === 401) throw new Error('مفتاح Groq مش مقبول. راجع المفتاح في firebase-config.js.');
      if (r.status === 429) throw new Error('تعدّينا حد الاستخدام المجاني دلوقتي. استنى شوية وجرّب تاني.');
      if (r.status === 404) throw new Error('الموديل «' + model() + '» مش موجود في حسابك. غيّر model في firebase-config.js.');
      throw new Error(msg);
    }
    var text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error('الرد رجع فاضي. جرّب تسأل بطريقة تانية.');
    return String(text).trim();
  }

  async function callGemini(question, history) {
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model()) +
      ':generateContent?key=' + encodeURIComponent(String(CFG.apiKey).trim());
    var contents = [];
    (history || []).slice(-4).forEach(function (m) {
      contents.push({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] });
    });
    contents.push({ role: 'user', parts: [{ text: question }] });

    var r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 900 }
      })
    });
    var data = null;
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) {
      var msg = (data && data.error && data.error.message) || ('خطأ ' + r.status);
      if (r.status === 400 || r.status === 403) throw new Error('مفتاح Gemini مش مقبول أو الموديل مش متاح. راجع الإعدادات.');
      if (r.status === 429) throw new Error('تعدّينا حد الاستخدام المجاني دلوقتي. استنى شوية وجرّب تاني.');
      throw new Error(msg);
    }
    var parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
    var text = (parts || []).map(function (p) { return p.text || ''; }).join('\n').trim();
    if (!text) throw new Error('الرد رجع فاضي. جرّب تسأل بطريقة تانية.');
    return text;
  }

  async function ask(question, history) {
    if (!enabled()) throw new Error('المساعد مش مفعّل: مفيش مفتاح API في firebase-config.js.');
    var job = provider() === 'gemini' ? callGemini(question, history) : callGroq(question, history);
    try {
      return await withTimeout(job, 30000);
    } catch (e) {
      if (e && /Failed to fetch|NetworkError|Load failed/i.test(String(e.message))) {
        throw new Error('مش قادر أوصل للـAPI. يا إما النت قطع، يا إما المتصفح رفض الطلب (CORS). لو المشكلة متكررة جرّب Gemini أو وسيط.');
      }
      throw e;
    }
  }

  return { enabled: enabled, provider: provider, model: model, limit: limit, ask: ask };
})();
