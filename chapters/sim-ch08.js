/* ==========================================================================
   CPCS 351 — Ch 08 Interactive Simulator (sim-ch08.js)
   Dual-mode (Watch Demo / Run Yourself) UML Class Relationship & Multiplicity
   Builder + Architectural Style / Design Principle Auditor.
   ========================================================================== */
(function () {
  "use strict";

  const CASES = [
    {
      id: "book-chapter",
      leftClass: "Book",
      leftAttrs: ["isbn: String", "title: String"],
      rightClass: "Chapter",
      rightAttrs: ["number: int", "heading: String"],
      descAr: "السيناريو: كل كتاب يتكون من فصل واحد أو أكثر، وإذا حذف الكتاب تحذف فصوله معه. النظام عبارة عن تطبيق ويب تفاعلي مقسم إلى واجهة عرض ومنطق عمل وقاعدة بيانات.",
      descEn: "Scenario: Every Book consists of 1 or more Chapters, and deleting the Book destroys its Chapters. The app is an interactive web portal split into UI, Business Logic, and Database layers.",
      rel: "composition",
      mult: "1 : 1..*",
      arch: "3-Tier",
      stepsAr: [
        "الخطوة 1 (علاقة الكلاسات): الفصل لا يعيش بدون الكتاب ← Composition (معين ممتلئ ◆ عند Book) بتعددية 1 : 1..*.",
        "الخطوة 2 (المعمارية): نظام تفاعلي مقسم لعرض ومنطق وقاعدة بيانات ← 3-Tier / Layered."
      ],
      stepsEn: [
        "Step 1 (Class Relationship): Chapter lifecycle depends on Book → Composition (filled ◆ at Book), multiplicity 1 : 1..*.",
        "Step 2 (Architecture): Interactive UI + Logic + DB layers → 3-Tier / Layered."
      ]
    },
    {
      id: "team-player",
      leftClass: "Team",
      leftAttrs: ["teamId: String", "name: String"],
      rightClass: "Player",
      rightAttrs: ["playerId: String", "position: String"],
      descAr: "السيناريو: الفريق يضم صفر أو أكثر من اللاعبين، ولو تفكك الفريق يبقى اللاعب موجودا ويمكنه الانضمام لفريق آخر. المبرمج أخفى مصفوفة اللاعبين بـ private ووفر دوال first()/next().",
      descEn: "Scenario: A Team has 0 or more Players; if the Team disbands, Players still exist independently. The developer hides the internal player array as private behind first()/next().",
      rel: "aggregation",
      mult: "1 : 0..*",
      arch: "Information Hiding",
      stepsAr: [
        "الخطوة 1 (علاقة الكلاسات): اللاعب يعيش مستقلا عن الفريق ← Aggregation (معين مفرغ ◇ عند Team) بتعددية 1 : 0..*.",
        "الخطوة 2 (مبدأ التصميم): إخفاء المصفوفة بـ private وتوفير واجهة ثابتة first()/next() ← Information Hiding."
      ],
      stepsEn: [
        "Step 1 (Class Relationship): Player survives independently → Aggregation (hollow ◇ at Team), multiplicity 1 : 0..*.",
        "Step 2 (Principle): Private internal structure with stable first()/next() interface → Information Hiding."
      ]
    },
    {
      id: "student-course",
      leftClass: "Student",
      leftAttrs: ["studentId: String", "gpa: double"],
      rightClass: "Course",
      rightAttrs: ["code: String", "credits: int"],
      descAr: "السيناريو: الطالب يسجل في صفر أو أكثر من المواد، والمادة يسجل فيها صفر أو أكثر من الطلاب (علاقة تسجيل عامة). نظام استخراج الدرجات يحول ملفات العلامات عبر سلسلة خطوات معالجة متتالية.",
      descEn: "Scenario: A Student enrolls in 0 or more Courses, and each Course has 0 or more Students. A batch grading tool transforms raw score files through sequential processing stages.",
      rel: "association",
      mult: "0..* : 0..*",
      arch: "Pipe-and-Filter",
      stepsAr: [
        "الخطوة 1 (علاقة الكلاسات): علاقة تسجيل متبادلة بدون ملكية جزء-من-كل ← Association (───) بتعددية 0..* : 0..*.",
        "الخطوة 2 (المعمارية): نظام تحويلي يمرر الملفات عبر مراحل متتالية ← Pipe-and-Filter."
      ],
      stepsEn: [
        "Step 1 (Class Relationship): Mutual enrollment with no whole-part ownership → Association (───), multiplicity 0..* : 0..*.",
        "Step 2 (Architecture): Sequential data transformation stages → Pipe-and-Filter."
      ]
    },
    {
      id: "user-staff",
      leftClass: "User",
      leftAttrs: ["userId: String", "email: String"],
      rightClass: "StaffUser",
      rightAttrs: ["dept: String", "clearance: int"],
      descAr: "السيناريو: الموظف (StaffUser) هو نوع متخصص من المستخدم (User) ويرث جميع صفاته. نظام التحكم بالأبواب الذكية يستجيب على طول لإشارات حساسات البطاقة والأحداث الخارجية.",
      descEn: "Scenario: StaffUser is a specialized kind of User inheriting all User attributes. The smart door controller reacts immediately to external card-reader sensor signals.",
      rel: "inheritance",
      mult: "N/A (is-a)",
      arch: "Event-Driven",
      stepsAr: [
        "الخطوة 1 (علاقة الكلاسات): StaffUser هو نوع من User (is-a) ← Inheritance (مثلث مفرغ ◁── يشير إلى User) ولا نضع تعددية.",
        "الخطوة 2 (المعمارية): نظام تفاعلي يعتمد على أحداث وحساسات خارجية ← Event-Driven."
      ],
      stepsEn: [
        "Step 1 (Class Relationship): StaffUser is-a User → Inheritance (hollow triangle ◁── pointing to User), multiplicity N/A.",
        "Step 2 (Architecture): Reactive sensor-triggered control → Event-Driven."
      ]
    }
  ];

  let deck = [];
  let deckPos = 0;
  let mode = "demo";
  let stepIdx = 0;
  let diyPreview = null;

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

  function drawClassBox(x, y, title, attrs, p, strokeCol) {
    return [
      '<rect x="' + x + '" y="' + y + '" width="220" height="128" rx="3" fill="' + p.card + '" stroke="' + strokeCol + '" stroke-width="2.2"/>',
      '<line x1="' + x + '" y1="' + (y + 36) + '" x2="' + (x + 220) + '" y2="' + (y + 36) + '" stroke="' + strokeCol + '" stroke-width="1.5"/>',
      '<text x="' + (x + 110) + '" y="' + (y + 24) + '" text-anchor="middle" fill="' + p.ink + '" font-size="15" font-weight="800">' + title + '</text>',
      '<text x="' + (x + 14) + '" y="' + (y + 62) + '" fill="' + p.muted + '" font-size="12.5" font-family="monospace">- ' + attrs[0] + '</text>',
      '<text x="' + (x + 14) + '" y="' + (y + 84) + '" fill="' + p.muted + '" font-size="12.5" font-family="monospace">- ' + attrs[1] + '</text>',
      '<line x1="' + x + '" y1="' + (y + 100) + '" x2="' + (x + 220) + '" y2="' + (y + 100) + '" stroke="' + p.border + '" stroke-width="1"/>',
      '<text x="' + (x + 110) + '" y="' + (y + 118) + '" text-anchor="middle" fill="' + p.muted + '" font-size="10.5" font-family="monospace">(Domain Model: no ops)</text>'
    ].join("");
  }

  function renderSVG(cs, preview) {
    const svg = document.getElementById("ch08-svg");
    if (!svg) return;
    const p = (window.SE_UI && window.SE_UI.getPalette()) || {
      inset: "#d2c9b7", card: "#ded6c5", border: "#121418", ink: "#121418",
      muted: "#454d5c", cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
    };

    const cfg = preview || (mode === "demo" ? { rel: cs.rel, mult: cs.mult } : null);
    let connSvg = '<line x1="274" y1="120" x2="546" y2="120" stroke="' + p.border + '" stroke-width="1.6" stroke-dasharray="5 5"/>' +
                  '<text x="410" y="106" text-anchor="middle" fill="' + p.muted + '" font-size="12" font-family="monospace">? UML connector ?</text>';

    if (cfg && cfg.rel) {
      let col = p.cobalt;
      let glyph = "";
      let lineX1 = 274;
      let label = "Association";

      if (cfg.rel === "composition") {
        col = p.vermilion;
        lineX1 = 304;
        label = "Composition (strong owns)";
        glyph = '<polygon points="274,120 289,110 304,120 289,130" fill="' + col + '" stroke="' + col + '" stroke-width="2"/>';
      } else if (cfg.rel === "aggregation") {
        col = p.amber;
        lineX1 = 304;
        label = "Aggregation (weak has-a)";
        glyph = '<polygon points="274,120 289,110 304,120 289,130" fill="' + p.inset + '" stroke="' + col + '" stroke-width="2.2"/>';
      } else if (cfg.rel === "inheritance") {
        col = p.emerald;
        lineX1 = 294;
        label = "Inheritance (is-a)";
        glyph = '<polygon points="274,120 294,110 294,130" fill="' + p.inset + '" stroke="' + col + '" stroke-width="2.2"/>';
      }

      let multSvg = "";
      if (cfg.mult && cfg.mult !== "N/A (is-a)" && cfg.mult.indexOf(":") !== -1) {
        const parts = cfg.mult.split(":");
        multSvg =
          '<text x="312" y="144" fill="' + col + '" font-size="13" font-weight="800" font-family="monospace">' + parts[0].trim() + '</text>' +
          '<text x="536" y="144" text-anchor="end" fill="' + col + '" font-size="13" font-weight="800" font-family="monospace">' + parts[1].trim() + '</text>';
      }

      connSvg =
        '<line x1="' + lineX1 + '" y1="120" x2="546" y2="120" stroke="' + col + '" stroke-width="2.5"/>' +
        glyph +
        '<text x="410" y="102" text-anchor="middle" fill="' + col + '" font-size="13" font-weight="800" font-family="monospace">' + label + '</text>' +
        multSvg;
    }

    svg.innerHTML = [
      '<rect x="4" y="4" width="812" height="232" rx="4" fill="' + p.inset + '" stroke="' + p.border + '" stroke-width="1.5"/>',
      '<text x="410" y="28" text-anchor="middle" fill="' + p.muted + '" font-size="12.5" font-weight="800" font-family="monospace">UML DOMAIN CLASS CANVAS (WHOLE / SUPERCLASS ON LEFT)</text>',
      drawClassBox(54, 56, cs.leftClass, cs.leftAttrs, p, p.cobalt),
      drawClassBox(546, 56, cs.rightClass, cs.rightAttrs, p, p.vermilion),
      connSvg
    ].join("");
  }

  function render() {
    const cs = currentCase();
    const isAr = getLang() === "ar";
    const box = document.getElementById("ch08-scenario-box");
    const log = document.getElementById("ch08-log");
    const badge = document.getElementById("ch08-step-badge");
    const diyPanel = document.getElementById("ch08-diy-panel");
    const demoControls = document.getElementById("ch08-demo-controls");

    if (box) box.innerHTML = '<p style="margin:0;font-weight:700;">' + (isAr ? cs.descAr : cs.descEn) + '</p>';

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
          ? "اختر علاقة UML والتعددية والنمط المعماري المناسب للسيناريو ثم اضغط تحقق وارسم العلاقة."
          : "Select the UML class relationship, multiplicity, and architectural style/principle, then click Check & Render.";
      }
      renderSVG(cs, diyPreview);
    }
  }

  function resetInputs() {
    diyPreview = null;
    ["ch08-ans-rel", "ch08-ans-mult", "ch08-ans-arch"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) { el.value = ""; el.classList.remove("is-ok", "is-bad"); }
    });
    const sc = document.getElementById("ch08-diy-score");
    if (sc) sc.textContent = "";
  }

  function setMode(next) {
    mode = next;
    const bDemo = document.getElementById("ch08-mode-demo");
    const bDiy = document.getElementById("ch08-mode-diy");
    bDemo.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
    bDemo.classList.toggle("btn-primary", mode === "demo");
    bDiy.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
    bDiy.classList.toggle("btn-primary", mode === "diy");
    resetInputs();
    render();
  }

  function init() {
    if (!document.getElementById("ch08-sim")) return;
    deck = shuffle(CASES);

    document.getElementById("ch08-mode-demo").addEventListener("click", function () { setMode("demo"); });
    document.getElementById("ch08-mode-diy").addEventListener("click", function () { setMode("diy"); });
    document.getElementById("ch08-random").addEventListener("click", function () {
      deckPos += 1;
      if (deckPos >= deck.length) { deck = shuffle(CASES); deckPos = 0; }
      stepIdx = 0;
      resetInputs();
      render();
    });
    document.getElementById("ch08-prev").addEventListener("click", function () { if (stepIdx > 0) stepIdx -= 1; render(); });
    document.getElementById("ch08-next").addEventListener("click", function () {
      const cs = currentCase();
      if (stepIdx < cs.stepsAr.length - 1) stepIdx += 1;
      render();
    });

    document.getElementById("ch08-check").addEventListener("click", function () {
      const cs = currentCase();
      const rRel = document.getElementById("ch08-ans-rel");
      const rMult = document.getElementById("ch08-ans-mult");
      const rArch = document.getElementById("ch08-ans-arch");
      const scEl = document.getElementById("ch08-diy-score");
      const log = document.getElementById("ch08-log");
      const isAr = getLang() === "ar";

      const ok1 = rRel.value === cs.rel;
      const ok2 = rMult.value === cs.mult;
      const ok3 = rArch.value === cs.arch;
      rRel.classList.toggle("is-ok", ok1); rRel.classList.toggle("is-bad", !ok1);
      rMult.classList.toggle("is-ok", ok2); rMult.classList.toggle("is-bad", !ok2);
      rArch.classList.toggle("is-ok", ok3); rArch.classList.toggle("is-bad", !ok3);

      diyPreview = { rel: rRel.value, mult: rMult.value };
      renderSVG(cs, diyPreview);

      const pts = (ok1 ? 1 : 0) + (ok2 ? 1 : 0) + (ok3 ? 1 : 0);
      scEl.textContent = pts + " / 3";
      log.textContent = pts === 3
        ? (isAr ? "ممتاز! 3/3 صح — علاقة الكلاسات والتعددية والمعمارية كلها دقيقة." : "Spot on! 3/3 verified.")
        : (isAr ? "راجع الخانة الحمراء (تذكر: المعين دايم عند الكل، و Composition تعني موت الجزء مع الكل)." : "Review red fields (diamond at Whole; Composition = dependent lifecycle).");
      if (pts === 3 && window.SE_UI) window.SE_UI.setChapterMastery("ch08", 60);
    });

    document.getElementById("ch08-reveal").addEventListener("click", function () {
      const cs = currentCase();
      const rRel = document.getElementById("ch08-ans-rel");
      const rMult = document.getElementById("ch08-ans-mult");
      const rArch = document.getElementById("ch08-ans-arch");
      const log = document.getElementById("ch08-log");
      const isAr = getLang() === "ar";

      rRel.value = cs.rel; rMult.value = cs.mult; rArch.value = cs.arch;
      [rRel, rMult, rArch].forEach(function (el) { el.classList.remove("is-bad"); el.classList.add("is-ok"); });
      diyPreview = { rel: cs.rel, mult: cs.mult };
      renderSVG(cs, diyPreview);
      log.textContent = (isAr ? cs.stepsAr[0] + " | " + cs.stepsAr[1] : cs.stepsEn[0] + " | " + cs.stepsEn[1]);
    });

    window.addEventListener("se:lang", render);
    window.addEventListener("se:theme", render);
    render();

    if (window.SE_UML_STUDIO) {
      window.SE_UML_STUDIO.mount("uml-builder-ch08", {
        mode: "class",
        scenarios: [
          {
            titleAr: "السيناريو 1 (الخيط الموحد): كلاسات قطار RailPass",
            titleEn: "Scenario 1 (Capstone Thread): RailPass Domain Classes",
            scenarioAr: "نظام قطار RailPass السريع: المسافر (Commuter) يسوي حجوزات (TripBooking). كل رحلة قطار (TrainTrip) تملك مقاعدها بتركيب قوي (Composition ◆── لأن حذف الرحلة يحذف مقاعدها)، وكل حجز يصدر بطاقة صعود (BoardingPass) بتركيب قوي (◆──) ويرتبط بدفعة (Payment) بعلاقة 1 إلى 0..1.",
            scenarioEn: "RailPass Domain Model: Commuter — TripBooking (Association), TrainTrip ◆── CabinSeat (Composition), TripBooking ◆── BoardingPass (Composition), TripBooking — Payment (1 to 0..1 Association).",
            referenceModel: {
              nodes: [
                { id: "f1", type: "class", label: "Commuter", sub: "name, phone", x: 120, y: 105 },
                { id: "f2", type: "class", label: "TripBooking", sub: "refNo, status", x: 410, y: 105 },
                { id: "f3", type: "class", label: "TrainTrip", sub: "routeNo, date", x: 120, y: 280 },
                { id: "f4", type: "class", label: "CabinSeat", sub: "coach, seatNo", x: 410, y: 280 },
                { id: "f5", type: "class", label: "BoardingPass", sub: "qrCode, fare", x: 690, y: 105 },
                { id: "f6", type: "class", label: "Payment", sub: "payId, amount", x: 690, y: 280 }
              ],
              edges: [
                { id: "fe1", from: "f1", to: "f2", type: "association", label: "1 : 0..*" },
                { id: "fe2", from: "f3", to: "f4", type: "composition", label: "1 : 1..*" },
                { id: "fe3", from: "f2", to: "f5", type: "composition", label: "1 : 1..*" },
                { id: "fe4", from: "f2", to: "f6", type: "association", label: "1 : 0..1" },
                { id: "fe5", from: "f2", to: "f3", type: "association", label: "0..* : 1" }
              ]
            }
          },
          {
            titleAr: "السيناريو 2: مجال المكتبة (Aggregation + Composition)",
            titleEn: "Scenario 2: Library Domain (Aggregation & Composition)",
            scenarioAr: "المكتبة (Library) تضم كتب بعلاقة تجميع ضعيف (Aggregation ◇── لأن الكتاب يعيش لو أغلقت المكتبة)، والكتاب (Book) يتكون من فصول (Chapter) بتركيب قوي (Composition ◆── لأن حذف الكتاب يحذف فصوله)، والمستعير (Patron) يرتبط بالكتاب (Association ───).",
            scenarioEn: "Library ◇── Book (weak Aggregation), Book ◆── Chapter (strong Composition), and Patron ─── Book (Association) with multiplicities.",
            referenceModel: {
              nodes: [
                { id: "c1", type: "class", label: "Library", sub: "name: String", x: 140, y: 110 },
                { id: "c2", type: "class", label: "Book", sub: "isbn, title", x: 420, y: 110 },
                { id: "c3", type: "class", label: "Chapter", sub: "num, heading", x: 690, y: 110 },
                { id: "c4", type: "class", label: "Patron", sub: "uid, name", x: 420, y: 285 }
              ],
              edges: [
                { id: "r1", from: "c1", to: "c2", type: "aggregation", label: "1 : 0..*" },
                { id: "r2", from: "c2", to: "c3", type: "composition", label: "1 : 1..*" },
                { id: "r3", from: "c4", to: "c2", type: "association", label: "borrows" }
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
