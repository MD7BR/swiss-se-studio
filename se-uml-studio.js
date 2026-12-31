/* ==========================================================================
   CPCS 351 — Software Engineering I | Dual-Mode Living UML Studio (Rule 33)
   Exposes window.SE_UML_STUDIO.mount(containerId, config)
   Modes: 'sequence' | 'state' | 'activity' | 'class' | 'usecase'
   Features:
   - Dual Mode: [👁️ ورّني أول (Show Me)] vs [🛠️ جرّب بيدك (DIY Draw.io)]
   - Multi-Scenario Switcher (Scenario 1 / Scenario 2 per simulator)
   - Show Me Sub-Modes:
       (a) 🎯 Anatomy Pointer-Callout Tour: animated SVG arrow pointing directly
           at each UML primitive (Lifeline, Activation Bar, Sync/Async/Return,
           Decision ◇ vs Fork/Join ━━━, Aggregation ◇ vs Composition ◆, «include»/«extend»)
       (b) 🧱 Step-by-Step Progressive Build: constructs the diagram piece by piece
   - DIY Draw.io Mode:
       Draggable miniature-SVG building blocks tray + dot-grid whiteboard +
       direct port-to-port (●) rubber-band arrow wiring + inline label/type editor +
       Undo (↩), Delete (🗑), Smart Rubric Check (✓), Load Reference, Clear
   ========================================================================== */
