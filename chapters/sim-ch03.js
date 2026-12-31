/* ==========================================================================
   CPCS 351 · Chapter 03 Simulators (Activity Modeling & Swimlanes)
   1) Animated Concurrent Token-Flow Activity & Swimlane Simulator
   2) Pen-and-Paper .exam-paper Fork-vs-Branch & Swimlane Partitioner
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
     LAB 1: CONCURRENT TOKEN-FLOW ACTIVITY & SWIMLANE SIMULATOR
     Strict TOP-TO-BOTTOM vertical flow matching canonical activity workflow!
     ======================================================================== */
  const WORKFLOWS = {
    boxoffice: {
      lanes: null,
      vbH: 430,
      nodes: [
        { id: "init", kind: "init", x: 360, y: 24 },
        { id: "setup", kind: "act", label: "Set Up Order", x: 360, y: 68, w: 132, h: 34 },
        { id: "br", kind: "diamond", label: "◇", x: 360, y: 122 },
        { id: "fork", kind: "bar", label: "FORK", x: 220, y: 168, horiz: true, w: 230, h: 10 },
        { id: "seats_sub", kind: "act", label: "Assign Seats", x: 145, y: 218, w: 118, h: 34 },
        { id: "debit", kind: "act", label: "Debit Account", x: 145, y: 274, w: 118, h: 34 },
        { id: "bonus", kind: "act", label: "Award Bonus", x: 295, y: 246, w: 118, h: 34 },
        { id: "join", kind: "bar", label: "JOIN", x: 220, y: 320, horiz: true, w: 230, h: 10 },
        { id: "seats_one", kind: "act", label: "Assign Seats", x: 540, y: 186, w: 124, h: 34 },
        { id: "charge", kind: "act", label: "Charge Card", x: 540, y: 268, w: 124, h: 34 },
        { id: "merge", kind: "diamond", label: "◇", x: 360, y: 358 },
        { id: "mail", kind: "act", label: "Mail Package", x: 360, y: 404, w: 132, h: 32 },
        { id: "fin", kind: "final", x: 472, y: 404 }
      ],
      edges: [
        { id: "b0", d: "M 360 34 L 360 51" },
        { id: "b1", d: "M 360 85 L 360 106" },
        { id: "b2", d: "M 344 122 L 220 122 L 220 163", lbl: "[subscription]", lx: 274, ly: 114 },
        { id: "b3", d: "M 376 122 L 540 122 L 540 169", lbl: "[single order]", lx: 462, ly: 114 },
        { id: "b4", d: "M 145 173 L 145 201" },
        { id: "b5", d: "M 295 173 L 295 229" },
        { id: "b6", d: "M 145 235 L 145 257" },
        { id: "b7", d: "M 145 291 L 145 315" },
        { id: "b8", d: "M 295 263 L 295 315" },
        { id: "b9", d: "M 540 203 L 540 251" },
        { id: "b10", d: "M 220 325 L 220 358 L 344 358" },
        { id: "b11", d: "M 540 285 L 540 358 L 376 358" },
        { id: "b12", d: "M 360 374 L 360 388" },
        { id: "b13", d: "M 426 404 L 458 404" }
      ],
      frames: [
        { active: ["init", "setup"], tokens: [{ e: "b0" }],
          ar: "1) البداية من أعلى لأسفل: توكن واحد يدخل Set Up Order ثم يتجه لمعين القرار (◇ Decision).",
          en: "1) Top-to-bottom start: 1 token enters Set Up Order and moves down to the Decision diamond (◇)." },
        { active: ["br", "fork"], tokens: [{ e: "b2" }],
          ar: "2) معين القرار يختار مسار واحد فقط: [subscription] يروح يسار لـ FORK (بينما [single order] يروح يمين لـ Charge Card).",
          en: "2) Decision picks ONE branch: [subscription] goes left to FORK (whereas [single order] goes right to Charge Card)." },
        { active: ["fork", "seats_sub", "bonus"], tokens: [{ e: "b4" }, { e: "b5" }],
          ar: "3) FORK (شريط التوازي الأفقي): التوكن يتضاعف لتوكنين ينزلون بنفس الوقت: (Assign Seats ← Debit Account) || (Award Bonus)!",
          en: "3) FORK bar: clones 1 token into 2 concurrent downward flows: (Assign Seats → Debit Account) || (Award Bonus)!" },
        { active: ["debit", "bonus", "join"], tokens: [{ e: "b7" }, { e: "b8" }],
          ar: "4) JOIN ينتظر التوكنين يخلصون مع بعض (Award Bonus ينتظر Debit Account)، ثم يدمجهم لتوكن واحد ينزل لـ Merge (◇)!",
          en: "4) JOIN waits until BOTH parallel branches finish, then merges them into 1 token heading to Merge (◇)!" },
        { active: ["merge", "mail", "fin"], tokens: [{ e: "b12" }],
          ar: "5) Merge يمرر التوكن لأسفل إلى Mail Package ثم النهاية ◉.",
          en: "5) Merge passes control down to Mail Package and Activity Final ◉." }
      ]
    },
    order: {
      lanes: [
        { x: 10, w: 170, label: "Customer" },
        { x: 180, w: 175, label: "Sales" },
        { x: 355, w: 175, label: "Accounting" },
        { x: 530, w: 180, label: "Warehouse" }
      ],
      nodes: [
        { id: "place", kind: "act", label: "Place Order", x: 95, y: 88, w: 112, h: 36 },
        { id: "obj1", kind: "obj", label: ":NewOrder", x: 95, y: 150, w: 96, h: 30 },
        { id: "verify", kind: "act", label: "Verify Order", x: 267, y: 150, w: 114, h: 36 },
        { id: "fork", kind: "bar", label: "FORK", x: 267, y: 214, h: 10, horiz: true, w: 110 },
        { id: "inv", kind: "obj", label: ":Invoice", x: 442, y: 150, w: 88, h: 30 },
        { id: "pay", kind: "act", label: "Process Pay", x: 442, y: 214, w: 118, h: 36 },
        { id: "pack", kind: "act", label: "Pack & Ship", x: 620, y: 214, w: 118, h: 36 },
        { id: "join", kind: "bar", label: "JOIN", x: 442, y: 294, h: 10, horiz: true, w: 150 },
        { id: "close", kind: "act", label: "Close Order", x: 267, y: 294, w: 112, h: 36 }
      ],
      edges: [
        { id: "o0", d: "M 95 106 L 95 135" },
        { id: "o1", d: "M 143 150 L 210 150" },
        { id: "o2", d: "M 267 168 L 267 209" },
        { id: "o3", d: "M 322 209 L 398 150" },
        { id: "o4", d: "M 267 219 L 267 254 L 620 254 L 620 232" },
        { id: "o5", d: "M 442 165 L 442 196" },
        { id: "o6", d: "M 442 232 L 442 289" },
        { id: "o7", d: "M 620 232 L 486 289" },
        { id: "o8", d: "M 367 294 L 323 294" }
      ],
      frames: [
        { active: ["place", "obj1"], tokens: [{ e: "o0" }],
          ar: "1) مسار Customer: العميل ينفذ Place Order وينتج كائن Object Flow اسمه :NewOrder.",
          en: "1) Customer lane: executes Place Order, producing Object Flow :NewOrder." },
        { active: ["verify"], tokens: [{ e: "o1" }],
          ar: "2) مسار Sales: المبيعات تستلم :NewOrder وتنفذ Verify Order.",
          en: "2) Sales lane: receives :NewOrder and executes Verify Order." },
        { active: ["fork", "inv", "pay", "pack"], tokens: [{ e: "o3" }, { e: "o4" }],
          ar: "3) FORK متوازي: Accounting يرسل :Invoice ويعالج الدفع بالتوازي مع Warehouse اللي يجهز ويشحن الطلب!",
          en: "3) Parallel FORK: Accounting sends :Invoice & runs Process Pay while Warehouse executes Pack & Ship!" },
        { active: ["join", "close"], tokens: [{ e: "o6" }, { e: "o7" }],
          ar: "4) JOIN: يلتقي الدفع والشحن مع بعض، وبعد ما يكتملون الاثنين يقفل Sales الطلب بـ Close Order!",
          en: "4) JOIN: Payment and Shipping synchronize; once BOTH complete, Sales executes Close Order!" }
      ]
    },
    course: {
      lanes: [
        { x: 30, w: 320, label: "Student" },
        { x: 350, w: 340, label: "CourseSection" }
      ],
      nodes: [
        { id: "req", kind: "act", label: "Receive Reg Request", x: 190, y: 94, w: 168, h: 38 },
        { id: "full", kind: "act", label: "Verify Not Full", x: 520, y: 94, w: 146, h: 38 },
        { id: "pre", kind: "act", label: "Check Prerequisites", x: 190, y: 194, w: 168, h: 38 },
        { id: "perm", kind: "act", label: "Check Permission", x: 190, y: 286, w: 168, h: 38 },
        { id: "comp", kind: "act", label: "Complete Registration", x: 520, y: 240, w: 176, h: 40 }
      ],
      edges: [
        { id: "r0", d: "M 274 94 L 447 94" },
        { id: "r1", d: "M 520 113 L 274 194", lbl: "[ok]", lx: 406, ly: 146 },
        { id: "r2", d: "M 274 194 L 432 232", lbl: "[ok]", lx: 354, ly: 204 },
        { id: "r3", d: "M 190 213 L 190 267", lbl: "[not ok]", lx: 226, ly: 242 },
        { id: "r4", d: "M 274 286 L 432 248", lbl: "[ok]", lx: 354, ly: 276 }
      ],
      frames: [
        { active: ["req", "full"], tokens: [{ e: "r0" }],
          ar: "1) استلام طلب التسجيل ثم مسار CourseSection يتأكد إن الشعبة مو مليانة (Verify Not Full).",
          en: "1) Receive registration request → CourseSection checks Verify Not Full." },
        { active: ["pre"], tokens: [{ e: "r1" }],
          ar: "2) إذا الشعبة متاحة [ok]، مسار Student يفحص المتطلبات السابقة (Check Prerequisites).",
          en: "2) If [ok], Student lane runs Check Prerequisites." },
        { active: ["perm"], tokens: [{ e: "r3" }],
          ar: "3) لو المتطلب ناقص [not ok]، يفحص الإذن الخاص (Check Permission).",
          en: "3) If prerequisites [not ok], checks Special Permission." },
        { active: ["comp"], tokens: [{ e: "r4" }],
          ar: "4) إذا الإذن مقبول [ok]، مسار CourseSection يكمل التسجيل (Complete Registration)!",
          en: "4) If permission [ok], CourseSection completes registration!" }
      ]
    }
  };

  const DIY_DRILLS = [
    {
      wf: "boxoffice",
      qAr: "في مخطط شباك التذاكر (مسار [subscription]): إذا خلص Award Bonus ووصل لـ JOIN بينما Debit Account لسه شغال، وش يصير؟",
      qEn: "In Box Office ([subscription] path): if Award Bonus reaches JOIN while Debit Account is still running, what happens?",
      opts: [
        { k: "wait", ar: "ينتظر عند JOIN لين يخلص Debit Account", en: "Waits at JOIN until Debit Account finishes" },
        { k: "go", ar: "يكمل على طول إلى Mail Package", en: "Proceeds immediately to Mail Package" }
      ],
      ans: "wait"
    },
    {
      wf: "order",
      qAr: "في مخطط الطلبات بـ Swimlanes: ليش استخدمنا FORK بعد Verify Order بدل Branch (◇)؟",
      qEn: "In Order Swimlanes: why use FORK after Verify Order instead of a Branch diamond (◇)?",
      opts: [
        { k: "par", ar: "عشان الشحن (Warehouse) والفوترة (Accounting) يشتغلون بالتوازي معا", en: "So Warehouse shipping and Accounting billing run concurrently" },
        { k: "one", ar: "عشان نختار إما الشحن أو الفوترة فقط", en: "To choose either shipping OR billing exclusively" }
      ],
      ans: "par"
    },
    {
      wf: "course",
      qAr: "في مخطط تسجيل المقرر: مين المسار (Swimlane) المسؤول عن Verify Not Full و Complete Registration؟",
      qEn: "In Course Registration: which Swimlane owns Verify Not Full and Complete Registration?",
      opts: [
        { k: "cs", ar: "CourseSection", en: "CourseSection" },
        { k: "st", ar: "Student", en: "Student" }
      ],
      ans: "cs"
    }
  ];

  let act = { wfKey: "boxoffice", mode: "demo", step: 0, playing: false, timer: null, raf: null, diyIdx: 0 };

  function stopActPlay() {
    act.playing = false;
    if (act.timer) { clearTimeout(act.timer); act.timer = null; }
    const pb = document.getElementById("act-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">▶ تشغيل</span><span class="en-only">▶ Play</span>';
  }

  function renderAct(animate) {
    const wf = WORKFLOWS[act.wfKey];
    const p = pal();
    const svg = document.getElementById("act-svg");
    const log = document.getElementById("act-log");
    const diyBar = document.getElementById("act-diy-bar");
    const demoCtrls = document.getElementById("act-demo-ctrls");
    const uxBanner = document.getElementById("act-ux-banner");
    if (!svg) return;
    if (act.raf) { cancelAnimationFrame(act.raf); act.raf = null; }

    if (demoCtrls) demoCtrls.hidden = act.mode !== "demo";
    if (diyBar) diyBar.hidden = act.mode !== "diy";
    if (uxBanner) {
      uxBanner.textContent = act.mode === "demo"
        ? T("كيف تستخدم المحاكي: اختر سير عمل من الأعلى ثم اضغط «الخطوة التالية» أو «▶ تشغيل» لمشاهدة انقسام التوكنات عند Fork وانتظارها عند Join.", "How to use: Pick a workflow above, then click 'Next Step' or '▶ Play' to watch tokens split at Fork and synchronize at Join.")
        : T("وضع التدريب (جرّب بيدك): افحص مخطط الأنشطة فوق ثم اختر الإجابة الصح على سؤال التزامن أو المسار من الأزرار تحت الرسمة.", "DIY Mode: Inspect the activity diagram above, then answer the synchronization / swimlane question using the buttons below.");
    }

    const curFrame = (act.mode === "demo" && act.step > 0) ? wf.frames[act.step - 1] : null;
    const activeSet = new Set(curFrame ? curFrame.active : []);

    svg.setAttribute("viewBox", `0 0 720 ${wf.vbH || 350}`);
    let s = `<defs>
      <marker id="ac-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.muted}"/></marker>
    </defs>`;

    // Swimlanes background
    if (wf.lanes) {
      wf.lanes.forEach(l => {
        s += `<rect x="${l.x}" y="12" width="${l.w}" height="326" fill="${p.card}" fill-opacity="0.35" stroke="${p.border}" stroke-width="1.4" stroke-dasharray="6 4"/>`;
        s += `<rect x="${l.x}" y="12" width="${l.w}" height="32" fill="${p.sheet}" stroke="${p.border}" stroke-width="1.4"/>`;
        s += `<text x="${l.x + l.w / 2}" y="33" text-anchor="middle" fill="${p.cobalt}" font-family="ui-monospace, monospace" font-size="11.5" font-weight="800">${l.label}</text>`;
      });
    }

    // Edges
    wf.edges.forEach(e => {
      s += `<path id="ac-e-${e.id}" d="${e.d}" fill="none" stroke="${p.muted}" stroke-width="1.8" marker-end="url(#ac-arr)"/>`;
      if (e.lbl) {
        s += `<text x="${e.lx}" y="${e.ly}" text-anchor="middle" fill="${p.amber}" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700">${e.lbl}</text>`;
      }
    });

    // Nodes
    wf.nodes.forEach(n => {
      const isAct = activeSet.has(n.id);
      if (n.kind === "init") {
        s += `<circle cx="${n.x}" cy="${n.y}" r="10" fill="${isAct ? p.cobalt : p.ink}"/>`;
      } else if (n.kind === "final") {
        s += `<circle cx="${n.x}" cy="${n.y}" r="12" fill="none" stroke="${isAct ? p.emerald : p.ink}" stroke-width="2.2"/>`;
        s += `<circle cx="${n.x}" cy="${n.y}" r="6.5" fill="${isAct ? p.emerald : p.ink}"/>`;
      } else if (n.kind === "bar") {
        if (n.horiz) {
          s += `<rect x="${n.x - n.w / 2}" y="${n.y - 4}" width="${n.w}" height="8" rx="2" fill="${isAct ? p.vermilion : p.ink}"/>`;
          s += `<text x="${n.x}" y="${n.y - 9}" text-anchor="middle" fill="${p.vermilion}" font-family="ui-monospace, monospace" font-size="9.5" font-weight="800">${n.label}</text>`;
        } else {
          s += `<rect x="${n.x - 4}" y="${n.y - n.h / 2}" width="8" height="${n.h}" rx="2" fill="${isAct ? p.vermilion : p.ink}"/>`;
          s += `<text x="${n.x}" y="${n.y - n.h / 2 - 7}" text-anchor="middle" fill="${p.vermilion}" font-family="ui-monospace, monospace" font-size="9.5" font-weight="800">${n.label}</text>`;
        }
      } else if (n.kind === "diamond") {
        s += `<polygon points="${n.x},${n.y - 16} ${n.x + 16},${n.y} ${n.x},${n.y + 16} ${n.x - 16},${n.y}" fill="${isAct ? p.amber : p.sheet}" fill-opacity="${isAct ? 0.3 : 1}" stroke="${isAct ? p.amber : p.border}" stroke-width="2"/>`;
      } else if (n.kind === "obj") {
        s += `<rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" fill="${isAct ? p.emerald : p.sheet}" fill-opacity="${isAct ? 0.22 : 1}" stroke="${p.emerald}" stroke-width="${isAct ? 2.4 : 1.5}"/>`;
        s += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${p.emerald}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">${n.label}</text>`;
      } else {
        s += `<rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="12" fill="${isAct ? p.cobalt : p.sheet}" fill-opacity="${isAct ? 0.25 : 1}" stroke="${isAct ? p.cobalt : p.border}" stroke-width="${isAct ? 2.6 : 1.7}"/>`;
        s += `<text x="${n.x}" y="${n.y + 4}" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="10.5" font-weight="700">${n.label}</text>`;
      }
    });

    // Token placeholders (up to 2 concurrent tokens)
    s += `<circle id="ac-tok-0" cx="0" cy="0" r="7" fill="${p.amber}" stroke="${p.inset}" stroke-width="2" visibility="hidden"/>`;
    s += `<circle id="ac-tok-1" cx="0" cy="0" r="7" fill="${p.amber}" stroke="${p.inset}" stroke-width="2" visibility="hidden"/>`;
    svg.innerHTML = s;

    // Animate concurrent tokens
    if (animate && curFrame && curFrame.tokens.length) {
      const pairs = curFrame.tokens.map((t, idx) => ({
        path: document.getElementById(`ac-e-${t.e}`),
        dot: document.getElementById(`ac-tok-${idx}`)
      })).filter(x => x.path && x.dot);
      pairs.forEach(x => x.dot.setAttribute("visibility", "visible"));
      const t0 = performance.now();
      const dur = 560;
      const ease = u => 1 - Math.pow(1 - u, 3);
      const tick = now => {
        const raw = Math.min(1, (now - t0) / dur);
        const prog = ease(raw);
        pairs.forEach(x => {
          const pt = x.path.getPointAtLength(x.path.getTotalLength() * prog);
          x.dot.setAttribute("cx", pt.x.toFixed(1));
          x.dot.setAttribute("cy", pt.y.toFixed(1));
        });
        if (raw < 1) act.raf = requestAnimationFrame(tick);
        else act.raf = null;
      };
      act.raf = requestAnimationFrame(tick);
    }

    if (act.mode === "diy") {
      const d = DIY_DRILLS[act.diyIdx];
      diyBar.innerHTML = `<div style="width:100%; font-weight:700; color:var(--amber-ink);">${T(d.qAr, d.qEn)}</div>` +
        d.opts.map(o => `<button type="button" class="btn" data-diy-ans="${o.k}">${T(o.ar, o.en)}</button>`).join("");
      diyBar.querySelectorAll("[data-diy-ans]").forEach(btn => {
        btn.addEventListener("click", () => {
          const ok = btn.getAttribute("data-diy-ans") === d.ans;
          log.innerHTML = ok
            ? `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${T("صح عليك! فهمت التزامن والمسارات 100%. اضغط 🎲 لتحدي ثاني.", "Spot on! You mastered synchronization & swimlanes. Click 🎲 for another.")}</span>`
            : `<span style="color:var(--vermilion-ink); font-weight:700;">✗ ${T("تذكّر: Join ينتظر كل المسارات المتوازية، و Fork يشغلها معا بنفس الوقت.", "Remember: Join waits for ALL parallel threads, and Fork runs them concurrently.")}</span>`;
        });
      });
      log.textContent = T("اختر الإجابة الصح من الأزرار فوق.", "Choose the correct answer from the buttons above.");
    } else if (act.step === 0) {
      log.textContent = T("اضغط «الخطوة التالية» أو «▶ تشغيل» عشان تشوف التوكنات تنقسم عند Fork وتنتظر عند Join.", "Click 'Next Step' or '▶ Play' to watch tokens split at Fork and synchronize at Join.");
    } else {
      log.innerHTML = T(curFrame.ar, curFrame.en);
    }
  }

  function stepActAuto() {
    if (!act.playing) return;
    const wf = WORKFLOWS[act.wfKey];
    if (act.step >= wf.frames.length) { stopActPlay(); return; }
    act.step++;
    renderAct(true);
    act.timer = setTimeout(act.step < wf.frames.length ? stepActAuto : stopActPlay, 1300);
  }

  document.querySelectorAll("[data-act-wf]").forEach(btn => {
    btn.addEventListener("click", () => {
      stopActPlay();
      act.wfKey = btn.getAttribute("data-act-wf");
      act.step = 0;
      document.querySelectorAll("[data-act-wf]").forEach(b => b.classList.toggle("btn-primary", b === btn));
      renderAct(false);
    });
  });
  document.getElementById("act-mode-demo")?.addEventListener("click", () => {
    stopActPlay(); act.mode = "demo"; act.step = 0;
    document.getElementById("act-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("act-mode-diy").setAttribute("aria-pressed", "false");
    renderAct(false);
  });
  document.getElementById("act-mode-diy")?.addEventListener("click", () => {
    stopActPlay(); act.mode = "diy";
    act.wfKey = DIY_DRILLS[act.diyIdx].wf;
    document.querySelectorAll("[data-act-wf]").forEach(b => b.classList.toggle("btn-primary", b.getAttribute("data-act-wf") === act.wfKey));
    document.getElementById("act-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("act-mode-demo").setAttribute("aria-pressed", "false");
    renderAct(false);
  });
  document.getElementById("act-step-btn")?.addEventListener("click", () => {
    stopActPlay();
    const wf = WORKFLOWS[act.wfKey];
    act.step = (act.step + 1) % (wf.frames.length + 1);
    renderAct(true);
  });
  document.getElementById("act-play-btn")?.addEventListener("click", () => {
    if (act.playing) { stopActPlay(); return; }
    const wf = WORKFLOWS[act.wfKey];
    if (act.step >= wf.frames.length) { act.step = 0; renderAct(false); }
    act.playing = true;
    const pb = document.getElementById("act-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">⏸ إيقاف</span><span class="en-only">⏸ Pause</span>';
    stepActAuto();
  });
  document.getElementById("act-reset-btn")?.addEventListener("click", () => { stopActPlay(); act.step = 0; renderAct(false); });
  document.getElementById("act-rand-btn")?.addEventListener("click", () => {
    stopActPlay();
    act.diyIdx = (act.diyIdx + 1) % DIY_DRILLS.length;
    act.mode = "diy";
    act.wfKey = DIY_DRILLS[act.diyIdx].wf;
    document.querySelectorAll("[data-act-wf]").forEach(b => b.classList.toggle("btn-primary", b.getAttribute("data-act-wf") === act.wfKey));
    document.getElementById("act-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("act-mode-demo").setAttribute("aria-pressed", "false");
    renderAct(false);
  });

  /* ========================================================================
     LAB 2: FORK-VS-BRANCH & SWIMLANE PARTITIONER (.exam-paper)
     ======================================================================== */
  const PART_BANK = [
    { ar: "تغليف الطلب وإرسال الفاتورة يعملان بنفس اللحظة بالتوازي", en: "Packing items and sending invoice execute simultaneously", ans: "Fork/Join" },
    { ar: "إما [single order] أو [subscription] — مسار واحد فقط ينفذ", en: "Either [single order] OR [subscription] — only 1 path runs", ans: "Branch/Merge" },
    { ar: "تمرير مستند :Invoice من قسم المحاسبة إلى العميل", en: "Passing an :Invoice document between activities", ans: "Object Flow" },
    { ar: "النشاط Authorise Payment في مخطط الطلبات المدمج (S20)", en: "Activity 'Authorise Payment' in Combined Order diagram (S20)", ans: "Lane: Finance" },
    { ar: "النشاط Reorder item و Receive Supply في مخطط (S20)", en: "Activities 'Reorder item' & 'Receive Supply' (S20)", ans: "Lane: Stock Manager" },
    { ar: "النشاط Dispatch Order و Cancel Order في مخطط (S20)", en: "Activities 'Dispatch Order' & 'Cancel Order' (S20)", ans: "Lane: Order Processing" }
  ];

  let prt = { mode: "demo", items: PART_BANK.slice(0, 5), revealed: false };

  function shufflePrt() {
    const copy = PART_BANK.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    prt.items = copy.slice(0, 5);
    prt.revealed = false;
    renderPrt();
  }

  function renderPrt() {
    const paper = document.getElementById("prt-paper");
    const log = document.getElementById("prt-log");
    const diyCtrls = document.getElementById("prt-diy-ctrls");
    if (!paper) return;
    diyCtrls.hidden = prt.mode !== "diy";

    let html = `<div class="exam-paper-head">
      <span>${T("ورقة اختيار الرمز والمسار (Fork/Branch & Swimlanes)", "Fork/Branch & Swimlane Partitioner Sheet")}</span>
      <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--cobalt-ink);">CH 14 · SLIDES 14–21</span>
    </div>`;

    const choices = ["Fork/Join", "Branch/Merge", "Object Flow", "Lane: Finance", "Lane: Stock Manager", "Lane: Order Processing"];
    prt.items.forEach((it, idx) => {
      if (prt.mode === "demo" || prt.revealed) {
        html += `<div class="part-row">
          <div>${T(it.ar, it.en)}</div>
          <div style="font-family:var(--font-mono); font-weight:800; color:var(--cobalt-ink); direction:ltr;">${it.ans}</div>
        </div>`;
      } else {
        html += `<div class="part-row">
          <div>${T(it.ar, it.en)}</div>
          <select id="prt-sel-${idx}" aria-label="Select symbol or swimlane ${idx + 1}">
            <option value="">${T("-- اختر --", "-- Select --")}</option>
            ${choices.map(c => `<option value="${c}">${c}</option>`).join("")}
          </select>
        </div>`;
      }
    });
    paper.innerHTML = html;

    if (log) {
      log.textContent = prt.mode === "demo"
        ? T("بدّل إلى «جرّب بيدك» عشان تختبر قدرتك على التمييز بين Fork و Branch وتوزيع Swimlanes!", "Switch to 'Run Yourself' to test your Fork/Branch and Swimlane partitioning skills!")
        : T("اختر الرمز أو الـ Swimlane الصح لكل سطر ثم اضغط تحقق.", "Pick the exact UML symbol or Swimlane for each row, then click Check.");
    }
  }

  document.getElementById("prt-mode-demo")?.addEventListener("click", () => {
    prt.mode = "demo"; prt.revealed = false;
    document.getElementById("prt-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("prt-mode-diy").setAttribute("aria-pressed", "false");
    renderPrt();
  });
  document.getElementById("prt-mode-diy")?.addEventListener("click", () => {
    prt.mode = "diy"; prt.revealed = false;
    document.getElementById("prt-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("prt-mode-demo").setAttribute("aria-pressed", "false");
    renderPrt();
  });
  document.getElementById("prt-rand-btn")?.addEventListener("click", shufflePrt);
  document.getElementById("prt-reveal-btn")?.addEventListener("click", () => { prt.revealed = true; renderPrt(); });
  document.getElementById("prt-check-btn")?.addEventListener("click", () => {
    let score = 0;
    prt.items.forEach((it, idx) => {
      const sel = document.getElementById(`prt-sel-${idx}`);
      if (!sel) return;
      const ok = sel.value === it.ans;
      sel.classList.toggle("is-ok", ok);
      sel.classList.toggle("is-bad", !ok);
      if (ok) score++;
    });
    const log = document.getElementById("prt-log");
    if (log) {
      log.innerHTML = score === prt.items.length
        ? `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${score}/${prt.items.length} — ${T("ممتاز! كل اختياراتك صح 100%.", "Perfect! 100% correct partitioning.")}</span>`
        : `<span style="color:var(--vermilion-ink); font-weight:700;">${score}/${prt.items.length} — ${T("راجع القوائم الحمراء أو اضغط «اكشف الورقة».", "Review the red items or click Reveal Sheet.")}</span>`;
    }
  });

  window.addEventListener("se:lang", () => { renderAct(false); renderPrt(); });
  window.addEventListener("se:theme", () => { renderAct(false); });

  renderAct(false);
  renderPrt();

  if (window.SE_UML_STUDIO) {
    window.SE_UML_STUDIO.mount("uml-builder-ch03", {
      mode: "activity",
      scenarios: [
        {
          titleAr: "السيناريو 1 (الخيط الموحد): تدفق حجز RailPass (Decision + Fork/Join)",
          titleEn: "Scenario 1 (Capstone Thread): RailPass Booking Flow",
          scenarioAr: "من أعلى لأسفل: ● Start ↓ Select Trip ↓ معين قرار (◇): إذا [full] → Join Waitlist → ◉، وإذا [available] → FORK (━━━) يشتغل بالتوازي (Charge Fare || Issue QR Pass) ↓ JOIN (━━━) ↓ Send Receipt ↓ ◉ End.",
          scenarioEn: "Top-to-bottom: ● Start ↓ Select Trip ↓ Decision (◇): [full] → Join Waitlist → ◉, [available] → FORK → parallel (Charge Fare || Issue QR Pass) → JOIN → Send Receipt → ◉.",
          referenceModel: {
            nodes: [
              { id: "fa0", type: "initial", label: "Start", x: 350, y: 30 },
              { id: "fa1", type: "action", label: "Select Trip", x: 350, y: 92 },
              { id: "fa2", type: "decision", label: "Avail?", x: 350, y: 162 },
              { id: "fa3", type: "action", label: "Join Waitlist", x: 640, y: 162 },
              { id: "fa4", type: "fork", label: "FORK", x: 350, y: 232 },
              { id: "fa5", type: "action", label: "Charge Fare", x: 205, y: 300 },
              { id: "fa6", type: "action", label: "Issue QR Pass", x: 495, y: 300 },
              { id: "fa7", type: "fork", label: "JOIN", x: 350, y: 368 },
              { id: "fa8", type: "action", label: "Send Receipt", x: 350, y: 424 },
              { id: "fa9", type: "final", label: "End", x: 640, y: 424 }
            ],
            edges: [
              { id: "fe1", from: "fa0", to: "fa1", type: "flow", label: "" },
              { id: "fe2", from: "fa1", to: "fa2", type: "flow", label: "" },
              { id: "fe3", from: "fa2", to: "fa3", type: "flow", label: "[full]" },
              { id: "fe4", from: "fa3", to: "fa9", type: "flow", label: "" },
              { id: "fe5", from: "fa2", to: "fa4", type: "flow", label: "[available]" },
              { id: "fe6", from: "fa4", to: "fa5", type: "flow", label: "" },
              { id: "fe7", from: "fa4", to: "fa6", type: "flow", label: "" },
              { id: "fe8", from: "fa5", to: "fa7", type: "flow", label: "" },
              { id: "fe9", from: "fa6", to: "fa7", type: "flow", label: "" },
              { id: "fe10", from: "fa7", to: "fa8", type: "flow", label: "" },
              { id: "fe11", from: "fa8", to: "fa9", type: "flow", label: "" }
            ]
          }
        },
        {
          titleAr: "السيناريو 2: تنفيذ طلب متوازي (Concurrent Order)",
          titleEn: "Scenario 2: Concurrent Order (Vertical Top-to-Bottom)",
          scenarioAr: "مخطط الأنشطة يمشي دايم من أعلى لأسفل: ● Start ↓ Verify Order ↓ FORK (━━━) ينقسم لمسارين متوازيين (Pack & Ship || Send Invoice) ↓ JOIN (━━━) ↓ Close Order ↓ ◉ End.",
          scenarioEn: "Activity diagrams flow strictly TOP-TO-BOTTOM: ● Start ↓ Verify Order ↓ FORK (━━━) splitting into parallel (Pack & Ship || Send Invoice) ↓ JOIN (━━━) ↓ Close Order ↓ ◉ End.",
          referenceModel: {
            nodes: [
              { id: "a0", type: "initial", label: "Start", x: 410, y: 34 },
              { id: "a1", type: "action", label: "Verify Order", x: 410, y: 102 },
              { id: "a2", type: "fork", label: "FORK", x: 410, y: 172 },
              { id: "a3", type: "action", label: "Pack & Ship", x: 250, y: 244 },
              { id: "a4", type: "action", label: "Send Invoice", x: 570, y: 244 },
              { id: "a5", type: "fork", label: "JOIN", x: 410, y: 316 },
              { id: "a6", type: "action", label: "Close Order", x: 410, y: 386 },
              { id: "a7", type: "final", label: "End", x: 410, y: 454 }
            ],
            edges: [
              { id: "f1", from: "a0", to: "a1", type: "flow", label: "" },
              { id: "f2", from: "a1", to: "a2", type: "flow", label: "[ok]" },
              { id: "f3", from: "a2", to: "a3", type: "flow", label: "" },
              { id: "f4", from: "a2", to: "a4", type: "flow", label: "" },
              { id: "f5", from: "a3", to: "a5", type: "flow", label: "" },
              { id: "f6", from: "a4", to: "a5", type: "flow", label: "" },
              { id: "f7", from: "a5", to: "a6", type: "flow", label: "" },
              { id: "f8", from: "a6", to: "a7", type: "flow", label: "" }
            ]
          }
        }
      ]
    });
  }
})();
