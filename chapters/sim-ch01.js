/* ==========================================================================
   CPCS 351 · Chapter 01 Simulators (Object Interaction Modeling)
   1) 3-Way Synchronized Sequence <-> Communication <-> Java Studio
   2) Pen-and-Paper .exam-paper Decimal Numbering Workbench (1, 1.1, 1.2.1)
   3) Red-Pen UML Sequence Bug Hunter (Slides 31-33)
   ========================================================================== */
(function () {
  "use strict";

  const isEn = () => (window.SE_UI ? window.SE_UI.getLang() === "en" : false);
  const T = (ar, en) => (isEn() ? en : ar);
  const pal = () => {
    if (window.SE_UI && window.SE_UI.getPalette) return window.SE_UI.getPalette();
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    return dark ? {
      bg: "#181a1f", sheet: "#20232a", card: "#272b34", inset: "#13151a",
      border: "rgba(233,236,242,0.34)", ink: "#e9ecf2", muted: "#a8b0c0",
      cobalt: "#6b9eff", vermilion: "#ff786b", emerald: "#4ade9a", amber: "#f6b944"
    } : {
      bg: "#d9d1c2", sheet: "#e6dfd0", card: "#ded6c5", inset: "#d2c9b7",
      border: "#121418", ink: "#121418", muted: "#454d5c",
      cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
    };
  };

  /* ========================================================================
     LAB 1: 3-WAY SYNCED SEQUENCE <-> COMMUNICATION <-> JAVA STUDIO
     Every synchronous call (──▶) is explicitly paired with a dashed return
     (< - - -) that closes the callee's activation bar before the caller
     sends the next synchronous message!
     ======================================================================== */
  const SCENARIOS = [
    {
      name: "Checkout Document — Design SD (Slides 26–30)",
      nodes: [
        { id: "patron", label: "«actor» Patron", x: 64, cx: 58, cy: 112, actor: true },
        { id: "gui", label: ":CheckoutGUI", x: 196, cx: 205, cy: 112 },
        { id: "db", label: ":DBMgr", x: 356, cx: 385, cy: 48 },
        { id: "doc", label: "d:Document", x: 486, cx: 385, cy: 176 },
        { id: "loan", label: "l:Loan", x: 590, cx: 205, cy: 192 }
      ],
      links: [
        ["patron", "gui"], ["gui", "db"], ["gui", "doc"], ["gui", "loan"]
      ],
      // UML 2.5 Focus of Control: continuous opaque bars on Patron & :CheckoutGUI while waiting;
      // separate bars on each callee closing cleanly on each dashed return arrow!
      bars: [
        { node: "patron", start: 0, end: 11, role: "actor" },
        { node: "gui", start: 0, end: 11, role: "caller" },
        { node: "db", start: 1, end: 2, role: "callee" },
        { node: "db", start: 3, end: 4, role: "callee" },
        { node: "doc", start: 5, end: 6, role: "callee" },
        { node: "loan", start: 7, end: 8, role: "callee" },
        { node: "db", start: 9, end: 10, role: "callee" }
      ],
      steps: [
        { from: "patron", to: "gui", num: "1", label: "submit(uid, cnList)", kind: "call", codeLine: 1,
          ar: "1) الممثل Patron يرسل submit(uid, cnList) إلى :CheckoutGUI — يبدأ شريط تفعيل متصل على Patron و :CheckoutGUI!",
          en: "1) Patron calls submit(uid, cnList) on :CheckoutGUI — opens continuous Focus-of-Control bars on Patron and :CheckoutGUI!" },
        { from: "gui", to: "db", num: "1.1", label: "getUser(uid): User", kind: "call", codeLine: 2,
          ar: "1.1) استدعاء متزامن (──▶) على :DBMgr لجلب المستخدم. :CheckoutGUI ينتظر الرد ولا يقدر يكمل قبله!",
          en: "1.1) Sync call (──▶) to :DBMgr.getUser(uid). :CheckoutGUI blocks until :DBMgr returns!" },
        { from: "db", to: "gui", num: "↩ 1.1", label: "u: User", kind: "ret", codeLine: 2,
          ar: "رجوع 1.1) سهم متقطع (< - - -) يرجع u: User ويقفل أول شريط تفعيل على :DBMgr — لاحظ إن سهم الرجوع ما ياخذ رقم استدعاء جديد!",
          en: "Return 1.1) Dashed return (< - - -) sends u: User back and closes :DBMgr's 1st bar — returns do NOT increment UML call numbers!" },
        { from: "gui", to: "db", num: "1.2", label: "getDocument(cn): Document", kind: "guard", codeLine: 4,
          ar: "1.2) داخل الحلقة: استدعاء متزامن جديد يفتح شريط تفعيل مستقل رقم 2 على :DBMgr.",
          en: "1.2) Inside loop: new sync call opens separate activation bar #2 on :DBMgr." },
        { from: "db", to: "gui", num: "↩ 1.2", label: "d: Document", kind: "ret", codeLine: 4,
          ar: "رجوع 1.2) سهم متقطع يرجع d: Document ويقفل شريط التفعيل رقم 2 على :DBMgr.",
          en: "Return 1.2) Dashed return sends d: Document back and closes :DBMgr's 2nd bar." },
        { from: "gui", to: "doc", num: "1.3", label: "[d!=null] isAvailable(): boolean", kind: "guard", codeLine: 5,
          ar: "1.3) استدعاء متزامن على d:Document لفحص الإتاحة.",
          en: "1.3) Sync call to d:Document.isAvailable(): boolean." },
        { from: "doc", to: "gui", num: "↩ 1.3", label: "a: boolean", kind: "ret", codeLine: 5,
          ar: "رجوع 1.3) سهم متقطع يرجع a: boolean (true) ويقفل شريط تفعيل d:Document.",
          en: "Return 1.3) Dashed return sends a: boolean back and closes d:Document's bar." },
        { from: "gui", to: "loan", num: "1.4", label: "[a] «create» Loan(u, d)", kind: "guard", codeLine: 6,
          ar: "1.4) إذا متاح [a]: إنشاء ديناميكي مؤجل لكائن إعارة جديد l:Loan.",
          en: "1.4) If available [a]: delayed dynamic instantiation of new Loan object l:Loan." },
        { from: "loan", to: "gui", num: "↩ 1.4", label: "l: Loan", kind: "ret", codeLine: 6,
          ar: "رجوع 1.4) سهم متقطع يرجع مرجع l: Loan ويقفل شريط التفعيل على l:Loan.",
          en: "Return 1.4) Dashed return sends newly created l: Loan reference back to :CheckoutGUI." },
        { from: "gui", to: "db", num: "1.5", label: "[a] saveLoan(l): void", kind: "call", codeLine: 7,
          ar: "1.5) حفظ الإعارة في :DBMgr (شريط تفعيل مستقل رقم 3 على :DBMgr).",
          en: "1.5) Persist Loan in :DBMgr (separate activation bar #3 on :DBMgr)." },
        { from: "db", to: "gui", num: "↩ 1.5", label: "ok (void)", kind: "ret", codeLine: 7,
          ar: "رجوع 1.5) سهم متقطع يؤكد انتهاء الحفظ ويقفل شريط :DBMgr رقم 3.",
          en: "Return 1.5) Dashed return confirms saveLoan() completed and closes :DBMgr's 3rd bar." },
        { from: "gui", to: "patron", num: "↩ 1", label: "msg: String", kind: "ret", codeLine: 10,
          ar: "رجوع 1) سهم متقطع يرجع النتيجة إلى Patron ويقفل الشريط المتصل على :CheckoutGUI!",
          en: "Return 1) Dashed return sends msg: String back to Patron, closing :CheckoutGUI's continuous bar!" }
      ],
      java: [
        "public class CheckoutGUI {",
        "  public String submit(String uid, String[] cnList) {",
        "    User u = dbm.getUser(uid);",
        "    for (String cn : cnList) {",
        "      Document d = dbm.getDocument(cn);",
        "      if (d != null && d.isAvailable()) {",
        "        Loan l = new Loan(u, d);",
        "        dbm.saveLoan(l);",
        "        d.setAvailable(false); dbm.saveDocument(d);",
        "      }",
        "    } return \"Checkout complete\";",
        "  }",
        "}"
      ]
    },
    {
      name: "Borrow Book — Design SD (Revision Slide 3)",
      nodes: [
        { id: "lib", label: ":LibraryMember", x: 110, cx: 80, cy: 112 },
        { id: "copy", label: "theCopy:Copy", x: 320, cx: 230, cy: 112 },
        { id: "book", label: ":Book", x: 530, cx: 380, cy: 112 }
      ],
      links: [
        ["lib", "copy"], ["copy", "book"]
      ],
      bars: [
        { node: "lib", start: 0, end: 5, role: "caller" },
        { node: "copy", start: 0, end: 5, role: "caller" },
        { node: "book", start: 1, end: 2, role: "callee" },
        { node: "book", start: 3, end: 4, role: "callee" }
      ],
      steps: [
        { from: "lib", to: "copy", num: "1", label: "borrow(theCopy:Copy): boolean", kind: "call", codeLine: 1,
          ar: "1) :LibraryMember يستدعي borrow(theCopy) — يبدأ شريط تفعيل متصل على theCopy:Copy لين يرجع الجواب!",
          en: "1) :LibraryMember calls borrow(theCopy) — opens ONE continuous Focus-of-Control bar on theCopy:Copy!" },
        { from: "copy", to: "book", num: "1.1", label: "okToBorrow(): boolean", kind: "call", codeLine: 2,
          ar: "1.1) theCopy:Copy يستدعي okToBorrow() على :Book بينما شريط theCopy يظل متصل.",
          en: "1.1) theCopy:Copy invokes okToBorrow(): boolean on :Book while its own bar stays continuous." },
        { from: "book", to: "copy", num: "↩ 1.1", label: "true: boolean", kind: "ret", codeLine: 3,
          ar: "رجوع 1.1) سهم متقطع يرجع true من :Book ويقفل أول شريط تفعيل على :Book.",
          en: "Return 1.1) Dashed return sends true from :Book, closing :Book's first activation bar." },
        { from: "copy", to: "book", num: "1.2", label: "borrowed(): void", kind: "guard", codeLine: 4,
          ar: "1.2) استدعاء مستقل ثاني borrowed() يفتح شريط تفعيل جديد على :Book.",
          en: "1.2) Second distinct call borrowed(): void opens a separate activation bar on :Book." },
        { from: "book", to: "copy", num: "↩ 1.2", label: "done (void)", kind: "ret", codeLine: 4,
          ar: "رجوع 1.2) سهم متقطع يعيد التحكم من :Book إلى theCopy ويقفل الشريط الثاني على :Book.",
          en: "Return 1.2) Dashed return returns control from :Book to theCopy, closing :Book's second bar." },
        { from: "copy", to: "lib", num: "↩ 1", label: "loanOK: boolean", kind: "ret", codeLine: 5,
          ar: "رجوع 1) سهم متقطع ينهي borrow() ويقفل الشريط المتصل على theCopy:Copy!",
          en: "Return 1) Dashed return completes borrow() and closes theCopy:Copy's continuous bar!" }
      ],
      java: [
        "public class Copy {",
        "  public boolean borrow(Copy theCopy) {",
        "    boolean ok = book.okToBorrow();",
        "    if (ok) {",
        "      book.borrowed();",
        "      return true;",
        "    } return false;",
        "  }",
        "}"
      ]
    }
  ];

  let sync = { scenIdx: 0, mode: "demo", step: 0, diyIdx: 0, playing: false, timer: null, raf: null };

  function stopSyncPlay() {
    sync.playing = false;
    if (sync.timer) { clearTimeout(sync.timer); sync.timer = null; }
    const pb = document.getElementById("sync-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">▶ تشغيل</span><span class="en-only">▶ Play</span>';
  }

  function stepColor(kind, p) {
    if (kind === "ret") return p.emerald;
    if (kind === "guard") return p.amber;
    return p.cobalt;
  }

  function renderSync(animateLast) {
    const sc = SCENARIOS[sync.scenIdx];
    const p = pal();
    const seqSvg = document.getElementById("sync-seq-svg");
    const commSvg = document.getElementById("sync-comm-svg");
    const javaEl = document.getElementById("sync-java-panel");
    const logEl = document.getElementById("sync-log");
    const lblEl = document.getElementById("sync-scen-lbl");
    const demoCtrls = document.getElementById("sync-demo-ctrls");
    const uxBanner = document.getElementById("sync-ux-banner");
    const diyBar = document.getElementById("sync-diy-bar");
    if (!seqSvg || !commSvg || !javaEl) return;

    if (sync.raf) { cancelAnimationFrame(sync.raf); sync.raf = null; }
    if (lblEl) lblEl.textContent = sc.name;
    if (demoCtrls) demoCtrls.hidden = sync.mode !== "demo";
    if (diyBar) diyBar.hidden = sync.mode !== "diy";
    if (uxBanner) {
      uxBanner.textContent = sync.mode === "demo"
        ? T("كيف تستخدم المحاكي: اضغط «الخطوة التالية» أو «▶ تشغيل» لمتابعة تزامن التسلسل والتواصل وكود Java.", "How to use: Click 'Next Step' or '▶ Play' to watch Sequence, Communication & Java sync step-by-step.")
        : T("وضع التدريب (جرّب بيدك): اختر «المرسل ← المستقبل» للرسالة المطلوبة من الأزرار تحت الرسمة، أو اضغط مباشرة على مربع الكائن المستقبل المضيء فوق!", "DIY Mode: Pick the matching 'Sender → Receiver' button below, OR click the highlighted target object box on the diagram!");
    }

    const activeCount = sync.mode === "demo" ? sync.step : sync.diyIdx;
    const nodeMap = {};
    sc.nodes.forEach(n => { nodeMap[n.id] = n; });

    // --- 1) Sequence Diagram SVG (Strict UML 2.5) ---
    let sHtml = `<defs>
      <marker id="s1-arr-c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.cobalt}"/></marker>
      <marker id="s1-arr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.amber}"/></marker>
      <marker id="s1-arr-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto"><path d="M 1 1.5 L 9 5 L 1 8.5" fill="none" stroke="${p.emerald}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker>
    </defs>`;

    // Dynamic row spacing so all paired call+return steps fit cleanly with zero overlap
    const rowH = sc.steps.length > 8 ? 29 : 34;
    const svgH = Math.max(350, 76 + sc.steps.length * rowH + 24);
    seqSvg.setAttribute("viewBox", `0 0 640 ${svgH}`);

    // Lifelines with underlined UML obj:Class headers
    const curDiyStep = (sync.mode === "diy" && sync.diyIdx < sc.steps.length) ? sc.steps[sync.diyIdx] : null;
    sc.nodes.forEach(n => {
      const isCandidate = curDiyStep && n.id !== curDiyStep.from;
      const isSender = curDiyStep && n.id === curDiyStep.from;
      const cls = isCandidate ? "sync-node-trg is-clickable" : "sync-node-trg";
      const ul = n.actor ? "" : ' text-decoration="underline"';
      const strokeCol = isSender ? p.amber : (isCandidate ? p.emerald : (n.actor ? p.amber : p.cobalt));
      const dashBox = isCandidate ? ' stroke-dasharray="5 3"' : "";
      sHtml += `<g class="${cls}" data-node="${n.id}">`;
      sHtml += `<line x1="${n.x}" y1="46" x2="${n.x}" y2="${svgH - 12}" stroke="${p.border}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      if (isSender) {
        sHtml += `<text x="${n.x}" y="9" text-anchor="middle" fill="${p.amber}" font-family="ui-monospace, monospace" font-size="8.5" font-weight="800">SENDER</text>`;
      } else if (isCandidate) {
        sHtml += `<text x="${n.x}" y="9" text-anchor="middle" fill="${p.emerald}" font-family="ui-monospace, monospace" font-size="8.5" font-weight="800">CLICK?</text>`;
      }
      sHtml += `<rect x="${n.x - 52}" y="12" width="104" height="32" rx="4" fill="${p.card}" stroke="${strokeCol}" stroke-width="${isCandidate || isSender ? 2.4 : 1.8}"${dashBox}/>`;
      sHtml += `<text x="${n.x}" y="32" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10" font-weight="700"${ul}>${n.label}</text>`;
      sHtml += `</g>`;
    });

    // Continuous UML 2.5 Activation Bars (Focus of Control) drawn BEFORE arrows
    if (activeCount > 0 && sc.bars) {
      const maxIdx = activeCount - 1;
      sc.bars.forEach(bar => {
        if (bar.start > maxIdx) return;
        const n = nodeMap[bar.node];
        if (!n) return;
        const curEnd = Math.min(bar.end, maxIdx);
        const yTop = 70 + bar.start * rowH - 5;
        const yBot = 70 + curEnd * rowH + (curEnd === bar.end ? 8 : 14);
        const barCol = bar.role === "actor" ? p.amber : (bar.role === "caller" ? p.cobalt : p.emerald);
        sHtml += `<rect x="${n.x - 6}" y="${yTop}" width="12" height="${Math.max(18, yBot - yTop)}" rx="1.5" fill="${p.sheet}" stroke="${barCol}" stroke-width="2"/>`;
        sHtml += `<rect x="${n.x - 5}" y="${yTop + 1}" width="10" height="${Math.max(16, yBot - yTop - 2)}" fill="${barCol}" opacity="0.22"/>`;
      });
    }

    // Messages (solid filled triangle = sync call; dashed open V = return)
    for (let i = 0; i < activeCount; i++) {
      const st = sc.steps[i];
      const a = nodeMap[st.from], b = nodeMap[st.to];
      const y = 70 + i * rowH;
      const col = stepColor(st.kind, p);
      const mk = st.kind === "ret" ? "url(#s1-arr-g)" : (st.kind === "guard" ? "url(#s1-arr-a)" : "url(#s1-arr-c)");
      const dash = st.kind === "ret" ? ' stroke-dasharray="6 4"' : "";
      const isLast = i === activeCount - 1;
      const x1 = a.x < b.x ? a.x + 6 : a.x - 6;
      const x2 = a.x < b.x ? b.x - 8 : b.x + 8;
      sHtml += `<path id="seq-arr-${i}" d="M ${x1} ${y} L ${x2} ${y}" fill="none" stroke="${col}" stroke-width="${isLast ? 2.6 : 1.9}"${dash} marker-end="${mk}"/>`;
      const midX = (x1 + x2) / 2;
      const pillW = Math.min(250, Math.max(90, (st.num.length + st.label.length + 2) * 5.6));
      sHtml += `<rect x="${midX - pillW / 2}" y="${y - 17}" width="${pillW}" height="14" rx="2" fill="${p.inset}" opacity="0.94"/>`;
      sHtml += `<text x="${midX}" y="${y - 7}" text-anchor="middle" fill="${isLast ? col : p.ink}" font-family="ui-monospace, monospace" font-size="8.8" font-weight="700">${st.num}: ${st.label}</text>`;
    }
    sHtml += `<circle id="seq-token" cx="0" cy="0" r="6" fill="${p.amber}" stroke="${p.inset}" stroke-width="1.6" visibility="hidden"/>`;
    seqSvg.innerHTML = sHtml;

    // --- 2) Communication Diagram SVG (Dynamic badge width + directional arrows) ---
    let cHtml = "";
    sc.links.forEach(([u, v]) => {
      const a = nodeMap[u], b = nodeMap[v];
      cHtml += `<line x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" stroke="${p.border}" stroke-width="2"/>`;
    });
    const edgeTags = {};
    for (let i = 0; i < activeCount; i++) {
      const st = sc.steps[i];
      if (st.kind === "ret") continue;
      const key = [st.from, st.to].sort().join("--");
      const a = nodeMap[st.from], b = nodeMap[st.to];
      let dirSym = "→";
      if (Math.abs(a.cx - b.cx) < 12) dirSym = a.cy < b.cy ? "↓" : "↑";
      else dirSym = a.cx < b.cx ? "→" : "←";
      if (!edgeTags[key]) edgeTags[key] = [];
      edgeTags[key].push(st.num + dirSym);
      if (i === activeCount - 1) {
        cHtml += `<line x1="${a.cx}" y1="${a.cy}" x2="${b.cx}" y2="${b.cy}" stroke="${stepColor(st.kind, p)}" stroke-width="3.2"/>`;
      }
    }
    sc.nodes.forEach(n => {
      const isTarget = activeCount > 0 && sc.steps[activeCount - 1].to === n.id;
      cHtml += `<rect x="${n.cx - 48}" y="${n.cy - 16}" width="96" height="32" rx="4" fill="${p.card}" stroke="${isTarget ? p.amber : p.cobalt}" stroke-width="${isTarget ? 2.4 : 1.5}"/>`;
      cHtml += `<text x="${n.cx}" y="${n.cy + 4}" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700">${n.label}</text>`;
    });
    Object.keys(edgeTags).forEach(k => {
      const [u, v] = k.split("--");
      const a = nodeMap[u], b = nodeMap[v];
      const mx = (a.cx + b.cx) / 2, my = (a.cy + b.cy) / 2 - 14;
      const txt = edgeTags[k].join(" · ");
      const bw = Math.max(46, txt.length * 6.2 + 12);
      cHtml += `<rect x="${mx - bw / 2}" y="${my - 9}" width="${bw}" height="17" rx="4" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.2"/>`;
      cHtml += `<text x="${mx}" y="${my + 3}" text-anchor="middle" fill="${p.cobalt}" font-family="ui-monospace, monospace" font-size="8.6" font-weight="700">${txt}</text>`;
    });
    commSvg.innerHTML = cHtml;

    // --- 3) Synced Java Panel ---
    const activeLine = activeCount > 0 ? sc.steps[activeCount - 1].codeLine : -1;
    const doneLines = new Set();
    for (let i = 0; i < activeCount - 1; i++) doneLines.add(sc.steps[i].codeLine);
    javaEl.innerHTML = sc.java.map((line, idx) => {
      const cls = idx === activeLine ? "code-line is-active" : (doneLines.has(idx) ? "code-line is-done" : "code-line");
      return `<div class="${cls}">${line.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>`;
    }).join("");

    // Bind DIY node clicks AND render clear quick-pick Sender → Receiver buttons
    const handleDiyPick = (pickedId) => {
      if (sync.diyIdx >= sc.steps.length) return;
      const expected = sc.steps[sync.diyIdx].to;
      if (pickedId === expected) {
        sync.diyIdx++;
        renderSync(true);
      } else {
        logEl.innerHTML = `<span style="color:var(--vermilion-ink); font-weight:700;">✗ ${T(
          `مو ${nodeMap[pickedId]?.label || pickedId}! الرسالة «${sc.steps[sync.diyIdx].label}» طالعة من ${nodeMap[sc.steps[sync.diyIdx].from].label} — مين الكائن اللي يملك هذي الدالة؟`,
          `Not ${nodeMap[pickedId]?.label || pickedId}! "${sc.steps[sync.diyIdx].label}" is sent by ${nodeMap[sc.steps[sync.diyIdx].from].label} — which object owns this method?`
        )}</span>`;
      }
    };

    if (sync.mode === "diy") {
      seqSvg.querySelectorAll(".sync-node-trg").forEach(g => {
        g.addEventListener("click", () => handleDiyPick(g.getAttribute("data-node")));
      });
      if (diyBar) {
        if (sync.diyIdx >= sc.steps.length) {
          diyBar.innerHTML = `<div style="font-weight:800; color:var(--emerald-ink);">✓ ${T(
            "أنهيت كل الخطوات بنجاح! اضغط «تبديل السيناريو» لتجربة سيناريو ثاني.",
            "All steps completed! Click 'Switch Scenario' to try another diagram."
          )}</div>`;
        } else {
          const nxt = sc.steps[sync.diyIdx];
          const fromLbl = nodeMap[nxt.from].label;
          const candidates = sc.nodes.filter(n => n.id !== nxt.from);
          diyBar.innerHTML = `
            <div style="font-weight:800; font-size:0.9rem;">
              ${T(
                `الخطوة ${sync.diyIdx + 1} من ${sc.steps.length}: من يستقبل الرسالة <code>${nxt.label}</code> من <code>${fromLbl}</code>؟`,
                `Step ${sync.diyIdx + 1} of ${sc.steps.length}: Who receives <code>${nxt.label}</code> from <code>${fromLbl}</code>?`
              )}
            </div>
            <div class="diy-pair-btns">
              ${candidates.map(c => `<button type="button" class="btn" data-diy-pair="${c.id}" style="font-family:var(--font-mono); font-size:0.82rem; direction:ltr;">${fromLbl} → ${c.label}</button>`).join("")}
            </div>`;
          diyBar.querySelectorAll("[data-diy-pair]").forEach(btn => {
            btn.addEventListener("click", () => handleDiyPick(btn.getAttribute("data-diy-pair")));
          });
        }
      }
    }

    // Animate moving token along last arrow
    if (animateLast && activeCount > 0) {
      const pEl = document.getElementById(`seq-arr-${activeCount - 1}`);
      const tok = document.getElementById("seq-token");
      if (pEl && tok) {
        const total = pEl.getTotalLength();
        tok.setAttribute("fill", stepColor(sc.steps[activeCount - 1].kind, p));
        tok.setAttribute("visibility", "visible");
        const t0 = performance.now();
        const dur = 480;
        const ease = u => 1 - Math.pow(1 - u, 3);
        const frame = now => {
          const raw = Math.min(1, (now - t0) / dur);
          const pt = pEl.getPointAtLength(total * ease(raw));
          tok.setAttribute("cx", pt.x.toFixed(1));
          tok.setAttribute("cy", pt.y.toFixed(1));
          if (raw < 1) sync.raf = requestAnimationFrame(frame);
          else sync.raf = null;
        };
        sync.raf = requestAnimationFrame(frame);
      }
    }

    // Status log
    if (sync.mode === "diy") {
      if (sync.diyIdx >= sc.steps.length) {
        logEl.innerHTML = `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${T(
          "كفو! ربطت كل الرسائل بالكائنات الصح وتابعتها في Communication وكود Java!",
          "Awesome! You routed every message to the exact receiving object across all 3 views!"
        )}</span>`;
      } else {
        const nxt = sc.steps[sync.diyIdx];
        logEl.innerHTML = `<strong>${T("جرّب بيدك:", "Run Yourself:")}</strong> ${T(
          `اضغط على الكائن المستقبل للرسالة <code>${nxt.num}: ${nxt.label}</code> (المرسل: <code>${nodeMap[nxt.from].label}</code>).`,
          `Click the receiving object box for message <code>${nxt.num}: ${nxt.label}</code> (from <code>${nodeMap[nxt.from].label}</code>).`
        )}`;
      }
    } else if (sync.step === 0) {
      logEl.textContent = T("اضغط «الخطوة التالية» أو «▶ تشغيل» عشان تشوف الثلاث لوحات تتحرك مع بعض.", "Click 'Next Step' or '▶ Play' to step through all 3 synchronized views.");
    } else {
      const st = sc.steps[sync.step - 1];
      logEl.innerHTML = `<strong>${st.num}</strong> · ${T(st.ar, st.en)}`;
    }
  }

  function tickSyncAuto() {
    if (!sync.playing) return;
    const sc = SCENARIOS[sync.scenIdx];
    if (sync.step >= sc.steps.length) { stopSyncPlay(); return; }
    sync.step++;
    renderSync(true);
    sync.timer = setTimeout(sync.step < sc.steps.length ? tickSyncAuto : stopSyncPlay, 1100);
  }

  document.getElementById("sync-mode-demo")?.addEventListener("click", () => {
    stopSyncPlay(); sync.mode = "demo"; sync.step = 0;
    document.getElementById("sync-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("sync-mode-diy").setAttribute("aria-pressed", "false");
    renderSync(false);
  });
  document.getElementById("sync-mode-diy")?.addEventListener("click", () => {
    stopSyncPlay(); sync.mode = "diy"; sync.diyIdx = 0;
    document.getElementById("sync-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("sync-mode-demo").setAttribute("aria-pressed", "false");
    renderSync(false);
  });
  document.getElementById("sync-scen-btn")?.addEventListener("click", () => {
    stopSyncPlay();
    sync.scenIdx = (sync.scenIdx + 1) % SCENARIOS.length;
    sync.step = 0; sync.diyIdx = 0;
    renderSync(false);
  });
  document.getElementById("sync-step-btn")?.addEventListener("click", () => {
    stopSyncPlay();
    const sc = SCENARIOS[sync.scenIdx];
    sync.step = (sync.step + 1) % (sc.steps.length + 1);
    renderSync(true);
  });
  document.getElementById("sync-play-btn")?.addEventListener("click", () => {
    if (sync.playing) { stopSyncPlay(); return; }
    const sc = SCENARIOS[sync.scenIdx];
    if (sync.step >= sc.steps.length) { sync.step = 0; renderSync(false); }
    sync.playing = true;
    const pb = document.getElementById("sync-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">⏸ إيقاف</span><span class="en-only">⏸ Pause</span>';
    tickSyncAuto();
  });
  document.getElementById("sync-reset-btn")?.addEventListener("click", () => {
    stopSyncPlay(); sync.step = 0; sync.diyIdx = 0;
    renderSync(false);
  });

  /* ========================================================================
     LAB 2: PEN-AND-PAPER DECIMAL NUMBERING WORKBENCH (.exam-paper)
     ======================================================================== */
  const DEC_TREES = [
    [
      { depth: 0, num: "1", call: "Patron → :CheckoutGUI : submit(cnList)", whyAr: "الحدث الخارجي الأول يبدأ دايم بـ 1", whyEn: "External trigger always starts at 1" },
      { depth: 1, num: "1.1", call: ":CheckoutGUI → :Controller : checkout(cnList)", whyAr: "أول استدعاء داخلي من داخل 1", whyEn: "First nested call inside 1" },
      { depth: 2, num: "1.1.1", call: ":Controller → :DBMgr : getDocument(cn)", whyAr: "أول استدعاء فرعي من داخل 1.1", whyEn: "First nested call inside 1.1" },
      { depth: 2, num: "1.1.2", call: ":Controller → d:Document : isAvailable()", whyAr: "ثاني استدعاء فرعي من داخل 1.1", whyEn: "Second nested call inside 1.1" },
      { depth: 2, num: "1.1.3", call: ":Controller → l:Loan : create(u, d)", whyAr: "ثالث استدعاء فرعي من داخل 1.1", whyEn: "Third nested call inside 1.1" },
      { depth: 1, num: "1.2", call: ":CheckoutGUI → Patron : showMsg(msg)", whyAr: "بعد رجوع 1.1، ثاني خطوة داخل 1", whyEn: "After 1.1 returns, second step inside 1" }
    ],
    [
      { depth: 0, num: "1", call: "Customer → :OrderUI : placeOrder()", whyAr: "بداية الطلب من الخارج = 1", whyEn: "Initial external call = 1" },
      { depth: 1, num: "1.1", call: ":OrderUI → :OrderCtrl : validate()", whyAr: "أول استدعاء داخلي داخل 1", whyEn: "First sub-call inside 1" },
      { depth: 2, num: "1.1.1", call: ":OrderCtrl → :Inventory : checkStock()", whyAr: "استدعاء فرعي داخل 1.1", whyEn: "Sub-call inside 1.1" },
      { depth: 1, num: "1.2", call: ":OrderUI → :PaymentCtrl : charge()", whyAr: "ثاني استدعاء داخلي داخل 1", whyEn: "Second sub-call inside 1" },
      { depth: 2, num: "1.2.1", call: ":PaymentCtrl → :BankAPI : authorize()", whyAr: "أول استدعاء فرعي داخل 1.2", whyEn: "First sub-call inside 1.2" },
      { depth: 2, num: "1.2.2", call: ":PaymentCtrl → :Receipt : create()", whyAr: "ثاني استدعاء فرعي داخل 1.2", whyEn: "Second sub-call inside 1.2" }
    ]
  ];

  let dec = { treeIdx: 0, mode: "demo", step: 0, revealed: false };

  function renderDec() {
    const paper = document.getElementById("dec-paper");
    const log = document.getElementById("dec-log");
    const demoCtrls = document.getElementById("dec-demo-ctrls");
    const diyCtrls = document.getElementById("dec-diy-ctrls");
    if (!paper) return;

    demoCtrls.hidden = dec.mode !== "demo";
    diyCtrls.hidden = dec.mode !== "diy";
    const rows = DEC_TREES[dec.treeIdx];

    let html = `<div class="exam-paper-head">
      <span>${T("ورقة ترقيم Communication Diagram باليد", "Hand-Solved Decimal Numbering Sheet")}</span>
      <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--cobalt-ink);">NESTED CALL TREE</span>
    </div>`;

    rows.forEach((r, idx) => {
      const indent = r.depth * 24;
      if (dec.mode === "demo") {
        const shown = idx < dec.step;
        html += `<div class="dec-row">
          <div class="dec-badge">${shown ? r.num : "?"}</div>
          <div style="padding-inline-start:${indent}px; font-family:var(--font-mono); font-size:0.84rem; direction:ltr; text-align:left;">
            ${"↳ ".repeat(r.depth > 0 ? 1 : 0)}${r.call}
          </div>
          <div style="font-size:0.78rem; color:var(--ink-muted);">${shown ? T(r.whyAr, r.whyEn) : "—"}</div>
        </div>`;
      } else {
        const val = dec.revealed ? r.num : "";
        html += `<div class="dec-row">
          <input type="text" id="dec-in-${idx}" value="${val}" placeholder="e.g. 1.x" aria-label="Decimal number for step ${idx + 1}" style="width:74px; text-align:center;" />
          <div style="padding-inline-start:${indent}px; font-family:var(--font-mono); font-size:0.84rem; direction:ltr; text-align:left;">
            ${"↳ ".repeat(r.depth > 0 ? 1 : 0)}${r.call}
          </div>
          <div style="font-size:0.78rem; color:var(--ink-muted);">${dec.revealed ? T(r.whyAr, r.whyEn) : T("اكتب الرقم العشري", "Enter decimal")}</div>
        </div>`;
      }
    });
    paper.innerHTML = html;

    if (dec.mode === "demo") {
      if (dec.step === 0) log.textContent = T("اضغط «الخطوة التالية» عشان تشوف كيف يطلع الترقيم العشري سطر بسطر.", "Click 'Next Step' to see how each nested call gets its decimal number.");
      else {
        const cur = rows[dec.step - 1];
        log.innerHTML = `<strong>${cur.num}</strong> — ${T(cur.whyAr, cur.whyEn)}`;
      }
    } else {
      log.textContent = T("اكتب الرقم العشري لكل استدعاء حسب مستوى التداخل (↳) ثم اضغط تحقق.", "Fill in the decimal sequence number for each nested call (↳) and click Check.");
    }
  }

  document.getElementById("dec-mode-demo")?.addEventListener("click", () => {
    dec.mode = "demo"; dec.step = 0; dec.revealed = false;
    document.getElementById("dec-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("dec-mode-diy").setAttribute("aria-pressed", "false");
    renderDec();
  });
  document.getElementById("dec-mode-diy")?.addEventListener("click", () => {
    dec.mode = "diy"; dec.revealed = false;
    document.getElementById("dec-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("dec-mode-demo").setAttribute("aria-pressed", "false");
    renderDec();
  });
  document.getElementById("dec-step-btn")?.addEventListener("click", () => {
    const rows = DEC_TREES[dec.treeIdx];
    dec.step = (dec.step + 1) % (rows.length + 1);
    renderDec();
  });
  document.getElementById("dec-reset-btn")?.addEventListener("click", () => { dec.step = 0; renderDec(); });
  document.getElementById("dec-rand-btn")?.addEventListener("click", () => {
    dec.treeIdx = (dec.treeIdx + 1) % DEC_TREES.length;
    dec.step = 0; dec.revealed = false;
    renderDec();
  });
  document.getElementById("dec-reveal-btn")?.addEventListener("click", () => { dec.revealed = true; renderDec(); });
  document.getElementById("dec-check-btn")?.addEventListener("click", () => {
    const rows = DEC_TREES[dec.treeIdx];
    let okCount = 0;
    rows.forEach((r, idx) => {
      const inp = document.getElementById(`dec-in-${idx}`);
      if (!inp) return;
      const ok = inp.value.trim() === r.num;
      inp.classList.toggle("is-ok", ok);
      inp.classList.toggle("is-bad", !ok);
      if (ok) okCount++;
    });
    const log = document.getElementById("dec-log");
    log.innerHTML = okCount === rows.length
      ? `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${okCount}/${rows.length} — ${T("ممتاز! كل الأرقام العشرية صح 100%.", "Perfect! Every decimal number is exact.")}</span>`
      : `<span style="color:var(--vermilion-ink); font-weight:700;">${okCount}/${rows.length} — ${T("راجع الخانات الحمراء وتابع مستوى التداخل ↳.", "Check the red boxes — watch the nesting indentation ↳.")}</span>`;
  });

  /* ========================================================================
     LAB 3: RED-PEN UML SEQUENCE BUG HUNTER (SLIDES 31-33)
     ======================================================================== */
  const BUG_CASES = [
    {
      id: "merged-bar",
      titleAr: "الحالة 1: أشرطة التفعيل على :DBMgr",
      titleEn: "Case 1: Activation Bars on :DBMgr",
      ans: "merged",
      explainAr: "خطأ (الشريحة 31)! الأربع دوال على :DBMgr تتنفذ في 4 فترات زمنية منفصلة، فما يصير ندمجها في شريط تفعيل واحد متصل!",
      explainEn: "Bug (Slide 31)! Four distinct calls to :DBMgr execute over 4 separate intervals — they must NOT be merged into one continuous activation bar!"
    },
    {
      id: "after-end",
      titleAr: "الحالة 2: استدعاءات بعد نهاية process(cnList)",
      titleEn: "Case 2: Calls After process(cnList) Ends",
      ans: "after",
      explainAr: "خطأ (الشريحة 32)! شريط تفعيل process(cnList) انتهى فوق، فما يصير تطلع منه استدعاءات saveLoan و saveDocument تحته!",
      explainEn: "Bug (Slide 32)! The activation bar for process(cnList) already ended above — outgoing calls cannot originate after execution ends!"
    },
    {
      id: "wrong-order",
      titleAr: "الحالة 3: ترتيب حدث الممثل Patron",
      titleEn: "Case 3: Ordering of Patron Trigger Event",
      ans: "order",
      explainAr: "خطأ (الشريحة 33)! حدث الإدخال <<uid, cnList>> من الممثل لازم يكون فوق استدعاء getUser(uid) لأنه هو اللي يشغله!",
      explainEn: "Bug (Slide 33)! The triggering event <<uid, cnList>> must appear ABOVE getUser(uid) because time flows top-to-bottom!"
    },
    {
      id: "valid-sd",
      titleAr: "الحالة 4: مخطط تسلسل نظيف",
      titleEn: "Case 4: Clean Sequence Diagram",
      ans: "valid",
      explainAr: "صح! هذا المخطط سليم 100%: الحدث الأول فوق، كل استدعاء داخل شريط التفعيل، ولكل دالة في DBMgr شريطها المستقل.",
      explainEn: "Valid! Trigger is on top, sub-calls originate inside the active bar, and DBMgr has separate activation bars."
    }
  ];

  let bug = { idx: 0, answered: false };

  function renderBug() {
    const p = pal();
    const c = BUG_CASES[bug.idx];
    const svg = document.getElementById("bug-svg");
    const choices = document.getElementById("bug-choices");
    const titleEl = document.getElementById("bug-case-title");
    const log = document.getElementById("bug-log");
    if (!svg || !choices) return;

    if (titleEl) titleEl.textContent = `${bug.idx + 1} / ${BUG_CASES.length} · ${T(c.titleAr, c.titleEn)}`;

    let s = `<defs>
      <marker id="bg-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.cobalt}"/></marker>
      <marker id="bg-open" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 1 1.5 L 9 5 L 1 8.5" fill="none" stroke="${p.amber}" stroke-width="1.8"/></marker>
    </defs>`;
    s += `<rect x="12" y="226" width="616" height="20" rx="3" fill="${p.card}" stroke="${p.vermilion}" stroke-width="1.2"/>`;
    s += `<text x="320" y="239" text-anchor="middle" fill="${p.vermilion}" font-family="ui-monospace, monospace" font-size="9.5" font-weight="800">⚠ SPOT THE INTENTIONAL SLIDE BUG (DO NOT COPY AS REFERENCE)</text>`;
    const cols = [{ x: 100, t: "«actor» Patron", actor: true }, { x: 290, t: ":CheckoutGUI" }, { x: 510, t: ":DBMgr" }];
    cols.forEach(n => {
      const ul = n.actor ? "" : ' text-decoration="underline"';
      s += `<line x1="${n.x}" y1="44" x2="${n.x}" y2="220" stroke="${p.border}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
      s += `<rect x="${n.x - 58}" y="12" width="116" height="30" rx="2" fill="${p.card}" stroke="${p.cobalt}" stroke-width="1.6"/>`;
      s += `<text x="${n.x}" y="31" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700"${ul}>${n.t}</text>`;
    });

    if (c.id === "merged-bar") {
      s += `<rect x="284" y="64" width="12" height="154" rx="2" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/><rect x="285" y="65" width="10" height="152" fill="${p.cobalt}" opacity="0.22"/>`;
      s += `<rect x="504" y="84" width="12" height="128" rx="2" fill="${p.sheet}" stroke="${bug.answered ? p.vermilion : p.amber}" stroke-width="2"/><rect x="505" y="85" width="10" height="126" fill="${bug.answered ? p.vermilion : p.amber}" opacity="0.26"/>`;
      s += `<path d="M 106 72 L 282 72" stroke="${p.amber}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#bg-open)"/><text x="194" y="65" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">&lt;&lt;uid, cnList&gt;&gt;</text>`;
      [["getUser(uid)", 98], ["getDocument(cn)", 134], ["saveLoan(l)", 170], ["saveDocument(d)", 202]].forEach(([lbl, y]) => {
        s += `<path d="M 296 ${y} L 502 ${y}" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#bg-arr)"/><text x="400" y="${y - 6}" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">${lbl}</text>`;
      });
    } else if (c.id === "after-end") {
      s += `<rect x="284" y="66" width="12" height="62" rx="2" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/><rect x="285" y="67" width="10" height="60" fill="${p.cobalt}" opacity="0.22"/>`;
      s += `<path d="M 106 72 L 282 72" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#bg-arr)"/><text x="194" y="65" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">process(cnList)</text>`;
      s += `<path d="M 296 106 L 502 106" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#bg-arr)"/><text x="400" y="99" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">getDocument(cn)</text>`;
      s += `<rect x="504" y="98" width="12" height="22" rx="2" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/><rect x="505" y="99" width="10" height="20" fill="${p.cobalt}" opacity="0.22"/>`;
      const warn = bug.answered ? p.vermilion : p.cobalt;
      s += `<path d="M 292 162 L 502 162" stroke="${warn}" stroke-width="2.2" marker-end="url(#bg-arr)"/><text x="400" y="154" text-anchor="middle" fill="${warn}" font-family="ui-monospace, monospace" font-size="10">saveLoan(l)</text>`;
      s += `<path d="M 292 198 L 502 198" stroke="${warn}" stroke-width="2.2" marker-end="url(#bg-arr)"/><text x="400" y="190" text-anchor="middle" fill="${warn}" font-family="ui-monospace, monospace" font-size="10">saveDocument(d)</text>`;
    } else if (c.id === "wrong-order") {
      const warn = bug.answered ? p.vermilion : p.cobalt;
      s += `<rect x="284" y="70" width="12" height="120" rx="2" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/><rect x="285" y="71" width="10" height="118" fill="${p.cobalt}" opacity="0.22"/>`;
      s += `<path d="M 296 86 L 502 86" stroke="${warn}" stroke-width="2.2" marker-end="url(#bg-arr)"/><text x="400" y="79" text-anchor="middle" fill="${warn}" font-family="ui-monospace, monospace" font-size="10">u := getUser(uid)</text>`;
      s += `<rect x="504" y="78" width="12" height="26" rx="2" fill="${p.sheet}" stroke="${p.cobalt}" stroke-width="1.8"/><rect x="505" y="79" width="10" height="24" fill="${p.cobalt}" opacity="0.22"/>`;
      s += `<path d="M 106 146 L 282 146" stroke="${warn}" stroke-width="2.2" marker-end="url(#bg-arr)"/><text x="194" y="139" text-anchor="middle" fill="${warn}" font-family="ui-monospace, monospace" font-size="10">&lt;&lt;uid, cnList&gt;&gt;</text>`;
    } else {
      s += `<rect x="284" y="64" width="12" height="148" rx="2" fill="${p.emerald}" opacity="0.26" stroke="${p.emerald}"/>`;
      s += `<path d="M 106 72 L 282 72" stroke="${p.amber}" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#bg-open)"/><text x="194" y="65" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">&lt;&lt;uid, cnList&gt;&gt;</text>`;
      [["getUser(uid)", 108], ["getDocument(cn)", 152], ["saveLoan(l)", 194]].forEach(([lbl, y]) => {
        s += `<rect x="504" y="${y - 6}" width="12" height="20" rx="2" fill="${p.emerald}" opacity="0.28" stroke="${p.emerald}"/>`;
        s += `<path d="M 296 ${y} L 502 ${y}" stroke="${p.cobalt}" stroke-width="2" marker-end="url(#bg-arr)"/><text x="400" y="${y - 6}" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10">${lbl}</text>`;
      });
    }
    svg.innerHTML = s;

    const opts = [
      { k: "merged", ar: "خطأ: دمج 4 استدعاءات في شريط تفعيل واحد", en: "Bug: 4 calls merged into 1 activation bar" },
      { k: "after", ar: "خطأ: استدعاءات بعد انتهاء شريط التفعيل", en: "Bug: Calls occur after activation bar ended" },
      { k: "order", ar: "خطأ: استدعاء الدالة قبل وصول حدث الممثل", en: "Bug: Method called before actor trigger event" },
      { k: "valid", ar: "سليم 100% — ما فيه خطأ", en: "Valid 100% — No UML bug" }
    ];
    choices.innerHTML = opts.map(o => `<button type="button" class="btn" data-bug-opt="${o.k}">${T(o.ar, o.en)}</button>`).join("");
    choices.querySelectorAll("[data-bug-opt]").forEach(btn => {
      btn.addEventListener("click", () => {
        const picked = btn.getAttribute("data-bug-opt");
        bug.answered = true;
        renderBug();
        const ok = picked === c.ans;
        log.innerHTML = ok
          ? `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${T(c.explainAr, c.explainEn)}</span>`
          : `<span style="color:var(--vermilion-ink); font-weight:700;">✗ ${T(c.explainAr, c.explainEn)}</span>`;
      });
    });

    if (!bug.answered) {
      log.textContent = T("افحص المخطط فوق زين واختار التشخيص الصح.", "Inspect the UML Sequence Diagram above and choose the right diagnosis.");
    }
  }

  document.getElementById("bug-next-btn")?.addEventListener("click", () => {
    bug.idx = (bug.idx + 1) % BUG_CASES.length;
    bug.answered = false;
    renderBug();
  });
  document.getElementById("bug-rand-btn")?.addEventListener("click", () => {
    bug.idx = Math.floor(Math.random() * BUG_CASES.length);
    bug.answered = false;
    renderBug();
  });

  /* ---------- Global Listeners & Init ---------- */
  window.addEventListener("se:lang", () => { renderSync(false); renderDec(); renderBug(); });
  window.addEventListener("se:theme", () => { renderSync(false); renderBug(); });

  renderSync(false);
  renderDec();
  renderBug();

  if (window.SE_UML_STUDIO) {
    window.SE_UML_STUDIO.mount("uml-builder-ch01", {
      mode: "sequence",
      scenarios: [
        {
          titleAr: "السيناريو 1 (الخيط الموحد): قطار RailPass السريع (BCE + alt + «create»)",
          titleEn: "Scenario 1 (Capstone Thread): RailPass Train Booking (BCE + alt + «create»)",
          scenarioAr: "المسافر (Commuter) يضغط حجز على واجهة («boundary» :TicketUI) اللي تنادي المنسق («control» :BookingCtrl). المنسق يتحقق من توفر المقعد في («entity» :TrainTrip) ثم يخصم من بوابة خارجية («external» :PayGW). داخل إطار [alt]: لو الدفع مقبول ينشئ بطاقة الصعود ديناميكيا («create» :BoardingPass)، وإلا يرجع رسالة خطأ!",
          scenarioEn: "Commuter triggers bookTrip() on «boundary» :TicketUI → «control» :BookingCtrl → «entity» :TrainTrip.checkSeat() → «external» :PayGW.charge(). Inside alt: [approved] dynamically creates «entity» :BoardingPass; [else] returns declined error.",
          referenceModel: {
            nodes: [
              { id: "n1", type: "actor", label: "Commuter", x: 56, y: 40 },
              { id: "n2", type: "object", stereo: "«boundary»", label: ":TicketUI", x: 180, y: 40 },
              { id: "n3", type: "object", stereo: "«control»", label: ":BookingCtrl", x: 318, y: 40 },
              { id: "n4", type: "object", stereo: "«entity»", label: ":TrainTrip", x: 456, y: 40 },
              { id: "n5", type: "object", stereo: "«external»", label: ":PayGW", x: 598, y: 40 },
              { id: "n6", type: "object", stereo: "«entity»", label: ":BoardingPass", x: 742, y: 40 }
            ],
            fragments: [
              { kind: "alt", guard: "[payment == approved]", elseGuard: "[else: declined]", startIdx: 6, endIdx: 7, splitIdx: 7, x1: 112, x2: 806 }
            ],
            edges: [
              { id: "e1", from: "n1", to: "n2", type: "sync", label: "1: bookTrip(id)" },
              { id: "e2", from: "n2", to: "n3", type: "sync", label: "1.1: reserve(id, seat)" },
              { id: "e3", from: "n3", to: "n4", type: "sync", label: "1.2: checkSeat()" },
              { id: "e4r", from: "n4", to: "n3", type: "return", label: "avail: true" },
              { id: "e4", from: "n3", to: "n5", type: "sync", label: "1.3: charge(fare)" },
              { id: "e5r", from: "n5", to: "n3", type: "return", label: "approved" },
              { id: "e5", from: "n3", to: "n6", type: "create", label: "«create» Pass()" },
              { id: "e6", from: "n3", to: "n2", type: "return", label: "error: declined" }
            ]
          },
          callouts: [
            { targetKind: "node", targetId: "n3", titleAr: "1) المنسق (:BookingCtrl) يفصل الواجهة عن البيانات", titleEn: "1) Controller Separates UI from Entities", ar: "الواجهة (:TicketUI) ما تكلم :TrainTrip ولا :PayGW مباشرة — كل التنسيق يمر عبر :BookingCtrl (نمط GRASP Controller!).", en: ":TicketUI never talks straight to :TrainTrip or :PayGW — :BookingCtrl coordinates the whole use case." },
            { targetKind: "edge", targetId: "e5", titleAr: "2) إنشاء ديناميكي مؤجل لبطاقة الصعود («create»)", titleEn: "2) Delayed Dynamic «create» :BoardingPass", ar: "ما ننشئ بطاقة الصعود (:BoardingPass) إلا بعد نجاح الدفع داخل شرط [payment == approved]!", en: ":BoardingPass is created dynamically ONLY after payment approval inside the alt fragment." },
            { targetKind: "edge", targetId: "e6", titleAr: "3) بديل الفشل داخل [alt]", titleEn: "3) Alternative Branch [else: declined]", ar: "إذا انرفض الدفع، ما تتنشئ بطاقة ويرجع خطأ واضح للواجهة.", en: "If payment is declined, no :BoardingPass is created and an error returns to :TicketUI." }
          ]
        },
        {
          titleAr: "السيناريو 2: مقهى الحرم الجامعي QuickBite (BCE + alt + create + X)",
          titleEn: "Scenario 2: QuickBite Café Pre-Order (BCE + alt + create + X)",
          scenarioAr: "العميل (Customer) يضغط Checkout على الشاشة («boundary» CheckoutUI) اللي تنادي المنسق («control» OrderCtrl). بعد التحقق من الدفع مع بوابة خارجية («external system» PaymentGW)، نستخدم إطار [alt]: لو الدفع مقبول ينشئ النظام الطلب ديناميكيا («create» Order) ثم إتلاف السلة المؤقتة (X Destroy)، ولو مرفوض يرجع رسالة خطأ!",
          scenarioEn: "Customer clicks Checkout on «boundary» :CheckoutUI → «control» :OrderCtrl → «external system» :PaymentGW. Inside an alt fragment: [approved] dynamically creates «entity» :Order (delayed create) and confirms; [else] shows payment error.",
          referenceModel: {
            nodes: [
              { id: "m1", type: "actor", label: "Customer", x: 82, y: 40 },
              { id: "m2", type: "object", stereo: "«boundary»", label: ":CheckoutUI", x: 245, y: 40 },
              { id: "m3", type: "object", stereo: "«control»", label: ":OrderCtrl", x: 425, y: 40 },
              { id: "m4", type: "object", stereo: "«external system»", label: ":PaymentGW", x: 605, y: 40 },
              { id: "m5", type: "object", stereo: "«entity»", label: ":Order", x: 745, y: 40, destroyAt: 4 }
            ],
            fragments: [
              { kind: "alt", guard: "[payment == approved]", elseGuard: "[else: declined]", startIdx: 4, endIdx: 5, splitIdx: 5, x1: 210, x2: 808 }
            ],
            edges: [
              { id: "f1", from: "m1", to: "m2", type: "sync", label: "1: placeOrder()" },
              { id: "f2", from: "m2", to: "m3", type: "sync", label: "1.1: checkout(cart)" },
              { id: "f3", from: "m3", to: "m4", type: "sync", label: "1.2: charge(total)" },
              { id: "f4", from: "m4", to: "m3", type: "return", label: "approved" },
              { id: "f5", from: "m3", to: "m5", type: "create", label: "«create» Order()" },
              { id: "f6", from: "m3", to: "m2", type: "return", label: "error: declined" }
            ]
          },
          callouts: [
            { targetKind: "node", targetId: "m2", titleAr: "1) نمط BCE: شاشة / منسق / كيان / نظام خارجي", titleEn: "1) BCE Roles + «external system»", ar: "تقسيم الكائنات إلى «boundary» للواجهة، «control» للتنسيق، «entity» للبيانات، و«external system» لبوابة الدفع — هذا يحمي التصميم من الترابط العالي.", en: "Separating «boundary», «control», «entity», and «external system» prevents UI from talking directly to DB or payment APIs." },
            { targetKind: "edge", targetId: "f5", titleAr: "2) إنشاء ديناميكي مؤجل («create»)", titleEn: "2) Delayed Dynamic «create»", ar: "ما أنشأنا كائن :Order إلا بعد نجاح الدفع داخل [payment == approved] — عشان نوفر الذاكرة ونمنع إنشاء طلبات وهمية (تكلفة وأمان!).", en: "We only instantiate :Order AFTER payment succeeds — delayed creation avoids wasted memory and bogus unpaid records." },
            { targetKind: "edge", targetId: "f6", titleAr: "3) إطار alt الشرطي + علامة الإتلاف X", titleEn: "3) alt Combined Fragment + Destroy X", ar: "إطار alt يقسم المسار إلى [approved] و [else: declined]، وعلامة X الحمراء نهاية خط حياة الكائن معناها انتهى عمره بالذاكرة (Destroy).", en: "The alt fragment splits mutually exclusive branches ([approved] vs [else]); the red X ends the object's lifeline (destruction)." }
          ]
        }
      ]
    });
  }
})();
