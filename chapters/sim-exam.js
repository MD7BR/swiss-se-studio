/* ==========================================================================
   CPCS 351 — Full Applied Exam Simulator (85 Marks, 3 Parts)
   Part 1: 6 Applied/Math + Q7 Matching + Q8 Live UML Bug-Fix SVG (40 Marks)
   Part 2: 5 Concise Original Scenario Short Answers (20 Marks)
   Part 3: Live Draw.io UML Studio — AutoShare EV Capstone (5 × 5 = 25 Marks)
   ========================================================================== */
(function () {
  "use strict";

  const isAr = () => (window.SE_UI ? window.SE_UI.getLang() === "ar" : true);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const pal = () => (window.SE_UI && window.SE_UI.getPalette ? window.SE_UI.getPalette() : {
    sheet: "#e6dfd0", card: "#ded6c5", inset: "#d2c9b7", border: "#1e1b17",
    ink: "#1a1815", muted: "#4a453c", cobalt: "#1e429f", vermilion: "#b83227",
    emerald: "#1c6b42", amber: "#b4690e"
  });

  /* -------------------- Countdown Timer (120:00) -------------------- */
  const TOTAL_SEC = 120 * 60;
  let remaining = TOTAL_SEC;
  let timerId = null;

  const clockEl = document.getElementById("se-hud-clock");
  const answeredEl = document.getElementById("se-hud-answered");

  function renderClock() {
    if (!clockEl) return;
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    clockEl.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    clockEl.classList.toggle("is-low", remaining <= 300);
  }

  function startTimer() {
    if (timerId) return;
    timerId = setInterval(() => {
      if (remaining > 0) { remaining--; renderClock(); }
      else { pauseTimer(); gradeExam(); }
    }, 1000);
  }

  function pauseTimer() {
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  function resetTimer() {
    pauseTimer();
    remaining = TOTAL_SEC;
    renderClock();
  }

  /* -------------------- Q7 Matching Sets (Randomized) -------------------- */
  const MATCH_SETS = [
    {
      titleAr: "طابق كل نشاط في دورة حياة البرمجيات بالمرحلة الأساسية الصحيحة:",
      titleEn: "Match each software lifecycle activity to its PRIMARY SDLC phase:",
      options: ["Requirements", "Design", "Implementation", "Testing", "Maintenance"],
      rows: [
        { ar: "مقابلة المستخدمين والملاحظة الميدانية لكتابة FR/NFR", en: "Interviewing users & observing workflow to write FR/NFR", ans: "Requirements" },
        { ar: "تقسيم النظام إلى موديولات وتصميم مخطط الكلاسات", en: "Modularizing architecture & designing UML class diagrams", ans: "Design" },
        { ar: "تنفيذ حالات اختبار الحدود لاكتشاف العيوب قبل الإطلاق", en: "Running BVA test cases to detect defects pre-release", ans: "Testing" },
        { ar: "إصدار تحديث أمني وإضافة ميزة بعد إطلاق النظام", en: "Shipping security patches & enhancements post-release", ans: "Maintenance" }
      ]
    },
    {
      titleAr: "طابق كل هدف نمذجة بمخطط UML الأنسب له:",
      titleEn: "Match each modeling goal to the BEST UML diagram:",
      options: ["Use Case Diagram", "Domain Class Diagram", "Sequence Diagram", "State Machine Diagram", "Activity Diagram"],
      rows: [
        { ar: "توضيح وظائف النظام الظاهرة للممثل الخارجي («include» / «extend»)", en: "External actor interactions & system boundary («include» / «extend»)", ans: "Use Case Diagram" },
        { ar: "تتبع دورة حياة كائن واحد وحالته (Reserved → InUse → Released)", en: "Lifecycle states & guards of ONE single object over time", ans: "State Machine Diagram" },
        { ar: "رسم الرسائل بين الكائنات بالترتيب الزمني وإطار alt", en: "Time-ordered messages across objects with alt/opt fragments", ans: "Sequence Diagram" },
        { ar: "تمثيل مهام متوازية (Fork/Join) موزعة على مسارات (Swimlanes)", en: "Concurrent tasks (Fork/Join) partitioned across Swimlanes", ans: "Activity Diagram" }
      ]
    },
    {
      titleAr: "طابق كل حادثة أمنية بالمفهوم الأمني المناسب (CIA / Privacy):",
      titleEn: "Match each security/privacy scenario to the exact concept:",
      options: ["Confidentiality", "Integrity", "Availability", "Privacy", "Authorization"],
      rows: [
        { ar: "تطبيق يحجز مواعيد لكنه يطلب جهات اتصالك وصورك بدون حاجة", en: "Booking app asks for contacts & photos unnecessarily", ans: "Privacy" },
        { ar: "هجوم DoS يوقف خوادم الموقع أثناء ذروة التسجيل", en: "DoS attack takes servers offline during peak registration", ans: "Availability" },
        { ar: "مهاجم يعدّل قيمة الفاتورة من 500 إلى 5 ريال أثناء النقل", en: "Attacker alters invoice total from 500 to 5 in transit", ans: "Integrity" },
        { ar: "منع مستخدم عادي من فتح لوحة صلاحيات المشرف", en: "Blocking a regular user from opening admin endpoints", ans: "Authorization" }
      ]
    }
  ];

  /* -------------------- Q8 UML Bug-Fix Cases (Live Inline SVG) -------------------- */
  const BUG_CASES = [
    {
      id: "rev-extend",
      promptAr: "افحص مخطط Use Case تحت — فيه خطأ UML مشهور جدا. وش الخطأ ووش التصحيح؟",
      promptEn: "Inspect the Use Case snippet below — it contains a classic UML error. Pick BOTH the flaw and exact fix:",
      bugAns: "extend-reversed",
      fixAns: "flip-extend",
      bugOpts: [
        { v: "extend-reversed", t: "«extend» points Base → Extension (reversed!)" },
        { v: "comp-wrong-end", t: "Composition diamond ◆ is on the Part instead of Whole" },
        { v: "merged-bars", t: "3 separate calls merged into 1 activation bar" },
        { v: "guard-as-state", t: "Guard [allowed] drawn as a State box" }
      ],
      fixOpts: [
        { v: "flip-extend", t: "Reverse arrow: Extension —«extend»→ Base" },
        { v: "move-diamond", t: "Move filled diamond ◆ onto the Whole class" },
        { v: "split-bars", t: "Draw 3 separate activation bars (1 per call/return)" },
        { v: "guard-on-arrow", t: "Put [allowed] in brackets on the transition arrow" }
      ],
      whyAr: "القاعدة الثابتة: سهم «extend» يطلع من الإضافة الاختيارية (Add Insurance) رايح للأساسية (Reserve EV)!",
      whyEn: "Rule: «extend» always points FROM the optional extension (Add Insurance) TO the base use case (Reserve EV)."
    },
    {
      id: "comp-part",
      promptAr: "افحص مخطط الكلاسات تحت — مكان المعين الممتلئ (◆) فيه غلط! وش الخطأ والتصحيح؟",
      promptEn: "Inspect the Class Diagram snippet below — the filled diamond ◆ is wrong. Pick the flaw & fix:",
      bugAns: "comp-wrong-end",
      fixAns: "move-diamond",
      bugOpts: [
        { v: "extend-reversed", t: "«extend» points Base → Extension (reversed!)" },
        { v: "comp-wrong-end", t: "Composition diamond ◆ is on the Part instead of Whole" },
        { v: "merged-bars", t: "3 separate calls merged into 1 activation bar" },
        { v: "guard-as-state", t: "Guard [allowed] drawn as a State box" }
      ],
      fixOpts: [
        { v: "flip-extend", t: "Reverse arrow: Extension —«extend»→ Base" },
        { v: "move-diamond", t: "Move filled diamond ◆ onto the Whole class" },
        { v: "split-bars", t: "Draw 3 separate activation bars (1 per call/return)" },
        { v: "guard-on-arrow", t: "Put [allowed] in brackets on the transition arrow" }
      ],
      whyAr: "المعين (◆ أو ◇) ينرسم دايم عند الكل (Vehicle)، مو عند الجزء (BatteryPack)!",
      whyEn: "The Whole-Part diamond (◆ or ◇) must always sit on the Whole end (Vehicle), never the Part (BatteryPack)."
    },
    {
      id: "merged-bar",
      promptAr: "افحص مخطط التسلسل تحت على :DBMgr — وش الخطأ في شريط التفعيل؟",
      promptEn: "Inspect the Sequence snippet below on :DBMgr — spot the activation bar error & fix:",
      bugAns: "merged-bars",
      fixAns: "split-bars",
      bugOpts: [
        { v: "extend-reversed", t: "«extend» points Base → Extension (reversed!)" },
        { v: "comp-wrong-end", t: "Composition diamond ◆ is on the Part instead of Whole" },
        { v: "merged-bars", t: "3 separate calls merged into 1 activation bar" },
        { v: "guard-as-state", t: "Guard [allowed] drawn as a State box" }
      ],
      fixOpts: [
        { v: "flip-extend", t: "Reverse arrow: Extension —«extend»→ Base" },
        { v: "move-diamond", t: "Move filled diamond ◆ onto the Whole class" },
        { v: "split-bars", t: "Draw 3 separate activation bars (1 per call/return)" },
        { v: "guard-on-arrow", t: "Put [allowed] in brackets on the transition arrow" }
      ],
      whyAr: "كل استدعاء متزامن مستقل لـ :DBMgr يفتح شريط تفعيل ويقفله مع سهم الرجوع — لا تدمجهم بشريط واحد!",
      whyEn: "Each distinct synchronous call to :DBMgr opens and closes its own activation bar on return."
    },
    {
      id: "guard-state",
      promptAr: "افحص مخطط الحالة تحت — فيه خلط بين الحالة (State) والشرط الحارس (Guard)!",
      promptEn: "Inspect the State snippet below — Guard and State are confused. Pick the flaw & fix:",
      bugAns: "guard-as-state",
      fixAns: "guard-on-arrow",
      bugOpts: [
        { v: "extend-reversed", t: "«extend» points Base → Extension (reversed!)" },
        { v: "comp-wrong-end", t: "Composition diamond ◆ is on the Part instead of Whole" },
        { v: "merged-bars", t: "3 separate calls merged into 1 activation bar" },
        { v: "guard-as-state", t: "Guard [allowed] drawn as a State box" }
      ],
      fixOpts: [
        { v: "flip-extend", t: "Reverse arrow: Extension —«extend»→ Base" },
        { v: "move-diamond", t: "Move filled diamond ◆ onto the Whole class" },
        { v: "split-bars", t: "Draw 3 separate activation bars (1 per call/return)" },
        { v: "guard-on-arrow", t: "Put [allowed] in brackets on the transition arrow" }
      ],
      whyAr: "الشرط الحارس [allowed] مو حالة يقعد فيها الكائن! ينكتب داخل أقواس مربعة فوق سهم الانتقال.",
      whyEn: "A Guard ([allowed]) is a Boolean condition on the transition arrow — NOT a state the object stays in."
    }
  ];

  /* -------------------- Procedural Part 1 Problems -------------------- */
  let probs = {};

  function generateProblems() {
    const q1Case = pick([
      { ans: "FR", why: "Actor + Action + Object in 'The system shall...' format", ar: "الجملة: <code>\"The system shall allow commuters to reserve seats online.\"</code> — وش تصنيفها الدقيق؟", en: "Statement: <code>\"The system shall allow commuters to reserve seats online.\"</code> — Classify it:" },
      { ans: "NFR-Good", why: "Metric + Threshold (≤2s) + Workload (95% peak load)", ar: "الجملة: <code>\"The system shall process ≥95% of bookings within 2 seconds under normal peak load.\"</code> — وش تقييمها الهندسي؟", en: "Statement: <code>\"The system shall process ≥95% of bookings within 2 seconds under normal peak load.\"</code> — Evaluate it:" },
      { ans: "NFR-Vague", why: "Unmeasurable word 'fast' — lacks metric, threshold, and workload", ar: "الجملة: <code>\"The reservation website shall be fast and user-friendly.\"</code> — وش تقييمها بالاختبار؟", en: "Statement: <code>\"The reservation website shall be fast and user-friendly.\"</code> — Verdict:" },
      { ans: "alt", why: "Mutually exclusive if/else branches in Sequence Diagrams", ar: "في مخطط تسلسل الدفع، نحتاج مسارين متنافيين: <code>[payment == approved]</code> أو <code>[else: declined]</code>. وش الإطار المدمج الصح؟", en: "In a checkout Sequence Diagram, we need mutually exclusive paths: <code>[payment == approved]</code> vs <code>[else: declined]</code>. Which fragment?" },
      { ans: "opt", why: "Single optional step with no else branch", ar: "نبي خطوة <code>applyCoupon()</code> تتنفذ فقط لو أدخل المستخدم كوبون (بدون فرع <code>else</code>). وش الإطار الصح؟", en: "<code>applyCoupon()</code> runs ONLY if a coupon was entered (no <code>else</code>). Which fragment?" },
      { ans: "create", why: "Avoid instantiating costly/sensitive objects until guards pass", ar: "نبي نمنع إنشاء كائن <code>:BoardingPass</code> إلا بعد نجاح الدفع عشان نوفر الذاكرة ونمنع التذاكر الوهمية. وش آلية UML؟", en: "Instantiate <code>:BoardingPass</code> only AFTER payment succeeds. Which UML technique applies?" },
      { ans: "boundary", why: "Separates external payment gateway / UI from core domain entities", ar: "بوابة الدفع الخارجية في مخطط التسلسل نوسمها ضمن أدوار <bdi dir=\"ltr\">BCE</bdi> بأي دور؟", en: "An external payment gateway in a BCE Sequence Diagram belongs to which stereotype group?" }
    ]);

    const q2Case = pick([
      { ans: "Controller", ar: "نبي نفصل واجهة المستخدم عن كائنات العمل عشان نقدر نضيف تطبيق جوال بدون تعديل منطق العمل. وش النمط؟", en: "Decouple UI screens from business entities so a mobile UI can be added without touching business logic. Which pattern?" },
      { ans: "Information Expert", ar: "كلاس <code>Document</code> يملك الخاصية <code>available</code>، فنُسند له دالة <code>isAvailable()</code> بدل وضعها في <code>DBMgr</code>. وش النمط؟", en: "Class <code>Document</code> owns <code>available</code>, so we assign <code>isAvailable()</code> to it instead of <code>DBMgr</code>. Which pattern?" },
      { ans: "Creator", ar: "كلاس <code>TrainTrip</code> يحتوي ويجمع كائنات <code>CabinSeat</code>، فنُسند لـ <code>TrainTrip</code> مسؤولية إنشاء <code>CabinSeat</code>. وش النمط؟", en: "Class <code>TrainTrip</code> aggregates/contains <code>CabinSeat</code>, so <code>TrainTrip</code> creates <code>CabinSeat</code>. Which pattern?" },
      { ans: "Singleton", ar: "كلاس <code>ConfigRegistry</code> لازم يكون له نسخة واحدة فقط بالذاكرة مع مُنشئ <code>private</code> ودالة <code>getInstance()</code>. وش النمط؟", en: "Class <code>ConfigRegistry</code> must have exactly one globally accessible instance via <code>private</code> constructor and <code>getInstance()</code>. Which pattern?" },
      { ans: "Bloated Controller", ar: "كنترولر واحد يستقبل 20 عملية مختلفة ويخزن بيانات المجال وما يفوض العمل لكائنات العمل. وش اسم هذي المشكلة؟", en: "One controller handles 20 unrelated system events, holds domain attributes, and never delegates. What anti-pattern is this?" }
    ]);

    const hasGap = Math.random() < 0.55;
    const q3 = hasGap
      ? { lo: 18, hi: 80, g1: 60, g2: 65, valid: 2, inv: 3, ans: 5, hasGap: true }
      : { lo: pick([1, 6, 10]), hi: pick([31, 50, 100]), valid: 1, inv: 2, ans: 3, hasGap: false };

    const isRobust = Math.random() < 0.5;
    const nVars = pick([2, 3, 4, 5]);
    const q4 = { isRobust, nVars, mult: isRobust ? 6 : 4, ans: (isRobust ? 6 : 4) * nVars + 1 };

    const q5 = pick([
      { min: 0.2, max: 0.8, step: 0.1, dec: 1, ask: "upper", ans: 0.9 },
      { min: 0.2, max: 0.8, step: 0.1, dec: 1, ask: "lower", ans: 0.1 },
      { min: 1, max: 31, step: 1, dec: 0, ask: "upper", ans: 32 },
      { min: 3, max: 15, step: 1, dec: 0, ask: "lower", ans: 2 },
      { min: 10, max: 50, step: 1, dec: 0, ask: "upper", ans: 51 }
    ]);

    const nCond = pick([2, 3, 4, 5]);
    const q6 = { nCond, ans: Math.pow(2, nCond) };

    const q7 = pick(MATCH_SETS);
    const q8 = pick(BUG_CASES);

    probs = { q1: q1Case, q2: q2Case, q3, q4, q5, q6, q7, q8 };
    renderPrompts();
    clearPart1();
  }

  function renderBugSvg(bug) {
    const svg = document.getElementById("se-q8-svg");
    if (!svg) return;
    const p = pal();
    let s = `<defs>
      <marker id="q8-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 1 1.5 L 9 5 L 1 8.5" fill="none" stroke="${p.vermilion}" stroke-width="2"/></marker>
      <marker id="q8-solid" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.cobalt}"/></marker>
    </defs>`;
    s += `<rect x="6" y="6" width="668" height="173" rx="6" fill="${p.inset}" stroke="${p.border}" stroke-width="1.4"/>`;
    if (bug.id === "rev-extend") {
      s += `<ellipse cx="185" cy="94" rx="95" ry="34" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="2.2"/>`;
      s += `<text x="185" y="99" text-anchor="middle" fill="${p.ink}" font-size="13" font-weight="800">Reserve EV</text>`;
      s += `<ellipse cx="505" cy="94" rx="100" ry="34" fill="${p.sheet}" stroke="${p.vermilion}" stroke-width="2.2"/>`;
      s += `<text x="505" y="99" text-anchor="middle" fill="${p.ink}" font-size="13" font-weight="800">Add Insurance</text>`;
      s += `<line x1="280" y1="94" x2="402" y2="94" stroke="${p.vermilion}" stroke-width="2.6" stroke-dasharray="7 5" marker-end="url(#q8-arr)"/>`;
      s += `<text x="342" y="81" text-anchor="middle" fill="${p.vermilion}" font-size="12" font-weight="800">«extend»</text>`;
      s += `<text x="342" y="156" text-anchor="middle" fill="${p.muted}" font-size="10.5">(Add Insurance is OPTIONAL)</text>`;
    } else if (bug.id === "comp-part") {
      s += `<rect x="95" y="54" width="150" height="72" rx="4" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="2"/>`;
      s += `<line x1="95" y1="82" x2="245" y2="82" stroke="${p.cobalt}"/>`;
      s += `<text x="170" y="73" text-anchor="middle" fill="${p.ink}" font-size="13" font-weight="800">Vehicle</text>`;
      s += `<text x="170" y="106" text-anchor="middle" fill="${p.muted}" font-size="10">(Whole)</text>`;
      s += `<rect x="435" y="54" width="150" height="72" rx="4" fill="${p.sheet}" stroke="${p.vermilion}" stroke-width="2"/>`;
      s += `<line x1="435" y1="82" x2="585" y2="82" stroke="${p.vermilion}"/>`;
      s += `<text x="510" y="73" text-anchor="middle" fill="${p.ink}" font-size="13" font-weight="800">BatteryPack</text>`;
      s += `<text x="510" y="106" text-anchor="middle" fill="${p.muted}" font-size="10">(Part)</text>`;
      s += `<line x1="245" y1="90" x2="415" y2="90" stroke="${p.vermilion}" stroke-width="2.6"/>`;
      s += `<polygon points="435,90 423,82 411,90 423,98" fill="${p.vermilion}"/>`;
      s += `<text x="340" y="156" text-anchor="middle" fill="${p.muted}" font-size="10.5">(Deleting Vehicle destroys its BatteryPack)</text>`;
    } else if (bug.id === "merged-bar") {
      s += `<rect x="130" y="18" width="130" height="32" rx="4" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/>`;
      s += `<text x="195" y="39" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="800" text-decoration="underline">:BookingCtrl</text>`;
      s += `<line x1="195" y1="50" x2="195" y2="168" stroke="${p.muted}" stroke-dasharray="5 4"/>`;
      s += `<rect x="430" y="18" width="130" height="32" rx="4" fill="${p.sheet}" stroke="${p.vermilion}" stroke-width="1.8"/>`;
      s += `<text x="495" y="39" text-anchor="middle" fill="${p.ink}" font-size="12" font-weight="800" text-decoration="underline">:DBMgr</text>`;
      s += `<line x1="495" y1="50" x2="495" y2="168" stroke="${p.muted}" stroke-dasharray="5 4"/>`;
      s += `<rect x="189" y="64" width="12" height="96" fill="${p.cobalt}" opacity="0.3" stroke="${p.cobalt}"/>`;
      s += `<rect x="489" y="68" width="12" height="90" fill="${p.vermilion}" opacity="0.35" stroke="${p.vermilion}" stroke-width="1.8"/>`;
      [["getUser()", 78], ["getVehicle()", 112], ["saveBooking()", 146]].forEach(([lbl, y]) => {
        s += `<line x1="201" y1="${y}" x2="487" y2="${y}" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#q8-solid)"/>`;
        s += `<text x="344" y="${y - 6}" text-anchor="middle" fill="${p.ink}" font-size="10.5" font-weight="700">${lbl}</text>`;
      });
    } else {
      s += `<rect x="65" y="66" width="130" height="50" rx="10" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="2"/>`;
      s += `<text x="130" y="96" text-anchor="middle" fill="${p.ink}" font-size="12.5" font-weight="800">Available</text>`;
      s += `<line x1="195" y1="91" x2="262" y2="91" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#q8-solid)"/>`;
      s += `<rect x="265" y="66" width="145" height="50" rx="10" fill="${p.vermilion}" fill-opacity="0.14" stroke="${p.vermilion}" stroke-width="2.2"/>`;
      s += `<text x="337" y="96" text-anchor="middle" fill="${p.vermilion}" font-size="12.5" font-weight="800">[allowed]</text>`;
      s += `<line x1="410" y1="91" x2="478" y2="91" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#q8-solid)"/>`;
      s += `<rect x="480" y="66" width="130" height="50" rx="10" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="2"/>`;
      s += `<text x="545" y="96" text-anchor="middle" fill="${p.ink}" font-size="12.5" font-weight="800">Borrowed</text>`;
      s += `<text x="340" y="152" text-anchor="middle" fill="${p.muted}" font-size="10.5">(Last reference copy cannot be borrowed)</text>`;
    }
    svg.innerHTML = s;
  }

  function renderPrompts() {
    const ar = isAr();
    const { q1, q2, q3, q4, q5, q6, q7, q8 } = probs;

    document.getElementById("se-prompt-q1").innerHTML = ar ? q1.ar : q1.en;
    document.getElementById("se-prompt-q2").innerHTML = ar ? q2.ar : q2.en;

    document.getElementById("se-prompt-q3").innerHTML = q3.hasGap
      ? (ar ? `حقل يقبل العمر من <code>${q3.lo}</code> إلى <code>${q3.hi}</code> <strong>ما عدا</strong> <code>${q3.g1}</code> إلى <code>${q3.g2}</code>. كم إجمالي عدد فئات <bdi dir="ltr">EP</bdi>؟`
            : `An age field accepts <code>${q3.lo}</code> to <code>${q3.hi}</code> <strong>EXCEPT</strong> <code>${q3.g1}</code> to <code>${q3.g2}</code>. Total EP partitions?`)
      : (ar ? `حقل يقبل أرقام صحيحة من <code>${q3.lo}</code> إلى <code>${q3.hi}</code>. كم إجمالي عدد فئات <bdi dir="ltr">EP</bdi>؟`
            : `An integer field accepts <code>${q3.lo}</code> to <code>${q3.hi}</code>. Total EP partitions?`);

    document.getElementById("se-prompt-q4").innerHTML = ar
      ? `دالة لها <code>n = ${q4.nVars}</code> متغيرات مستقلة. كم عدد حالات الاختبار بـ <strong><bdi dir="ltr">${q4.isRobust ? "Robust BVA (6n + 1)" : "Standard BVA (4n + 1)"}</bdi></strong>؟`
      : `A function has <code>n = ${q4.nVars}</code> variables. Total tests for <strong>${q4.isRobust ? "Robust BVA (6n + 1)" : "Standard BVA (4n + 1)"}</strong>?`;

    const askTxtAr = q5.ask === "upper" ? "فوق الحد العلوي مباشرة (<code>max + step</code>)" : "تحت الحد السفلي مباشرة (<code>min − step</code>)";
    const askTxtEn = q5.ask === "upper" ? "just above max (<code>max + step</code>)" : "just below min (<code>min − step</code>)";
    document.getElementById("se-prompt-q5").innerHTML = ar
      ? `حقل يقبل القيم من <code>${q5.min}</code> إلى <code>${q5.max}</code>. وش قيمة الاختبار الحدية ${askTxtAr}؟`
      : `A field accepts <code>${q5.min}</code> to <code>${q5.max}</code>. What is the BVA value ${askTxtEn}?`;

    document.getElementById("se-prompt-q6").innerHTML = ar
      ? `جدول قرارات فيه <code>n = ${q6.nCond}</code> شروط ثنائية (<bdi dir="ltr">True/False</bdi>). كم عدد القواعد الكلي؟`
      : `A Decision Table has <code>n = ${q6.nCond}</code> binary conditions. Total rule combinations?`;

    // Q7 Matching
    document.getElementById("se-prompt-q7").textContent = ar ? q7.titleAr : q7.titleEn;
    const grid = document.getElementById("se-m7-grid");
    const optsHtml = '<option value="">-- Match --</option>' + q7.options.map(o => `<option value="${o}">${o}</option>`).join("");
    grid.innerHTML = q7.rows.map((row, idx) => `
      <div class="match-row">
        <span class="match-prompt">${idx + 1}. ${ar ? row.ar : row.en}</span>
        <select class="exam-input" id="se-m7-${idx}" data-match-q7 style="min-width:0; width:100%;">${optsHtml}</select>
      </div>
    `).join("");

    // Q8 Bug Fix SVG + Dropdowns
    document.getElementById("se-prompt-q8").textContent = ar ? q8.promptAr : q8.promptEn;
    renderBugSvg(q8);
    const bugSel = document.getElementById("se-ans-q8-bug");
    const fixSel = document.getElementById("se-ans-q8-fix");
    bugSel.innerHTML = '<option value="">-- 1) Spot the UML Bug --</option>' + q8.bugOpts.map(o => `<option value="${o.v}">${o.t}</option>`).join("");
    fixSel.innerHTML = '<option value="">-- 2) Exact Fix --</option>' + q8.fixOpts.map(o => `<option value="${o.v}">${o.t}</option>`).join("");
  }

  function clearPart1() {
    for (let i = 1; i <= 8; i++) {
      document.getElementById("se-card-q" + i)?.classList.remove("is-ok", "is-bad");
      const fb = document.getElementById("se-fb-q" + i);
      if (fb) { fb.className = "exam-fb"; fb.innerHTML = ""; }
      const inp = document.getElementById("se-ans-q" + i);
      if (inp) inp.value = "";
    }
    ["se-ans-q8-bug", "se-ans-q8-fix"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.value = ""; el.classList.remove("is-ok", "is-bad"); }
    });
    document.querySelectorAll("[data-match-q7]").forEach(el => { el.value = ""; el.classList.remove("is-ok", "is-bad"); });
    updateAnswered();
  }

  function updateAnswered() {
    let cnt = 0;
    for (let i = 1; i <= 6; i++) {
      const el = document.getElementById("se-ans-q" + i);
      if (el && el.value.trim() !== "") cnt++;
    }
    if (Array.from(document.querySelectorAll("[data-match-q7]")).some(el => el.value !== "")) cnt++;
    if (document.getElementById("se-ans-q8-bug")?.value || document.getElementById("se-ans-q8-fix")?.value) cnt++;
    for (let i = 1; i <= 5; i++) {
      const pad = document.getElementById("se-w-pad-" + i);
      const rub = document.getElementById("se-rubric-" + i);
      if ((pad && pad.value.trim() !== "") || (rub && rub.value !== "")) cnt++;
    }
    for (let i = 1; i <= 5; i++) {
      const rub = document.getElementById("se-rubric-u" + i);
      if (rub && rub.value !== "") cnt++;
    }
    if (answeredEl) answeredEl.textContent = `${cnt} / 18`;
  }

  /* -------------------- Grade Full 85-Mark Exam -------------------- */
  function gradeExam() {
    const ar = isAr();
    let p1Score = 0;

    const showFb = (id, ok, ptsEarned, maxPts, expected, bodyHtml) => {
      const card = document.getElementById("se-card-" + id);
      const fb = document.getElementById("se-fb-" + id);
      card.classList.toggle("is-ok", ok);
      card.classList.toggle("is-bad", !ok);
      fb.className = "exam-fb show " + (ok ? "ok" : "bad");
      const head = ok
        ? (ar ? `✓ إجابة صحيحة (+${ptsEarned} / ${maxPts})` : `✓ Correct (+${ptsEarned} / ${maxPts})`)
        : (ar ? `✗ الدرجة: ${ptsEarned} / ${maxPts} — الصح: ${expected}` : `✗ Score: ${ptsEarned} / ${maxPts} — Expected: ${expected}`);
      fb.innerHTML = `<div class="exam-fb-head">${head}</div><div class="exam-fb-steps">${bodyHtml}</div>`;
      p1Score += ptsEarned;
    };

    // Q1
    {
      const ok = (document.getElementById("se-ans-q1").value || "").trim() === probs.q1.ans;
      showFb("q1", ok, ok ? 5 : 0, 5, probs.q1.ans, `<strong>Rule:</strong> ${probs.q1.why}`);
    }
    // Q2
    {
      const ok = document.getElementById("se-ans-q2").value === probs.q2.ans;
      showFb("q2", ok, ok ? 5 : 0, 5, probs.q2.ans, `<math display="block"><mtext>Pattern</mtext><mo>=</mo><mtext>${probs.q2.ans}</mtext></math>`);
    }
    // Q3
    {
      const raw = document.getElementById("se-ans-q3").value.trim();
      const ok = raw !== "" && Number(raw) === probs.q3.ans;
      showFb("q3", ok, ok ? 5 : 0, 5, probs.q3.ans, `<math display="block"><msub><mi>T</mi><mtext>EP</mtext></msub><mo>=</mo><mn>${probs.q3.valid}</mn><mo>+</mo><mn>${probs.q3.inv}</mn><mo>=</mo><mn>${probs.q3.ans}</mn></math>`);
    }
    // Q4
    {
      const raw = document.getElementById("se-ans-q4").value.trim();
      const ok = raw !== "" && Number(raw) === probs.q4.ans;
      showFb("q4", ok, ok ? 5 : 0, 5, probs.q4.ans, `<math display="block"><mi>T</mi><mo>=</mo><mn>${probs.q4.mult}</mn><mo>(</mo><mn>${probs.q4.nVars}</mn><mo>)</mo><mo>+</mo><mn>1</mn><mo>=</mo><mn>${probs.q4.ans}</mn></math>`);
    }
    // Q5
    {
      const raw = document.getElementById("se-ans-q5").value.trim();
      const ok = raw !== "" && Math.abs(Number(raw) - probs.q5.ans) < 1e-6;
      const op = probs.q5.ask === "upper" ? "+" : "−";
      const edge = probs.q5.ask === "upper" ? probs.q5.max : probs.q5.min;
      showFb("q5", ok, ok ? 5 : 0, 5, probs.q5.ans, `<math display="block"><mtext>BV</mtext><mo>=</mo><mn>${edge}</mn><mo>${op}</mo><mn>${probs.q5.step}</mn><mo>=</mo><mn>${probs.q5.ans}</mn></math>`);
    }
    // Q6
    {
      const raw = document.getElementById("se-ans-q6").value.trim();
      const ok = raw !== "" && Number(raw) === probs.q6.ans;
      showFb("q6", ok, ok ? 5 : 0, 5, probs.q6.ans, `<math display="block"><msup><mn>2</mn><mn>${probs.q6.nCond}</mn></msup><mo>=</mo><mn>${probs.q6.ans}</mn></math>`);
    }
    // Q7 Matching (5 pts proportional)
    {
      let right = 0;
      probs.q7.rows.forEach((row, idx) => {
        const el = document.getElementById("se-m7-" + idx);
        const ok = el && el.value === row.ans;
        if (el) { el.classList.toggle("is-ok", ok); el.classList.toggle("is-bad", !ok); }
        if (ok) right++;
      });
      const pts = Math.round((right / probs.q7.rows.length) * 5 * 10) / 10;
      const key = probs.q7.rows.map((r, i) => `${i + 1}→${r.ans}`).join(" · ");
      showFb("q7", right === probs.q7.rows.length, pts, 5, `${right}/4`, key);
    }
    // Q8 Bug-Fix (2.5 + 2.5 = 5 pts)
    {
      const bEl = document.getElementById("se-ans-q8-bug");
      const fEl = document.getElementById("se-ans-q8-fix");
      const bOk = bEl.value === probs.q8.bugAns;
      const fOk = fEl.value === probs.q8.fixAns;
      bEl.classList.toggle("is-ok", bOk); bEl.classList.toggle("is-bad", !bOk);
      fEl.classList.toggle("is-ok", fOk); fEl.classList.toggle("is-bad", !fOk);
      const pts = (bOk ? 2.5 : 0) + (fOk ? 2.5 : 0);
      showFb("q8", bOk && fOk, pts, 5, `${probs.q8.bugAns} + ${probs.q8.fixAns}`, ar ? probs.q8.whyAr : probs.q8.whyEn);
    }

    // Part 2 Rubric (5 × 4 = 20 pts)
    let p2Score = 0;
    for (let i = 1; i <= 5; i++) {
      const rub = document.getElementById("se-rubric-" + i);
      if (rub && rub.value !== "") p2Score += Number(rub.value);
    }

    // Part 3 UML Studio Rubric (5 × 5 = 25 pts)
    let p3Score = 0;
    for (let i = 1; i <= 5; i++) {
      const rub = document.getElementById("se-rubric-u" + i);
      if (rub && rub.value !== "") p3Score += Number(rub.value);
    }

    const total = Math.round((p1Score + p2Score + p3Score) * 10) / 10;
    const banner = document.getElementById("se-grade-banner");
    banner.classList.add("show");
    document.getElementById("se-grade-total").textContent = `${total} / 85`;
    document.getElementById("se-grade-breakdown").textContent = ar
      ? `القسم 1 (تلقائي): ${p1Score} / 40  ·  القسم 2 (قصير): ${p2Score} / 20  ·  القسم 3 (رسم UML): ${p3Score} / 25`
      : `Part 1 (Auto): ${p1Score} / 40  ·  Part 2 (Short): ${p2Score} / 20  ·  Part 3 (UML): ${p3Score} / 25`;
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function resetExam() {
    resetTimer();
    generateProblems();
    for (let i = 1; i <= 5; i++) {
      const pad = document.getElementById("se-w-pad-" + i);
      const rub = document.getElementById("se-rubric-" + i);
      if (pad) pad.value = "";
      if (rub) rub.value = "";
    }
    for (let i = 1; i <= 5; i++) {
      const rub = document.getElementById("se-rubric-u" + i);
      if (rub) rub.value = "";
    }
    document.getElementById("se-grade-banner")?.classList.remove("show");
    updateAnswered();
  }

  /* -------------------- Part 3 Tab Switcher & 5 Live AutoShare UML Studios (DIY-First Exam Mode) -------------------- */
  document.querySelectorAll("[data-p3-tab]").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-p3-tab");
      document.querySelectorAll("[data-p3-tab]").forEach(b => b.setAttribute("aria-selected", b === btn ? "true" : "false"));
      document.querySelectorAll("[data-p3-pane]").forEach(p => { p.hidden = p.getAttribute("data-p3-pane") !== key; });
    });
  });

  if (window.SE_UML_STUDIO) {
    // 1) AutoShare Use Case Studio
    window.SE_UML_STUDIO.mount("exam-uml-uc", {
      mode: "usecase",
      initialTab: "diy",
      examMode: true,
      scenarios: [
        {
          titleAr: "AutoShare · مخطط حالات الاستخدام (Use Case)",
          titleEn: "AutoShare · Use Case Diagram",
          scenarioAr: "السائق (Driver) يحجز سيارة كهربائية (Reserve EV) ويسلمها (Return EV). فحص الرخصة (Verify License) إلزامي («include» ←)، وإضافة التأمين (Add Insurance) اختياري («extend» يرجع للأساسية!). الدفع مرتبط ببوابة خارجية (PayGW).",
          scenarioEn: "Driver runs Reserve EV and Return EV. Verify License is mandatory (Reserve EV —«include»→ Verify License), Add Insurance is optional (Add Insurance —«extend»→ Reserve EV!), and PayGW handles charging.",
          referenceModel: {
            nodes: [
              { id: "a1", type: "actor", label: "Driver", x: 74, y: 185 },
              { id: "a2", type: "usecase", label: "Reserve EV", x: 300, y: 150 },
              { id: "a3", type: "usecase", label: "Return EV", x: 300, y: 295 },
              { id: "a4", type: "usecase", label: "Verify License", x: 600, y: 90 },
              { id: "a5", type: "usecase", label: "Add Insurance", x: 600, y: 235 },
              { id: "a6", type: "actor", label: "PayGW", x: 756, y: 150 }
            ],
            edges: [
              { id: "e1", from: "a1", to: "a2", type: "association", label: "" },
              { id: "e2", from: "a1", to: "a3", type: "association", label: "" },
              { id: "e3", from: "a2", to: "a4", type: "include", label: "«include»" },
              { id: "e4", from: "a5", to: "a2", type: "extend", label: "«extend»" },
              { id: "e5", from: "a2", to: "a6", type: "association", label: "" }
            ]
          }
        }
      ]
    });

    // 2) AutoShare Domain Class Studio
    window.SE_UML_STUDIO.mount("exam-uml-cls", {
      mode: "class",
      initialTab: "diy",
      examMode: true,
      scenarios: [
        {
          titleAr: "AutoShare · مخطط الكلاسات (Domain Class)",
          titleEn: "AutoShare · Domain Class Diagram",
          scenarioAr: "السائق (Driver) يسوي حجوزات (EVBooking). السيارة (Vehicle) تملك بطارية (BatteryPack) بتركيب قوي (◆)، والحجز يصدر رمز فتح (UnlockKey) بتركيب قوي (◆) ويرتبط بالسيارة وبـ Payment (1 إلى 0..1).",
          scenarioEn: "Driver — EVBooking (Association), Vehicle ◆— BatteryPack (Composition), EVBooking ◆— UnlockKey (Composition), EVBooking — Vehicle, EVBooking — 0..1 Payment.",
          referenceModel: {
            nodes: [
              { id: "c1", type: "class", label: "Driver", sub: "id, licenseNo", x: 120, y: 105 },
              { id: "c2", type: "class", label: "EVBooking", sub: "refId, status", x: 410, y: 105 },
              { id: "c3", type: "class", label: "Vehicle", sub: "plate, rangeKm", x: 120, y: 280 },
              { id: "c4", type: "class", label: "BatteryPack", sub: "capacityKWh", x: 410, y: 280 },
              { id: "c5", type: "class", label: "UnlockKey", sub: "pinCode, expiry", x: 690, y: 105 },
              { id: "c6", type: "class", label: "Payment", sub: "payId, amount", x: 690, y: 280 }
            ],
            edges: [
              { id: "r1", from: "c1", to: "c2", type: "association", label: "1 : 0..*" },
              { id: "r2", from: "c3", to: "c4", type: "composition", label: "1 : 1" },
              { id: "r3", from: "c2", to: "c5", type: "composition", label: "1 : 0..1" },
              { id: "r4", from: "c2", to: "c6", type: "association", label: "1 : 0..1" },
              { id: "r5", from: "c2", to: "c3", type: "association", label: "0..* : 1" }
            ]
          }
        }
      ]
    });

    // 3) AutoShare Sequence BCE + alt + create
    window.SE_UML_STUDIO.mount("exam-uml-seq", {
      mode: "sequence",
      initialTab: "diy",
      examMode: true,
      scenarios: [
        {
          titleAr: "AutoShare · مخطط التسلسل (BCE + alt + «create»)",
          titleEn: "AutoShare · Sequence Diagram (BCE + alt + «create»)",
          scenarioAr: "السائق (Driver) يطلب حجز من واجهة («boundary» :ShareUI) ← منسق («control» :ShareCtrl) يفحص الرخصة ثم يخصم من بوابة خارجية («external» :PayGW). داخل [alt]: لو مقبول ينشئ رمز فتح («create» :UnlockKey)، وإلا يرجع خطأ!",
          scenarioEn: "Driver → «boundary» :ShareUI → «control» :ShareCtrl → «entity» :Vehicle → «external» :PayGW. Inside alt: [approved] dynamically creates «entity» :UnlockKey; [else] returns error.",
          referenceModel: {
            nodes: [
              { id: "s1", type: "actor", label: "Driver", x: 56, y: 40 },
              { id: "s2", type: "object", stereo: "«boundary»", label: ":ShareUI", x: 180, y: 40 },
              { id: "s3", type: "object", stereo: "«control»", label: ":ShareCtrl", x: 318, y: 40 },
              { id: "s4", type: "object", stereo: "«entity»", label: ":Vehicle", x: 456, y: 40 },
              { id: "s5", type: "object", stereo: "«external»", label: ":PayGW", x: 598, y: 40 },
              { id: "s6", type: "object", stereo: "«entity»", label: ":UnlockKey", x: 742, y: 40 }
            ],
            fragments: [
              { kind: "alt", guard: "[approved]", elseGuard: "[else: declined]", startIdx: 6, endIdx: 7, splitIdx: 7, x1: 112, x2: 808 }
            ],
            edges: [
              { id: "q1", from: "s1", to: "s2", type: "sync", label: "1: reserveEV()" },
              { id: "q2", from: "s2", to: "s3", type: "sync", label: "1.1: book(evId)" },
              { id: "q3", from: "s3", to: "s4", type: "sync", label: "1.2: checkAvail()" },
              { id: "q3r", from: "s4", to: "s3", type: "return", label: "avail: true" },
              { id: "q4", from: "s3", to: "s5", type: "sync", label: "1.3: charge()" },
              { id: "q4r", from: "s5", to: "s3", type: "return", label: "approved" },
              { id: "q5", from: "s3", to: "s6", type: "create", label: "«create» Key()" },
              { id: "q6", from: "s3", to: "s2", type: "return", label: "error: declined" }
            ]
          }
        }
      ]
    });

    // 4) AutoShare State Machine
    window.SE_UML_STUDIO.mount("exam-uml-st", {
      mode: "state",
      initialTab: "diy",
      examMode: true,
      scenarios: [
        {
          titleAr: "AutoShare · مخطط الحالة (State Machine)",
          titleEn: "AutoShare · State Machine Diagram",
          scenarioAr: "الحجز يبدأ Reserved؛ عند فتح السيارة والتحقق من الرخصة (unlock [eligible]) يصير Active ثم عند التسليم returnEV() → ◉ End. ولو تأخر 15 دقيقة (after(15m)) ينتقل لحاله إلى Expired → ◉.",
          scenarioEn: "Reservation starts Reserved → unlock [eligible] → Active → returnEV() → Final ◉. Missing pickup triggers after(15m) → Expired → Final ◉.",
          referenceModel: {
            nodes: [
              { id: "t0", type: "initial", label: "Start", x: 64, y: 130 },
              { id: "t1", type: "state", label: "Reserved", x: 205, y: 130 },
              { id: "t2", type: "state", label: "Active", x: 455, y: 130 },
              { id: "t3", type: "state", label: "Expired", x: 455, y: 280 },
              { id: "t4", type: "final", label: "End", x: 705, y: 195 }
            ],
            edges: [
              { id: "te0", from: "t0", to: "t1", type: "transition", label: "reserve" },
              { id: "te1", from: "t1", to: "t2", type: "transition", label: "unlock [eligible]" },
              { id: "te2", from: "t2", to: "t4", type: "transition", label: "returnEV" },
              { id: "te3", from: "t1", to: "t3", type: "transition", label: "after(15m)" },
              { id: "te4", from: "t3", to: "t4", type: "transition", label: "freeCar" }
            ]
          }
        }
      ]
    });

    // 5) AutoShare Activity Flow (Decision ◇ + Fork/Join ━━━)
    window.SE_UML_STUDIO.mount("exam-uml-act", {
      mode: "activity",
      initialTab: "diy",
      examMode: true,
      scenarios: [
        {
          titleAr: "AutoShare · مخطط الأنشطة (Decision ◇ + Fork/Join ━━━)",
          titleEn: "AutoShare · Activity Flow (Decision ◇ + Fork/Join ━━━)",
          scenarioAr: "السائق يختار السيارة ← قرار [License OK? ◇]: لو [invalid] يعرض رفض وينتهي ◉، ولو [valid] ينقسم التنفيذ بالتوازي (Fork ━━━) بين خصم الأجرة وفتح باب السيارة ثم يتوحد (Join ━━━) لبدء الرحلة والنهاية ◉.",
          scenarioEn: "● → Select EV → License OK? ◇: [invalid] → Show Reject → ◉ | [valid] → FORK ━━━ → (Charge Fare || Unlock EV Door) → JOIN ━━━ → Start Trip → ◉.",
          referenceModel: {
            nodes: [
              { id: "k0", type: "initial", label: "Start", x: 100, y: 50 },
              { id: "k1", type: "action", label: "Select EV", x: 280, y: 50 },
              { id: "k2", type: "decision", label: "License OK?", x: 470, y: 50 },
              { id: "k3", type: "action", label: "Show Reject", x: 685, y: 50 },
              { id: "k4", type: "fork", label: "Fork", x: 470, y: 150 },
              { id: "k5", type: "action", label: "Charge Fare", x: 320, y: 245 },
              { id: "k6", type: "action", label: "Unlock EV Door", x: 620, y: 245 },
              { id: "k7", type: "fork", label: "Join", x: 470, y: 340 },
              { id: "k8", type: "action", label: "Start Trip", x: 470, y: 425 },
              { id: "k9", type: "final", label: "End", x: 685, y: 425 }
            ],
            edges: [
              { id: "ae1", from: "k0", to: "k1", type: "flow", label: "" },
              { id: "ae2", from: "k1", to: "k2", type: "flow", label: "" },
              { id: "ae3", from: "k2", to: "k3", type: "flow", label: "[invalid]" },
              { id: "ae4", from: "k3", to: "k9", type: "flow", label: "" },
              { id: "ae5", from: "k2", to: "k4", type: "flow", label: "[valid]" },
              { id: "ae6", from: "k4", to: "k5", type: "flow", label: "" },
              { id: "ae7", from: "k4", to: "k6", type: "flow", label: "" },
              { id: "ae8", from: "k5", to: "k7", type: "flow", label: "" },
              { id: "ae9", from: "k6", to: "k7", type: "flow", label: "" },
              { id: "ae10", from: "k7", to: "k8", type: "flow", label: "" },
              { id: "ae11", from: "k8", to: "k9", type: "flow", label: "" }
            ]
          }
        }
      ]
    });
  }

  document.getElementById("se-timer-start")?.addEventListener("click", startTimer);
  document.getElementById("se-timer-pause")?.addEventListener("click", pauseTimer);
  document.getElementById("se-timer-reset")?.addEventListener("click", resetTimer);
  document.getElementById("se-grade-exam")?.addEventListener("click", gradeExam);
  document.getElementById("se-reset-exam")?.addEventListener("click", resetExam);
  document.getElementById("se-rand-part1")?.addEventListener("click", () => {
    generateProblems();
    document.getElementById("se-grade-banner")?.classList.remove("show");
  });

  document.addEventListener("input", e => {
    if (e.target.matches(".exam-input, .scratchpad")) updateAnswered();
  });
  document.addEventListener("change", e => {
    if (e.target.matches(".exam-input, [data-se-rubric]")) updateAnswered();
  });

  window.addEventListener("se:lang", renderPrompts);
  window.addEventListener("se:theme", () => { if (probs.q8) renderBugSvg(probs.q8); });
  renderClock();
  generateProblems();
})();
