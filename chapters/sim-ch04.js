/* ==========================================================================
   CPCS 351 — Chapter 04 Simulator: GRASP Refactoring Studio & Singleton Tracer
   ========================================================================== */
(function () {
  "use strict";

  const isAr = () => (window.SE_UI ? window.SE_UI.getLang() === "ar" : true);
  const pal = () => (window.SE_UI ? window.SE_UI.getPalette() : {
    bg: "#d9d1c2", sheet: "#e6dfd0", card: "#ded6c5", inset: "#d2c9b7",
    border: "#121418", ink: "#121418", muted: "#454d5c",
    cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
  });

  /* ==================== 1. SINGLETON INSTANCE TRACER ==================== */
  let singletonCalls = [];

  function renderSingleton() {
    const log = document.getElementById("singleton-log");
    if (!log) return;
    if (!singletonCalls.length) {
      log.innerHTML = `<div class="singleton-row"><span>instance == null</span><span style="color:var(--ink-muted);">${isAr() ? "اضغط الزر لتجربة getInstance()" : "Click button to trace getInstance()"}</span></div>`;
      return;
    }
    log.innerHTML = singletonCalls.map((c, idx) => `
      <div class="singleton-row ${c.created ? "is-new" : "is-cached"}">
        <span>Call #${idx + 1}: Catalog.getInstance()</span>
        <span>${c.created
          ? (isAr() ? "instance == null → new Catalog() @0xA101" : "instance == null → created @0xA101")
          : (isAr() ? "موجود مسبقا → رجّع نفس @0xA101" : "cached → returned same @0xA101")}</span>
      </div>
    `).join("");
  }

  document.getElementById("btn-singleton-call")?.addEventListener("click", () => {
    const created = singletonCalls.length === 0;
    singletonCalls.push({ created });
    if (singletonCalls.length > 5) singletonCalls = [{ created: true }];
    renderSingleton();
  });
  document.getElementById("btn-singleton-reset")?.addEventListener("click", () => {
    singletonCalls = [];
    renderSingleton();
  });

  /* ==================== 2. GRASP REFACTORING STUDIO (UML 2.5 DESIGN-LEVEL) ==================== */
  const SCENARIOS = {
    checkout: {
      stages: [
        {
          badge: "BEFORE · TIGHT COUPLING (BLOATED GUI)",
          tone: "bad",
          objs: [":CheckoutGUI", ":DBMgr", "d:Document", "l:Loan"],
          activations: [
            { obj: 0, s: 0, e: 9 },
            { obj: 1, s: 0, e: 1 },
            { obj: 2, s: 2, e: 3 },
            { obj: 3, s: 4, e: 5 },
            { obj: 2, s: 6, e: 7 },
            { obj: 1, s: 8, e: 9 }
          ],
          msgs: [
            { from: 0, to: 1, label: "getDocument(callNo: String): Document", bad: true },
            { from: 1, to: 0, label: "d: Document", ret: true, bad: true },
            { from: 0, to: 2, label: "isAvailable(): boolean", bad: true },
            { from: 2, to: 0, label: "a: boolean", ret: true, bad: true },
            { from: 0, to: 3, label: "[a] create(p: Patron, d: Document)", bad: true },
            { from: 3, to: 0, label: "l: Loan", ret: true, bad: true },
            { from: 0, to: 2, label: "[a] setAvailable(false)", bad: true },
            { from: 2, to: 0, label: "ok", ret: true, bad: true },
            { from: 0, to: 1, label: "[a] save(l); save(d)", bad: true },
            { from: 1, to: 0, label: "saved", ret: true, bad: true }
          ],
          ar: "المرحلة 1 (التصميم السيء): الواجهة CheckoutGUI مرتبطة مباشرة بكل كائنات العمل (DBMgr, Document, Loan)! ارتباط عالي وصعب تدعم واجهة ثانية.",
          en: "Stage 1 (Bad Design): CheckoutGUI directly talks to DBMgr, Document, and Loan! Tight coupling between UI and business objects."
        },
        {
          badge: "STEP 2 · PROCEDURAL DBMgr (VIOLATES EXPERT!)",
          tone: "bad",
          objs: [":CheckoutGUI", ":CheckoutController", ":DBMgr"],
          activations: [
            { obj: 0, s: 0, e: 9 },
            { obj: 1, s: 0, e: 9 },
            { obj: 2, s: 1, e: 2 },
            { obj: 2, s: 3, e: 4 },
            { obj: 2, s: 5, e: 6 },
            { obj: 2, s: 7, e: 8 }
          ],
          msgs: [
            { from: 0, to: 1, label: "checkout(uid: String, callNo: String): String", col: "cobalt" },
            { from: 1, to: 2, label: "hasPatron(uid: String): boolean", bad: true },
            { from: 2, to: 1, label: "b1: boolean", ret: true, bad: true },
            { from: 1, to: 2, label: "isAvailable(callNo: String): boolean", bad: true },
            { from: 2, to: 1, label: "b2: boolean", ret: true, bad: true },
            { from: 1, to: 2, label: "[b2] setAvailable(callNo, false)", bad: true },
            { from: 2, to: 1, label: "ok", ret: true, bad: true },
            { from: 1, to: 2, label: "[b2] setCheckout(uid, callNo)", bad: true },
            { from: 2, to: 1, label: "ok", ret: true, bad: true },
            { from: 1, to: 0, label: "msg: String", ret: true, col: "cobalt" }
          ],
          ar: "المرحلة 2 (أضفنا Controller بس وقعنا بفخ!): هنا Controller فصل الواجهة (ولاحظ شريط التفعيل المتصل طوال الاستدعاء مع رجوع كل دالة)، لكن DBMgr يسوي isAvailable و setAvailable بنفسه — تفكير إجرائي ينتهك Information Expert!",
          en: "Stage 2 (Controller added, Procedural Trap!): UI is decoupled with a continuous activation bar on Controller, yet DBMgr runs isAvailable() & setAvailable() — violating Information Expert!"
        },
        {
          badge: "AFTER · CLEAN GRASP (CONTROLLER + EXPERT + CREATOR)",
          tone: "good",
          objs: [":CheckoutGUI", ":CheckoutController", ":DBMgr", "d:Document", "l:Loan"],
          activations: [
            { obj: 0, s: 0, e: 11 },
            { obj: 1, s: 0, e: 11 },
            { obj: 2, s: 1, e: 2 },
            { obj: 3, s: 3, e: 4 },
            { obj: 4, s: 5, e: 6 },
            { obj: 3, s: 7, e: 8 },
            { obj: 2, s: 9, e: 10 }
          ],
          msgs: [
            { from: 0, to: 1, label: "checkout(uid: String, cnList: List): String", col: "cobalt" },
            { from: 1, to: 2, label: "getUser(uid); getDocument(cn)", col: "cobalt" },
            { from: 2, to: 1, label: "u: User, d: Document", ret: true, col: "cobalt" },
            { from: 1, to: 3, label: "isAvailable(): boolean  [Expert]", col: "emerald" },
            { from: 3, to: 1, label: "a: boolean", ret: true, col: "emerald" },
            { from: 1, to: 4, label: "[a] create(u, d)  [Creator]", col: "emerald" },
            { from: 4, to: 1, label: "l: Loan", ret: true, col: "emerald" },
            { from: 1, to: 3, label: "[a] setAvailable(false)  [Expert]", col: "emerald" },
            { from: 3, to: 1, label: "ok", ret: true, col: "emerald" },
            { from: 1, to: 2, label: "[a] save(l); save(d)", col: "cobalt" },
            { from: 2, to: 1, label: "saved", ret: true, col: "cobalt" },
            { from: 1, to: 0, label: "msg: String", ret: true, col: "cobalt" }
          ],
          ar: "المرحلة 3 (التصميم المثالي!): Controller يفصل الواجهة بشريط تفعيل متصل حتى الإرجاع، DBMgr بس يجيب ويحفظ، Document هو الـ Information Expert، و CheckoutController هو الـ Creator للـ Loan لأنه يملك (u, d)!",
          en: "Stage 3 (Clean GRASP!): Continuous Focus-of-Control bar on Controller until return, DBMgr only loads/saves, Document is Information Expert, and CheckoutController is Creator of Loan (has u, d)!"
        }
      ]
    },
    resetpw: {
      stages: [
        {
          badge: "BEFORE · PROCEDURAL DBMgr (VIOLATES EXPERT)",
          tone: "bad",
          objs: ["<<JSP>> :ResetPW", ":ResetPWController", ":DBMgr"],
          activations: [
            { obj: 0, s: 0, e: 3 },
            { obj: 1, s: 0, e: 3 },
            { obj: 2, s: 1, e: 2 },
            { obj: 0, s: 4, e: 7 },
            { obj: 1, s: 4, e: 7 },
            { obj: 2, s: 5, e: 6 }
          ],
          msgs: [
            { from: 0, to: 1, label: "getQuestion(uid: String): String", col: "cobalt" },
            { from: 1, to: 2, label: "getQuest(uid: String)  [WRONG!]", bad: true },
            { from: 2, to: 1, label: "q: String", ret: true, bad: true },
            { from: 1, to: 0, label: "q: String", ret: true, col: "cobalt" },
            { from: 0, to: 1, label: "checkAns(answer: String): boolean", col: "cobalt" },
            { from: 1, to: 2, label: "checkAns(answer: String)  [WRONG!]", bad: true },
            { from: 2, to: 1, label: "b: boolean", ret: true, bad: true },
            { from: 1, to: 0, label: "b: boolean", ret: true, col: "cobalt" }
          ],
          ar: "قبل التعديل (خطأ): DBMgr ما يملك خاصية سؤال الأمان ولا الإجابة! إسناد getQuest() و checkAns() لـ DBMgr ينتهك Information Expert ويعكس تفكير إجرائي.",
          en: "Before (Violation): DBMgr does not own the security question/answer attributes! Assigning getQuest() and checkAns() to DBMgr violates Information Expert."
        },
        {
          badge: "AFTER · INFORMATION EXPERT APPLIED (u:User)",
          tone: "good",
          objs: ["<<JSP>> :ResetPW", ":ResetPWController", ":DBMgr", "u:User"],
          activations: [
            { obj: 0, s: 0, e: 5 },
            { obj: 1, s: 0, e: 5 },
            { obj: 2, s: 1, e: 2 },
            { obj: 3, s: 3, e: 4 },
            { obj: 0, s: 6, e: 9 },
            { obj: 1, s: 6, e: 9 },
            { obj: 3, s: 7, e: 8 }
          ],
          msgs: [
            { from: 0, to: 1, label: "getQuestion(uid: String): String", col: "cobalt" },
            { from: 1, to: 2, label: "getUser(uid: String): User", col: "cobalt" },
            { from: 2, to: 1, label: "u: User", ret: true, col: "cobalt" },
            { from: 1, to: 3, label: "getQuest(): String  [Expert]", col: "emerald" },
            { from: 3, to: 1, label: "q: String", ret: true, col: "emerald" },
            { from: 1, to: 0, label: "q: String", ret: true, col: "cobalt" },
            { from: 0, to: 1, label: "checkAns(answer: String): String", col: "cobalt" },
            { from: 1, to: 3, label: "checkAns(answer: String)  [Expert]", col: "emerald" },
            { from: 3, to: 1, label: "msg: String", ret: true, col: "emerald" },
            { from: 1, to: 0, label: "msg: String", ret: true, col: "cobalt" }
          ],
          ar: "بعد التعديل (صح 100%): Controller يجيب كائن u:User من DBMgr ثم يسأل u:User نفسه (getQuest و checkAns) لأنه الـ Information Expert — مع شريط تفعيل متصل وإرجاع صريح لكل استدعاء متزامن!",
          en: "After (Clean OO): Controller fetches u:User from DBMgr, then delegates getQuest() and checkAns() to u:User — the Information Expert — with continuous UML 2.5 activation bars and explicit returns!"
        }
      ]
    }
  };

  let mode = "demo";
  let scenKey = "checkout";
  let stageIdx = 0;

  function renderGraspSVG() {
    const svg = document.getElementById("grasp-svg");
    const log = document.getElementById("grasp-log");
    if (!svg) return;
    const p = pal();
    const st = SCENARIOS[scenKey].stages[stageIdx];
    const objs = st.objs;
    const n = objs.length;
    const W = 780;
    const padX = 76;
    const stepX = n > 1 ? (W - padX * 2) / (n - 1) : 0;
    const xs = objs.map((_, i) => Math.round(padX + i * stepX));
    const msgY = idx => 114 + idx * 34;
    const H = Math.max(280, msgY(st.msgs.length) + 18);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);

    const bannerCol = st.tone === "good" ? p.emerald : p.vermilion;

    let out = `<defs>
      <marker id="g-arr-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="${p.vermilion}"/></marker>
      <marker id="g-arr-cobalt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="${p.cobalt}"/></marker>
      <marker id="g-arr-emerald" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="${p.emerald}"/></marker>
      <marker id="g-ret-bad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${p.vermilion}" stroke-width="1.8"/></marker>
      <marker id="g-ret-cobalt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${p.cobalt}" stroke-width="1.8"/></marker>
      <marker id="g-ret-emerald" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1 L9 5 L1 9" fill="none" stroke="${p.emerald}" stroke-width="1.8"/></marker>
    </defs>`;

    // Header badge
    out += `<rect x="14" y="10" width="${W - 28}" height="28" rx="2" fill="${p.card}" stroke="${bannerCol}" stroke-width="1.6"/>`;
    out += `<text x="${W / 2}" y="29" text-anchor="middle" fill="${bannerCol}" font-size="11.5" font-weight="700" font-family="ui-monospace, monospace">${st.badge}</text>`;

    // Lifelines + Underlined Design-Level Object headers
    objs.forEach((name, i) => {
      const x = xs[i];
      const boxW = Math.min(144, Math.max(108, name.length * 7.4 + 18));
      const boxCol = name.includes("Controller") ? p.cobalt : (name.includes("Document") || name.includes("User") || name.includes("Loan") ? p.emerald : p.border);
      out += `<line x1="${x}" y1="84" x2="${x}" y2="${H - 12}" stroke="${p.border}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      out += `<rect x="${x - boxW / 2}" y="48" width="${boxW}" height="34" rx="2" fill="${p.sheet}" stroke="${boxCol}" stroke-width="2"/>`;
      out += `<text x="${x}" y="69" text-anchor="middle" fill="${p.ink}" font-size="11" font-weight="700" text-decoration="underline" font-family="ui-monospace, monospace">${name}</text>`;
    });

    // Continuous UML 2.5 Activation Bars (Focus of Control)
    (st.activations || []).forEach(act => {
      const x = xs[act.obj];
      const y1 = msgY(act.s) - 8;
      const y2 = msgY(act.e) + 10;
      const name = objs[act.obj];
      const strokeCol = name.includes("Controller") ? p.cobalt : (name.includes("Document") || name.includes("User") || name.includes("Loan") ? p.emerald : p.amber || p.cobalt);
      out += `<rect x="${x - 6}" y="${y1}" width="12" height="${Math.max(20, y2 - y1)}" rx="1" fill="${p.card}" stroke="${strokeCol}" stroke-width="1.8"/>`;
    });

    // Messages (Solid filled arrow = synchronous call; Dashed open arrow = return)
    st.msgs.forEach((m, idx) => {
      const y = msgY(idx);
      const x1 = xs[m.from];
      const x2 = xs[m.to];
      const goRight = x2 > x1;
      const sx1 = goRight ? x1 + 6 : x1 - 6;
      const sx2 = goRight ? x2 - 7 : x2 + 7;
      const col = m.bad ? p.vermilion : (m.col === "emerald" ? p.emerald : p.cobalt);
      const mk = m.ret
        ? (m.bad ? "g-ret-bad" : (m.col === "emerald" ? "g-ret-emerald" : "g-ret-cobalt"))
        : (m.bad ? "g-arr-bad" : (m.col === "emerald" ? "g-arr-emerald" : "g-arr-cobalt"));
      const dash = m.ret ? ' stroke-dasharray="5 3"' : "";
      out += `<line x1="${sx1}" y1="${y}" x2="${sx2}" y2="${y}" stroke="${col}" stroke-width="2"${dash} marker-end="url(#${mk})"/>`;
      const mx = (sx1 + sx2) / 2;
      const lblW = Math.min(340, m.label.length * 6.5 + 18);
      out += `<rect x="${mx - lblW / 2}" y="${y - 20}" width="${lblW}" height="16" rx="2" fill="${p.inset}"/>`;
      out += `<text x="${mx}" y="${y - 9}" text-anchor="middle" fill="${col}" font-size="10.2" font-weight="700" font-family="ui-monospace, monospace">${m.label}</text>`;
    });

    svg.innerHTML = out;
    if (log) log.textContent = isAr() ? st.ar : st.en;

    const total = SCENARIOS[scenKey].stages.length;
    const prevBtn = document.getElementById("grasp-prev");
    const nextBtn = document.getElementById("grasp-next");
    if (prevBtn) prevBtn.disabled = stageIdx === 0;
    if (nextBtn) nextBtn.disabled = stageIdx === total - 1;
  }

  /* ==================== 3. DIY PATTERN & CREATOR MATCHER ==================== */
  const DIY_BANK = [
    {
      ar: "في نظام بيع كتب، نبي نحدد من المسؤول عن إنشاء كائن Chapter داخل Book. أي نمط وأي سبب؟",
      en: "In a book system, who should create a Chapter inside a Book, and under which pattern?",
      ans: "Creator",
      whyAr: "Creator — لأن Book يحتوي ويجمع (Contains / Aggregates) كائنات Chapter.",
      whyEn: "Creator — because Book contains/aggregates Chapter objects."
    },
    {
      ar: "الواجهة CheckoutGUI تتواصل مباشرة مع DBMgr و Document و Loan، وهذا سبب ارتباط عالي وصعوبة دعم واجهة جوال. وش النمط اللي يحل المشكلة؟",
      en: "CheckoutGUI directly calls DBMgr, Document, and Loan, causing tight coupling and blocking a mobile UI. Which pattern fixes this?",
      ans: "Controller",
      whyAr: "Controller — يفصل طبقة العرض (UI) عن طبقة كائنات العمل ويستقبل أحداث النظام.",
      whyEn: "Controller — decouples Presentation (UI) from Business Objects and receives system events."
    },
    {
      ar: "في نظام الطلبات، كلاس Order يملك قائمة بنود الطلب وأسعارها. أي نمط يحدد أن Order هو المسؤول عن حساب getTotal()؟",
      en: "In an ordering system, Order holds its line items and prices. Which pattern assigns getTotal() to Order?",
      ans: "Information Expert",
      whyAr: "Information Expert — لأن Order يملك البيانات اللازمة لحساب المجموع.",
      whyEn: "Information Expert — Order holds the attributes required to compute the total."
    },
    {
      ar: "كلاس Config يقرأ إعدادات النظام ونريد ضمان وجود نسخة واحدة فقط بالذاكرة مع نقطة وصول عالمية. أي نمط نستخدم؟",
      en: "Class Config loads system settings and must have exactly one globally accessible instance. Which pattern?",
      ans: "Singleton",
      whyAr: "Singleton (GoF Creational) — بمُنشئ private ودالة public static getInstance().",
      whyEn: "Singleton (GoF Creational) — private constructor + public static getInstance()."
    },
    {
      ar: "كنترولر واحد بس يعالج تسجيل الدخول والاستعارة والإرجاع والدفع ويخزن 25 متغير وما يفوّض العمل لغيره. وش اسم هذي المشكلة؟",
      en: "A single controller handles login, checkout, return, and billing, stores 25 attributes, and never delegates. What anti-pattern is this?",
      ans: "Bloated Controller",
      whyAr: "Bloated Controller — أحد العيوب الرئيسية عند إساءة استخدام Controller (Slide 33).",
      whyEn: "Bloated Controller — the main liability of misusing Controller (Slide 33)."
    },
    {
      ar: "في Checkout، كلاس CheckoutController يملك u:User و d:Document المطلوبين لبناء Loan(u, d). ليش ينشئ CheckoutController كائن Loan؟",
      en: "During Checkout, CheckoutController holds u:User and d:Document needed for Loan(u, d). Which pattern justifies CheckoutController creating Loan?",
      ans: "Creator",
      whyAr: "Creator (شرط Initialization Data) — لأنه يملك بيانات التهيئة اللازمة لمُنشئ Loan.",
      whyEn: "Creator (Initialization Data criterion) — it has the data required to initialize Loan."
    }
  ];

  const CHOICES = ["Controller", "Information Expert", "Creator", "Singleton", "Bloated Controller"];
  let diyOrder = [];
  let diyIdx = 0;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function renderGraspDiy() {
    const host = document.getElementById("grasp-diy-view");
    const log = document.getElementById("grasp-log");
    if (!host) return;
    if (!diyOrder.length) diyOrder = shuffle(DIY_BANK);
    const q = diyOrder[diyIdx % diyOrder.length];
    const opts = shuffle(CHOICES);

    host.innerHTML = `
      <div class="diy-quiz-card">
        <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--cobalt-ink); margin-bottom:6px;">
          SCENARIO ${(diyIdx % diyOrder.length) + 1} / ${diyOrder.length}
        </div>
        <div style="font-weight:700; font-size:0.98rem;">${isAr() ? q.ar : q.en}</div>
        <div class="diy-choice-row">
          ${opts.map(c => `<button type="button" class="btn" data-diy-pick="${c}">${c}</button>`).join("")}
        </div>
      </div>
    `;
    if (log) log.textContent = isAr() ? "اختر النمط أو المشكلة الأنسب للسيناريو أعلاه." : "Select the pattern or anti-pattern that matches the scenario above.";

    host.querySelectorAll("[data-diy-pick]").forEach(btn => {
      btn.addEventListener("click", () => {
        const pick = btn.getAttribute("data-diy-pick");
        const ok = pick === q.ans;
        host.querySelectorAll("[data-diy-pick]").forEach(b => {
          b.classList.remove("btn-success", "btn-danger");
          if (b.getAttribute("data-diy-pick") === q.ans) b.classList.add("btn-success");
        });
        if (!ok) btn.classList.add("btn-danger");
        if (log) {
          log.textContent = (ok ? "✓ " : "✗ ") + (isAr() ? q.whyAr : q.whyEn);
        }
      });
    });
  }

  function syncMode() {
    document.getElementById("grasp-mode-demo")?.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
    document.getElementById("grasp-mode-diy")?.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
    document.getElementById("grasp-demo-ctrls").hidden = mode !== "demo";
    document.getElementById("grasp-diy-ctrls").hidden = mode !== "diy";
    document.getElementById("grasp-demo-view").hidden = mode !== "demo";
    document.getElementById("grasp-diy-view").hidden = mode !== "diy";
    if (mode === "demo") renderGraspSVG();
    else renderGraspDiy();
  }

  document.getElementById("grasp-mode-demo")?.addEventListener("click", () => { mode = "demo"; syncMode(); });
  document.getElementById("grasp-mode-diy")?.addEventListener("click", () => { mode = "diy"; syncMode(); });
  document.querySelectorAll("[data-grasp-scen]").forEach(btn => {
    btn.addEventListener("click", () => {
      scenKey = btn.getAttribute("data-grasp-scen");
      stageIdx = 0;
      document.querySelectorAll("[data-grasp-scen]").forEach(b => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      renderGraspSVG();
    });
  });
  document.getElementById("grasp-prev")?.addEventListener("click", () => {
    if (stageIdx > 0) { stageIdx--; renderGraspSVG(); }
  });
  document.getElementById("grasp-next")?.addEventListener("click", () => {
    const max = SCENARIOS[scenKey].stages.length - 1;
    if (stageIdx < max) { stageIdx++; renderGraspSVG(); }
  });
  document.getElementById("grasp-diy-rand")?.addEventListener("click", () => {
    diyIdx++;
    renderGraspDiy();
  });

  window.addEventListener("se:lang", () => { renderSingleton(); syncMode(); });
  window.addEventListener("se:theme", () => { if (mode === "demo") renderGraspSVG(); });

  renderSingleton();
  syncMode();
})();
