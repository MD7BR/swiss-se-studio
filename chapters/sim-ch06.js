/* ==========================================================================
   CPCS 351 — Ch 06 Interactive Simulator (sim-ch06.js)
   Dual-mode (Watch Demo / Run Yourself) SDLC Model & V&V Scenario Classifier
   with Fisher-Yates randomization and live theme-aware Swiss SVG gauges.
   ========================================================================== */
(function () {
  "use strict";

  const SCENARIOS = [
    {
      id: "medical-device",
      titleAr: "نظام تحكم بجهاز طبي متطلباته ثابتة ومعتمدة مسبقا",
      titleEn: "Safety-Critical Medical Controller with Frozen Regulatory Specs",
      descAr: "فريقان في مدينتين يبنيان برنامج جهاز طبي بمتطلبات تنظيمية ثابتة لا تتغير، ويحتاجان توثيقا كاملا ومعالم واضحة. قبل البرمجة، أجرى الفريق جلسة فحص بقائمة أخطاء (Checklist) على التصميم.",
      descEn: "Two distributed teams build a regulated medical controller with frozen, stable requirements requiring strict milestones and formal docs. Before coding, reviewers run a checklist inspection on the design.",
      model: "Waterfall",
      vv: "Static Verification",
      gauges: { stability: 95, risk: 30, userLoop: 20, speed: 25 },
      stepsAr: [
        "الخطوة 1: لاحظ أن المتطلبات ثابتة وواضحة وموثقة مسبقا (ثبات 95%) مع فريق متعدد المواقع — هذا يطابق تماما شروط النموذج الشلالي (Waterfall).",
        "الخطوة 2: الفريق فحص مستند التصميم بقائمة فحص (Checklist) بدون تشغيل كود — هذا Inspection وهو Static Verification.",
        "الخلاصة: النموذج = Waterfall | فحص الجودة = Static Verification."
      ],
      stepsEn: [
        "Step 1: Requirements are frozen and well-understood (95% stability) across distributed teams — classic Waterfall fit.",
        "Step 2: Checklist review on design without executing code is Inspection = Static Verification.",
        "Result: Model = Waterfall | Quality Check = Static Verification."
      ]
    },
    {
      id: "startup-app",
      titleAr: "تطبيق توصيل ناشئ تتغير متطلباته أسبوعيا",
      titleEn: "Fast-Moving Delivery Startup with Weekly Changing Requirements",
      descAr: "شركة ناشئة تحتاج إطلاق ميزات جديدة كل أسبوعين مع عميل متواجد يوميا وتغييرات سريعة حسب السوق. في نهاية كل دورة، يختبر المستخدم التطبيق الفعلي للتأكد أنه يلبي احتياجه.",
      descEn: "A startup ships features every 2 weeks with an on-site customer and rapidly shifting market needs. At the end of each sprint, users execute functional tests to confirm it meets real needs.",
      model: "Agile",
      vv: "Dynamic Validation",
      gauges: { stability: 15, risk: 45, userLoop: 95, speed: 95 },
      stepsAr: [
        "الخطوة 1: المتطلبات تتغير باستمرار (ثبات 15%) مع مشاركة يومية للعميل وحاجة لتسليم سريع — النموذج الأنسب هو Agile.",
        "الخطوة 2: تشغيل التطبيق الفعلي (Dynamic) للتأكد من تلبية حاجة العميل الحقيقية (Validation) = Dynamic Validation.",
        "الخلاصة: النموذج = Agile | فحص الجودة = Dynamic Validation."
      ],
      stepsEn: [
        "Step 1: Low stability (15%) + active customer collaboration + rapid iterations = Agile.",
        "Step 2: Executing the app against real user needs = Dynamic Validation (Functional Testing).",
        "Result: Model = Agile | Quality Check = Dynamic Validation."
      ]
    },
    {
      id: "aerospace-risk",
      titleAr: "نظام ملاحة فضائي بمخاطر تقنية ومالية ضخمة",
      titleEn: "High-Risk Aerospace Navigation Platform",
      descAr: "مشروع ضخم يدمج تقنيات استشعار جديدة تماما بمخاطر فشل مكلفة جدا؛ الإدارة تطلب تحليل وتقليل المخاطر في كل دورة قبل الالتزام بالتنفيذ. الفريق يراجع المعمارية بجلسة قراءة جماعية بدون تشغيل.",
      descEn: "A massive platform integrating unproven sensors with huge financial risk; leadership demands explicit risk assessment and reduction every cycle. Architects review specs in a walkthrough without running code.",
      model: "Spiral",
      vv: "Static Verification",
      gauges: { stability: 45, risk: 96, userLoop: 60, speed: 40 },
      stepsAr: [
        "الخطوة 1: العامل الحاسم هنا هو المخاطر العالية جدا (96%) والحاجة لقطاع تقييم وتقليل مخاطر في كل دورة — هذا هو النموذج اللولبي (Spiral).",
        "الخطوة 2: مراجعة المعمارية (Walkthrough) بدون تشغيل البرنامج للتحقق من مطابقة المواصفات = Static Verification.",
        "الخلاصة: النموذج = Spiral | فحص الجودة = Static Verification."
      ],
      stepsEn: [
        "Step 1: Dominant factor is extreme risk (96%) needing risk-driven cycles = Spiral Model.",
        "Step 2: Architecture walkthrough without code execution = Static Verification.",
        "Result: Model = Spiral | Quality Check = Static Verification."
      ]
    },
    {
      id: "unclear-ui",
      titleAr: "نظام عيادة لا يعرف العميل شكل شاشاته بعد",
      titleEn: "Clinic Portal Where Users Cannot Articulate UI Requirements",
      descAr: "الأطباء مو متأكدين وش الشاشات اللي يحتاجونها بالضبط؛ الفريق بنى نموذجا أوليا سريعا (يرمى لاحقا) ليجربه الأطباء ويحددوا الوظائف الناقصة. الأطباء جربوا النموذج وأكدوا مطابقته لسير عملهم.",
      descEn: "Doctors are unsure what screens they need; the team builds a quick throwaway model so doctors can click through it and spot missing workflows. Doctors test the running model against real clinic work.",
      model: "Prototyping",
      vv: "Dynamic Validation",
      gauges: { stability: 25, risk: 55, userLoop: 90, speed: 80 },
      stepsAr: [
        "الخطوة 1: بناء نموذج أولي يرمى لاحقا (Throwaway) خصيصا لكشف المتطلبات الغامضة مبكرا = Prototyping.",
        "الخطوة 2: تجربة النموذج عمليا (Dynamic) لمطابقته مع واقع العيادة واحتياج الأطباء = Dynamic Validation.",
        "الخلاصة: النموذج = Prototyping | فحص الجودة = Dynamic Validation."
      ],
      stepsEn: [
        "Step 1: Building a throwaway model to uncover unclear requirements early = Prototyping.",
        "Step 2: Running the prototype with real users to validate clinic workflows = Dynamic Validation.",
        "Result: Model = Prototyping | Quality Check = Dynamic Validation."
      ]
    },
    {
      id: "exploratory-ai",
      titleAr: "منصة تحليل استكشافية يتطور فيها النموذج المبدئي للإنتاج",
      titleEn: "Exploratory Analytics Tool Evolving Directly Into Production",
      descAr: "مشروع استكشافي يبدأ بنواة أولية شغالة ثم يطورها الفريق مباشرة دورة بعد دورة حتى تصبح هي النظام النهائي بدون رميها. المبرمجون يجرون مراجعة أقران (Peer Review) بأسئلة موجهة قبل الدمج.",
      descEn: "An exploratory product starts as a working prototype and directly evolves into the final production system without being discarded. Developers run guided peer reviews on code before merging.",
      model: "Evolutionary",
      vv: "Static Verification",
      gauges: { stability: 35, risk: 60, userLoop: 80, speed: 75 },
      stepsAr: [
        "الخطوة 1: الفارق الجوهري عن Throwaway Prototyping أن النموذج الأولي يتطور مباشرة ليصبح النظام النهائي = Evolutionary.",
        "الخطوة 2: مراجعة الأقران (Peer Review) بقائمة أسئلة بدون تشغيل = Static Verification.",
        "الخلاصة: النموذج = Evolutionary | فحص الجودة = Static Verification."
      ],
      stepsEn: [
        "Step 1: Unlike throwaway prototyping, the prototype evolves directly into production = Evolutionary.",
        "Step 2: Question-guided Peer Review without executing code = Static Verification.",
        "Result: Model = Evolutionary | Quality Check = Static Verification."
      ]
    }
  ];

  let deck = [];
  let deckPos = 0;
  let mode = "demo";
  let stepIdx = 0;

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function currentScenario() {
    if (!deck.length) deck = shuffle(SCENARIOS);
    return deck[deckPos % deck.length];
  }

  function getLang() {
    return (window.SE_UI && window.SE_UI.getLang()) || "ar";
  }

  function renderSVG(sc) {
    const svg = document.getElementById("ch06-svg");
    if (!svg) return;
    const p = (window.SE_UI && window.SE_UI.getPalette()) || {
      inset: "#d2c9b7", card: "#ded6c5", border: "#121418", ink: "#121418",
      muted: "#454d5c", cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
    };
    const isAr = getLang() === "ar";
    const bars = [
      { label: isAr ? "ثبات المتطلبات (Stability)" : "Requirement Stability", val: sc.gauges.stability, color: p.cobalt },
      { label: isAr ? "مستوى المخاطر (Risk)" : "Technical / Project Risk", val: sc.gauges.risk, color: p.vermilion },
      { label: isAr ? "مشاركة العميل (User Loop)" : "Customer Involvement", val: sc.gauges.userLoop, color: p.amber },
      { label: isAr ? "سرعة التسليم (Speed)" : "Speed to Working SW", val: sc.gauges.speed, color: p.emerald }
    ];

    const parts = [
      '<rect x="4" y="4" width="812" height="212" rx="4" fill="' + p.card + '" stroke="' + p.border + '" stroke-width="1.5"/>',
      '<text x="24" y="30" fill="' + p.muted + '" font-size="13" font-weight="700" font-family="monospace">ARCHITECTURAL DECISION PROFILE · SDLC GAUGES</text>'
    ];

    bars.forEach(function (b, idx) {
      const y = 52 + idx * 40;
      const barW = Math.round((b.val / 100) * 440);
      parts.push('<text x="24" y="' + (y + 16) + '" fill="' + p.ink + '" font-size="13.5" font-weight="700">' + b.label + '</text>');
      parts.push('<rect x="275" y="' + y + '" width="440" height="22" rx="3" fill="' + p.inset + '" stroke="' + p.border + '"/>');
      parts.push('<rect x="275" y="' + y + '" width="' + barW + '" height="22" rx="3" fill="' + b.color + '" opacity="0.88"/>');
      parts.push('<text x="730" y="' + (y + 16) + '" fill="' + b.color + '" font-size="14" font-weight="800" font-family="monospace">' + b.val + '%</text>');
    });

    svg.innerHTML = parts.join("");
  }

  function render() {
    const sc = currentScenario();
    const isAr = getLang() === "ar";
    const box = document.getElementById("ch06-scenario-box");
    const log = document.getElementById("ch06-log");
    const badge = document.getElementById("ch06-step-badge");
    const diyPanel = document.getElementById("ch06-diy-panel");
    const demoControls = document.getElementById("ch06-demo-controls");

    if (box) {
      box.innerHTML =
        '<h4 style="margin:0 0 6px;color:var(--cobalt-ink);">' + (isAr ? sc.titleAr : sc.titleEn) + '</h4>' +
        '<p style="margin:0;">' + (isAr ? sc.descAr : sc.descEn) + '</p>';
    }

    renderSVG(sc);

    if (mode === "demo") {
      if (diyPanel) diyPanel.hidden = true;
      if (demoControls) demoControls.hidden = false;
      const steps = isAr ? sc.stepsAr : sc.stepsEn;
      if (stepIdx >= steps.length) stepIdx = steps.length - 1;
      if (badge) badge.textContent = (stepIdx + 1) + " / " + steps.length;
      if (log) log.textContent = steps[stepIdx];
    } else {
      if (diyPanel) diyPanel.hidden = false;
      if (demoControls) demoControls.hidden = true;
      if (log) {
        log.textContent = isAr
          ? "اقرأ السيناريو ومؤشرات المخطط فوق، ثم اختر نموذج SDLC ونوع فحص الجودة واضغط تحقق."
          : "Read the scenario and gauges above, select the SDLC model and V&V type, then click Check Answer.";
      }
    }
  }

  function resetInputs() {
    const m = document.getElementById("ch06-ans-model");
    const v = document.getElementById("ch06-ans-vv");
    const score = document.getElementById("ch06-diy-score");
    if (m) { m.value = ""; m.classList.remove("is-ok", "is-bad"); }
    if (v) { v.value = ""; v.classList.remove("is-ok", "is-bad"); }
    if (score) score.textContent = "";
  }

  function setMode(nextMode) {
    mode = nextMode;
    const bDemo = document.getElementById("ch06-mode-demo");
    const bDiy = document.getElementById("ch06-mode-diy");
    if (bDemo) {
      bDemo.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
      bDemo.classList.toggle("btn-primary", mode === "demo");
    }
    if (bDiy) {
      bDiy.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
      bDiy.classList.toggle("btn-primary", mode === "diy");
    }
    resetInputs();
    render();
  }

  function init() {
    if (!document.getElementById("ch06-sim")) return;
    deck = shuffle(SCENARIOS);

    document.getElementById("ch06-mode-demo").addEventListener("click", function () { setMode("demo"); });
    document.getElementById("ch06-mode-diy").addEventListener("click", function () { setMode("diy"); });
    document.getElementById("ch06-random").addEventListener("click", function () {
      deckPos += 1;
      if (deckPos >= deck.length) {
        deck = shuffle(SCENARIOS);
        deckPos = 0;
      }
      stepIdx = 0;
      resetInputs();
      render();
    });

    document.getElementById("ch06-prev").addEventListener("click", function () {
      if (stepIdx > 0) stepIdx -= 1;
      render();
    });
    document.getElementById("ch06-next").addEventListener("click", function () {
      const sc = currentScenario();
      if (stepIdx < sc.stepsAr.length - 1) stepIdx += 1;
      render();
    });

    document.getElementById("ch06-check").addEventListener("click", function () {
      const sc = currentScenario();
      const m = document.getElementById("ch06-ans-model");
      const v = document.getElementById("ch06-ans-vv");
      const score = document.getElementById("ch06-diy-score");
      const log = document.getElementById("ch06-log");
      const isAr = getLang() === "ar";

      const okM = m.value === sc.model;
      const okV = v.value === sc.vv;
      m.classList.toggle("is-ok", okM);
      m.classList.toggle("is-bad", !okM);
      v.classList.toggle("is-ok", okV);
      v.classList.toggle("is-bad", !okV);

      const pts = (okM ? 1 : 0) + (okV ? 1 : 0);
      if (score) score.textContent = pts + " / 2";
      if (log) {
        log.textContent = pts === 2
          ? (isAr ? "ممتاز! إجابتك 2/2 صح تماما." : "Spot on! 2/2 correct.")
          : (isAr ? "راجع الخانة الحمراء وجرب مرة ثانية أو اضغط اكشف الحل." : "Check the red field and retry or click Reveal.");
      }
      if (pts === 2 && window.SE_UI) window.SE_UI.setChapterMastery("ch06", 60);
    });

    document.getElementById("ch06-reveal").addEventListener("click", function () {
      const sc = currentScenario();
      const m = document.getElementById("ch06-ans-model");
      const v = document.getElementById("ch06-ans-vv");
      const log = document.getElementById("ch06-log");
      const isAr = getLang() === "ar";
      m.value = sc.model;
      v.value = sc.vv;
      m.classList.remove("is-bad"); m.classList.add("is-ok");
      v.classList.remove("is-bad"); v.classList.add("is-ok");
      if (log) log.textContent = (isAr ? sc.stepsAr[2] : sc.stepsEn[2]);
    });

    window.addEventListener("se:lang", render);
    window.addEventListener("se:theme", render);
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
