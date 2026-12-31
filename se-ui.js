/* ==========================================================================
   CPCS 351 — Software Engineering I | Shared UI Engine (se-ui.js)
   Handles: 3-way عربي/English/الزبدة switcher (L), Night/Warm-Stone theme,
   tap-to-inspect .term-tip tooltips, responsive table wrapper,
   Pocket SE Cheat Sheet drawer (F), 8-chapter Mastery Tracker,
   Flashcards, MCQs, and Self-Explanation toggles.
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE = {
    LANG: "se351_lang",
    BATTLE: "se351_battle",
    THEME: "se_studio_theme_v5",
    MASTERY: "se351_mastery_v2"
  };

  const CHAPTER_IDS = ["ch01", "ch02", "ch03", "ch04", "ch05", "ch06", "ch07", "ch08", "ch09"];

  function safeGet(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : v;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, val);
    } catch (_) {
      /* ignore private mode / file:// quota errors */
    }
  }

  function getMasteryMap() {
    try {
      const raw = safeGet(STORAGE.MASTERY, "{}");
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveMasteryMap(map) {
    safeSet(STORAGE.MASTERY, JSON.stringify(map));
  }

  /* ---------- Independent Language (عربي | English) & Quick Mode (⚡ الزبدة) Switcher (Rules 15 & 29) ---------- */
  function applyLangMode(lang, battle) {
    const html = document.documentElement;
    const isBattle = !!battle;
    const finalLang = lang === "en" ? "en" : "ar";

    html.setAttribute("data-lang", finalLang);
    html.setAttribute("lang", finalLang);
    html.setAttribute("dir", finalLang === "ar" ? "rtl" : "ltr");
    html.setAttribute("data-battle", isBattle ? "1" : "0");

    safeSet(STORAGE.LANG, finalLang);
    safeSet(STORAGE.BATTLE, isBattle ? "1" : "0");

    document.querySelectorAll("[data-mode]").forEach(function (btn) {
      const m = btn.getAttribute("data-mode");
      const active = (m === "ar" && finalLang === "ar") ||
                     (m === "en" && finalLang === "en") ||
                     (m === "battle" && isBattle);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    document.querySelectorAll("[data-quick-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", isBattle ? "true" : "false");
    });

    window.dispatchEvent(new CustomEvent("se:lang", {
      detail: { lang: finalLang, battle: isBattle }
    }));
  }

  function toggleQuickMode() {
    const html = document.documentElement;
    const curLang = html.getAttribute("data-lang") || "ar";
    const curBattle = html.getAttribute("data-battle") === "1";
    applyLangMode(curLang, !curBattle);
  }

  function cycleLangMode() {
    const html = document.documentElement;
    const curLang = html.getAttribute("data-lang") || "ar";
    const curBattle = html.getAttribute("data-battle") === "1";
    applyLangMode(curLang === "ar" ? "en" : "ar", curBattle);
  }

  /* ---------- Mondrian Studio Light / Warm Smoked-Graphite Gallery Toggle ---------- */
  function applyTheme(theme) {
    const t = theme === "dark" ? "dark" : "studio";
    document.documentElement.setAttribute("data-theme", t);
    safeSet(STORAGE.THEME, t);

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.innerHTML = t === "dark"
        ? '<span class="ar-only">☀️ نهاري</span><span class="en-only">☀️ Light</span>'
        : '<span class="ar-only">🌙 ليلي</span><span class="en-only">🌙 Dark</span>';
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light studio workbench" : "Switch to smoked-graphite dark mode");
      btn.setAttribute("title", t === "dark" ? "الوضع النهاري / Light Studio" : "الوضع الليلي / Dark Gallery");
    });

    window.dispatchEvent(new CustomEvent("se:theme", {
      detail: { theme: t, palette: getPalette() }
    }));
  }

  function getPalette() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      return {
        bg: "#171614",
        sheet: "#1f1d1a",
        card: "#272420",
        inset: "#131210",
        paperBg: "#1d1b18",
        border: "#6e685e",
        ink: "#e8e2d7",
        muted: "#aba396",
        cobalt: "#6c9cf2",
        vermilion: "#e8776b",
        emerald: "#52c98d",
        amber: "#e6ae47"
      };
    }
    return {
      bg: "#d9d1c2",
      sheet: "#e6dfd0",
      card: "#ded6c5",
      inset: "#d2c9b7",
      paperBg: "#e2dac9",
      border: "#1e1b17",
      ink: "#1a1815",
      muted: "#4a453c",
      cobalt: "#1e429f",
      vermilion: "#b83227",
      emerald: "#1c6b42",
      amber: "#b4690e"
    };
  }

  function injectBrandMark() {
    const inChapters = window.location.pathname.indexOf("/chapters/") !== -1 ||
                       !!document.querySelector('link[href="../se-swiss.css"]');
    const logoSrc = inChapters ? "../assets/logo-mark.jpg" : "assets/logo-mark.jpg";

    if (!document.querySelector('link[rel="icon"]')) {
      const link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/jpeg";
      link.href = logoSrc;
      document.head.appendChild(link);
    }

    document.querySelectorAll(".swiss-mark").forEach(function (el) {
      if (el.querySelector("img")) return;
      el.innerHTML = '<img src="' + logoSrc + '" alt="SE 351" />';
    });
  }

  /* ---------- Tap-to-Inspect Tooltips (Rule 3) ---------- */
  let tipEl = null;
  let activeTipTarget = null;

  function ensureTooltip() {
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.id = "se-tooltip";
      tipEl.setAttribute("role", "tooltip");
      tipEl.hidden = true;
      document.body.appendChild(tipEl);
    }
    return tipEl;
  }

  function showTip(target) {
    const lang = document.documentElement.getAttribute("data-lang") || "ar";
    const text = (lang === "en" ? target.getAttribute("data-tip-en") : target.getAttribute("data-tip-ar")) ||
                 target.getAttribute("data-tip") ||
                 target.getAttribute("data-tip-ar") ||
                 target.getAttribute("data-tip-en");
    if (!text) return;

    const el = ensureTooltip();
    el.textContent = text;
    el.hidden = false;
    activeTipTarget = target;

    const rect = target.getBoundingClientRect();
    const tw = el.offsetWidth || 260;
    const th = el.offsetHeight || 60;
    let left = rect.left + (rect.width / 2) - (tw / 2);
    let top = rect.top - th - 10;

    if (left < 10) left = 10;
    if (left + tw > window.innerWidth - 10) left = window.innerWidth - tw - 10;
    if (top < 10) top = rect.bottom + 10;

    el.style.left = Math.round(left) + "px";
    el.style.top = Math.round(top) + "px";
  }

  function hideTip() {
    if (tipEl) tipEl.hidden = true;
    activeTipTarget = null;
  }

  /* ---------- Rule 3 Universal Hover/Tap Auto-Glossary ---------- */
  const SE_GLOSSARY = {
    "SDLC": { ar: "Software Development Life Cycle: دورة حياة تطوير البرمجيات من المتطلبات للصيانة.", en: "Software Development Life Cycle: phases from requirements to maintenance." },
    "PQCT": { ar: "Productivity, Quality, Cost, Time-to-market: أهداف هندسة البرمجيات الأربعة.", en: "Productivity, Quality, Cost, Time-to-market: the 4 goals of Software Engineering." },
    "SQA": { ar: "Software Quality Assurance: ضمان جودة المنتج والعملية وفق المعايير.", en: "Software Quality Assurance: activities ensuring product & process conform to standards." },
    "V&V": { ar: "Verification (هل بنينا المنتج صح؟) مقابل Validation (هل بنينا المنتج الصح؟).", en: "Verification (built product right?) vs. Validation (built the right product?)." },
    "SRS": { ar: "Software Requirements Specification: وثيقة توصيف المتطلبات الرسمية.", en: "Software Requirements Specification: formal contract document of FR & NFR." },
    "FR": { ar: "Functional Requirement: متطلب وظيفي يحدد وش يسوي النظام (ميزة/خدمة).", en: "Functional Requirement: specifies WHAT the system must do." },
    "NFR": { ar: "Non-Functional Requirement: متطلب غير وظيفي يحدد كيف يشتغل النظام (سرعة، أمان، موثوقية) ويجب أن يكون قابلا للقياس.", en: "Non-Functional Requirement: measurable quality constraint (speed, security, reliability)." },
    "UML": { ar: "Unified Modeling Language: لغة النمذجة الموحدة لرسم هيكل وسلوك النظام.", en: "Unified Modeling Language: standard visual notation for structure & behavior." },
    "OIM": { ar: "Object Interaction Modeling: نمذجة تفاعل الكائنات عبر رسائل Sequence و Communication.", en: "Object Interaction Modeling: modeling how objects collaborate via messages." },
    "OSM": { ar: "Object State Modeling: نمذجة حالات كائن واحد وانتقالاته عبر الزمن.", en: "Object State Modeling: modeling a single object's lifecycle states and transitions." },
    "GRASP": { ar: "General Responsibility Assignment Software Patterns: أنماط توزيع المسؤوليات (Controller, Expert, Creator...).", en: "General Responsibility Assignment Software Patterns (Controller, Expert, Creator...)." },
    "GoF": { ar: "Gang of Four: أنماط التصميم الـ23 المصنفة إلى Creational و Structural و Behavioral.", en: "Gang of Four: 23 classic design patterns (Creational, Structural, Behavioral)." },
    "EP": { ar: "Equivalence Partitioning: تقسيم المدخلات لفئات تكافؤ واختيار قيمة تمثل كل فئة.", en: "Equivalence Partitioning: dividing input domain into valid/invalid classes and picking 1 value per class." },
    "BVA": { ar: "Boundary Value Analysis: اختبار القيم على الحدود بالضبط (min-1, min, max, max+1).", en: "Boundary Value Analysis: testing edge values right at and adjacent to boundaries." },
    "ABHS": { ar: "Airport Baggage Handling System: مثال هندسة النظم (هاردوير + سوفتوير + بشر).", en: "Airport Baggage Handling System: textbook System Engineering example (HW + SW + Human)." },
    "SCM": { ar: "Software Configuration Management: إدارة التغييرات والنسخ في المشروع.", en: "Software Configuration Management: controlling versions, baselines, and changes." },
    "COTS": { ar: "Commercial Off-The-Shelf: برمجيات جاهزة تشترى بدلا من بنائها من الصفر.", en: "Commercial Off-The-Shelf: ready-made third-party software components." },
    "DSDM": { ar: "Dynamic Systems Development Method: منهجية Agile تركز على التسليم السريع ضمن وقت وميزانية ثابتين.", en: "Dynamic Systems Development Method: Agile method fixing time/cost while flexing features." },
    "FDD": { ar: "Feature Driven Development: منهجية Agile تبني النظام ميزة بميزة عبر دورات قصيرة.", en: "Feature Driven Development: iterative Agile method organized around client-valued features." },
    "XP": { ar: "Extreme Programming: منهجية Agile تركز على البرمجة الثنائية، TDD، والتكامل المستمر.", en: "Extreme Programming: Agile method emphasizing pair programming, TDD, and continuous integration." },
    "KLOC": { ar: "Kilo Lines of Code: ألف سطر برمجي (مقياس لحجم الكود وكثافة العيوب Defects/KLOC).", en: "Kilo Lines of Code: 1,000 lines of code, used in defect density (Defects/KLOC)." },
    "Fan-In": { ar: "عدد الموديولات اللي تستدعي هذا الموديول (عالي = إعادة استخدام ممتازة).", en: "Number of modules calling a given module (high Fan-In = good reuse)." },
    "Fan-Out": { ar: "عدد الموديولات اللي يستدعيها هذا الموديول (عالي جدا = تعقيد واعتمادية زائدة).", en: "Number of modules called by a given module (excessive Fan-Out = high complexity)." },
    "WMC": { ar: "Weighted Methods per Class: مجموع تعقيد الدوال داخل الكلاس الواحد.", en: "Weighted Methods per Class: sum of complexities of methods in a class." },
    "DIT": { ar: "Depth of Inheritance Tree: عمق شجرة الوراثة من الكلاس الجذر.", en: "Depth of Inheritance Tree: max inheritance path length from root class." },
    "Lifeline": { ar: "خط الحياة المتقطع العمودي: يمثل بقاء الكائن شغال عبر الزمن من أعلى لأسفل.", en: "Dashed vertical line representing an object's existence over time (top to bottom)." },
    "Swimlane": { ar: "مسار السباحة: يقسم مخطط الأنشطة حسب المسؤول (الممثل/الكلاس) اللي ينفذ كل نشاط.", en: "Partition column/row showing WHO (actor/class) owns each activity." },
    "Singleton": { ar: "نمط Creational يضمن وجود نسخة واحدة فقط من الكلاس (private constructor + static getInstance).", en: "Creational pattern guaranteeing exactly one instance (private constructor + static getInstance)." },
    "Aggregation": { ar: "تجميع ضعيف (معين أبيض ◇): الجزء يقدر يعيش بدون الكل (مثل طالب وجامعة).", en: "Weak whole-part relationship (hollow diamond ◇): part can outlive the whole." },
    "Composition": { ar: "تركيب قوي (معين أسود ◆): لو انحذف الكل تنحذف الأجزاء معه على طول (مثل غرفة ومنزل).", en: "Strong ownership (filled diamond ◆): deleting the whole destroys its parts." },
    "«include»": { ar: "علاقة إلزامية في Use Case: الحالة الأساسية دايم تنفذ الحالة المضمنة (السهم يشير للمضمنة).", en: "Mandatory Use Case reuse: base use case ALWAYS executes the included one (arrow → included)." },
    "«extend»": { ar: "علاقة اختيارية في Use Case: الإضافة تتنفذ فقط عند تحقق شرط (السهم يشير للأساسية!).", en: "Optional/conditional Use Case extension (arrow points FROM extension TO base!)." },
    "Focus of Control": { ar: "شريط التفعيل (المستطيل الرفيع على خط الحياة): يبين متى الكائن شغال أو ينتظر رد.", en: "Activation bar (thin vertical rectangle on lifeline): shows when an object is active or waiting." },
    "CIA": { ar: "Confidentiality (السرية), Integrity (السلامة), Availability (التوافر): مثلث أمن المعلومات.", en: "Confidentiality, Integrity, Availability: the core triad of Information Security." },
    "IAA": { ar: "Identification (تحديد الهوية), Authentication (التوثيق), Authorization (التفويض/الصلاحيات).", en: "Identification, Authentication, Authorization: the 3-step user security pipeline." },
    "DoS": { ar: "Denial of Service: هجوم حجب الخدمة اللي يعطل توافر النظام (Availability).", en: "Denial of Service: attack disrupting system Availability." },
    "TOC/TOU": { ar: "Time-of-Check to Time-of-Use: ثغرة سباق زمني يتغير فيها الكائن بين لحظة فحصه ولحظة استخدامه.", en: "Time-of-Check to Time-of-Use: race condition where state changes between validation and use." },
    "STLC": { ar: "Software Testing Life Cycle: دورة حياة الاختبار المكونة من 6 مراحل من تحليل المتطلبات للإغلاق.", en: "Software Testing Life Cycle: 6-phase testing workflow from requirement analysis to closure." },
    "QA": { ar: "Quality Assurance: ضمان الجودة الوقائي اللي يركز على تحسين العملية ومنع العيوب.", en: "Quality Assurance: proactive, process-oriented defect prevention." },
    "QC": { ar: "Quality Control: ضبط الجودة الاكتشافي اللي يركز على فحص المنتج واكتشاف العيوب.", en: "Quality Control: reactive, product-oriented defect detection." },
    "Eligibility": { ar: "الأهلية (مصطلح امتحاني متكرر!): هل المستخدم/الطالب مستوفي للشروط عشان يكمل العملية (مثل تسجيل مقرر بدون تعارض ومتطلب سابق ناجح)؟", en: "Eligibility (frequent exam term!): whether a user/student satisfies preconditions to proceed (e.g., prerequisites passed, no schedule conflict)." },
    "Loan": { ar: "سجل الاستعارة (في نظام المكتبة!): الكائن اللي يربط بين المستعير والنسخة المستعارة مع تاريخ الاستلام والإرجاع.", en: "Loan (Library domain term!): the borrowing transaction/record linking a borrower, a book copy, due date, and return status." },
    "BCE": { ar: "Boundary–Controller–Entity: تقسيم الكائنات في مخطط التسلسل (شاشة/بوابة، منسق، كيان بيانات) مع <<external system>> للأنظمة الخارجية.", en: "Boundary–Controller–Entity: sequence-diagram architectural stereotypes separating UI/edge, coordination, and domain data." },
    "Wicked Problem": { ar: "مشكلة معقدة متغيرة ما لها حل واحد صح أو غلط (مثل هندسة البرمجيات) — عكس Tame Problem.", en: "Wicked Problem: ill-defined, evolving problem with no single right/wrong answer (unlike Tame Problems)." },
    "Tame Problem": { ar: "مشكلة محددة بوضوح لها حل صحيح معروف يمكن إثباته (مثل مسائل الخوارزميات الرياضية البحتة).", en: "Tame Problem: well-defined problem with a provably correct/wrong solution." },
    "Scope Creep": { ar: "انجراف النطاق: إضافة متطلبات جديدة بدون تحكم أو حذف متطلبات بشكل مفاجئ أثناء التنفيذ فيضر الجدول والميزانية.", en: "Scope Creep: uncontrolled addition OR sudden removal of requirements during development without adjusting schedule/budget." },
    "Fault Tolerance": { ar: "تحمل الأعطال: قدرة النظام إنه يظل شغال (ولو بقدرة مخفضة) رغم حدوث خطأ أو عطل داخلي.", en: "Fault Tolerance: ability of a system to continue operating correctly despite internal faults." },
    "Conformance": { ar: "اختبار المطابقة في الوراثة: كل خصائص وسلوكيات الكلاس الأب لازم تنطبق على الكلاس الابن بدون استثناءات تكسر المعنى.", en: "Conformance test (inheritance): every property and behavior of the superclass must validly apply to the subclass." },
    "V-Model": { ar: "نموذج V: يربط كل مرحلة تطوير على اليسار بمستوى الاختبار المقابل لها على اليمين (Requirements ↔ Acceptance, System ↔ System, Design ↔ Integration, Coding ↔ Unit).", en: "V-Model: maps each left-side development phase to its corresponding right-side verification/validation test level." },
    "Combined Fragment": { ar: "إطار مدمج في مخطط التسلسل (alt, opt, loop, ref) لتوضيح الشروط والاختيار والتكرار وإعادة الاستخدام.", en: "Combined Fragment in UML Sequence Diagrams (alt, opt, loop, ref, sd) for branching, optional steps, loops, and reuse." },
    "Guard": { ar: "شرط الحراسة [condition]: شرط منطقي داخل أقواس مربعة يحدد هل الانتقال مسموح يصير أو لا — مو حالة!", en: "Guard [condition]: Boolean condition in square brackets controlling whether a transition may fire — NOT a state!" },
    "CRUD+E": { ar: "Create, Read, Update, Delete + Execute: قاعدة عملية تساعدك تكتشف العمليات غير البديهية المطلوبة لكل كيان.", en: "Create, Read, Update, Delete + Execute: heuristic checklist to ensure you don't miss non-trivial operations." },
    "Artifact": { ar: "المخرج الملموس للمرحلة (مثل وثيقة SRS أو الكود) — يختلف عن Exit Criteria اللي هي شرط قبول المخرج.", en: "Artifact: concrete deliverable produced by a phase (e.g., SRS doc) — distinct from Exit Criteria (approval gate)." },
    "Exit Criteria": { ar: "معيار الخروج: الشرط اللي لازم يتحقق قبل ما نقفل المرحلة وننتقل للي بعدها (مثلا اعتماد العميل على SRS).", en: "Exit Criteria: quality/approval condition required before leaving a phase (different from the Artifact itself)." }
  };

  function autoAnnotateGlossary() {
    const keys = Object.keys(SE_GLOSSARY).sort(function (a, b) { return b.length - a.length; });
    const escaped = keys.map(function (k) { return k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); });
    const rx = new RegExp("(?<![A-Za-z0-9_])(" + escaped.join("|") + ")(?![A-Za-z0-9_])", "g");
    const SKIP = { SCRIPT: 1, STYLE: 1, SVG: 1, BUTTON: 1, A: 1, INPUT: 1, SELECT: 1, TEXTAREA: 1, KBD: 1, PRE: 1 };

    function walk(node) {
      if (!node) return;
      if (node.nodeType === 1) {
        if (node.namespaceURI === "http://www.w3.org/2000/svg" || SKIP[String(node.tagName || "").toUpperCase()]) return;
        if (node.classList && (node.classList.contains("term-tip") || node.classList.contains("uml-studio-shell") || node.classList.contains("cheat-drawer"))) return;
        const kids = Array.prototype.slice.call(node.childNodes);
        for (let i = 0; i < kids.length; i++) walk(kids[i]);
        return;
      }
      if (node.nodeType === 3) {
        const val = node.nodeValue;
        if (!val || !rx.test(val)) return;
        rx.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        let m;
        while ((m = rx.exec(val)) !== null) {
          if (m.index > last) frag.appendChild(document.createTextNode(val.slice(last, m.index)));
          const term = m[1];
          const def = SE_GLOSSARY[term];
          if (def) {
            const span = document.createElement("span");
            span.className = "term-tip";
            span.setAttribute("data-tip-ar", def.ar);
            span.setAttribute("data-tip-en", def.en);
            span.textContent = term;
            frag.appendChild(span);
          } else {
            frag.appendChild(document.createTextNode(term));
          }
          last = m.index + term.length;
        }
        if (last < val.length) frag.appendChild(document.createTextNode(val.slice(last)));
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      }
    }

    const root = document.querySelector("main") || document.body;
    if (root) walk(root);
  }

  function bindTooltips() {
    document.addEventListener("mouseover", function (e) {
      const t = e.target.closest && e.target.closest(".term-tip");
      if (t) showTip(t);
    });
    document.addEventListener("mouseout", function (e) {
      const t = e.target.closest && e.target.closest(".term-tip");
      if (t && t === activeTipTarget) hideTip();
    });
    document.addEventListener("click", function (e) {
      const t = e.target.closest && e.target.closest(".term-tip");
      if (t) {
        e.stopPropagation();
        if (activeTipTarget === t && tipEl && !tipEl.hidden) {
          hideTip();
        } else {
          showTip(t);
        }
      } else {
        hideTip();
      }
    });
  }

  /* ---------- Responsive Table Wrapper ---------- */
  function wrapTables() {
    document.querySelectorAll("table").forEach(function (tbl) {
      if (tbl.closest(".table-scroll")) return;
      const wrap = document.createElement("div");
      wrap.className = "table-scroll";
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  }

  /* ---------- Pocket SE Cheat Sheet Drawer (Hotkey F, Rule 17) ---------- */
  let drawerBackdrop = null;
  let drawerEl = null;

  function buildCheatDrawer() {
    if (drawerEl) return;

    drawerBackdrop = document.createElement("div");
    drawerBackdrop.className = "cheat-backdrop";
    drawerBackdrop.hidden = true;
    drawerBackdrop.addEventListener("click", closeCheatDrawer);

    drawerEl = document.createElement("aside");
    drawerEl.className = "cheat-drawer";
    drawerEl.setAttribute("aria-label", "Pocket SE Cheat Sheet");
    drawerEl.hidden = true;

    drawerEl.innerHTML = [
      '<div class="cheat-drawer-head">',
      '  <h3><span class="ar-only">ورقة رموز وقوانين هندسة البرمجيات</span><span class="en-only">Pocket SE &amp; UML Cheat Sheet</span></h3>',
      '  <button type="button" class="icon-btn" id="se-cheat-close" aria-label="Close">✕</button>',
      '</div>',
      '<div class="cheat-drawer-body">',
      '  <div class="cheat-block">',
      '    <h4><span class="ar-only">1. متى نستخدم كل مخطط سلوكي؟ (Ch 9 / 13 / 14)</span><span class="en-only">1. When to Use Which UML Behavioral Diagram?</span></h4>',
      '    <div class="table-scroll"><table class="swiss-table">',
      '      <thead><tr><th>UML</th><th><span class="ar-only">الاستخدام الأساسي</span><span class="en-only">Primary Focus</span></th></tr></thead>',
      '      <tbody>',
      '        <tr><td><bdi dir="ltr"><strong>Sequence / Comm</strong></bdi></td><td><span class="ar-only">تفاعل الكائنات وتبادل الرسائل عبر الزمن (تعاون كائنات)</span><span class="en-only">Object-to-object message exchange over time</span></td></tr>',
      '        <tr><td><bdi dir="ltr"><strong>State Machine</strong></bdi></td><td><span class="ar-only">دورة حياة كائن واحد وتغير حالته بسبب أحداث خارجية</span><span class="en-only">Single object lifetime &amp; reactive state transitions</span></td></tr>',
      '        <tr><td><bdi dir="ltr"><strong>Activity</strong></bdi></td><td><span class="ar-only">سير العمل (<bdi dir="ltr">Workflow</bdi>)، التفرع الشرطي، والتوازي (<bdi dir="ltr">Fork/Join</bdi>)</span><span class="en-only">Workflows, branching, concurrency (Fork/Join), swimlanes</span></td></tr>',
      '      </tbody>',
      '    </table></div>',
      '  </div>',
      '  <div class="cheat-block">',
      '    <h4><span class="ar-only">2. أهم رموز وأسهم UML 2.5</span><span class="en-only">2. Core UML 2.5 Arrows &amp; Notation</span></h4>',
      '    <div class="table-scroll"><table class="swiss-table">',
      '      <tbody>',
      '        <tr><td><code>───▶</code></td><td><span class="ar-only">رسالة متزامنة (<bdi dir="ltr">Synchronous Call</bdi>) — ينتظر الرد</span><span class="en-only">Synchronous call (caller blocks)</span></td></tr>',
      '        <tr><td><code>───&gt;</code></td><td><span class="ar-only">رسالة غير متزامنة (<bdi dir="ltr">Asynchronous</bdi>)</span><span class="en-only">Asynchronous message</span></td></tr>',
      '        <tr><td><code>- - &gt;</code></td><td><span class="ar-only">رجوع قيمة (<bdi dir="ltr">Return</bdi>) أو اعتمادية (<bdi dir="ltr">Dependency</bdi>)</span><span class="en-only">Return message / Dependency</span></td></tr>',
      '        <tr><td><code>event [guard] / act</code></td><td><span class="ar-only">انتقال حالة: حدث + شرط منطقي + فعل</span><span class="en-only">State transition syntax</span></td></tr>',
      '        <tr><td><code>◇</code> / <code>━━━</code></td><td><span class="ar-only">معين (<bdi dir="ltr">Decision/Merge</bdi>) مقابل خط عريض (<bdi dir="ltr">Fork/Join</bdi>)</span><span class="en-only">Diamond (Branch/Merge) vs Sync Bar (Fork/Join)</span></td></tr>',
      '        <tr><td><code>──▷</code> / <code>──◇</code> / <code>──◆</code></td><td><span class="ar-only">وراثة / تجميع (<bdi dir="ltr">Aggregation</bdi>) / تركيب (<bdi dir="ltr">Composition</bdi>)</span><span class="en-only">Generalization / Aggregation / Composition</span></td></tr>',
      '      </tbody>',
      '    </table></div>',
      '  </div>',
      '  <div class="cheat-block">',
      '    <h4><span class="ar-only">3. أنماط GRASP الأساسية (Ch 10)</span><span class="en-only">3. GRASP Big 3 Patterns</span></h4>',
      '    <ul>',
      '      <li><strong><bdi dir="ltr">Controller</bdi>:</strong> <span class="ar-only">أول كائن بعد الواجهة يستقبل طلب المستخدم (فصل الواجهة عن منطق العمل).</span><span class="en-only">First non-UI object receiving system events (decouples UI from domain).</span></li>',
      '      <li><strong><bdi dir="ltr">Information Expert</bdi>:</strong> <span class="ar-only">أعط المسؤولية للكلاس اللي عنده البيانات (<bdi dir="ltr">~70%</bdi> من الحالات).</span><span class="en-only">Assign responsibility to the class holding the required attributes (~70% of cases).</span></li>',
      '      <li><strong><bdi dir="ltr">Creator</bdi>:</strong> <span class="ar-only">الكلاس <bdi dir="ltr">B</bdi> ينشئ <bdi dir="ltr">A</bdi> إذا كان يجمعه، يحتويه، يسجله، يستخدمه بقوة، أو عنده بيانات إنشائه.</span><span class="en-only">B creates A if B aggregates, contains, records, closely uses, or has init data for A.</span></li>',
      '    </ul>',
      '  </div>',
      '  <div class="cheat-block">',
      '    <h4><span class="ar-only">4. قوانين اختبار الصندوق الأسود (Ch 20)</span><span class="en-only">4. Black-Box Testing Formulas</span></h4>',
      '    <p><span class="ar-only"><strong>تحليل القيم الحدية (<bdi dir="ltr">BVA</bdi>):</strong> نختبر طرفي كل حد (<bdi dir="ltr">min−1, min, min+1, max−1, max, max+1</bdi>). لعدد <bdi dir="ltr">n</bdi> متغيرات:</span><span class="en-only"><strong>Boundary Value Analysis (BVA):</strong> test both sides of each boundary. For <code>n</code> variables:</span></p>',
      '    <math display="block"><mrow><msub><mi>T</mi><mtext>BVA</mtext></msub><mo>=</mo><mn>4</mn><mi>n</mi><mo>+</mo><mn>1</mn><mspace width="1.2em"/><mo>,</mo><mspace width="1.2em"/><msub><mi>T</mi><mtext>Robust</mtext></msub><mo>=</mo><mn>6</mn><mi>n</mi><mo>+</mo><mn>1</mn></mrow></math>',
      '    <p><span class="ar-only"><strong>جدول القرارات (<bdi dir="ltr">Decision Table</bdi>):</strong> عدد الأعمدة/القواعد لعدد <bdi dir="ltr">n</bdi> شروط ثنائية (<bdi dir="ltr">T/F</bdi>):</span><span class="en-only"><strong>Decision Table Rules:</strong> for <code>n</code> binary (T/F) conditions:</span></p>',
      '    <math display="block"><mrow><msub><mi>R</mi><mtext>rules</mtext></msub><mo>=</mo><msup><mn>2</mn><mi>n</mi></msup></mrow></math>',
      '    <p><span class="ar-only"><strong>تقسيم التكافؤ (<bdi dir="ltr">EP</bdi>):</strong> قسم المدخلات لفئات صالحة وغير صالحة وخذ قيمة واحدة تمثل كل فئة.</span><span class="en-only"><strong>Equivalence Partitioning (EP):</strong> divide inputs into valid/invalid classes and pick 1 representative per class.</span></p>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.body.appendChild(drawerBackdrop);
    document.body.appendChild(drawerEl);

    const closeBtn = drawerEl.querySelector("#se-cheat-close");
    if (closeBtn) closeBtn.addEventListener("click", closeCheatDrawer);

    const fab = document.createElement("button");
    fab.type = "button";
    fab.className = "cheat-fab";
    fab.id = "se-cheat-fab";
    fab.innerHTML = '<span class="ar-only">📐 ورقة القوانين</span><span class="en-only">📐 Cheat Sheet</span> <kbd>F</kbd>';
    fab.addEventListener("click", toggleCheatDrawer);
    document.body.appendChild(fab);
  }

  function openCheatDrawer() {
    buildCheatDrawer();
    drawerBackdrop.hidden = false;
    drawerEl.hidden = false;
  }

  function closeCheatDrawer() {
    if (drawerBackdrop) drawerBackdrop.hidden = true;
    if (drawerEl) drawerEl.hidden = true;
  }

  function toggleCheatDrawer() {
    if (!drawerEl || drawerEl.hidden) openCheatDrawer();
    else closeCheatDrawer();
  }

  /* ---------- Mastery Tracker (Rule 17) ---------- */
  function setChapterMastery(chId, pct) {
    const map = getMasteryMap();
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    map[chId] = Math.max(map[chId] || 0, clamped);
    saveMasteryMap(map);
    refreshMasteryUI();
  }

  function refreshMasteryUI() {
    const map = getMasteryMap();
    let masteredCount = 0;
    let totalPct = 0;

    CHAPTER_IDS.forEach(function (id) {
      const v = Number(map[id] || 0);
      totalPct += v;
      if (v >= 80) masteredCount += 1;

      document.querySelectorAll('[data-mastery-fill="' + id + '"]').forEach(function (el) {
        el.style.width = v + "%";
      });
      document.querySelectorAll('[data-mastery-text="' + id + '"]').forEach(function (el) {
        el.textContent = v + "%";
      });
    });

    const overall = Math.round(totalPct / CHAPTER_IDS.length);
    document.querySelectorAll("[data-mastery-overall-fill]").forEach(function (el) {
      el.style.width = overall + "%";
    });
    document.querySelectorAll("[data-mastery-overall-text]").forEach(function (el) {
      el.textContent = masteredCount + " / " + CHAPTER_IDS.length + " (" + overall + "%)";
    });
  }

  /* ---------- Interactive Primitives: Flashcards, MCQs, Self-Explain ---------- */
  function bindInteractivePrimitives() {
    // Flashcards
    document.querySelectorAll(".flashcard").forEach(function (card) {
      card.setAttribute("tabindex", "0");
      const toggle = function () { card.classList.toggle("is-flipped"); };
      card.addEventListener("click", toggle);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    // Self-Explanation Reveal Buttons
    document.querySelectorAll("[data-reveal-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = document.getElementById(btn.getAttribute("data-reveal-target"));
        if (!target) return;
        target.hidden = !target.hidden;
      });
    });

    // MCQs
    const chId = document.body.getAttribute("data-chapter");
    const mcqCards = document.querySelectorAll(".mcq-card");
    let solvedCount = 0;

    mcqCards.forEach(function (card) {
      const opts = card.querySelectorAll(".mcq-opt");
      const exp = card.querySelector(".mcq-exp");
      let answered = false;

      opts.forEach(function (opt) {
        opt.addEventListener("click", function () {
          const isCorrect = opt.getAttribute("data-correct") === "1";
          opts.forEach(function (o) {
            o.classList.remove("is-correct", "is-wrong");
            if (o.getAttribute("data-correct") === "1") o.classList.add("is-correct");
          });
          if (!isCorrect) opt.classList.add("is-wrong");
          if (exp) exp.hidden = false;

          if (!answered) {
            answered = true;
            solvedCount += 1;
            if (chId && mcqCards.length > 0) {
              setChapterMastery(chId, Math.round((solvedCount / mcqCards.length) * 100));
            }
          }
        });
      });
    });

    // Explicit "Mark Chapter Mastered" button
    document.querySelectorAll("[data-mark-mastered]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const id = btn.getAttribute("data-mark-mastered") || chId;
        if (id) {
          setChapterMastery(id, 100);
          btn.classList.add("btn-success");
        }
      });
    });
  }

  /* ---------- Global Keyboard Shortcuts ---------- */
  function bindShortcuts() {
    document.addEventListener("keydown", function (e) {
      const tag = (e.target && e.target.tagName || "").toUpperCase();
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        cycleLangMode();
      } else if (e.key === "q" || e.key === "Q" || e.key === "z" || e.key === "Z") {
        e.preventDefault();
        toggleQuickMode();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleCheatDrawer();
      } else if (e.key === "Escape") {
        closeCheatDrawer();
        hideTip();
      }
    });
  }

  /* ---------- Init ---------- */
  function init() {
    const savedLang = safeGet(STORAGE.LANG, "ar");
    const savedBattle = safeGet(STORAGE.BATTLE, "0") === "1";
    const savedTheme = safeGet(STORAGE.THEME, "studio");

    applyLangMode(savedLang, savedBattle);
    applyTheme(savedTheme);
    injectBrandMark();

    document.querySelectorAll("[data-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const m = btn.getAttribute("data-mode");
        const curBattle = document.documentElement.getAttribute("data-battle") === "1";
        if (m === "battle") toggleQuickMode();
        else if (m === "en") applyLangMode("en", curBattle);
        else applyLangMode("ar", curBattle);
      });
    });

    document.querySelectorAll("[data-quick-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggleQuickMode);
    });

    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const cur = document.documentElement.getAttribute("data-theme") || "studio";
        applyTheme(cur === "dark" ? "studio" : "dark");
      });
    });

    document.querySelectorAll("[data-open-cheat]").forEach(function (btn) {
      btn.addEventListener("click", openCheatDrawer);
    });

    wrapTables();
    autoAnnotateGlossary();
    bindTooltips();
    buildCheatDrawer();
    bindInteractivePrimitives();
    bindShortcuts();
    refreshMasteryUI();
  }

  window.SE_UI = {
    getLang: function () { return document.documentElement.getAttribute("data-lang") || "ar"; },
    isBattle: function () { return document.documentElement.getAttribute("data-battle") === "1"; },
    getTheme: function () { return document.documentElement.getAttribute("data-theme") || "studio"; },
    getPalette: getPalette,
    applyLangMode: applyLangMode,
    applyTheme: applyTheme,
    setChapterMastery: setChapterMastery,
    openCheatDrawer: openCheatDrawer,
    closeCheatDrawer: closeCheatDrawer
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