(function () {
  "use strict";

  const MODE_PALETTES = {
    sequence: {
      spawns: [
        { type: "actor", ar: "ممثل (Actor)", en: "Actor", label: "Patron", icon: '<circle cx="24" cy="7" r="4" fill="none" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="11" x2="24" y2="20" stroke="var(--vermilion)" stroke-width="2"/><line x1="16" y1="15" x2="32" y2="15" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="20" x2="18" y2="26" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="20" x2="30" y2="26" stroke="var(--vermilion)" stroke-width="2"/>' },
        { type: "object", ar: "كائن (obj:Class)", en: "Object (obj:Class)", label: ":Controller", icon: '<rect x="6" y="4" width="36" height="14" rx="2" fill="var(--cobalt-soft)" stroke="var(--cobalt)" stroke-width="2"/><line x1="12" y1="12" x2="36" y2="12" stroke="var(--cobalt)" stroke-width="1.5"/><line x1="24" y1="18" x2="24" y2="27" stroke="var(--ink-muted)" stroke-width="1.5" stroke-dasharray="3 2"/>' }
      ],
      arrows: [
        { type: "sync", label: "Sync Call (───▶)" },
        { type: "async", label: "Async Call (───▷)" },
        { type: "return", label: "Return (< - - -)" },
        { type: "create", label: "«create» (- - ▷)" }
      ]
    },
    state: {
      spawns: [
        { type: "initial", ar: "بداية ●", en: "Initial ●", label: "Start", icon: '<circle cx="24" cy="14" r="9" fill="var(--ink)" stroke="var(--amber)" stroke-width="2.5"/>' },
        { type: "state", ar: "حالة (State)", en: "State Box", label: "Available", icon: '<rect x="6" y="4" width="36" height="20" rx="6" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="2"/>' },
        { type: "final", ar: "نهاية ◉", en: "Final ◉", label: "End", icon: '<circle cx="24" cy="14" r="10" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="24" cy="14" r="5.5" fill="var(--ink)"/>' }
      ],
      arrows: [
        { type: "transition", label: "Transition (event [guard] / act)" }
      ]
    },
    activity: {
      spawns: [
        { type: "initial", ar: "بداية ●", en: "Start ●", label: "Start", icon: '<circle cx="24" cy="14" r="9" fill="var(--ink)" stroke="var(--amber)" stroke-width="2.5"/>' },
        { type: "action", ar: "نشاط (Action)", en: "Action", label: "Process Order", icon: '<rect x="5" y="4" width="38" height="20" rx="10" fill="var(--cobalt-soft)" stroke="var(--cobalt)" stroke-width="2"/>' },
        { type: "decision", ar: "قرار ◇", en: "Decision ◇", label: "[valid?]", icon: '<polygon points="24,3 38,14 24,25 10,14" fill="var(--vermilion-soft)" stroke="var(--vermilion)" stroke-width="2"/>' },
        { type: "fork", ar: "تزامن ━━━", en: "Fork / Join", label: "Sync", icon: '<rect x="6" y="10" width="36" height="8" rx="1.5" fill="var(--emerald)" stroke="var(--ink)" stroke-width="1.5"/>' },
        { type: "final", ar: "نهاية ◉", en: "End ◉", label: "End", icon: '<circle cx="24" cy="14" r="10" fill="none" stroke="var(--ink)" stroke-width="2"/><circle cx="24" cy="14" r="5.5" fill="var(--ink)"/>' }
      ],
      arrows: [
        { type: "flow", label: "Control Flow (──▶)" }
      ]
    },
    class: {
      spawns: [
        { type: "class", ar: "كلاس (Class)", en: "Class Box", label: "Book", icon: '<rect x="7" y="3" width="34" height="22" rx="2" fill="var(--cobalt-soft)" stroke="var(--cobalt)" stroke-width="2"/><line x1="7" y1="10" x2="41" y2="10" stroke="var(--cobalt)" stroke-width="1.5"/><line x1="7" y1="18" x2="41" y2="18" stroke="var(--cobalt)" stroke-width="1"/>' },
        { type: "interface", ar: "واجهة (Interface)", en: "Interface", label: "Searchable", icon: '<rect x="7" y="3" width="34" height="22" rx="2" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="2" stroke-dasharray="4 2"/><line x1="7" y1="11" x2="41" y2="11" stroke="var(--emerald)" stroke-width="1.5"/>' }
      ],
      arrows: [
        { type: "association", label: "Association (───)" },
        { type: "inheritance", label: "Inheritance (──▷)" },
        { type: "composition", label: "Composition (◆──)" },
        { type: "aggregation", label: "Aggregation (◇──)" }
      ]
    },
    usecase: {
      spawns: [
        { type: "actor", ar: "ممثل (Actor)", en: "Actor", label: "Customer", icon: '<circle cx="24" cy="7" r="4" fill="none" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="11" x2="24" y2="20" stroke="var(--vermilion)" stroke-width="2"/><line x1="16" y1="15" x2="32" y2="15" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="20" x2="18" y2="26" stroke="var(--vermilion)" stroke-width="2"/><line x1="24" y1="20" x2="30" y2="26" stroke="var(--vermilion)" stroke-width="2"/>' },
        { type: "usecase", ar: "حالة استخدام", en: "Use Case", label: "Checkout", icon: '<ellipse cx="24" cy="14" rx="19" ry="10" fill="var(--cobalt-soft)" stroke="var(--cobalt)" stroke-width="2"/>' }
      ],
      arrows: [
        { type: "association", label: "Association (───)" },
        { type: "include", label: "«include» (- - ->)" },
        { type: "extend", label: "«extend» (- - ->)" },
        { type: "inheritance", label: "Generalization (──▷)" }
      ]
    }
  };

  function getLang() {
    return (window.SE_UI && window.SE_UI.getLang()) || "ar";
  }

  function getPalette() {
    if (window.SE_UI && window.SE_UI.getPalette) return window.SE_UI.getPalette();
    return {
      bg: "#d9d1c2", sheet: "#e6dfd0", card: "#ded6c5", inset: "#d2c9b7",
      paperBg: "#e2dac9", border: "#121418", ink: "#121418", muted: "#454d5c",
      cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
    };
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cloneModel(m) {
    if (!m) return { nodes: [], edges: [], fragments: [] };
    return {
      nodes: (m.nodes || []).map(function (n, i) {
        return {
          id: n.id || ("n" + (i + 1)),
          type: n.type || "state",
          label: n.label || "",
          sub: n.sub || "",
          stereo: n.stereo || "",
          abstract: !!n.abstract,
          destroyAt: typeof n.destroyAt === "number" ? n.destroyAt : null,
          x: Number(n.x || 120 + i * 150),
          y: Number(n.y || 120)
        };
      }),
      edges: (m.edges || []).map(function (e, i) {
        return {
          id: e.id || ("e" + (i + 1)),
          from: e.from,
          to: e.to,
          type: e.type || "sync",
          label: e.label || "",
          route: Array.isArray(e.route) ? e.route.slice() : null
        };
      }),
      fragments: (m.fragments || []).map(function (f) {
        return {
          kind: f.kind || "alt",
          guard: f.guard || "",
          elseGuard: f.elseGuard || "",
          startIdx: Number(f.startIdx || 0),
          endIdx: Number(f.endIdx || 0),
          splitIdx: typeof f.splitIdx === "number" ? f.splitIdx : null,
          x1: f.x1,
          x2: f.x2
        };
      })
    };
  }

  /* Auto-generate rich pointer-callouts if a scenario doesn't provide custom ones */
  function buildDefaultCallouts(mode, ref) {
    const out = [];
    if (!ref || !ref.nodes) return out;
    if (mode === "sequence") {
      if (ref.nodes[0]) {
        out.push({
          targetKind: "node", targetId: ref.nodes[0].id,
          titleAr: "1) رأس الكائن / الممثل (Participant Header)",
          titleEn: "1) Object / Actor Header",
          ar: "هذا المستطيل فوق (باسم تحته خط obj:Class) يمثل الكائن المشارك في السيناريو. الممثل (Actor) يرسم كشخصية عصا على الطرف.",
          en: "This top box (underlined obj:Class) represents a participating object; an Actor is drawn as a stick figure."
        });
        out.push({
          targetKind: "lifeline", targetId: ref.nodes[0].id,
          titleAr: "2) خط الحياة (Lifeline)",
          titleEn: "2) Lifeline (Dashed Vertical Line)",
          ar: "شايف الخط العمودي المتقطع هذا؟ هذا خط الحياة (Lifeline) — يبين بقاء الكائن شغال عبر الزمن من أعلى لأسفل.",
          en: "See this dashed vertical line? That is the Lifeline — it represents the object's existence over time from top to bottom."
        });
      }
      if (ref.nodes[1]) {
        out.push({
          targetKind: "activation", targetId: ref.nodes[1].id,
          titleAr: "3) شريط التفعيل (Activation Bar / Focus of Control)",
          titleEn: "3) Activation Bar (Focus of Control)",
          ar: "شايف المستطيل الرفيع الذهبي على خط الحياة؟ معناه إن هذا الكائن نشط وشغال الحين (أو ينتظر رد من دالة استدعاها).",
          en: "See the thin golden rectangle on the lifeline? That means this object is currently active (executing or waiting for a reply)."
        });
      }
      const syncE = (ref.edges || []).find(function (e) { return e.type === "sync"; });
      if (syncE) {
        out.push({
          targetKind: "edge", targetId: syncE.id,
          titleAr: "4) رسالة متزامنة (Synchronous Call ──▶)",
          titleEn: "4) Synchronous Call (Solid Filled Arrow ──▶)",
          ar: "السهم المتصل برأس مثلث مليان (──▶) يعني استدعاء دالة متزامن: المرسل يوقف وينتظر المستقبل يخلص ويرجع له الجواب.",
          en: "A solid line with a filled arrowhead (──▶) is a synchronous call: the caller blocks and waits until the callee returns."
        });
      }
      const asyncE = (ref.edges || []).find(function (e) { return e.type === "async"; });
      if (asyncE) {
        out.push({
          targetKind: "edge", targetId: asyncE.id,
          titleAr: "رسالة غير متزامنة (Asynchronous ──▷)",
          titleEn: "Asynchronous Message (Open Arrow ──▷)",
          ar: "السهم المتصل برأس مفتوح (──▷) يعني رسالة غير متزامنة: المرسل يبعثها ويكمل شغله على طول بدون ما ينتظر رد!",
          en: "A solid line with an open arrowhead (──▷) is asynchronous: fire-and-forget, the caller does not wait for a reply."
        });
      }
      const retE = (ref.edges || []).find(function (e) { return e.type === "return"; });
      if (retE) {
        out.push({
          targetKind: "edge", targetId: retE.id,
          titleAr: "5) سهم الرجوع (Dashed Return < - - -)",
          titleEn: "5) Return Message (Dashed Open Arrow)",
          ar: "الخط المتقطع برأس مفتوح (< - - -) يرجع القيمة الناتجة للمرسل ويقفل شريط التفعيل.",
          en: "The dashed line with an open arrowhead (< - - -) returns the computed value to the caller and closes its activation bar."
        });
      }
    } else if (mode === "state") {
      const initN = ref.nodes.find(function (n) { return n.type === "initial"; });
      const stN = ref.nodes.find(function (n) { return n.type === "state"; });
      if (initN) out.push({ targetKind: "node", targetId: initN.id, titleAr: "1) نقطة البداية (Initial Pseudostate ●)", titleEn: "1) Initial Pseudostate ●", ar: "الدائرة السوداء المصمتة تحدد الحالة الأولى اللي يدخلها الكائن لحظة إنشائه.", en: "Solid black circle marks the first state entered when the object is created." });
      if (stN) out.push({ targetKind: "node", targetId: stN.id, titleAr: "2) صندوق الحالة (State Box)", titleEn: "2) Rounded State Box", ar: "مستطيل بزوايا ناعمة يمثل حالة مستقرة يقضي فيها الكائن وقتا بانتظار حدث (مثل Available).", en: "Rounded rectangle representing a stable condition the object waits in (e.g., Available)." });
      if (ref.edges && ref.edges[1]) out.push({ targetKind: "edge", targetId: ref.edges[1].id, titleAr: "3) سهم الانتقال (Transition: event [guard] / act)", titleEn: "3) State Transition Arrow", ar: "السهم يبين كيف ينتقل الكائن من حالة لأخرى عند حدوث Event معين (مع شرط [guard] وفعل /action اختياريين).", en: "Arrow showing how an Event triggers a state change (with optional [guard] and /action)." });
    } else if (mode === "activity") {
      const actN = ref.nodes.find(function (n) { return n.type === "action"; });
      const decN = ref.nodes.find(function (n) { return n.type === "decision"; });
      const fkN = ref.nodes.find(function (n) { return n.type === "fork"; });
      const finN = ref.nodes.find(function (n) { return n.type === "final"; });
      if (actN) out.push({ targetKind: "node", targetId: actN.id, titleAr: "1) صندوق النشاط (Action Node)", titleEn: "1) Action Node (Pill Box)", ar: "مستطيل حوافه دائرية يمثل خطوة عمل تنفيذية واحدة داخل سير العمل.", en: "Pill-shaped box representing a single executable step in the workflow." });
      if (decN) out.push({ targetKind: "node", targetId: decN.id, titleAr: "2) معين القرار (Decision ◇)", titleEn: "2) Decision Diamond ◇", ar: "المعين يختار مسارا واحدا فقط (OR) حسب الشرط [guard] — لا تخلطه مع خط التوازي!", en: "Diamond picks ONLY ONE exclusive branch (OR) based on [guard] — never confuse with Fork!" });
      if (fkN) out.push({ targetKind: "node", targetId: fkN.id, titleAr: "3) خط التوازي (Fork / Join ━━━)", titleEn: "3) Concurrency Bar (Fork / Join ━━━)", ar: "الخط العريض يقسم التنفيذ لمسارين يشتغلون بنفس الوقت (Fork)، والخط الثاني ينتظرهم يخلصون مع بعض (Join)!", en: "Thick sync bar splits execution into parallel threads (Fork) and synchronizes them back (Join)!" });
      if (finN) out.push({ targetKind: "node", targetId: finN.id, titleAr: "4) نقطة النهاية (Activity Final ◉)", titleEn: "4) Activity Final Node ◉", ar: "عين الثور (دائرة جوا دائرة) تعني انتهاء كامل النشاط وسير العمل.", en: "Bullseye (circle inside circle) terminates the entire activity workflow." });
    } else if (mode === "class") {
      if (ref.nodes[0]) out.push({ targetKind: "node", targetId: ref.nodes[0].id, titleAr: "1) صندوق الكلاس (Class Box)", titleEn: "1) UML Class Box", ar: "مستطيل مقسم لثلاث خانات: اسم الكلاس، الخصائص (Attributes)، والدوال (Operations — تترك فاضية في Domain Model).", en: "3-compartment box: Class Name, Attributes, and Operations (omitted in Domain Models)." });
      (ref.edges || []).forEach(function (e, i) {
        const map = {
          aggregation: ["التجميع الضعيف (Aggregation ◇──)", "Weak Aggregation (◇──)", "المعين الأبيض ◇ على جهة «الكل» يعني علاقة ملكية ضعيفة: الجزء يقدر يعيش حتى لو انحذف الكل.", "Hollow diamond ◇ on the whole side: weak ownership — the part can outlive the whole."],
          composition: ["التركيب القوي (Composition ◆──)", "Strong Composition (◆──)", "المعين الأسود ◆ على جهة «الكل» يعني ملكية مصيرية: لو انحذف الكل تنحذف الأجزاء معه على طول!", "Filled diamond ◆ on the whole side: strong lifecycle ownership — deleting the whole destroys its parts!"],
          inheritance: ["الوراثة (Inheritance ──▷)", "Generalization / Inheritance (──▷)", "المثلث الفارغ يشير دايم للكلاس الأب (Superclass) — علاقة «is-a».", "Hollow triangle always points to the Superclass — an 'is-a' relationship."],
          association: ["الارتباط (Association ───)", "Association (───)", "خط متصل بسيط يربط بين كلاسين يتعاملون مع بعض مع تحديد التعددية (Multiplicity).", "Plain solid line linking collaborating classes with multiplicity."]
        };
        const info = map[e.type] || map.association;
        out.push({ targetKind: "edge", targetId: e.id, titleAr: (i + 2) + ") " + info[0], titleEn: (i + 2) + ") " + info[1], ar: info[2], en: info[3] });
      });
    } else if (mode === "usecase") {
      const acN = ref.nodes.find(function (n) { return n.type === "actor"; });
      const ucN = ref.nodes.find(function (n) { return n.type === "usecase"; });
      if (acN) out.push({ targetKind: "node", targetId: acN.id, titleAr: "1) الممثل (Actor)", titleEn: "1) External Actor", ar: "الممثل يكون دايم برا حدود النظام (شخص أو نظام خارجي يتفاعل مع النظام).", en: "Actors always sit OUTSIDE the system boundary box (users or external systems)." });
      if (ucN) out.push({ targetKind: "node", targetId: ucN.id, titleAr: "2) حالة الاستخدام (Use Case Oval)", titleEn: "2) Use Case Oval", ar: "الشكل البيضاوي جوا حدود النظام يمثل خدمة/هدف كامل يبدأ بفعل (مثل Borrow Book).", en: "Oval inside the system boundary representing a complete verb-noun user goal." });
      (ref.edges || []).forEach(function (e, i) {
        if (e.type === "include") out.push({ targetKind: "edge", targetId: e.id, titleAr: "علاقة «include» الإلزامية", titleEn: "Mandatory «include» Arrow", ar: "سهم متقطع يشير من الأساسية إلى المضمنة: الأساسية دايم تنفذ المضمنة بدون استثناء!", en: "Dashed arrow pointing FROM base TO included use case: always executed." });
        else if (e.type === "extend") out.push({ targetKind: "edge", targetId: e.id, titleAr: "علاقة «extend» الاختيارية (انتبه للاتجاه!)", titleEn: "Optional «extend» Arrow (Watch Direction!)", ar: "فخ الاختبار الأشهر: سهم «extend» يشير بالعكس — من الحالة الإضافية الاختيارية إلى الحالة الأساسية!", en: "Top exam trap: «extend» points FROM the optional extension BACK TO the base use case!" });
      });
    }
    return out;
  }

  function mount(containerId, config) {
    const host = typeof containerId === "string" ? document.getElementById(containerId) : containerId;
    if (!host) return null;

    const cfg = config || {};
    const mode = MODE_PALETTES[cfg.mode] ? cfg.mode : "sequence";
    const spec = MODE_PALETTES[mode];
    const vw = cfg.compact ? 640 : 820;
    const vh = cfg.compact ? 310 : (mode === "activity" ? 490 : 380);

    // Normalize scenarios array (supports both multi-scenario & legacy single config)
    const scenarios = (Array.isArray(cfg.scenarios) && cfg.scenarios.length)
      ? cfg.scenarios
      : [{
          titleAr: cfg.titleAr || "السيناريو 1",
          titleEn: cfg.titleEn || "Scenario 1",
          scenarioAr: cfg.scenarioAr || "",
          scenarioEn: cfg.scenarioEn || "",
          referenceModel: cfg.referenceModel || cfg.initialModel || { nodes: [], edges: [] },
          callouts: cfg.callouts || null
        }];

    let scenIdx = 0;
    let examMode = !!cfg.examMode;
    let activeTab = cfg.compact ? "diy" : (cfg.initialTab || cfg.defaultTab || (examMode ? "diy" : "show")); // 'show' | 'diy'
    let showSubMode = "anatomy"; // 'anatomy' | 'build'
    let calloutIdx = 0;
    let buildStep = 1;
    let autoTimer = null;

    let state = cloneModel(cfg.compact ? scenarios[0].referenceModel : (examMode ? null : (cfg.initialModel || null)));
    let history = [];
    let nextId = 60;
    let arrowType = spec.arrows[0].type;
    let selected = null;
    let dragNode = null;
    let wireDrag = null;

    const uid = "uml_" + Math.random().toString(36).slice(2, 8);

    function curScenario() { return scenarios[scenIdx]; }
    function curCallouts() {
      const sc = curScenario();
      return (Array.isArray(sc.callouts) && sc.callouts.length) ? sc.callouts : buildDefaultCallouts(mode, sc.referenceModel);
    }

    function stopAuto() {
      if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
      const b = document.getElementById(uid + "_auto");
      if (b) b.textContent = getLang() === "ar" ? "▶ عرض تلقائي" : "▶ Auto Play";
    }

    host.innerHTML = [
      '<div class="uml-studio-shell" data-uml-mode="' + mode + '">',
      '  <div class="uml-header-strip">',
      '    <div class="uml-mode-tabs" role="group" aria-label="Studio Mode">',
      '      <button type="button" class="uml-tab-btn" id="' + uid + '_tab_show" aria-pressed="' + (activeTab === "show" ? "true" : "false") + '"></button>',
      '      <button type="button" class="uml-tab-btn" id="' + uid + '_tab_diy" aria-pressed="' + (activeTab === "diy" ? "true" : "false") + '"></button>',
      '    </div>',
      '    <div class="uml-scen-tabs" id="' + uid + '_scen_tabs" role="group" aria-label="Scenario Switcher"></div>',
      '  </div>',
      '  <div class="uml-scenario-box" id="' + uid + '_scenario"></div>',
      '  <div class="uml-guide-bar" id="' + uid + '_guide"></div>',
      '  <div class="uml-studio-bar" id="' + uid + '_show_bar">',
      '    <div class="sim-btn-row">',
      '      <button type="button" class="uml-tab-btn" id="' + uid + '_sub_anatomy" aria-pressed="true"></button>',
      '      <button type="button" class="uml-tab-btn" id="' + uid + '_sub_build" aria-pressed="false"></button>',
      '    </div>',
      '    <div class="uml-callout-nav">',
      '      <button type="button" class="btn" id="' + uid + '_prev"></button>',
      '      <span class="uml-step-pill" id="' + uid + '_step_pill">1 / 1</span>',
      '      <button type="button" class="btn btn-primary" id="' + uid + '_next"></button>',
      '      <button type="button" class="btn" id="' + uid + '_auto"></button>',
      '    </div>',
      '  </div>',
      '  <div class="uml-studio-bar" id="' + uid + '_diy_bar">',
      '    <div class="sim-btn-row">',
      '      <label for="' + uid + '_arrow" id="' + uid + '_arrow_lbl" style="font-size:0.82rem;font-weight:800;color:var(--ink-muted);"></label>',
      '      <select id="' + uid + '_arrow" style="min-height:40px;padding:4px 8px;border:1.5px solid var(--border-strong);border-radius:6px;background:var(--bg-sheet);color:var(--ink);font-family:var(--font-mono);font-size:0.8rem;"></select>',
      '    </div>',
      '    <div class="sim-btn-row">',
      '      <button type="button" class="btn" id="' + uid + '_undo"></button>',
      '      <button type="button" class="btn btn-danger" id="' + uid + '_delete" hidden></button>',
      '      <button type="button" class="btn btn-success" id="' + uid + '_check"></button>',
      '      <button type="button" class="btn btn-primary" id="' + uid + '_ref"></button>',
      '      <button type="button" class="btn" id="' + uid + '_clear"></button>',
      '    </div>',
      '  </div>',
      '  <div class="uml-studio-stage">',
      '    <div class="uml-whiteboard-wrap" id="' + uid + '_wrap">',
      '      <svg id="' + uid + '_svg" class="uml-canvas interactive-svg" viewBox="0 0 ' + vw + ' ' + vh + '" role="img" aria-label="Interactive UML Whiteboard"></svg>',
      '    </div>',
      '  </div>',
      '  <div class="uml-callout-panel" id="' + uid + '_callout_panel">',
      '    <div class="uml-callout-copy">',
      '      <div class="uml-callout-title" id="' + uid + '_callout_title"></div>',
      '      <p class="uml-callout-desc" id="' + uid + '_callout_desc"></p>',
      '    </div>',
      '  </div>',
      '  <div class="uml-studio-inspector" id="' + uid + '_insp">',
      '    <span id="' + uid + '_insp_lbl" style="font-weight:700;font-size:0.84rem;color:var(--ink-muted);"></span>',
      '    <input type="text" id="' + uid + '_edit_label" placeholder="Label / Method / Guard" style="flex:1;min-width:150px;" hidden />',
      '    <input type="text" id="' + uid + '_edit_sub" placeholder="Attributes / entry-exit" style="flex:1;min-width:140px;" hidden />',
      '    <select id="' + uid + '_edit_etype" style="min-height:40px;" hidden></select>',
      '  </div>',
      '  <div class="uml-tray" id="' + uid + '_tray"></div>',
      '  <div class="uml-studio-status" id="' + uid + '_status"></div>',
      '</div>'
    ].join("\n");

    const tabShow = document.getElementById(uid + "_tab_show");
    const tabDiy = document.getElementById(uid + "_tab_diy");
    const scenTabsEl = document.getElementById(uid + "_scen_tabs");
    const scenarioEl = document.getElementById(uid + "_scenario");
    const guideEl = document.getElementById(uid + "_guide");
    const showBar = document.getElementById(uid + "_show_bar");
    const diyBar = document.getElementById(uid + "_diy_bar");
    const subAnatomy = document.getElementById(uid + "_sub_anatomy");
    const subBuild = document.getElementById(uid + "_sub_build");
    const prevBtn = document.getElementById(uid + "_prev");
    const nextBtn = document.getElementById(uid + "_next");
    const autoBtn = document.getElementById(uid + "_auto");
    const stepPill = document.getElementById(uid + "_step_pill");
    const calloutPanel = document.getElementById(uid + "_callout_panel");
    const calloutTitle = document.getElementById(uid + "_callout_title");
    const calloutDesc = document.getElementById(uid + "_callout_desc");
    const arrowLbl = document.getElementById(uid + "_arrow_lbl");
    const arrowSel = document.getElementById(uid + "_arrow");
    const undoBtn = document.getElementById(uid + "_undo");
    const delBtn = document.getElementById(uid + "_delete");
    const checkBtn = document.getElementById(uid + "_check");
    const refBtn = document.getElementById(uid + "_ref");
    const clearBtn = document.getElementById(uid + "_clear");
    const wrapEl = document.getElementById(uid + "_wrap");
    const svgEl = document.getElementById(uid + "_svg");
    const inspEl = document.getElementById(uid + "_insp");
    const inspLbl = document.getElementById(uid + "_insp_lbl");
    const editLabel = document.getElementById(uid + "_edit_label");
    const editSub = document.getElementById(uid + "_edit_sub");
    const editEType = document.getElementById(uid + "_edit_etype");
    const trayEl = document.getElementById(uid + "_tray");
    const statusEl = document.getElementById(uid + "_status");

    spec.arrows.forEach(function (a) {
      [arrowSel, editEType].forEach(function (sel) {
        const opt = document.createElement("option");
        opt.value = a.type;
        opt.textContent = a.label;
        sel.appendChild(opt);
      });
    });
    arrowSel.value = arrowType;

    function pushHistory() {
      history.push(cloneModel(state));
      if (history.length > 40) history.shift();
      undoBtn.disabled = history.length === 0;
    }

    function setStatus(msg) {
      if (statusEl) statusEl.textContent = msg;
    }

    function clientToSvg(clientX, clientY) {
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svgEl.getScreenCTM();
      return ctm ? pt.matrixTransform(ctm.inverse()) : { x: vw / 2, y: vh / 2 };
    }

    function isOverWhiteboard(clientX, clientY) {
      const r = svgEl.getBoundingClientRect();
      return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
    }

    function addNodeAt(s, dropX, dropY) {
      pushHistory();
      nextId += 1;
      const count = state.nodes.length;
      let x = typeof dropX === "number" ? Math.max(62, Math.min(vw - 62, Math.round(dropX))) : Math.min(vw - 85, 95 + (count % 4) * 165);
      let y = typeof dropY === "number" ? Math.max(40, Math.min(vh - 40, Math.round(dropY))) : Math.min(vh - 65, 95 + Math.floor(count / 4) * 125);
      if (mode === "sequence") {
        y = 46;
        if (typeof dropX !== "number") x = Math.min(vw - 85, 92 + count * 155);
      }
      const node = {
        id: "n" + nextId,
        type: s.type,
        label: s.label,
        sub: s.type === "class" ? "- id: String" : "",
        x: x,
        y: y
      };
      state.nodes.push(node);
      selected = { kind: "node", id: node.id };
      updateInspector();
      render();
      setStatus(getLang() === "ar"
        ? "تمت إضافة القطعة على السبورة — اسحبها أو عدل اسمها تحت، أو اسحب من النقطة (●) لتوصيل سهم."
        : "Block placed on whiteboard — drag to reposition, edit below, or drag from a dot (●) to wire an arrow.");
    }

    function buildScenTabs() {
      const isAr = getLang() === "ar";
      scenTabsEl.innerHTML = "";
      if (scenarios.length <= 1) {
        scenTabsEl.hidden = true;
        return;
      }
      scenTabsEl.hidden = false;
      scenarios.forEach(function (sc, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "uml-tab-btn is-scen";
        btn.setAttribute("aria-pressed", idx === scenIdx ? "true" : "false");
        btn.textContent = isAr ? (sc.titleAr || ("السيناريو " + (idx + 1))) : (sc.titleEn || ("Scenario " + (idx + 1)));
        btn.addEventListener("click", function () {
          stopAuto();
          scenIdx = idx;
          calloutIdx = 0;
          buildStep = 1;
          if (activeTab === "diy" && state.nodes.length > 0 && cfg.compact) {
            state = cloneModel(curScenario().referenceModel);
          }
          selected = null;
          updateTexts();
          render();
        });
        scenTabsEl.appendChild(btn);
      });
    }

    function buildTray() {
      const isAr = getLang() === "ar";
      trayEl.innerHTML = '<div class="uml-tray-label">' +
        (isAr ? "درج القطع (اسحب أي قطعة وأفلتها على السبورة فوق، أو اضغط عليها):" : "Building Blocks Tray (drag any block onto the whiteboard above, or click):") +
        '</div>';

      spec.spawns.forEach(function (s) {
        const card = document.createElement("div");
        card.className = "uml-tray-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.innerHTML = '<svg viewBox="0 0 48 28" aria-hidden="true">' + s.icon + '</svg><span>' + esc(isAr ? s.ar : s.en) + '</span>';

        card.addEventListener("pointerdown", function (evt) {
          evt.preventDefault();
          const startX = evt.clientX;
          const startY = evt.clientY;
          let ghost = null;
          let dragged = false;

          function onMove(me) {
            if (!dragged && Math.hypot(me.clientX - startX, me.clientY - startY) > 6) {
              dragged = true;
              ghost = document.createElement("div");
              ghost.className = "uml-drag-ghost";
              ghost.innerHTML = '<svg width="36" height="22" viewBox="0 0 48 28">' + s.icon + '</svg><span>' + esc(isAr ? s.ar : s.en) + '</span>';
              document.body.appendChild(ghost);
            }
            if (ghost) {
              ghost.style.left = me.clientX + "px";
              ghost.style.top = me.clientY + "px";
              wrapEl.classList.toggle("is-drag-over", isOverWhiteboard(me.clientX, me.clientY));
            }
          }

          function onUp(ue) {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            wrapEl.classList.remove("is-drag-over");
            if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);

            if (dragged) {
              if (isOverWhiteboard(ue.clientX, ue.clientY)) {
                const pt = clientToSvg(ue.clientX, ue.clientY);
                addNodeAt(s, pt.x, pt.y);
              }
            } else {
              addNodeAt(s, null, null);
            }
          }

          window.addEventListener("pointermove", onMove);
          window.addEventListener("pointerup", onUp);
        });

        card.addEventListener("keydown", function (e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            addNodeAt(s, null, null);
          }
        });

        trayEl.appendChild(card);
      });
    }

    function syncVisibility() {
      const isShow = activeTab === "show";
      tabShow.setAttribute("aria-pressed", isShow ? "true" : "false");
      tabDiy.setAttribute("aria-pressed", !isShow ? "true" : "false");
      showBar.hidden = !isShow;
      calloutPanel.hidden = !isShow;
      diyBar.hidden = isShow;
      inspEl.hidden = isShow;
      trayEl.hidden = isShow;
      statusEl.hidden = isShow;
      guideEl.hidden = isShow;
      subAnatomy.setAttribute("aria-pressed", showSubMode === "anatomy" ? "true" : "false");
      subBuild.setAttribute("aria-pressed", showSubMode === "build" ? "true" : "false");
    }

    function updateTexts() {
      const isAr = getLang() === "ar";
      tabShow.textContent = examMode
        ? (isAr ? "👁️ كشف الحل النموذجي" : "👁️ Reveal Model Solution")
        : (isAr ? "👁️ ورّني أول (شرح بالأسهم)" : "👁️ Show Me (Guided Tour)");
      tabDiy.textContent = examMode
        ? (isAr ? "🛠️ ارسم بنفسك (Draw.io)" : "🛠️ Build It Yourself (Draw.io)")
        : (isAr ? "🛠️ جرّب بيدك (Draw.io)" : "🛠️ Try It Yourself (Draw.io)");
      subAnatomy.textContent = isAr ? "🎯 تشريح الرموز بالأسهم" : "🎯 Symbol Pointer Tour";
      subBuild.textContent = isAr ? "🧱 كيف نبنيه خطوة بخطوة" : "🧱 Step-by-Step Build";
      prevBtn.textContent = isAr ? "→ السابق" : "← Prev";
      nextBtn.textContent = isAr ? "التالي ←" : "Next →";
      autoBtn.textContent = autoTimer ? (isAr ? "⏸ إيقاف" : "⏸ Pause") : (isAr ? "▶ عرض تلقائي" : "▶ Auto Play");

      guideEl.innerHTML = isAr
        ? '<span class="uml-guide-step"><span class="uml-guide-num">1</span> اسحب القطعة من الدرج تحت للسبورة</span>' +
          '<span class="uml-guide-step"><span class="uml-guide-num">2</span> اضغط القطعة لتعديل اسمها</span>' +
          '<span class="uml-guide-step"><span class="uml-guide-num">3</span> اسحب من النقطة (●) لتوصيل سهم</span>'
        : '<span class="uml-guide-step"><span class="uml-guide-num">1</span> Drag a block from the tray below</span>' +
          '<span class="uml-guide-step"><span class="uml-guide-num">2</span> Click any block to edit its label</span>' +
          '<span class="uml-guide-step"><span class="uml-guide-num">3</span> Drag from a dot (●) to wire an arrow</span>';

      arrowLbl.textContent = isAr ? "نوع السهم الجديد:" : "New Arrow Type:";
      undoBtn.textContent = isAr ? "↩ تراجع" : "↩ Undo";
      undoBtn.disabled = history.length === 0;
      delBtn.textContent = isAr ? "🗑 حذف" : "🗑 Delete";
      checkBtn.textContent = isAr ? "✓ تحقق من رسمتي" : "✓ Check My UML";
      refBtn.textContent = isAr ? "عرض الحل المرجعي" : "Load Reference";
      clearBtn.textContent = isAr ? "مسح السبورة" : "Clear";

      const sc = curScenario();
      const scenText = isAr ? (sc.scenarioAr || sc.scenarioEn || "") : (sc.scenarioEn || sc.scenarioAr || "");
      scenarioEl.hidden = !scenText;
      if (scenText) {
        scenarioEl.innerHTML = '<span class="uml-scenario-tag">' + (isAr ? "السيناريو" : "SCENARIO") + '</span>' + esc(scenText);
      }

      buildScenTabs();
      buildTray();
      syncVisibility();
      updateInspector();
    }

    function updateInspector() {
      const isAr = getLang() === "ar";
      if (!selected) {
        inspLbl.textContent = isAr
          ? "اضغط على أي قطعة أو سهم على السبورة لتعديل نصه"
          : "Click any block or arrow on the whiteboard to edit its label";
        editLabel.hidden = true;
        editSub.hidden = true;
        editEType.hidden = true;
        delBtn.hidden = true;
        return;
      }
      if (selected.kind === "node") {
        const n = state.nodes.find(function (x) { return x.id === selected.id; });
        if (!n) { selected = null; updateInspector(); return; }
        inspLbl.textContent = isAr ? "اسم القطعة:" : "Block Label:";
        editLabel.hidden = false;
        editLabel.value = n.label;
        const hasSub = (n.type === "class" || n.type === "interface" || n.type === "state");
        editSub.hidden = !hasSub;
        editSub.value = n.sub || "";
        editEType.hidden = true;
        delBtn.hidden = false;
      } else {
        const e = state.edges.find(function (x) { return x.id === selected.id; });
        if (!e) { selected = null; updateInspector(); return; }
        inspLbl.textContent = isAr ? "نص السهم:" : "Arrow Label:";
        editLabel.hidden = false;
        editLabel.value = e.label;
        editSub.hidden = true;
        editEType.hidden = spec.arrows.length <= 1;
        editEType.value = e.type;
        delBtn.hidden = false;
      }
    }

    function findNodeHit(svgX, svgY, excludeId) {
      for (let i = state.nodes.length - 1; i >= 0; i--) {
        const n = state.nodes[i];
        if (n.id === excludeId) continue;
        if (mode === "sequence") {
          if (Math.abs(svgX - n.x) <= 64 && svgY >= 10 && svgY <= vh - 10) return n;
        } else {
          if (Math.abs(svgX - n.x) <= 70 && Math.abs(svgY - n.y) <= 42) return n;
        }
      }
      return null;
    }

    function dotGridDefs(p) {
      return '<defs><pattern id="' + uid + '_dots" width="20" height="20" patternUnits="userSpaceOnUse">' +
        '<circle cx="2" cy="2" r="1.15" fill="' + p.muted + '" opacity="0.28"/></pattern></defs>' +
        '<rect x="2" y="2" width="' + (vw - 4) + '" height="' + (vh - 4) + '" rx="6" fill="' + p.sheet + '" stroke="' + p.border + '" stroke-width="1.5"/>' +
        '<rect x="4" y="4" width="' + (vw - 8) + '" height="' + (vh - 8) + '" rx="5" fill="url(#' + uid + '_dots)"/>';
    }

    function emptyStateSvg(p) {
      const isAr = getLang() === "ar";
      const msg = isAr
        ? "اسحب أي قطعة من الدرج تحت وأفلتها هنا"
        : "Drag any block from the tray below and drop it here";
      return '<rect x="34" y="34" width="' + (vw - 68) + '" height="' + (vh - 68) + '" rx="8" fill="none" stroke="' + p.cobalt + '" stroke-width="2" stroke-dasharray="8 6" opacity="0.55"/>' +
        '<text x="' + (vw / 2) + '" y="' + (vh / 2 + 5) + '" text-anchor="middle" fill="' + p.muted + '" font-size="15" font-weight="700">' + esc(msg) + '</text>';
    }

    /* Draw a prominent vermilion pointer arrow + ring pointing at (tx, ty) in Show Me mode */
    function renderPointerOverlay(tx, ty, badgeNum, p) {
      let fromX = tx > vw * 0.62 ? tx - 72 : tx + 72;
      let fromY;
      if (ty < 78) {
        // Keep header callout inside the top band so it never crosses message arrows
        fromY = 22;
        if (tx < 100) fromX = tx + 42;
        else if (tx > vw - 100) fromX = tx - 42;
        else fromX = tx > vw * 0.6 ? tx - 64 : tx + 64;
      } else if (ty > vh * 0.55) {
        fromY = ty - 54;
      } else {
        fromY = ty + 54;
      }
      const dx = tx - fromX;
      const dy = ty - fromY;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;
      const tipOff = ty < 78 ? 14 : 16;
      const tipX = tx - ux * tipOff;
      const tipY = ty - uy * tipOff;
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      return '<g pointer-events="none">' +
        '<circle cx="' + tx + '" cy="' + ty + '" r="17" fill="' + p.vermilion + '" fill-opacity="0.14" stroke="' + p.vermilion + '" stroke-width="2.4" stroke-dasharray="5 3"/>' +
        '<line x1="' + fromX + '" y1="' + fromY + '" x2="' + tipX + '" y2="' + tipY + '" stroke="' + p.vermilion + '" stroke-width="3" stroke-linecap="round"/>' +
        '<polygon points="0,0 -12,-6 -12,6" fill="' + p.vermilion + '" transform="translate(' + tipX + ',' + tipY + ') rotate(' + ang + ')"/>' +
        '<circle cx="' + fromX + '" cy="' + fromY + '" r="13" fill="' + p.vermilion + '" stroke="' + p.sheet + '" stroke-width="2.4"/>' +
        '<text x="' + fromX + '" y="' + (fromY + 4.5) + '" text-anchor="middle" fill="#f3eee4" font-size="11.5" font-weight="900" font-family="monospace">' + badgeNum + '</text>' +
        '</g>';
    }

    function labelPill(x, y, text, p, color, fontSize) {
      const fs = fontSize || 11.2;
      const w = Math.max(24, String(text).length * (fs * 0.61) + 12);
      const h = fs + 7;
      return '<rect x="' + (x - w / 2) + '" y="' + (y - h + 4) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + p.sheet + '" fill-opacity="0.98" stroke="' + p.border + '" stroke-width="0.7"/>' +
        '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + (color || p.ink) + '" font-size="' + fs + '" font-weight="700" font-family="monospace">' + esc(text) + '</text>';
    }

    function boundaryPoint(node, tx, ty) {
      const dx = tx - node.x;
      const dy = ty - node.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ux = dx / dist;
      const uy = dy / dist;

      if (node.type === "initial") return { x: node.x + ux * 16, y: node.y + uy * 16 };
      if (node.type === "final") return { x: node.x + ux * 18, y: node.y + uy * 18 };
      if (node.type === "actor") return { x: node.x + ux * 28, y: node.y + uy * 30 };
      if (node.type === "fork") {
        const clampedX = Math.max(node.x - 42, Math.min(node.x + 42, tx));
        return { x: clampedX, y: node.y + (dy >= 0 ? 7 : -7) };
      }
      if (node.type === "usecase") {
        const rx = 72, ry = 28;
        const scale = 1 / Math.hypot(ux / rx, uy / ry);
        return { x: node.x + ux * scale, y: node.y + uy * scale };
      }
      if (node.type === "decision") {
        const hw = 36, hh = 27;
        const denom = Math.abs(ux) / hw + Math.abs(uy) / hh || 1;
        return { x: node.x + ux / denom, y: node.y + uy / denom };
      }
      const hw = (node.type === "class" || node.type === "interface") ? 67 : 63;
      const hh = (node.type === "class" || node.type === "interface") ? 39 : 26;
      const sx = Math.abs(ux) > 0.001 ? hw / Math.abs(ux) : 1e9;
      const sy = Math.abs(uy) > 0.001 ? hh / Math.abs(uy) : 1e9;
      const s = Math.min(sx, sy);
      return { x: node.x + ux * s, y: node.y + uy * s };
    }

    function renderSequence(model, p, interactive, pointer) {
      if (model.nodes.length === 0) {
        svgEl.setAttribute("viewBox", "0 0 " + vw + " " + vh);
        return dotGridDefs(p) + emptyStateSvg(p);
      }

      const isCrowded = model.nodes.length >= 6;
      const boxW = isCrowded ? 114 : 136;
      const baseTop = 104;
      const stepH = cfg.compact ? 36 : 38;

      /* Compute per-edge Y coordinates with generous room for alt/opt headers, [else] dividers, and lowered «create» boxes */
      const fragStartGap = {};
      const fragSplitGap = {};
      (model.fragments || []).forEach(function (f) {
        if (f.startIdx < model.edges.length) {
          fragStartGap[f.startIdx] = Math.max(fragStartGap[f.startIdx] || 0, 26);
        }
        if (typeof f.splitIdx === "number" && f.splitIdx < model.edges.length) {
          fragSplitGap[f.splitIdx] = Math.max(fragSplitGap[f.splitIdx] || 0, 44);
        }
      });

      const edgeY = [];
      const splitYMap = {};
      const createdAtY = {};
      let curY = baseTop;
      model.edges.forEach(function (e, idx) {
        if (fragStartGap[idx]) curY += fragStartGap[idx];
        if (fragSplitGap[idx]) {
          splitYMap[idx] = curY - 10;
          curY += fragSplitGap[idx];
        }
        if (e.type === "create") curY += 14;
        edgeY[idx] = curY;
        if (e.type === "create" && typeof createdAtY[e.to] !== "number") {
          createdAtY[e.to] = curY;
        }
        curY += stepH + (e.type === "create" ? 16 : 0);
      });

      const effVh = Math.max(vh, curY + (interactive ? 52 : 34));
      svgEl.setAttribute("viewBox", "0 0 " + vw + " " + effVh);

      function dotGridSeqDefs() {
        return '<defs><pattern id="' + uid + '_dots" width="20" height="20" patternUnits="userSpaceOnUse">' +
          '<circle cx="2" cy="2" r="1.15" fill="' + p.muted + '" opacity="0.28"/></pattern></defs>' +
          '<rect x="2" y="2" width="' + (vw - 4) + '" height="' + (effVh - 4) + '" rx="6" fill="' + p.sheet + '" stroke="' + p.border + '" stroke-width="1.5"/>' +
          '<rect x="4" y="4" width="' + (vw - 8) + '" height="' + (effVh - 8) + '" rx="5" fill="url(#' + uid + '_dots)"/>';
      }

      const parts = [dotGridSeqDefs()];

      /* Track last Y touching each node so unclosed caller activation bars extend properly to their final return */
      const lastTouchY = {};
      model.edges.forEach(function (e, idx) {
        const y = edgeY[idx];
        lastTouchY[e.from] = Math.max(lastTouchY[e.from] || 0, y);
        lastTouchY[e.to] = Math.max(lastTouchY[e.to] || 0, y);
      });

      /* Accurate UML 2.5 activation bars:
         - NEVER on actors
         - Created objects do NOT span across an [else] divider
         - Unclosed caller bars stay open until their last touched message/return */
      const activationSegs = {};
      const openCalls = {};
      model.edges.forEach(function (e, idx) {
        const y = edgeY[idx];
        const target = model.nodes.find(function (n) { return n.id === e.to; });
        if (e.type === "return") {
          const stack = openCalls[e.from];
          if (stack && stack.length > 0) {
            const startY = stack.pop();
            if (!activationSegs[e.from]) activationSegs[e.from] = [];
            activationSegs[e.from].push({ y1: startY, y2: y + 4 });
          }
        } else if (e.type === "create") {
          // Created object's constructor activation starts inside its lowered box (no dangling bar across [else])
          return;
        } else if (target && target.type !== "actor") {
          if (!openCalls[e.to]) openCalls[e.to] = [];
          if (e.from === e.to) {
            if (!activationSegs[e.to]) activationSegs[e.to] = [];
            activationSegs[e.to].push({ y1: y - 4, y2: y + 26, nested: openCalls[e.to].length > 0 });
          } else {
            openCalls[e.to].push(y - 4);
          }
        }
      });
      Object.keys(openCalls).forEach(function (nid) {
        (openCalls[nid] || []).forEach(function (startY) {
          if (!activationSegs[nid]) activationSegs[nid] = [];
          const endY = Math.max(startY + 26, (lastTouchY[nid] || startY) + 8);
          activationSegs[nid].push({ y1: startY, y2: Math.min(effVh - 22, endY) });
        });
      });

      /* Combined Fragments (alt / opt / loop / ref / sd):
         - Background frame + dashed divider drawn behind lifelines/bars
         - Foreground tab + guard pills drawn AFTER activation bars so text is never cut off! */
      const fragFgParts = [];
      (model.fragments || []).forEach(function (f) {
        if (typeof edgeY[f.startIdx] !== "number" || typeof edgeY[f.endIdx] !== "number") return;
        const xs = model.nodes.map(function (n) { return n.x; });
        const fx1 = typeof f.x1 === "number" ? f.x1 : Math.max(16, Math.min.apply(null, xs) - 52);
        const fx2 = typeof f.x2 === "number" ? f.x2 : Math.min(vw - 16, Math.max.apply(null, xs) + 64);
        const firstIsCreate = model.edges[f.startIdx] && model.edges[f.startIdx].type === "create";
        const fy1 = edgeY[f.startIdx] - (firstIsCreate ? 50 : 34);
        const fy2 = Math.min(effVh - 18, edgeY[f.endIdx] + 24);
        const fw = Math.max(140, fx2 - fx1);
        const fh = Math.max(58, fy2 - fy1);
        const tabW = Math.max(44, (f.kind || "alt").length * 9 + 20);
        const sY = typeof f.splitIdx === "number" ? splitYMap[f.splitIdx] : null;
        parts.push(
          '<g pointer-events="none">' +
          '<rect x="' + fx1 + '" y="' + fy1 + '" width="' + fw + '" height="' + fh + '" rx="2" fill="' + p.cobalt + '" fill-opacity="0.045" stroke="' + p.cobalt + '" stroke-width="1.6"/>' +
          (typeof sY === "number"
            ? '<line x1="' + fx1 + '" y1="' + sY + '" x2="' + (fx1 + fw) + '" y2="' + sY + '" stroke="' + p.cobalt + '" stroke-width="1.4" stroke-dasharray="6 4"/>'
            : '') +
          '</g>'
        );
        // Push guard labels past any active bar that lies right inside the left edge of the fragment
        let guardX = fx1 + tabW + 8;
        let elseX = fx1 + 10;
        model.nodes.forEach(function (n) {
          const segs = activationSegs[n.id] || [];
          const crossesTop = segs.some(function (sg) { return sg.y1 <= fy1 + 22 && sg.y2 >= fy1; });
          if (crossesTop && n.x >= guardX - 10 && n.x <= guardX + 26) guardX = n.x + 16;
          if (typeof sY === "number") {
            const crossesSplit = segs.some(function (sg) { return sg.y1 <= sY + 22 && sg.y2 >= sY; });
            if (crossesSplit && n.x >= elseX - 10 && n.x <= elseX + 46) elseX = n.x + 16;
          }
        });
        const gW = f.guard ? (f.guard.length * 6.5 + 10) : 0;
        const eW = f.elseGuard ? (f.elseGuard.length * 6.4 + 10) : 0;
        fragFgParts.push(
          '<g pointer-events="none">' +
          '<polygon points="' + fx1 + ',' + fy1 + ' ' + (fx1 + tabW) + ',' + fy1 + ' ' + (fx1 + tabW) + ',' + (fy1 + 14) + ' ' + (fx1 + tabW - 8) + ',' + (fy1 + 20) + ' ' + fx1 + ',' + (fy1 + 20) + '" fill="' + p.cobalt + '"/>' +
          '<text x="' + (fx1 + 8) + '" y="' + (fy1 + 14) + '" fill="#f3eee4" font-size="11" font-weight="800" font-family="monospace">' + esc(f.kind || "alt") + '</text>' +
          (f.guard ? '<rect x="' + (guardX - 4) + '" y="' + (fy1 + 3) + '" width="' + gW + '" height="16" rx="2" fill="' + p.sheet + '" fill-opacity="0.94"/><text x="' + guardX + '" y="' + (fy1 + 15) + '" fill="' + p.cobalt + '" font-size="10.8" font-weight="700" font-family="monospace">' + esc(f.guard) + '</text>' : '') +
          (typeof sY === "number" && f.elseGuard
            ? '<rect x="' + (elseX - 4) + '" y="' + (sY + 3) + '" width="' + eW + '" height="16" rx="2" fill="' + p.sheet + '" fill-opacity="0.94"/><text x="' + elseX + '" y="' + (sY + 15) + '" text-anchor="start" fill="' + p.vermilion + '" font-size="10.6" font-weight="700" font-family="monospace">' + esc(f.elseGuard) + '</text>'
            : '') +
          '</g>'
        );
      });

      const nextPortY = Math.min(effVh - 22, curY + 10);
      const anchorCoords = {};

      model.nodes.forEach(function (n) {
        const isSel = interactive && selected && selected.kind === "node" && selected.id === n.id;
        const isTarget = interactive && wireDrag && wireDrag.hoverNodeId === n.id;
        const stroke = isTarget ? p.emerald : (isSel ? p.vermilion : (n.type === "actor" ? p.vermilion : p.cobalt));
        const dynY = typeof createdAtY[n.id] === "number" ? createdAtY[n.id] : null;
        const boxH = n.stereo ? 46 : 42;
        const boxY = dynY !== null ? Math.round(dynY - boxH / 2) : (n.stereo ? 16 : 20);
        const lifeStartY = n.type === "actor" ? 74 : (boxY + boxH);
        const rawEndY = (typeof n.destroyAt === "number" && typeof edgeY[n.destroyAt] === "number")
          ? Math.min(effVh - 20, edgeY[n.destroyAt] + 18)
          : (effVh - 16);
        const lifeEndY = Math.max(lifeStartY + (typeof n.destroyAt === "number" ? 18 : 6), rawEndY);

        anchorCoords["node:" + n.id] = { x: n.x, y: n.type === "actor" ? 42 : (dynY !== null ? (boxY + boxH / 2) : (boxY + 10)) };
        anchorCoords["lifeline:" + n.id] = { x: n.x, y: Math.min(lifeEndY - 10, Math.max(lifeStartY + 16, effVh - 70)) };

        if (lifeEndY > lifeStartY + 2) {
          parts.push('<line x1="' + n.x + '" y1="' + lifeStartY + '" x2="' + n.x + '" y2="' + lifeEndY + '" stroke="' + (isTarget ? p.emerald : p.muted) + '" stroke-width="' + (isTarget ? 2.8 : 1.8) + '" stroke-dasharray="6 5"/>');
        }

        if (typeof n.destroyAt === "number") {
          parts.push(
            '<g stroke="' + p.vermilion + '" stroke-width="3" stroke-linecap="round">' +
            '<line x1="' + (n.x - 9) + '" y1="' + (lifeEndY - 9) + '" x2="' + (n.x + 9) + '" y2="' + (lifeEndY + 9) + '"/>' +
            '<line x1="' + (n.x + 9) + '" y1="' + (lifeEndY - 9) + '" x2="' + (n.x - 9) + '" y2="' + (lifeEndY + 9) + '"/>' +
            '</g>'
          );
        }

        const segs = activationSegs[n.id] || [];
        segs.forEach(function (seg, si) {
          const xOff = seg.nested ? 4 : 0;
          const h = Math.max(20, seg.y2 - seg.y1);
          if (si === 0) anchorCoords["activation:" + n.id] = { x: n.x + xOff, y: seg.y1 + h / 2 };
          parts.push('<rect x="' + (n.x - 7 + xOff) + '" y="' + seg.y1 + '" width="14" height="' + h + '" rx="2" fill="' + p.amber + '" stroke="' + p.border + '" stroke-width="1.5"/>');
        });

        if (n.type === "actor") {
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<rect x="' + (n.x - 42) + '" y="8" width="84" height="68" rx="4" fill="transparent"/>' +
            '<circle cx="' + n.x + '" cy="21" r="8" fill="none" stroke="' + stroke + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="29" x2="' + n.x + '" y2="47" stroke="' + stroke + '" stroke-width="2.2"/>' +
            '<line x1="' + (n.x - 13) + '" y1="36" x2="' + (n.x + 13) + '" y2="36" stroke="' + stroke + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="47" x2="' + (n.x - 10) + '" y2="58" stroke="' + stroke + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="47" x2="' + (n.x + 10) + '" y2="58" stroke="' + stroke + '" stroke-width="2.2"/>' +
            '<text x="' + n.x + '" y="73" text-anchor="middle" fill="' + p.ink + '" font-size="12" font-weight="800">' + esc(n.label) + '</text>' +
            '</g>'
          );
        } else {
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<rect x="' + (n.x - boxW / 2) + '" y="' + boxY + '" width="' + boxW + '" height="' + boxH + '" rx="5" fill="' + p.card + '" stroke="' + (dynY !== null ? p.vermilion : stroke) + '" stroke-width="' + (isSel || isTarget ? 2.8 : 2) + '"/>' +
            (n.stereo ? '<text x="' + n.x + '" y="' + (boxY + 14) + '" text-anchor="middle" fill="' + p.muted + '" font-size="' + (isCrowded ? 8.4 : 9.4) + '" font-weight="700" font-family="monospace">' + esc(n.stereo) + '</text>' : '') +
            '<text x="' + n.x + '" y="' + (n.stereo ? boxY + 32 : boxY + 26) + '" text-anchor="middle" fill="' + p.ink + '" font-size="' + (isCrowded ? 10.6 : 12) + '" font-weight="800" text-decoration="underline" font-family="monospace">' + esc(n.label) + '</text>' +
            '</g>'
          );
        }

        if (interactive) {
          parts.push(
            '<g class="uml-port" data-port-node="' + n.id + '" data-port-x="' + n.x + '" data-port-y="' + nextPortY + '">' +
            '<circle cx="' + n.x + '" cy="' + nextPortY + '" r="9" fill="' + p.cobalt + '" stroke="' + p.sheet + '" stroke-width="2"/>' +
            '<text x="' + n.x + '" y="' + (nextPortY + 4) + '" text-anchor="middle" fill="#f3eee4" font-size="12" font-weight="900" pointer-events="none">+</text>' +
            '</g>'
          );
        }
      });

      fragFgParts.forEach(function (fg) { parts.push(fg); });

      model.edges.forEach(function (e, idx) {
        const a = model.nodes.find(function (x) { return x.id === e.from; });
        const b = model.nodes.find(function (x) { return x.id === e.to; });
        if (!a || !b) return;
        const y = edgeY[idx];
        const isSel = interactive && selected && selected.kind === "edge" && selected.id === e.id;
        const isCreate = e.type === "create";
        const isRet = e.type === "return" || isCreate;
        const isAsync = e.type === "async";
        const col = isSel ? p.vermilion : (e.type === "return" ? p.emerald : (isAsync ? p.amber : (isCreate ? p.vermilion : p.cobalt)));
        const txtLbl = (isCreate || e.type === "return" || /^\d/.test(e.label)) ? e.label : ((idx + 1) + ": " + e.label);

        /* Self-call U-shaped arrow on same lifeline */
        if (a.id === b.id) {
          const sx = a.x + 8;
          const outX = Math.min(vw - 26, a.x + 54);
          anchorCoords["edge:" + e.id] = { x: outX, y: y + 10 };
          parts.push(
            '<g data-edge-id="' + e.id + '" style="cursor:' + (interactive ? "pointer" : "default") + ';">' +
            '<path d="M ' + sx + ' ' + y + ' L ' + outX + ' ' + y + ' L ' + outX + ' ' + (y + 20) + ' L ' + (sx + 2) + ' ' + (y + 20) + '" fill="none" stroke="transparent" stroke-width="12"/>' +
            '<path d="M ' + sx + ' ' + y + ' L ' + outX + ' ' + y + ' L ' + outX + ' ' + (y + 20) + ' L ' + (sx + 2) + ' ' + (y + 20) + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>' +
            '<polygon points="' + (sx + 1) + ',' + (y + 20) + ' ' + (sx + 11) + ',' + (y + 15) + ' ' + (sx + 11) + ',' + (y + 25) + '" fill="' + col + '"/>' +
            labelPill(Math.min(vw - 68, outX + 4), y - 6, txtLbl, p, p.ink, 10.5) +
            '</g>'
          );
          return;
        }

        const dir = b.x >= a.x ? 1 : -1;
        const x1 = a.x + (a.type === "actor" ? 0 : dir * 8);
        const x2 = isCreate ? (b.x - dir * (boxW / 2)) : (b.x - (b.type === "actor" ? 0 : dir * 8));
        const dash = isRet ? ' stroke-dasharray="6 4"' : "";
        const head = (isRet || isAsync)
          ? '<polyline points="' + (x2 - dir * 9) + ',' + (y - 5) + ' ' + x2 + ',' + y + ' ' + (x2 - dir * 9) + ',' + (y + 5) + '" fill="none" stroke="' + col + '" stroke-width="2.3"/>'
          : '<polygon points="' + x2 + ',' + y + ' ' + (x2 - dir * 10) + ',' + (y - 5) + ' ' + (x2 - dir * 10) + ',' + (y + 5) + '" fill="' + col + '"/>';

        const pillX = isCreate
          ? (x2 - dir * Math.min(82, Math.max(46, Math.abs(x2 - x1) * 0.25)))
          : (x1 + x2) / 2;

        anchorCoords["edge:" + e.id] = { x: pillX, y: y };

        parts.push(
          '<g data-edge-id="' + e.id + '" style="cursor:' + (interactive ? "pointer" : "default") + ';">' +
          '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="transparent" stroke-width="14"/>' +
          '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="2.3"' + dash + '/>' +
          head +
          labelPill(pillX, y - 7, txtLbl, p, p.ink, 10.6) +
          '</g>'
        );
      });

      if (interactive && wireDrag) {
        parts.push('<line x1="' + wireDrag.x1 + '" y1="' + wireDrag.y1 + '" x2="' + wireDrag.x2 + '" y2="' + wireDrag.y2 + '" stroke="' + p.amber + '" stroke-width="2.6" stroke-dasharray="6 4"/>');
        parts.push('<circle cx="' + wireDrag.x2 + '" cy="' + wireDrag.y2 + '" r="5" fill="' + p.amber + '"/>');
      }

      if (pointer) {
        const pt = anchorCoords[pointer.targetKind + ":" + pointer.targetId];
        if (pt) parts.push(renderPointerOverlay(pt.x, pt.y, pointer.num, p));
      }

      return parts.join("");
    }

    function renderGraph(model, p, interactive, pointer) {
      const parts = [dotGridDefs(p)];
      if (model.nodes.length === 0) {
        parts.push(emptyStateSvg(p));
        return parts.join("");
      }

      // Draw system boundary frame automatically in usecase mode
      if (mode === "usecase") {
        const ucs = model.nodes.filter(function (n) { return n.type === "usecase"; });
        if (ucs.length > 0) {
          let minX = 9999, maxX = 0, minY = 9999, maxY = 0;
          ucs.forEach(function (u) {
            minX = Math.min(minX, u.x - 86);
            maxX = Math.max(maxX, u.x + 86);
            minY = Math.min(minY, u.y - 44);
            maxY = Math.max(maxY, u.y + 44);
          });
          parts.push('<rect x="' + Math.max(120, minX) + '" y="' + Math.max(22, minY - 14) + '" width="' + Math.max(190, maxX - Math.max(120, minX)) + '" height="' + Math.max(140, maxY - Math.max(22, minY - 14)) + '" rx="6" fill="' + p.inset + '" fill-opacity="0.45" stroke="' + p.border + '" stroke-width="1.8" stroke-dasharray="6 4"/>');
          parts.push('<text x="' + (Math.max(120, minX) + 12) + '" y="' + (Math.max(22, minY - 14) + 18) + '" fill="' + p.muted + '" font-size="10.5" font-weight="800" font-family="monospace">SYSTEM BOUNDARY</text>');
        }
      }

      /* Group parallel & bidirectional edges so opposing arrows curve cleanly apart */
      const pairCounts = {};
      const pairSeen = {};
      model.edges.forEach(function (e) {
        if (e.from === e.to) return;
        const key = [e.from, e.to].sort().join("||");
        pairCounts[key] = (pairCounts[key] || 0) + 1;
      });

      const anchorCoords = {};

      model.edges.forEach(function (e) {
        const a = model.nodes.find(function (x) { return x.id === e.from; });
        const b = model.nodes.find(function (x) { return x.id === e.to; });
        if (!a || !b) return;
        const isSel = interactive && selected && selected.kind === "edge" && selected.id === e.id;
        let col = isSel ? p.vermilion : p.ink;
        if (e.type === "inheritance") col = p.emerald;
        else if (e.type === "composition" || e.type === "extend") col = p.vermilion;
        else if (e.type === "aggregation") col = p.amber;
        else if (e.type === "transition" || e.type === "flow" || e.type === "include") col = p.cobalt;
        const isDashed = (e.type === "include" || e.type === "extend");
        const dispLabel = e.label || (e.type === "include" ? "«include»" : (e.type === "extend" ? "«extend»" : ""));

        /* Self-loop cubic Bezier off top-right corner */
        if (a.id === b.id) {
          const sx = a.x + 28;
          const sy = a.y - 25;
          const ex = a.x + 62;
          const ey = a.y - 6;
          const pathD = "M " + sx + " " + sy + " C " + (sx + 20) + " " + (sy - 46) + ", " + (ex + 54) + " " + (ey - 40) + ", " + ex + " " + ey;
          const lx = a.x + 76;
          const ly = a.y - 46;
          anchorCoords["edge:" + e.id] = { x: lx, y: ly };
          parts.push(
            '<g data-edge-id="' + e.id + '" style="cursor:' + (interactive ? "pointer" : "default") + ';">' +
            '<path d="' + pathD + '" fill="none" stroke="transparent" stroke-width="14"/>' +
            '<path d="' + pathD + '" fill="none" stroke="' + col + '" stroke-width="2.2"' + (isDashed ? ' stroke-dasharray="6 4"' : '') + '/>' +
            '<polygon points="0,0 -11,-5 -11,5" fill="' + col + '" transform="translate(' + ex + ',' + ey + ') rotate(150)"/>' +
            (dispLabel ? labelPill(lx, ly, dispLabel, p, p.ink, 10.6) : '') +
            '</g>'
          );
          return;
        }

        /* Explicit orthogonal route waypoints (e.g. Activity workflow lanes avoiding boxes) */
        if (e.route && e.route.length >= 2) {
          const p0 = e.route[0];
          const pn = e.route[e.route.length - 1];
          const prev = e.route[e.route.length - 2];
          const dStr = e.route.map(function (pt, idx) { return (idx === 0 ? "M " : "L ") + pt[0] + " " + pt[1]; }).join(" ");
          const angR = Math.atan2(pn[1] - prev[1], pn[0] - prev[0]) * 180 / Math.PI;
          const midPt = e.route[Math.floor(e.route.length / 2)];
          const prevMid = e.route[Math.max(0, Math.floor(e.route.length / 2) - 1)];
          const lxR = (midPt[0] + prevMid[0]) / 2;
          const lyR = (midPt[1] + prevMid[1]) / 2 - 7;
          anchorCoords["edge:" + e.id] = { x: lxR, y: lyR };
          const markerR = (e.type !== "association")
            ? '<polygon points="0,0 -11,-5 -11,5" fill="' + col + '" transform="translate(' + pn[0] + ',' + pn[1] + ') rotate(' + angR + ')"/>'
            : '';
          parts.push(
            '<g data-edge-id="' + e.id + '" style="cursor:' + (interactive ? "pointer" : "default") + ';">' +
            '<path d="' + dStr + '" fill="none" stroke="transparent" stroke-width="14"/>' +
            '<path d="' + dStr + '" fill="none" stroke="' + col + '" stroke-width="2.2"' + (isDashed ? ' stroke-dasharray="6 4"' : '') + '/>' +
            markerR +
            (dispLabel ? labelPill(lxR, lyR, dispLabel, p, p.ink, 10.6) : '') +
            '</g>'
          );
          return;
        }

        const p1 = boundaryPoint(a, b.x, b.y);
        const p2 = boundaryPoint(b, a.x, a.y);
        const x1 = p1.x, y1 = p1.y, x2 = p2.x, y2 = p2.y;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = -dy / dist;
        const ny = dx / dist;

        const key = [e.from, e.to].sort().join("||");
        const count = pairCounts[key] || 1;
        const idxInPair = pairSeen[key] || 0;
        pairSeen[key] = idxInPair + 1;

        let curveOff = 0;
        if (count > 1) {
          const sign = (idxInPair % 2 === 0 ? 1 : -1);
          const mag = 34 + Math.floor(idxInPair / 2) * 26;
          curveOff = sign * mag;
        }

        const cx = (x1 + x2) / 2 + nx * curveOff;
        const cy = (y1 + y2) / 2 + ny * curveOff;
        const endAng = Math.atan2(y2 - cy, x2 - cx) * 180 / Math.PI;
        const startAng = Math.atan2(cy - y1, cx - x1) * 180 / Math.PI;

        let marker = "";
        if (e.type === "inheritance") {
          marker = '<polygon points="0,0 -14,-7 -14,7" fill="' + p.sheet + '" stroke="' + col + '" stroke-width="2" transform="translate(' + x2 + ',' + y2 + ') rotate(' + endAng + ')"/>';
        } else if (e.type === "composition") {
          marker = '<polygon points="0,0 10,-6 20,0 10,6" fill="' + col + '" stroke="' + col + '" stroke-width="1.8" transform="translate(' + x1 + ',' + y1 + ') rotate(' + startAng + ')"/>';
        } else if (e.type === "aggregation") {
          marker = '<polygon points="0,0 10,-6 20,0 10,6" fill="' + p.sheet + '" stroke="' + col + '" stroke-width="2" transform="translate(' + x1 + ',' + y1 + ') rotate(' + startAng + ')"/>';
        } else if (isDashed) {
          marker = '<polyline points="-11,-5.5 0,0 -11,5.5" fill="none" stroke="' + col + '" stroke-width="2.2" transform="translate(' + x2 + ',' + y2 + ') rotate(' + endAng + ')"/>';
        } else if (e.type !== "association") {
          marker = '<polygon points="0,0 -11,-5 -11,5" fill="' + col + '" transform="translate(' + x2 + ',' + y2 + ') rotate(' + endAng + ')"/>';
        }

        /* Quadratic Bezier midpoint at t=0.5 */
        const mx = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        const my = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
        const lx = mx;
        const ly = count > 1 ? my + 3 : my - 7;
        anchorCoords["edge:" + e.id] = { x: mx, y: my };
        const dPath = count > 1
          ? ("M " + x1 + " " + y1 + " Q " + cx + " " + cy + " " + x2 + " " + y2)
          : ("M " + x1 + " " + y1 + " L " + x2 + " " + y2);

        parts.push(
          '<g data-edge-id="' + e.id + '" style="cursor:' + (interactive ? "pointer" : "default") + ';">' +
          '<path d="' + dPath + '" fill="none" stroke="transparent" stroke-width="14"/>' +
          '<path d="' + dPath + '" fill="none" stroke="' + col + '" stroke-width="2.2"' + (isDashed ? ' stroke-dasharray="6 4"' : '') + '/>' +
          marker +
          (dispLabel ? labelPill(lx, ly, dispLabel, p, p.ink, 10.6) : '') +
          '</g>'
        );
      });

      model.nodes.forEach(function (n) {
        const isSel = interactive && selected && selected.kind === "node" && selected.id === n.id;
        const isTarget = interactive && wireDrag && wireDrag.hoverNodeId === n.id;
        const hi = isTarget ? p.emerald : (isSel ? p.vermilion : null);
        let portOffX = 62;
        anchorCoords["node:" + n.id] = { x: n.x, y: n.y };

        if (n.type === "initial") {
          portOffX = 16;
          parts.push('<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';"><circle cx="' + n.x + '" cy="' + n.y + '" r="15" fill="' + (hi || p.ink) + '" stroke="' + (hi || p.amber) + '" stroke-width="2.5"/></g>');
        } else if (n.type === "final") {
          portOffX = 18;
          parts.push('<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';"><circle cx="' + n.x + '" cy="' + n.y + '" r="17" fill="' + p.sheet + '" stroke="' + (hi || p.ink) + '" stroke-width="2.4"/><circle cx="' + n.x + '" cy="' + n.y + '" r="10" fill="' + (hi || p.ink) + '"/></g>');
        } else if (n.type === "actor") {
          portOffX = 24;
          const st = hi || p.vermilion;
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<rect x="' + (n.x - 36) + '" y="' + (n.y - 34) + '" width="72" height="76" fill="transparent"/>' +
            '<circle cx="' + n.x + '" cy="' + (n.y - 22) + '" r="9" fill="none" stroke="' + st + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="' + (n.y - 13) + '" x2="' + n.x + '" y2="' + (n.y + 8) + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<line x1="' + (n.x - 14) + '" y1="' + (n.y - 5) + '" x2="' + (n.x + 14) + '" y2="' + (n.y - 5) + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="' + (n.y + 8) + '" x2="' + (n.x - 11) + '" y2="' + (n.y + 22) + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<line x1="' + n.x + '" y1="' + (n.y + 8) + '" x2="' + (n.x + 11) + '" y2="' + (n.y + 22) + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<text x="' + n.x + '" y="' + (n.y + 38) + '" text-anchor="middle" fill="' + p.ink + '" font-size="12" font-weight="800">' + esc(n.label) + '</text>' +
            '</g>'
          );
        } else if (n.type === "usecase") {
          portOffX = 72;
          const st = hi || p.cobalt;
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<ellipse cx="' + n.x + '" cy="' + n.y + '" rx="72" ry="28" fill="' + p.card + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" fill="' + p.ink + '" font-size="12" font-weight="800">' + esc(n.label) + '</text>' +
            '</g>'
          );
        } else if (n.type === "decision") {
          portOffX = 35;
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<polygon points="' + n.x + ',' + (n.y - 26) + ' ' + (n.x + 35) + ',' + n.y + ' ' + n.x + ',' + (n.y + 26) + ' ' + (n.x - 35) + ',' + n.y + '" fill="' + p.card + '" stroke="' + (hi || p.vermilion) + '" stroke-width="2.4"/>' +
            '<text x="' + n.x + '" y="' + (n.y + 4) + '" text-anchor="middle" fill="' + p.ink + '" font-size="11" font-weight="800">' + esc(n.label) + '</text>' +
            '</g>'
          );
        } else if (n.type === "fork") {
          portOffX = 48;
          parts.push('<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';"><rect x="' + (n.x - 48) + '" y="' + (n.y - 6) + '" width="96" height="12" rx="2" fill="' + (hi || p.emerald) + '" stroke="' + p.border + '" stroke-width="1.8"/></g>');
        } else if (n.type === "class" || n.type === "interface") {
          portOffX = 66;
          const st = hi || (n.type === "interface" ? p.emerald : p.cobalt);
          const clsTitle = n.stereo ? n.label : (n.type === "interface" ? "«" + n.label + "»" : n.label);
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<rect x="' + (n.x - 66) + '" y="' + (n.y - 38) + '" width="132" height="76" rx="4" fill="' + p.card + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<line x1="' + (n.x - 66) + '" y1="' + (n.y - 10) + '" x2="' + (n.x + 66) + '" y2="' + (n.y - 10) + '" stroke="' + st + '" stroke-width="1.4"/>' +
            (n.stereo ? '<text x="' + n.x + '" y="' + (n.y - 26) + '" text-anchor="middle" fill="' + p.muted + '" font-size="9.5" font-weight="700" font-family="monospace">' + esc(n.stereo) + '</text>' : '') +
            '<text x="' + n.x + '" y="' + (n.stereo ? n.y - 14 : n.y - 19) + '" text-anchor="middle" fill="' + p.ink + '" font-size="12" font-weight="800"' + (n.abstract ? ' font-style="italic"' : '') + '>' + esc(clsTitle) + '</text>' +
            '<text x="' + (n.x - 58) + '" y="' + (n.y + 10) + '" fill="' + p.muted + '" font-size="11" font-family="monospace">' + esc(n.sub || "- attr: Type") + '</text>' +
            '<line x1="' + (n.x - 66) + '" y1="' + (n.y + 20) + '" x2="' + (n.x + 66) + '" y2="' + (n.y + 20) + '" stroke="' + p.border + '" stroke-width="1"/>' +
            '</g>'
          );
        } else {
          portOffX = 62;
          const st = hi || (n.type === "state" ? p.emerald : p.cobalt);
          const rx = n.type === "action" ? 20 : 10;
          parts.push(
            '<g data-node-id="' + n.id + '" style="cursor:' + (interactive ? "grab" : "default") + ';">' +
            '<rect x="' + (n.x - 62) + '" y="' + (n.y - 25) + '" width="124" height="50" rx="' + rx + '" fill="' + p.card + '" stroke="' + st + '" stroke-width="2.2"/>' +
            '<text x="' + n.x + '" y="' + (n.sub ? n.y - 3 : n.y + 5) + '" text-anchor="middle" fill="' + p.ink + '" font-size="12.5" font-weight="800">' + esc(n.label) + '</text>' +
            (n.sub ? '<text x="' + n.x + '" y="' + (n.y + 14) + '" text-anchor="middle" fill="' + p.muted + '" font-size="10.5" font-family="monospace">' + esc(n.sub) + '</text>' : '') +
            '</g>'
          );
        }

        if (interactive && n.type !== "final") {
          parts.push('<circle class="uml-port" data-port-node="' + n.id + '" data-port-x="' + (n.x + portOffX) + '" data-port-y="' + n.y + '" cx="' + (n.x + portOffX) + '" cy="' + n.y + '" r="6.5" fill="' + p.amber + '" stroke="' + p.sheet + '" stroke-width="2"/>');
          parts.push('<circle class="uml-port" data-port-node="' + n.id + '" data-port-x="' + (n.x - portOffX) + '" data-port-y="' + n.y + '" cx="' + (n.x - portOffX) + '" cy="' + n.y + '" r="6.5" fill="' + p.amber + '" stroke="' + p.sheet + '" stroke-width="2"/>');
          if (mode === "activity") {
            const pOffY = (n.type === "initial") ? 16 : (n.type === "fork" ? 9 : 26);
            parts.push('<circle class="uml-port" data-port-node="' + n.id + '" data-port-x="' + n.x + '" data-port-y="' + (n.y + pOffY) + '" cx="' + n.x + '" cy="' + (n.y + pOffY) + '" r="6.5" fill="' + p.cobalt + '" stroke="' + p.sheet + '" stroke-width="2"/>');
          }
        }
      });

      if (interactive && wireDrag) {
        parts.push('<line x1="' + wireDrag.x1 + '" y1="' + wireDrag.y1 + '" x2="' + wireDrag.x2 + '" y2="' + wireDrag.y2 + '" stroke="' + p.amber + '" stroke-width="2.6" stroke-dasharray="6 4"/>');
        parts.push('<circle cx="' + wireDrag.x2 + '" cy="' + wireDrag.y2 + '" r="5.5" fill="' + p.amber + '"/>');
      }

      if (pointer) {
        const pt = anchorCoords[pointer.targetKind + ":" + pointer.targetId];
        if (pt) parts.push(renderPointerOverlay(pt.x, pt.y, pointer.num, p));
      }

      return parts.join("");
    }

    function render() {
      const p = getPalette();
      const isAr = getLang() === "ar";
      if (mode !== "sequence") {
        svgEl.setAttribute("viewBox", "0 0 " + vw + " " + vh);
      }
      if (activeTab === "show") {
        const ref = cloneModel(curScenario().referenceModel);
        if (showSubMode === "anatomy") {
          const calls = curCallouts();
          if (calloutIdx >= calls.length) calloutIdx = 0;
          const c = calls[calloutIdx] || null;
          stepPill.textContent = (calls.length ? (calloutIdx + 1) : 0) + " / " + calls.length;
          if (c) {
            calloutTitle.textContent = isAr ? c.titleAr : c.titleEn;
            calloutDesc.textContent = isAr ? c.ar : c.en;
          }
          const ptr = c ? { targetKind: c.targetKind, targetId: c.targetId, num: calloutIdx + 1 } : null;
          svgEl.innerHTML = mode === "sequence" ? renderSequence(ref, p, false, ptr) : renderGraph(ref, p, false, ptr);
        } else {
          // Progressive Step-by-Step Build: Step 1 = all nodes, Steps 2..N = adding each edge
          const totalBuildSteps = 1 + ref.edges.length;
          if (buildStep < 1) buildStep = 1;
          if (buildStep > totalBuildSteps) buildStep = totalBuildSteps;
          stepPill.textContent = buildStep + " / " + totalBuildSteps;
          const partial = {
            nodes: ref.nodes,
            edges: ref.edges.slice(0, buildStep - 1)
          };
          let ptr = null;
          if (buildStep === 1) {
            calloutTitle.textContent = isAr ? "الخطوة 1: وضع العناصر الأساسية من السيناريو" : "Step 1: Place Core Entities from the Scenario";
            calloutDesc.textContent = isAr
              ? "أول شي نستخرج الكائنات / الحالات / الكلاسات (" + ref.nodes.map(function (n) { return n.label; }).join("، ") + ") ونرتبها على السبورة قبل توصيل أي سهم."
              : "First extract the core blocks (" + ref.nodes.map(function (n) { return n.label; }).join(", ") + ") and lay them out before wiring arrows.";
            if (ref.nodes[0]) ptr = { targetKind: "node", targetId: ref.nodes[0].id, num: 1 };
          } else {
            const addedE = ref.edges[buildStep - 2];
            const fromN = ref.nodes.find(function (n) { return n.id === addedE.from; });
            const toN = ref.nodes.find(function (n) { return n.id === addedE.to; });
            calloutTitle.textContent = isAr
              ? ("الخطوة " + buildStep + ": توصيل سهم «" + (addedE.label || addedE.type) + "»")
              : ("Step " + buildStep + ": Wire Arrow «" + (addedE.label || addedE.type) + "»");
            calloutDesc.textContent = isAr
              ? ("نربط من (" + (fromN ? fromN.label : "") + ") إلى (" + (toN ? toN.label : "") + ") بسهم من نوع [" + addedE.type + "].")
              : ("Connect (" + (fromN ? fromN.label : "") + ") → (" + (toN ? toN.label : "") + ") using a [" + addedE.type + "] arrow.");
            ptr = { targetKind: "edge", targetId: addedE.id, num: buildStep };
          }
          svgEl.innerHTML = mode === "sequence" ? renderSequence(partial, p, false, ptr) : renderGraph(partial, p, false, ptr);
        }
      } else {
        svgEl.innerHTML = mode === "sequence" ? renderSequence(state, p, true, null) : renderGraph(state, p, true, null);
      }
    }

    /* ---------- Show Me Controls ---------- */
    tabShow.addEventListener("click", function () {
      activeTab = "show";
      syncVisibility();
      render();
    });
    tabDiy.addEventListener("click", function () {
      stopAuto();
      activeTab = "diy";
      syncVisibility();
      render();
    });
    subAnatomy.addEventListener("click", function () {
      stopAuto();
      showSubMode = "anatomy";
      calloutIdx = 0;
      syncVisibility();
      render();
    });
    subBuild.addEventListener("click", function () {
      stopAuto();
      showSubMode = "build";
      buildStep = 1;
      syncVisibility();
      render();
    });

    function stepForward() {
      if (showSubMode === "anatomy") {
        const len = curCallouts().length || 1;
        calloutIdx = (calloutIdx + 1) % len;
      } else {
        const len = 1 + (curScenario().referenceModel.edges || []).length;
        buildStep = buildStep >= len ? 1 : buildStep + 1;
      }
      render();
    }

    function stepBack() {
      if (showSubMode === "anatomy") {
        const len = curCallouts().length || 1;
        calloutIdx = (calloutIdx - 1 + len) % len;
      } else {
        const len = 1 + (curScenario().referenceModel.edges || []).length;
        buildStep = buildStep <= 1 ? len : buildStep - 1;
      }
      render();
    }

    prevBtn.addEventListener("click", function () { stopAuto(); stepBack(); });
    nextBtn.addEventListener("click", function () { stopAuto(); stepForward(); });
    autoBtn.addEventListener("click", function () {
      if (autoTimer) {
        stopAuto();
      } else {
        autoTimer = setInterval(stepForward, 2600);
        autoBtn.textContent = getLang() === "ar" ? "⏸ إيقاف" : "⏸ Pause";
      }
    });

    /* ---------- DIY Pointer Events: Direct Port Wiring + Node Dragging ---------- */
    svgEl.addEventListener("pointerdown", function (evt) {
      if (activeTab !== "diy") return;
      const portEl = evt.target.closest && evt.target.closest("[data-port-node]");
      if (portEl) {
        evt.preventDefault();
        const fromId = portEl.getAttribute("data-port-node");
        const px = Number(portEl.getAttribute("data-port-x"));
        const py = Number(portEl.getAttribute("data-port-y"));
        wireDrag = { fromId: fromId, x1: px, y1: py, x2: px, y2: py, hoverNodeId: null };
        svgEl.setPointerCapture(evt.pointerId);
        render();
        setStatus(getLang() === "ar" ? "اسحب السهم وأفلته فوق القطعة الهدف..." : "Drag the rubber-band arrow onto the target block...");
        return;
      }

      const nodeG = evt.target.closest && evt.target.closest("[data-node-id]");
      if (nodeG) {
        const nid = nodeG.getAttribute("data-node-id");
        selected = { kind: "node", id: nid };
        updateInspector();
        const node = state.nodes.find(function (x) { return x.id === nid; });
        const pt = clientToSvg(evt.clientX, evt.clientY);
        dragNode = { node: node, ox: pt.x - node.x, oy: pt.y - node.y, moved: false };
        svgEl.setPointerCapture(evt.pointerId);
        render();
        return;
      }

      const edgeG = evt.target.closest && evt.target.closest("[data-edge-id]");
      if (edgeG) {
        selected = { kind: "edge", id: edgeG.getAttribute("data-edge-id") };
        updateInspector();
        render();
        return;
      }

      selected = null;
      updateInspector();
      render();
    });

    svgEl.addEventListener("pointermove", function (evt) {
      if (activeTab !== "diy") return;
      if (wireDrag) {
        const pt = clientToSvg(evt.clientX, evt.clientY);
        wireDrag.x2 = pt.x;
        wireDrag.y2 = pt.y;
        const hit = findNodeHit(pt.x, pt.y, wireDrag.fromId);
        wireDrag.hoverNodeId = hit ? hit.id : null;
        render();
        return;
      }
      if (dragNode) {
        if (!dragNode.moved) {
          pushHistory();
          dragNode.moved = true;
        }
        const pt = clientToSvg(evt.clientX, evt.clientY);
        dragNode.node.x = Math.max(52, Math.min(vw - 52, Math.round(pt.x - dragNode.ox)));
        if (mode !== "sequence") {
          dragNode.node.y = Math.max(36, Math.min(vh - 36, Math.round(pt.y - dragNode.oy)));
        }
        render();
      }
    });

    svgEl.addEventListener("pointerup", function (evt) {
      if (activeTab !== "diy") return;
      if (wireDrag) {
        const pt = clientToSvg(evt.clientX, evt.clientY);
        const allowSelf = (mode === "sequence" || mode === "state");
        const hit = findNodeHit(pt.x, pt.y, allowSelf ? null : wireDrag.fromId);
        if (hit) {
          pushHistory();
          nextId += 1;
          const defLbl = arrowType === "return" ? "ok: boolean"
            : arrowType === "include" ? "«include»"
            : arrowType === "extend" ? "«extend»"
            : arrowType === "create" ? "«create»"
            : (mode === "sequence" ? "call()" : (mode === "state" ? "event()" : ""));
          const edge = {
            id: "e" + nextId,
            from: wireDrag.fromId,
            to: hit.id,
            type: arrowType,
            label: defLbl
          };
          state.edges.push(edge);
          selected = { kind: "edge", id: edge.id };
          updateInspector();
          if (editLabel && !editLabel.hidden) editLabel.focus();
          setStatus(getLang() === "ar" ? "تم توصيل السهم! عدل نصه مباشرة في الخانة أسفل السبورة." : "Arrow wired! Edit its label directly below the whiteboard.");
        } else {
          setStatus(getLang() === "ar" ? "أفلت السهم فوق قطعة ثانية عشان يتوصل." : "Release the arrow over another block to connect.");
        }
        wireDrag = null;
        render();
        return;
      }
      dragNode = null;
    });

    /* ---------- DIY Controls ---------- */
    arrowSel.addEventListener("change", function () { arrowType = arrowSel.value; });

    editLabel.addEventListener("input", function () {
      if (!selected) return;
      if (selected.kind === "node") {
        const n = state.nodes.find(function (x) { return x.id === selected.id; });
        if (n) n.label = editLabel.value;
      } else {
        const e = state.edges.find(function (x) { return x.id === selected.id; });
        if (e) e.label = editLabel.value;
      }
      render();
    });

    editSub.addEventListener("input", function () {
      if (!selected || selected.kind !== "node") return;
      const n = state.nodes.find(function (x) { return x.id === selected.id; });
      if (n) n.sub = editSub.value;
      render();
    });

    editEType.addEventListener("change", function () {
      if (!selected || selected.kind !== "edge") return;
      pushHistory();
      const e = state.edges.find(function (x) { return x.id === selected.id; });
      if (e) e.type = editEType.value;
      render();
    });

    undoBtn.addEventListener("click", function () {
      if (!history.length) return;
      state = history.pop();
      selected = null;
      undoBtn.disabled = history.length === 0;
      updateInspector();
      render();
      setStatus(getLang() === "ar" ? "تم التراجع عن آخر خطوة." : "Undid last change.");
    });

    delBtn.addEventListener("click", function () {
      if (!selected) return;
      pushHistory();
      if (selected.kind === "node") {
        state.nodes = state.nodes.filter(function (x) { return x.id !== selected.id; });
        state.edges = state.edges.filter(function (e) { return e.from !== selected.id && e.to !== selected.id; });
      } else {
        state.edges = state.edges.filter(function (x) { return x.id !== selected.id; });
      }
      selected = null;
      updateInspector();
      render();
    });

    refBtn.addEventListener("click", function () {
      pushHistory();
      state = cloneModel(curScenario().referenceModel);
      selected = null;
      updateInspector();
      render();
      setStatus(getLang() === "ar"
        ? "تم تحميل الحل المرجعي — جرب تسحب القطع أو تعدل عليها!"
        : "Loaded reference model — drag or edit any block freely!");
    });

    clearBtn.addEventListener("click", function () {
      pushHistory();
      state = { nodes: [], edges: [] };
      selected = null;
      updateInspector();
      render();
      setStatus(getLang() === "ar" ? "السبورة فاضية — اسحب أي قطعة من الدرج تحت!" : "Whiteboard cleared — drag any block from the tray below!");
    });

    checkBtn.addEventListener("click", function () {
      const isAr = getLang() === "ar";
      const ref = curScenario().referenceModel || { nodes: [], edges: [] };

      function norm(s) {
        return String(s || "").toLowerCase().replace(/[«»<>:"()\[\]{}_\-–—.,!?/\\]/g, " ").replace(/\s+/g, " ").trim();
      }
      function labelScore(uLbl, rLbl, uType, rType) {
        if (uType !== rType) return -1;
        if (rType === "initial" || rType === "final" || rType === "fork") return 10;
        const a = norm(uLbl);
        const b = norm(rLbl);
        if (!a || !b) return 0;
        if (a === b) return 100;
        if (a.includes(b) || b.includes(a)) return 75;
        const wa = a.split(" ").filter(Boolean);
        const wb = b.split(" ").filter(Boolean);
        const overlap = wb.filter(function (w) { return wa.indexOf(w) >= 0; }).length;
        return overlap > 0 ? Math.round((overlap / Math.max(wa.length, wb.length)) * 60) : 0;
      }

      /* Match reference nodes to user nodes greedily by type + normalized label */
      const usedUserIds = {};
      const refToUser = {};
      const missingNodes = [];
      ref.nodes.forEach(function (rn) {
        let best = null;
        let bestScore = -1;
        state.nodes.forEach(function (un) {
          if (usedUserIds[un.id]) return;
          const sc = labelScore(un.label, rn.label, un.type, rn.type);
          if (sc > bestScore) { bestScore = sc; best = un; }
        });
        if (best && (bestScore >= 10 || (rn.type !== "initial" && rn.type !== "final" && rn.type !== "fork" && bestScore >= 0 && state.nodes.filter(function (x) { return x.type === rn.type && !usedUserIds[x.id]; }).length === 1 && !norm(best.label)))) {
          refToUser[rn.id] = best.id;
          usedUserIds[best.id] = true;
        } else {
          missingNodes.push(rn.label || rn.type);
        }
      });

      /* Verify directed edges AND detect reversed arrows (e.g. wrong «extend» / Composition!) */
      const reversed = [];
      const wrongType = [];
      const missingEdges = [];
      const matchedUserEdgeIds = {};
      const nodeName = function (nid) {
        const x = ref.nodes.find(function (n) { return n.id === nid; });
        return x ? (x.label || x.type) : nid;
      };

      ref.edges.forEach(function (re) {
        const uFrom = refToUser[re.from];
        const uTo = refToUser[re.to];
        if (!uFrom || !uTo) {
          missingEdges.push(nodeName(re.from) + " → " + nodeName(re.to) + " (" + re.type + ")");
          return;
        }
        const exact = state.edges.find(function (ue) {
          return !matchedUserEdgeIds[ue.id] && ue.from === uFrom && ue.to === uTo && ue.type === re.type;
        });
        if (exact) {
          matchedUserEdgeIds[exact.id] = true;
          return;
        }
        const rev = state.edges.find(function (ue) {
          return ue.from === uTo && ue.to === uFrom && (ue.type === re.type || re.type === "association");
        });
        if (rev && re.type !== "association" && re.from !== re.to) {
          reversed.push(nodeName(re.from) + " → " + nodeName(re.to) + " (" + re.type + ")");
          return;
        }
        const sameDirDiffType = state.edges.find(function (ue) {
          return ue.from === uFrom && ue.to === uTo && ue.type !== re.type;
        });
        if (sameDirDiffType) {
          wrongType.push(nodeName(re.from) + " → " + nodeName(re.to) + ": " + sameDirDiffType.type + " ≠ " + re.type);
          return;
        }
        missingEdges.push(nodeName(re.from) + " → " + nodeName(re.to) + " (" + re.type + ")");
      });

      if (missingNodes.length === 0 && reversed.length === 0 && wrongType.length === 0 && missingEdges.length === 0) {
        setStatus(isAr
          ? "✓ رسمتك صحيحة 100%! كل القطع (" + ref.nodes.length + ") والأسهم (" + ref.edges.length + ") بأنواعها واتجاهاتها مطابقة للحل المرجعي."
          : "✓ 100% correct! All blocks (" + ref.nodes.length + ") and directed arrows (" + ref.edges.length + ") match the reference model.");
      } else {
        const issues = [];
        if (reversed.length) {
          issues.push(isAr ? "اتجاه سهم معكوس: " + reversed.slice(0, 2).join("، ") : "Reversed arrow: " + reversed.slice(0, 2).join(", "));
        }
        if (wrongType.length) {
          issues.push(isAr ? "نوع سهم غلط: " + wrongType.slice(0, 2).join("، ") : "Wrong arrow type: " + wrongType.slice(0, 2).join(", "));
        }
        if (missingNodes.length) {
          issues.push(isAr ? "قطع ناقصة: " + missingNodes.slice(0, 3).join("، ") : "Missing blocks: " + missingNodes.slice(0, 3).join(", "));
        }
        if (missingEdges.length) {
          issues.push(isAr ? "أسهم ناقصة: " + missingEdges.slice(0, 2).join("، ") : "Missing arrows: " + missingEdges.slice(0, 2).join(", "));
        }
        setStatus((isAr ? "⚠️ يحتاج تعديل — " : "⚠️ Needs fix — ") + issues.join(" | "));
      }
    });

    window.addEventListener("se:theme", render);
    window.addEventListener("se:lang", function () { updateTexts(); render(); });

    updateTexts();
    render();
    setStatus(getLang() === "ar"
      ? "اسحب أي قطعة من الدرج تحت للسبورة، أو اسحب من النقطة (●) لتوصيل سهم مباشر!"
      : "Drag any block from the tray below, or drag from a dot (●) to wire an arrow directly!");

    return {
      getState: function () { return cloneModel(state); },
      loadReference: function () { refBtn.click(); }
    };
  }

  window.SE_UML_STUDIO = { mount: mount };
})();
