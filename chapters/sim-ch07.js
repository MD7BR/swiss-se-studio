/* ==========================================================================
   CPCS 351 — Ch 07 Interactive Simulator (sim-ch07.js)
   Dual-mode (Watch Demo / Run Yourself) FR/NFR Classifier & Live UML Use Case
   <<include>> / <<extend>> / Generalization SVG Arrow Builder.
   ========================================================================== */
(function () {
  "use strict";

  const CASES = [
    {
      id: "airport-baggage",
      actor: "Passenger",
      leftUC: "Check-In",
      rightUC: "Baggage Check-In",
      reqAr: "المتطلب: يجب أن يسمح نظام المطار للمسافر بتسجيل الوصول، واختياريا شحن الأمتعة إذا كان لديه حقائب.",
      reqEn: "Requirement: The airport system must allow a passenger to check in, and optionally check in baggage if carrying luggage.",
      reqType: "FR",
      rel: "extend",
      dir: "R2L",
      stepsAr: [
        "الخطوة 1 (تصنيف المتطلب): يصف وظيفة يقدمها النظام للمسافر ← متطلب وظيفي (FR).",
        "الخطوة 2 (علاقة UML): شحن الأمتعة اختياري (قد لا يملك المسافر حقائب) ← علاقة <<extend>> وسهمها المتقطع يخرج من اليمين (Baggage Check-In) إلى اليسار (Check-In)."
      ],
      stepsEn: [
        "Step 1 (Requirement Type): Describes a system capability for the passenger → Functional Requirement (FR).",
        "Step 2 (UML Arrow): Baggage Check-In is optional → <<extend>> dashed arrow pointing Right → Left (Extension → Base)."
      ]
    },
    {
      id: "atm-pin",
      actor: "Customer",
      leftUC: "Withdraw Cash",
      rightUC: "Verify PIN",
      reqAr: "المتطلب: يجب أن يتيح الصراف الآلي سحب النقود، وكل عملية سحب تتطلب إجباريا التحقق من الرقم السري (PIN).",
      reqEn: "Requirement: The ATM must allow cash withdrawal, and every withdrawal mandatorily requires PIN verification.",
      reqType: "FR",
      rel: "include",
      dir: "L2R",
      stepsAr: [
        "الخطوة 1 (تصنيف المتطلب): قدرة معالجة وسحب نقدي للمستخدم ← متطلب وظيفي (FR).",
        "الخطوة 2 (علاقة UML): التحقق من PIN إجباري في كل عملية سحب ← علاقة <<include>> وسهمها المتقطع يخرج من اليسار (Withdraw Cash) إلى اليمين (Verify PIN)."
      ],
      stepsEn: [
        "Step 1 (Requirement Type): Core banking operation → Functional Requirement (FR).",
        "Step 2 (UML Arrow): PIN verification is mandatory → <<include>> dashed arrow pointing Left → Right (Base → Included)."
      ]
    },
    {
      id: "payment-gen",
      actor: "Shopper",
      leftUC: "Pay Order",
      rightUC: "Pay by Card",
      reqAr: "المتطلب: يجب حماية بيانات الدفع بتشفير قوي وزمن استجابة أقل من ثانيتين؛ ويدعم النظام الدفع بالبطاقة كنوع متخصص من الدفع العام.",
      reqEn: "Requirement: Payment data must be encrypted with response time < 2 seconds (highlighted constraint); Pay by Card is a specialized form of Pay Order.",
      reqType: "NFR",
      rel: "generalization",
      dir: "R2L",
      stepsAr: [
        "الخطوة 1 (تصنيف المتطلب): التشفير وزمن الاستجابة (< 2 ثانية) قيود أمان وأداء ← متطلب غير وظيفي (NFR).",
        "الخطوة 2 (علاقة UML): الدفع بالبطاقة نوع متخصص من الدفع العام ← وراثة (Generalization) بسهم متصل ومثلث مفرغ من الابن (يمين) إلى الأب (يسار)."
      ],
      stepsEn: [
        "Step 1 (Requirement Type): Encryption & < 2s response time are Security/Performance constraints → Non-Functional (NFR).",
        "Step 2 (UML Arrow): Pay by Card specializes Pay Order → Generalization solid arrow with hollow triangle from Right (Child) → Left (Parent)."
      ]
    },
    {
      id: "checkout-login",
      actor: "Patron",
      leftUC: "Checkout Book",
      rightUC: "Authenticate User",
      reqAr: "المتطلب: يجب أن يتحمل نظام المكتبة 5,000 استعارة متزامنة بدون توقف؛ وكل عملية استعارة تتطلب إجباريا مصادقة المستعير.",
      reqEn: "Requirement: The library must sustain 5,000 concurrent checkouts (workload constraint); every checkout mandatorily includes user authentication.",
      reqType: "NFR",
      rel: "include",
      dir: "L2R",
      stepsAr: [
        "الخطوة 1 (تصنيف المتطلب): تحمل 5,000 عملية متزامنة قيد حمل أداء (Workload) ← متطلب غير وظيفي (NFR).",
        "الخطوة 2 (علاقة UML): المصادقة إجبارية لكل استعارة ← <<include>> وسهمها المتقطع من اليسار (Checkout Book) إلى اليمين (Authenticate User)."
      ],
      stepsEn: [
        "Step 1 (Requirement Type): 5,000 concurrent checkouts is a Performance Workload constraint → Non-Functional (NFR).",
        "Step 2 (UML Arrow): Authentication is mandatory → <<include>> dashed arrow Left → Right (Base → Included)."
      ]
    }
  ];

  let deck = [];
  let deckPos = 0;
  let mode = "demo";
  let stepIdx = 0;
  let diyArrowPreview = null;

  function shuffle(arr) {
    const c = arr.slice();
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = c[i]; c[i] = c[j]; c[j] = t;
    }
    return c;
  }

  function currentCase() {
    if (!deck.length) deck = shuffle(CASES);
    return deck[deckPos % deck.length];
  }

  function getLang() {
    return (window.SE_UI && window.SE_UI.getLang()) || "ar";
  }

  function renderSVG(cs, showArrow) {
    const svg = document.getElementById("ch07-svg");
    if (!svg) return;
    const p = (window.SE_UI && window.SE_UI.getPalette()) || {
      inset: "#d2c9b7", card: "#ded6c5", border: "#121418", ink: "#121418",
      muted: "#454d5c", cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d"
    };

    const arrowCfg = showArrow || (mode === "demo" && stepIdx >= 1 ? { rel: cs.rel, dir: cs.dir } : null);
    let arrowSvg = "";

    if (arrowCfg && arrowCfg.rel && arrowCfg.dir) {
      const isGen = arrowCfg.rel === "generalization";
      const col = arrowCfg.rel === "include" ? p.cobalt : (arrowCfg.rel === "extend" ? p.vermilion : p.emerald);
      const label = arrowCfg.rel === "include" ? "<<include>>" : (arrowCfg.rel === "extend" ? "<<extend>>" : "is-a (Generalization)");
      const dash = isGen ? "" : ' stroke-dasharray="8 6"';
      const x1 = arrowCfg.dir === "L2R" ? 410 : 570;
      const x2 = arrowCfg.dir === "L2R" ? 570 : 410;
      const head = arrowCfg.dir === "L2R"
        ? (isGen ? '<polygon points="570,140 554,132 554,148" fill="' + p.card + '" stroke="' + col + '" stroke-width="2.2"/>'
                 : '<polyline points="556,132 570,140 556,148" fill="none" stroke="' + col + '" stroke-width="2.4"/>')
        : (isGen ? '<polygon points="410,140 426,132 426,148" fill="' + p.card + '" stroke="' + col + '" stroke-width="2.2"/>'
                 : '<polyline points="424,132 410,140 424,148" fill="none" stroke="' + col + '" stroke-width="2.4"/>');

      arrowSvg =
        '<line x1="' + x1 + '" y1="140" x2="' + x2 + '" y2="140" stroke="' + col + '" stroke-width="2.4"' + dash + '/>' +
        head +
        '<text x="490" y="124" text-anchor="middle" fill="' + col + '" font-size="13" font-weight="800" font-family="monospace">' + label + '</text>';
    } else {
      arrowSvg =
        '<line x1="415" y1="140" x2="565" y2="140" stroke="' + p.border + '" stroke-width="1.5" stroke-dasharray="4 4"/>' +
        '<text x="490" y="128" text-anchor="middle" fill="' + p.muted + '" font-size="12" font-family="monospace">? arrow ?</text>';
    }

    svg.innerHTML = [
      '<rect x="4" y="4" width="812" height="252" rx="4" fill="' + p.inset + '" stroke="' + p.border + '" stroke-width="1.5"/>',
      // System Boundary Box
      '<rect x="190" y="26" width="600" height="208" rx="4" fill="' + p.card + '" stroke="' + p.border + '" stroke-width="2"/>',
      '<text x="490" y="50" text-anchor="middle" fill="' + p.muted + '" font-size="13" font-weight="800" font-family="monospace">SYSTEM BOUNDARY (UML USE CASE)</text>',
      // Actor Stick Figure (ALWAYS outside boundary!)
      '<circle cx="88" cy="96" r="16" fill="none" stroke="' + p.ink + '" stroke-width="2.4"/>',
      '<line x1="88" y1="112" x2="88" y2="162" stroke="' + p.ink + '" stroke-width="2.4"/>',
      '<line x1="60" y1="130" x2="116" y2="130" stroke="' + p.ink + '" stroke-width="2.4"/>',
      '<line x1="88" y1="162" x2="66" y2="196" stroke="' + p.ink + '" stroke-width="2.4"/>',
      '<line x1="88" y1="162" x2="110" y2="196" stroke="' + p.ink + '" stroke-width="2.4"/>',
      '<text x="88" y="220" text-anchor="middle" fill="' + p.ink + '" font-size="13.5" font-weight="800">' + cs.actor + '</text>',
      // Association line Actor -> Left Base UC
      '<line x1="116" y1="140" x2="225" y2="140" stroke="' + p.ink + '" stroke-width="2"/>',
      // Left Use Case (Base)
      '<ellipse cx="318" cy="140" rx="92" ry="38" fill="' + p.inset + '" stroke="' + p.cobalt + '" stroke-width="2.2"/>',
      '<text x="318" y="136" text-anchor="middle" fill="' + p.ink + '" font-size="13.5" font-weight="800">' + cs.leftUC + '</text>',
      '<text x="318" y="156" text-anchor="middle" fill="' + p.muted + '" font-size="11" font-family="monospace">(Left / Base)</text>',
      // Right Use Case (Secondary)
      '<ellipse cx="668" cy="140" rx="98" ry="38" fill="' + p.inset + '" stroke="' + p.vermilion + '" stroke-width="2.2"/>',
      '<text x="668" y="136" text-anchor="middle" fill="' + p.ink + '" font-size="13.5" font-weight="800">' + cs.rightUC + '</text>',
      '<text x="668" y="156" text-anchor="middle" fill="' + p.muted + '" font-size="11" font-family="monospace">(Right / Secondary)</text>',
      arrowSvg
    ].join("");
  }

  function render() {
    const cs = currentCase();
    const isAr = getLang() === "ar";
    const box = document.getElementById("ch07-scenario-box");
    const log = document.getElementById("ch07-log");
    const badge = document.getElementById("ch07-step-badge");
    const diyPanel = document.getElementById("ch07-diy-panel");
    const demoControls = document.getElementById("ch07-demo-controls");

    if (box) box.innerHTML = '<p style="margin:0;font-weight:700;">' + (isAr ? cs.reqAr : cs.reqEn) + '</p>';

    if (mode === "demo") {
      if (diyPanel) diyPanel.hidden = true;
      if (demoControls) demoControls.hidden = false;
      const steps = isAr ? cs.stepsAr : cs.stepsEn;
      if (stepIdx >= steps.length) stepIdx = steps.length - 1;
      if (badge) badge.textContent = (stepIdx + 1) + " / " + steps.length;
      if (log) log.textContent = steps[stepIdx];
      renderSVG(cs, null);
    } else {
      if (diyPanel) diyPanel.hidden = false;
      if (demoControls) demoControls.hidden = true;
      if (log) {
        log.textContent = isAr
          ? "صنف المتطلب (FR أو NFR)، ثم اختر العلاقة واتجاه السهم واضغط تحقق لرسم السهم على المخطط."
          : "Classify FR/NFR, choose the UML relationship & arrow direction, then click Check & Draw Arrow.";
      }
      renderSVG(cs, diyArrowPreview);
    }
  }

  function resetInputs() {
    diyArrowPreview = null;
    ["ch07-ans-req", "ch07-ans-rel", "ch07-ans-dir"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) { el.value = ""; el.classList.remove("is-ok", "is-bad"); }
    });
    const sc = document.getElementById("ch07-diy-score");
    if (sc) sc.textContent = "";
  }

  function setMode(next) {
    mode = next;
    const bDemo = document.getElementById("ch07-mode-demo");
    const bDiy = document.getElementById("ch07-mode-diy");
    bDemo.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
    bDemo.classList.toggle("btn-primary", mode === "demo");
    bDiy.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
    bDiy.classList.toggle("btn-primary", mode === "diy");
    resetInputs();
    render();
  }

  function init() {
    if (!document.getElementById("ch07-sim")) return;
    deck = shuffle(CASES);

    document.getElementById("ch07-mode-demo").addEventListener("click", function () { setMode("demo"); });
    document.getElementById("ch07-mode-diy").addEventListener("click", function () { setMode("diy"); });
    document.getElementById("ch07-random").addEventListener("click", function () {
      deckPos += 1;
      if (deckPos >= deck.length) { deck = shuffle(CASES); deckPos = 0; }
      stepIdx = 0;
      resetInputs();
      render();
    });
    document.getElementById("ch07-prev").addEventListener("click", function () { if (stepIdx > 0) stepIdx -= 1; render(); });
    document.getElementById("ch07-next").addEventListener("click", function () {
      const cs = currentCase();
      if (stepIdx < cs.stepsAr.length - 1) stepIdx += 1;
      render();
    });

    document.getElementById("ch07-check").addEventListener("click", function () {
      const cs = currentCase();
      const rReq = document.getElementById("ch07-ans-req");
      const rRel = document.getElementById("ch07-ans-rel");
      const rDir = document.getElementById("ch07-ans-dir");
      const scEl = document.getElementById("ch07-diy-score");
      const log = document.getElementById("ch07-log");
      const isAr = getLang() === "ar";

      const ok1 = rReq.value === cs.reqType;
      const ok2 = rRel.value === cs.rel;
      const ok3 = rDir.value === cs.dir;
      rReq.classList.toggle("is-ok", ok1); rReq.classList.toggle("is-bad", !ok1);
      rRel.classList.toggle("is-ok", ok2); rRel.classList.toggle("is-bad", !ok2);
      rDir.classList.toggle("is-ok", ok3); rDir.classList.toggle("is-bad", !ok3);

      diyArrowPreview = { rel: rRel.value, dir: rDir.value };
      renderSVG(cs, diyArrowPreview);

      const pts = (ok1 ? 1 : 0) + (ok2 ? 1 : 0) + (ok3 ? 1 : 0);
      scEl.textContent = pts + " / 3";
      log.textContent = pts === 3
        ? (isAr ? "بطل! 3/3 صح — اتجاه السهم وتصنيف المتطلب دقيق 100%." : "Perfect 3/3! Arrow direction and classification verified.")
        : (isAr ? "انتبه للخانة الحمراء (تذكر: extend يرجع من الإضافة للأساس، و include يروح من الأساس للفرع)." : "Check red fields (remember: extend points Extension → Base, include points Base → Sub).");
      if (pts === 3 && window.SE_UI) window.SE_UI.setChapterMastery("ch07", 60);
    });

    document.getElementById("ch07-reveal").addEventListener("click", function () {
      const cs = currentCase();
      const rReq = document.getElementById("ch07-ans-req");
      const rRel = document.getElementById("ch07-ans-rel");
      const rDir = document.getElementById("ch07-ans-dir");
      const log = document.getElementById("ch07-log");
      const isAr = getLang() === "ar";

      rReq.value = cs.reqType; rRel.value = cs.rel; rDir.value = cs.dir;
      [rReq, rRel, rDir].forEach(function (el) { el.classList.remove("is-bad"); el.classList.add("is-ok"); });
      diyArrowPreview = { rel: cs.rel, dir: cs.dir };
      renderSVG(cs, diyArrowPreview);
      log.textContent = isAr ? cs.stepsAr[1] : cs.stepsEn[1];
    });

    window.addEventListener("se:lang", render);
    window.addEventListener("se:theme", render);
    render();

    if (window.SE_UML_STUDIO) {
      window.SE_UML_STUDIO.mount("uml-builder-ch07", {
        mode: "usecase",
        scenarios: [
          {
            titleAr: "السيناريو 1 (الخيط الموحد): قطار RailPass السريع",
            titleEn: "Scenario 1 (Capstone Thread): RailPass High-Speed Train",
            scenarioAr: "المسافر (Commuter) يبحث عن المسارات (Search Routes) ويحجز رحلة (Book Trip). الدفع (Process Payment) إلزامي عند كل حجز («include» من Book Trip إلى Process Payment) ومرتبط ببوابة خارجية (PayGateway)، بينما اختيار درجة المقصورة (Select Cabin) اختياري («extend» يشير من Select Cabin إلى Book Trip!).",
            scenarioEn: "Commuter runs Search Routes and Book Trip. Process Payment is mandatory for every booking (Book Trip —«include»→ Process Payment) linked to PayGateway, while Select Cabin is optional (Select Cabin —«extend»→ Book Trip!).",
            referenceModel: {
              nodes: [
                { id: "u1", type: "actor", label: "Commuter", x: 74, y: 185 },
                { id: "u2", type: "usecase", label: "Search Routes", x: 295, y: 80 },
                { id: "u3", type: "usecase", label: "Book Trip", x: 295, y: 195 },
                { id: "u4", type: "usecase", label: "Manage Pass", x: 295, y: 310 },
                { id: "u5", type: "usecase", label: "Process Payment", x: 605, y: 135 },
                { id: "u6", type: "usecase", label: "Select Cabin", x: 605, y: 265 },
                { id: "u7", type: "actor", label: "PayGateway", x: 755, y: 135 }
              ],
              edges: [
                { id: "k1", from: "u1", to: "u2", type: "association", label: "" },
                { id: "k2", from: "u1", to: "u3", type: "association", label: "" },
                { id: "k3", from: "u1", to: "u4", type: "association", label: "" },
                { id: "k4", from: "u3", to: "u5", type: "include", label: "«include»" },
                { id: "k5", from: "u6", to: "u3", type: "extend", label: "«extend»" },
                { id: "k6", from: "u5", to: "u7", type: "association", label: "" }
              ]
            },
            callouts: [
              { targetKind: "edge", targetId: "k4", titleAr: "1) سهم «include» إلزامي (Book Trip → Process Payment)", titleEn: "1) Mandatory «include» Arrow", ar: "ما في حجز قطار بدون دفع، عشان كذا السهم المتقطع يطلع من الحالة الأساسية (Book Trip) رايح للمهمة الإلزامية (Process Payment).", en: "Every trip booking MUST process payment — dashed arrow points FROM base (Book Trip) TO included (Process Payment)." },
              { targetKind: "edge", targetId: "k5", titleAr: "2) سهم «extend» اختياري (Select Cabin → Book Trip)", titleEn: "2) Optional «extend» Arrow (Trap!)", ar: "ترقية درجة المقصورة اختيارية! انتبه للاتجاه المعكوس: السهم يرجع من الإضافة الاختيارية (Select Cabin) رايح للأساسية (Book Trip).", en: "Cabin upgrade is optional — exam trap: arrow points FROM extension (Select Cabin) BACK TO base (Book Trip)!" }
            ]
          },
          {
            titleAr: "السيناريو 2: معمل التصنيع الذكي LabAccess",
            titleEn: "Scenario 2: LabAccess Makerspace Booking",
            scenarioAr: "عضو المعمل (Member) يحجز طابعة ثلاثية الأبعاد (Reserve Printer). لازم النظام يفحص شهادة السلامة كل مرة (Verify Safety Cert بـ «include»)، ولو تأخر عن الجلسة يرسل تنبيه إلغاء (Send Idle Alert بـ «extend» يشير لـ Reserve Printer!). مشرف المعمل (LabSupervisor) يسجل تسليم الجهاز (Log Usage).",
            scenarioEn: "Member runs Reserve Printer, which ALWAYS checks Verify Safety Cert («include»). If idle >15 min, Send Idle Alert optionally extends Reserve Printer («extend» → Base). LabSupervisor executes Log Usage.",
            referenceModel: {
              nodes: [
                { id: "p1", type: "actor", label: "Member", x: 76, y: 155 },
                { id: "p2", type: "usecase", label: "Reserve Printer", x: 300, y: 155 },
                { id: "p3", type: "usecase", label: "Verify Safety Cert", x: 610, y: 85 },
                { id: "p4", type: "usecase", label: "Send Idle Alert", x: 610, y: 205 },
                { id: "p5", type: "usecase", label: "Log Usage", x: 300, y: 310 },
                { id: "p6", type: "actor", label: "LabSupervisor", x: 76, y: 310 }
              ],
              edges: [
                { id: "q1", from: "p1", to: "p2", type: "association", label: "" },
                { id: "q2", from: "p2", to: "p3", type: "include", label: "«include»" },
                { id: "q3", from: "p4", to: "p2", type: "extend", label: "«extend»" },
                { id: "q4", from: "p6", to: "p5", type: "association", label: "" }
              ]
            }
          }
        ]
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
