/* ==========================================================================
   CPCS 351 · Chapter 02 Simulators (Object State Modeling)
   1) Live Reactive State Machine Simulator (Book, Traffic, Bank ATM, Customer)
   2) Pen-and-Paper Event/State/Guard/Response Classifier & Class Methods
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
     LAB 1: LIVE REACTIVE STATE MACHINE SIMULATOR (4 SLIDE MODELS)
     ======================================================================== */
  const MODELS = {
    book: {
      titleAr: "كتاب في مكتبة (الشريحة 11)",
      titleEn: "Book in Library System (Slide 11)",
      init: "New",
      states: [
        { id: "New", x: 100, y: 155, w: 100, h: 46 },
        { id: "Available", x: 290, y: 155, w: 120, h: 46 },
        { id: "Reserved", x: 520, y: 78, w: 120, h: 46 },
        { id: "Borrowed", x: 520, y: 232, w: 120, h: 46 }
      ],
      edges: [
        { id: "e1", from: "New", to: "Available", ev: "activate", label: "activate", kind: "normal" },
        { id: "e2", from: "Available", to: "Reserved", ev: "reserve", label: "reserve", kind: "normal" },
        { id: "e3", from: "Reserved", to: "Available", ev: "release", label: "release", kind: "normal" },
        { id: "e4", from: "Available", to: "Borrowed", ev: "borrow", label: "borrow", kind: "normal" },
        { id: "e5", from: "Reserved", to: "Borrowed", ev: "borrow", label: "borrow", kind: "normal" },
        { id: "e6", from: "Borrowed", to: "Available", ev: "return", label: "return", kind: "normal" }
      ],
      autoSeq: ["activate", "reserve", "borrow", "return"]
    },
    traffic: {
      titleAr: "إشارة المرور بالمؤقت (الشريحة 10)",
      titleEn: "Traffic Light with Timeouts (Slide 10)",
      init: "RedLight",
      states: [
        { id: "RedLight", x: 130, y: 155, w: 124, h: 50 },
        { id: "GreenLight", x: 365, y: 76, w: 132, h: 50 },
        { id: "YellowLight", x: 560, y: 215, w: 132, h: 50 }
      ],
      edges: [
        { id: "t1", from: "RedLight", to: "GreenLight", ev: "after(30s)", label: "after(30s)", kind: "normal" },
        { id: "t2", from: "GreenLight", to: "YellowLight", ev: "after(25s)", label: "after(25s)", kind: "normal" },
        { id: "t3", from: "YellowLight", to: "RedLight", ev: "after(5s)", label: "after(5s)", kind: "normal" }
      ],
      autoSeq: ["after(30s)", "after(25s)", "after(5s)"]
    },
    atm: {
      titleAr: "الصراف الآلي + الحالة المركبة (الشريحة 16)",
      titleEn: "Bank ATM + Composite Substates (Slide 16)",
      init: "Off",
      composite: { x: 118, y: 174, w: 468, h: 128, label: "Serving Customer", entry: "entry / readCard", exit: "exit / ejectCard", members: ["Auth", "SelectTx", "Transaction"] },
      states: [
        { id: "Off", x: 102, y: 54, w: 92, h: 42 },
        { id: "SelfTest", label: "Self Test", x: 268, y: 54, w: 108, h: 42 },
        { id: "Idle", x: 432, y: 54, w: 96, h: 42 },
        { id: "OutOfService", label: "Out of Service", x: 604, y: 54, w: 126, h: 42 },
        { id: "Auth", label: "Customer Auth", x: 196, y: 256, w: 126, h: 40 },
        { id: "SelectTx", label: "Selecting Tx", x: 354, y: 256, w: 120, h: 40 },
        { id: "Transaction", label: "Transaction", x: 508, y: 256, w: 118, h: 40 }
      ],
      edges: [
        { id: "a1", from: "Off", to: "SelfTest", ev: "turn on", label: "turn on / startup", kind: "normal", act: "startup()" },
        { id: "a2", from: "SelfTest", to: "Idle", ev: "pass", label: "[pass] (triggerless)", kind: "normal" },
        { id: "a3", from: "SelfTest", to: "OutOfService", ev: "failure", label: "failure", kind: "err" },
        { id: "a4", from: "Idle", to: "Auth", ev: "cardInserted", label: "cardInserted", kind: "normal", enterComp: true },
        { id: "a5", from: "Auth", to: "SelectTx", ev: "authOK", label: "authOK", kind: "normal" },
        { id: "a6", from: "SelectTx", to: "Transaction", ev: "txChosen", label: "txChosen", kind: "normal" },
        { id: "a7", from: "Transaction", to: "Idle", ev: "done", label: "(completion)", kind: "normal", exitComp: true },
        { id: "a8", from: "Auth", to: "Idle", ev: "cancel", label: "cancel", kind: "err", exitComp: true },
        { id: "a9", from: "SelectTx", to: "Idle", ev: "cancel", label: "cancel", kind: "err", exitComp: true },
        { id: "a10", from: "Transaction", to: "OutOfService", ev: "failure", label: "failure", kind: "err", exitComp: true },
        { id: "a11", from: "Idle", to: "Off", ev: "turn off", label: "turn off / shutDown", kind: "err", act: "shutDown()" },
        { id: "a12", from: "OutOfService", to: "Off", ev: "turn off", label: "turn off / shutDown", kind: "err", act: "shutDown()" }
      ],
      autoSeq: ["turn on", "pass", "cardInserted", "authOK", "cancel"]
    },
    cust: {
      titleAr: "عميل عند الصراف الآلي (الشريحة 21)",
      titleEn: "Customer at ATM — PIN Guard & Signals (Slide 21)",
      init: "Authentication",
      states: [
        { id: "Authentication", x: 155, y: 112, w: 184, h: 74, sub: "entry/maskScreen · do/CheckPIN · exit/unmaskScreen" },
        { id: "WithdrawMoney", x: 505, y: 112, w: 162, h: 52 },
        { id: "Rejected", x: 155, y: 256, w: 126, h: 46 },
        { id: "Closed", x: 505, y: 256, w: 126, h: 46 }
      ],
      edges: [
        { id: "c1", from: "Authentication", to: "WithdrawMoney", ev: "PIN correct", label: "when(correct)", kind: "normal", act: "exit/unmaskScreen" },
        { id: "c2", from: "Authentication", to: "Authentication", ev: "PIN wrong (ErrCnt<3)", label: "when(incorrect & Err<Max)/inc", kind: "err", incErr: true },
        { id: "c3", from: "Authentication", to: "Rejected", ev: "PIN wrong (ErrCnt>=3)", label: "when(Err>=Max)^AuthFailed", kind: "err", act: "^Authorization Failed" },
        { id: "c4", from: "WithdrawMoney", to: "WithdrawMoney", ev: "withdraw [<=bal]", label: "withdraw[amt<=bal]/changeAcct", kind: "normal", act: "changeAccount()" },
        { id: "c5", from: "WithdrawMoney", to: "Closed", ev: "close", label: "close", kind: "normal" }
      ],
      autoSeq: ["PIN wrong (ErrCnt<3)", "PIN correct", "withdraw [<=bal]", "close"]
    }
  };

  let sm = {
    modelKey: "book",
    mode: "demo",
    cur: "New",
    errCnt: 0,
    lastEdgeId: null,
    playing: false,
    autoIdx: 0,
    timer: null,
    raf: null,
    diyQ: null
  };

  function stopSmPlay() {
    sm.playing = false;
    if (sm.timer) { clearTimeout(sm.timer); sm.timer = null; }
    const pb = document.getElementById("sm-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">▶ تشغيل تلقائي</span><span class="en-only">▶ Auto-Run</span>';
  }

  function makeDiyQuestion() {
    const m = MODELS[sm.modelKey];
    const edge = m.edges[Math.floor(Math.random() * m.edges.length)];
    sm.cur = edge.from;
    sm.diyQ = edge;
  }

  function edgePathD(sMap, e) {
    const a = sMap[e.from], b = sMap[e.to];
    if (e.from === e.to) {
      // Clean self-loop above state
      const x1 = a.x - 24, y1 = a.y - a.h / 2;
      const x2 = a.x + 24, y2 = a.y - a.h / 2;
      return { d: `M ${x1} ${y1} C ${x1 - 14} ${y1 - 44}, ${x2 + 14} ${y2 - 44}, ${x2} ${y2}`, lx: a.x, ly: y1 - 38 };
    }
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const bend = Math.min(34, Math.max(18, len * 0.12));
    const mx = (a.x + b.x) / 2 + nx * bend;
    const my = (a.y + b.y) / 2 + ny * bend;
    // Clip to box edges
    const clip = (box, tx, ty, pad) => {
      const rx = tx - box.x, ry = ty - box.y;
      const sx = rx !== 0 ? (box.w / 2 + pad) / Math.abs(rx) : Infinity;
      const sy = ry !== 0 ? (box.h / 2 + pad) / Math.abs(ry) : Infinity;
      const t = Math.min(sx, sy, 1);
      return { x: box.x + rx * t, y: box.y + ry * t };
    };
    const p1 = clip(a, mx, my, 2);
    const p2 = clip(b, mx, my, 7);
    const lx = 0.25 * p1.x + 0.5 * mx + 0.25 * p2.x;
    const ly = 0.25 * p1.y + 0.5 * my + 0.25 * p2.y;
    return { d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`, lx, ly };
  }

  function renderSm(animateEdgeId) {
    const m = MODELS[sm.modelKey];
    const p = pal();
    const svg = document.getElementById("sm-svg");
    const meta = document.getElementById("sm-meta");
    const evBar = document.getElementById("sm-events");
    const log = document.getElementById("sm-log");
    const uxBanner = document.getElementById("sm-ux-banner");
    if (!svg || !meta || !evBar) return;
    if (sm.raf) { cancelAnimationFrame(sm.raf); sm.raf = null; }
    if (uxBanner) {
      uxBanner.textContent = sm.mode === "demo"
        ? T("كيف تستخدم المحاكي: اختر نظام من الأعلى ثم اضغط أزرار الأحداث تحت الرسمة (أو «▶ تشغيل تلقائي») لمشاهدة انتقال الحالة.", "How to use: Pick a model above, then click event buttons below (or '▶ Auto-Run') to watch live transitions & entry/exit actions.")
        : T("وضع التدريب (جرّب بيدك): اقرأ الحالة الحالية والحدث، ثم اختر الحالة التالية من الأزرار تحت الرسمة أو اضغط مربعها مباشرة!", "DIY Mode: Read the current state & event, then click the next state button below OR click its rounded box on the diagram!");
    }

    const sMap = {};
    m.states.forEach(s => { sMap[s.id] = s; });

    // Meta pills
    let pills = `<span class="sm-pill"><strong>${T("النموذج:", "Model:")}</strong> ${T(m.titleAr, m.titleEn)}</span>`;
    pills += `<span class="sm-pill" style="border-color:var(--cobalt); color:var(--cobalt-ink);"><strong>${T("الحالة الحالية:", "Current State:")}</strong> ${sm.cur}</span>`;
    if (sm.modelKey === "cust") {
      pills += `<span class="sm-pill" style="border-color:var(--amber);"><strong>ErrCnt:</strong> ${sm.errCnt} / 3</span>`;
    }
    meta.innerHTML = pills;

    // Build SVG
    let html = `<defs>
      <marker id="sm-arr-n" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.muted}"/></marker>
      <marker id="sm-arr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.amber}"/></marker>
      <marker id="sm-arr-e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="${p.vermilion}"/></marker>
    </defs>`;

    // Composite container (Bank ATM)
    if (m.composite) {
      const c = m.composite;
      const inComp = c.members.includes(sm.cur);
      html += `<rect x="${c.x}" y="${c.y}" width="${c.w}" height="${c.h}" rx="10" fill="${p.card}" stroke="${inComp ? p.emerald : p.border}" stroke-width="${inComp ? 2.4 : 1.6}"/>`;
      html += `<text x="${c.x + 14}" y="${c.y + 19}" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="11.5" font-weight="800">${c.label}</text>`;
      html += `<line x1="${c.x}" y1="${c.y + 26}" x2="${c.x + c.w}" y2="${c.y + 26}" stroke="${p.border}" stroke-width="1"/>`;
      html += `<text x="${c.x + 14}" y="${c.y + 42}" fill="${p.emerald}" font-family="ui-monospace, monospace" font-size="10">${c.entry}  |  ${c.exit}</text>`;
      html += `<line x1="${c.x}" y1="${c.y + 50}" x2="${c.x + c.w}" y2="${c.y + 50}" stroke="${p.border}" stroke-width="1" stroke-dasharray="4 3"/>`;
    }

    // Start marker ●
    const st0 = sMap[m.init];
    html += `<circle cx="${st0.x - st0.w / 2 - 26}" cy="${st0.y}" r="8" fill="${p.ink}"/>`;
    html += `<line x1="${st0.x - st0.w / 2 - 18}" y1="${st0.y}" x2="${st0.x - st0.w / 2 - 4}" y2="${st0.y}" stroke="${p.ink}" stroke-width="2" marker-end="url(#sm-arr-n)"/>`;

    // Transitions
    m.edges.forEach(e => {
      const geom = edgePathD(sMap, e);
      const isLast = e.id === sm.lastEdgeId;
      const col = isLast ? p.amber : (e.kind === "err" ? p.vermilion : p.muted);
      const mk = isLast ? "url(#sm-arr-a)" : (e.kind === "err" ? "url(#sm-arr-e)" : "url(#sm-arr-n)");
      html += `<path id="sm-edge-${e.id}" d="${geom.d}" fill="none" stroke="${col}" stroke-width="${isLast ? 3 : 1.6}" opacity="${isLast ? 1 : 0.78}" marker-end="${mk}"/>`;
      html += `<rect x="${(geom.lx - 52).toFixed(1)}" y="${(geom.ly - 10).toFixed(1)}" width="104" height="16" rx="3" fill="${p.inset}" opacity="0.9"/>`;
      html += `<text x="${geom.lx.toFixed(1)}" y="${(geom.ly + 2).toFixed(1)}" text-anchor="middle" fill="${isLast ? p.amber : p.ink}" font-family="ui-monospace, monospace" font-size="9" font-weight="700">${e.label}</text>`;
    });

    // State nodes
    m.states.forEach(s => {
      const isCur = s.id === sm.cur;
      const cls = sm.mode === "diy" ? "sm-state-node is-clickable" : "sm-state-node";
      const dash = (sm.mode === "diy" && !isCur) ? ' stroke-dasharray="5 3"' : "";
      html += `<g class="${cls}" data-state="${s.id}">`;
      html += `<rect x="${s.x - s.w / 2}" y="${s.y - s.h / 2}" width="${s.w}" height="${s.h}" rx="12" fill="${isCur ? p.cobalt : p.sheet}" fill-opacity="${isCur ? 0.24 : 1}" stroke="${isCur ? p.cobalt : (sm.mode === "diy" ? p.emerald : p.border)}" stroke-width="${isCur ? 2.8 : (sm.mode === "diy" ? 2.2 : 1.7)}"${dash}/>`;
      html += `<text x="${s.x}" y="${s.sub ? s.y - 10 : s.y + 4}" text-anchor="middle" fill="${p.ink}" font-family="ui-monospace, monospace" font-size="11.5" font-weight="800">${s.label || s.id}</text>`;
      if (s.sub) {
        html += `<text x="${s.x}" y="${s.y + 12}" text-anchor="middle" fill="${p.emerald}" font-family="ui-monospace, monospace" font-size="8.2">${s.sub.slice(0, 32)}</text>`;
        html += `<text x="${s.x}" y="${s.y + 24}" text-anchor="middle" fill="${p.emerald}" font-family="ui-monospace, monospace" font-size="8.2">${s.sub.slice(32)}</text>`;
      }
      html += `</g>`;
    });

    html += `<circle id="sm-token" cx="0" cy="0" r="7" fill="${p.amber}" stroke="${p.inset}" stroke-width="2" visibility="hidden"/>`;
    svg.innerHTML = html;

    // Animate transition token
    if (animateEdgeId) {
      const pathEl = document.getElementById(`sm-edge-${animateEdgeId}`);
      const tok = document.getElementById("sm-token");
      if (pathEl && tok) {
        const len = pathEl.getTotalLength();
        tok.setAttribute("visibility", "visible");
        const t0 = performance.now();
        const dur = 520;
        const ease = u => 1 - Math.pow(1 - u, 3);
        const frame = now => {
          const raw = Math.min(1, (now - t0) / dur);
          const pt = pathEl.getPointAtLength(len * ease(raw));
          tok.setAttribute("cx", pt.x.toFixed(1));
          tok.setAttribute("cy", pt.y.toFixed(1));
          if (raw < 1) sm.raf = requestAnimationFrame(frame);
          else sm.raf = null;
        };
        sm.raf = requestAnimationFrame(frame);
      }
    }

    // Event buttons (Demo) vs Click-State-to-Predict (DIY)
    if (sm.mode === "demo") {
      const outgoing = m.edges.filter(e => e.from === sm.cur);
      if (outgoing.length === 0) {
        evBar.innerHTML = `<span style="color:var(--emerald-ink); font-weight:700;">${T("وصلنا حالة نهائية! اضغط «إعادة» للبدء من جديد.", "Reached terminal state! Click Reset to restart.")}</span>`;
      } else {
        evBar.innerHTML = `<span style="font-weight:700; font-size:0.86rem; align-self:center;">${T("أطلق حدث (Fire Event):", "Fire Event:")}</span>` +
          outgoing.map(e => `<button type="button" class="btn ${e.kind === "err" ? "btn-danger" : "btn-primary"}" data-fire-edge="${e.id}">${e.ev}</button>`).join("");
        evBar.querySelectorAll("[data-fire-edge]").forEach(btn => {
          btn.addEventListener("click", () => {
            stopSmPlay();
            fireEdge(btn.getAttribute("data-fire-edge"));
          });
        });
      }
    } else {
      if (!sm.diyQ) makeDiyQuestion();
      const handleStatePick = (picked) => {
        if (picked === sm.diyQ.to) {
          sm.cur = sm.diyQ.to;
          sm.lastEdgeId = sm.diyQ.id;
          const note = sm.diyQ.exitComp ? T(" (وتنفذ exit / ejectCard لحاله!)", " (and exit / ejectCard fired!)") : "";
          log.innerHTML = `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${T(
            `كفو! الانتقال الصح هو ${sm.diyQ.from} —[${sm.diyQ.ev}]→ ${sm.diyQ.to}${note}. اضغط 🎲 لتحدي جديد.`,
            `Correct! ${sm.diyQ.from} —[${sm.diyQ.ev}]→ ${sm.diyQ.to}${note}. Click 🎲 for another.`
          )}</span>`;
          renderSm(sm.diyQ.id);
        } else {
          log.innerHTML = `<span style="color:var(--vermilion-ink); font-weight:700;">✗ ${T(
            `مو ${picked}! تابع السهم اللي عليه <code>${sm.diyQ.label}</code> من <code>${sm.diyQ.from}</code>.`,
            `Not ${picked}! Follow the arrow labeled <code>${sm.diyQ.label}</code> from <code>${sm.diyQ.from}</code>.`
          )}</span>`;
        }
      };
      evBar.innerHTML = `<div style="width:100%; font-weight:700; color:var(--amber-ink);">${T(
        `تحدي DIY: الكائن الحين في <code>${sm.diyQ.from}</code> ووصله الحدث <code>${sm.diyQ.ev}</code>. وش الحالة التالية؟`,
        `DIY Challenge: Object is in <code>${sm.diyQ.from}</code> and receives <code>${sm.diyQ.ev}</code>. Pick the next state:`
      )}</div>` + m.states.map(s => `<button type="button" class="btn" data-diy-state="${s.id}">${s.label || s.id}</button>`).join("");
      evBar.querySelectorAll("[data-diy-state]").forEach(btn => {
        btn.addEventListener("click", () => handleStatePick(btn.getAttribute("data-diy-state")));
      });
      svg.querySelectorAll(".sm-state-node").forEach(g => {
        g.addEventListener("click", () => handleStatePick(g.getAttribute("data-state")));
      });
    }
  }

  function fireEdge(edgeId) {
    const m = MODELS[sm.modelKey];
    const e = m.edges.find(x => x.id === edgeId);
    if (!e) return;
    if (e.incErr) sm.errCnt = Math.min(3, sm.errCnt + 1);
    sm.cur = e.to;
    sm.lastEdgeId = e.id;
    const log = document.getElementById("sm-log");
    let extras = [];
    if (e.enterComp) extras.push("entry / readCard");
    if (e.exitComp) extras.push("exit / ejectCard");
    if (e.act) extras.push(e.act);
    const extraTxt = extras.length ? ` · <strong>Actions:</strong> <code>${extras.join(" → ")}</code>` : "";
    if (log) {
      log.innerHTML = `<strong>${e.from}</strong> —<code>${e.label}</code>→ <strong>${e.to}</strong>${extraTxt}`;
    }
    renderSm(e.id);
  }

  function stepSmAuto() {
    if (!sm.playing) return;
    const m = MODELS[sm.modelKey];
    if (sm.autoIdx >= m.autoSeq.length) { stopSmPlay(); return; }
    const evName = m.autoSeq[sm.autoIdx];
    const edge = m.edges.find(e => e.from === sm.cur && e.ev === evName);
    if (!edge) { stopSmPlay(); return; }
    sm.autoIdx++;
    fireEdge(edge.id);
    sm.timer = setTimeout(sm.autoIdx < m.autoSeq.length ? stepSmAuto : stopSmPlay, 1200);
  }

  function resetSm() {
    stopSmPlay();
    const m = MODELS[sm.modelKey];
    sm.cur = m.init;
    sm.errCnt = 0;
    sm.lastEdgeId = null;
    sm.autoIdx = 0;
    sm.diyQ = null;
    const log = document.getElementById("sm-log");
    if (log) log.textContent = T("اختر حدث من الأزرار تحت عشان تشوف الانتقال الحي.", "Click any event button above to fire a live state transition.");
    renderSm(null);
  }

  document.querySelectorAll("[data-sm-model]").forEach(btn => {
    btn.addEventListener("click", () => {
      sm.modelKey = btn.getAttribute("data-sm-model");
      document.querySelectorAll("[data-sm-model]").forEach(b => b.classList.toggle("btn-primary", b === btn));
      resetSm();
    });
  });
  document.getElementById("sm-mode-demo")?.addEventListener("click", () => {
    sm.mode = "demo";
    document.getElementById("sm-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("sm-mode-diy").setAttribute("aria-pressed", "false");
    resetSm();
  });
  document.getElementById("sm-mode-diy")?.addEventListener("click", () => {
    stopSmPlay();
    sm.mode = "diy";
    document.getElementById("sm-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("sm-mode-demo").setAttribute("aria-pressed", "false");
    makeDiyQuestion();
    renderSm(null);
  });
  document.getElementById("sm-play-btn")?.addEventListener("click", () => {
    if (sm.playing) { stopSmPlay(); return; }
    if (sm.mode !== "demo") {
      sm.mode = "demo";
      document.getElementById("sm-mode-demo").setAttribute("aria-pressed", "true");
      document.getElementById("sm-mode-diy").setAttribute("aria-pressed", "false");
    }
    resetSm();
    sm.playing = true;
    const pb = document.getElementById("sm-play-btn");
    if (pb) pb.innerHTML = '<span class="ar-only">⏸ إيقاف</span><span class="en-only">⏸ Pause</span>';
    stepSmAuto();
  });
  document.getElementById("sm-reset-btn")?.addEventListener("click", resetSm);
  document.getElementById("sm-rand-btn")?.addEventListener("click", () => {
    stopSmPlay();
    const keys = Object.keys(MODELS);
    sm.modelKey = keys[Math.floor(Math.random() * keys.length)];
    document.querySelectorAll("[data-sm-model]").forEach(b => b.classList.toggle("btn-primary", b.getAttribute("data-sm-model") === sm.modelKey));
    sm.mode = "diy";
    document.getElementById("sm-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("sm-mode-demo").setAttribute("aria-pressed", "false");
    makeDiyQuestion();
    renderSm(null);
  });

  /* ========================================================================
     LAB 2: EVENT / STATE / GUARD / RESPONSE CLASSIFIER (SLIDES 18-19)
     ======================================================================== */
  const CLS_BANK = [
    { ar: "تم تقديم طلب إلكتروني جديد (An online application submitted)", en: "An online application is submitted", ans: "Event", method: "submitApplication()" },
    { ar: "مثبت السرعة يعمل بوضع مفعل / معطل (Activated / Deactivated mode)", en: "Cruise control operates in activated / deactivated modes", ans: "State", method: "—" },
    { ar: "إذا كانت حرارة الغرفة مرتفعة (If room temperature is high)", en: "If room temperature is high (before turning on AC)", ans: "Guard", method: "—" },
    { ar: "اضغط الذراع للأسفل لضبط سرعة التثبيت (Push lever down to set speed)", en: "Push the lever down to set the cruising speed", ans: "Response", method: "setDesiredSpeed()" },
    { ar: "العميل أدخل بطاقة الصراف في القارئ (cardInserted)", en: "Customer inserts banking card into card reader", ans: "Event", method: "cardInserted()" },
    { ar: "الكمية المطلوبة أقل أو تساوي الرصيد ([amount <= balance])", en: "Requested amount is less than or equal to balance", ans: "Guard", method: "—" }
  ];

  let cls = { mode: "demo", items: CLS_BANK.slice(0, 5), revealed: false };

  function shuffleItems() {
    const copy = CLS_BANK.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    cls.items = copy.slice(0, 5);
    cls.revealed = false;
    renderCls();
  }

  function renderCls() {
    const paper = document.getElementById("cls-paper");
    const log = document.getElementById("cls-log");
    const diyCtrls = document.getElementById("cls-diy-ctrls");
    if (!paper) return;
    diyCtrls.hidden = cls.mode !== "diy";

    let html = `<div class="exam-paper-head">
      <span>${T("ورقة تصنيف السلوك (E1 / S2 / G1 / R1) + دوال الكلاس", "State Behavior Classification Sheet + Class Methods")}</span>
      <span style="font-family:var(--font-mono); font-size:0.8rem; color:var(--cobalt-ink);">SLIDES 18–19</span>
    </div>`;

    cls.items.forEach((it, idx) => {
      if (cls.mode === "demo" || cls.revealed) {
        html += `<div class="cls-row">
          <div>${T(it.ar, it.en)}</div>
          <div style="font-family:var(--font-mono); font-weight:800; color:var(--cobalt-ink);">${it.ans}</div>
          <div style="font-family:var(--font-mono); font-size:0.82rem; color:var(--emerald-ink); direction:ltr;">${it.method}</div>
        </div>`;
      } else {
        html += `<div class="cls-row">
          <div>${T(it.ar, it.en)}</div>
          <select id="cls-sel-${idx}" aria-label="Classify item ${idx + 1}">
            <option value="">${T("-- اختر التصنيف --", "-- Choose --")}</option>
            <option value="Event">Event (E1)</option>
            <option value="State">State (S2)</option>
            <option value="Guard">Guard (G1)</option>
            <option value="Response">Response (R1)</option>
          </select>
          <div style="font-family:var(--font-mono); font-size:0.8rem; color:var(--ink-muted); direction:ltr;">${T("دالة الكلاس؟", "Class method?")}</div>
        </div>`;
      }
    });
    paper.innerHTML = html;

    if (log) {
      log.textContent = cls.mode === "demo"
        ? T("لاحظ: الأحداث (Events) والأفعال (Responses) تتحول لدوال في Design Class Diagram، أما الحالات والشروط فلا.", "Notice: Events & Responses become methods in the Design Class Diagram, whereas States & Guards do not.")
        : T("صنّف كل عبارة إلى Event أو State أو Guard أو Response ثم اضغط تحقق.", "Classify each statement into Event, State, Guard, or Response, then click Check.");
    }
  }

  document.getElementById("cls-mode-demo")?.addEventListener("click", () => {
    cls.mode = "demo"; cls.revealed = false;
    document.getElementById("cls-mode-demo").setAttribute("aria-pressed", "true");
    document.getElementById("cls-mode-diy").setAttribute("aria-pressed", "false");
    renderCls();
  });
  document.getElementById("cls-mode-diy")?.addEventListener("click", () => {
    cls.mode = "diy"; cls.revealed = false;
    document.getElementById("cls-mode-diy").setAttribute("aria-pressed", "true");
    document.getElementById("cls-mode-demo").setAttribute("aria-pressed", "false");
    renderCls();
  });
  document.getElementById("cls-rand-btn")?.addEventListener("click", shuffleItems);
  document.getElementById("cls-reveal-btn")?.addEventListener("click", () => { cls.revealed = true; renderCls(); });
  document.getElementById("cls-check-btn")?.addEventListener("click", () => {
    let score = 0;
    cls.items.forEach((it, idx) => {
      const sel = document.getElementById(`cls-sel-${idx}`);
      if (!sel) return;
      const ok = sel.value === it.ans;
      sel.classList.toggle("is-ok", ok);
      sel.classList.toggle("is-bad", !ok);
      if (ok) score++;
    });
    const log = document.getElementById("cls-log");
    if (log) {
      log.innerHTML = score === cls.items.length
        ? `<span style="color:var(--emerald-ink); font-weight:700;">✓ ${score}/${cls.items.length} — ${T("بطل! تصنيفك صح 100%.", "Spot on! 100% accurate classification.")}</span>`
        : `<span style="color:var(--vermilion-ink); font-weight:700;">${score}/${cls.items.length} — ${T("راجع القوائم الحمراء أو اضغط «اكشف الورقة».", "Check the red dropdowns or click Reveal Sheet.")}</span>`;
    }
  });

  window.addEventListener("se:lang", () => { renderSm(null); renderCls(); });
  window.addEventListener("se:theme", () => { renderSm(null); });

  resetSm();
  renderCls();

  if (window.SE_UML_STUDIO) {
    window.SE_UML_STUDIO.mount("uml-builder-ch02", {
      mode: "state",
      scenarios: [
        {
          titleAr: "السيناريو 1 (الخيط الموحد): حجز قطار RailPass",
          titleEn: "Scenario 1 (Capstone Thread): RailPass TripBooking Lifecycle",
          scenarioAr: "حجز قطار RailPass يبدأ Pending. لو دفع المسافر والمقعد متاح (pay [avail]) يصير Confirmed → scanGate() → Boarded → arrive() → ◉ End. ولو ألغاه قبل الانطلاق أو انتهى الوقت (after(10m)) ينتقل إلى Cancelled → ◉.",
          scenarioEn: "A RailPass TripBooking starts Pending → pay [avail] → Confirmed → scanGate() → Boarded → arrive() → Final ◉; cancel or after(10m) moves Pending/Confirmed to Cancelled → Final ◉.",
          referenceModel: {
            nodes: [
              { id: "f0", type: "initial", label: "Start", x: 46, y: 112 },
              { id: "f1", type: "state", label: "Pending", x: 175, y: 112 },
              { id: "f2", type: "state", label: "Confirmed", x: 420, y: 112 },
              { id: "f3", type: "state", label: "Boarded", x: 645, y: 112 },
              { id: "f4", type: "state", label: "Cancelled", x: 420, y: 295 },
              { id: "f5", type: "final", label: "End", x: 762, y: 205 }
            ],
            edges: [
              { id: "ft0", from: "f0", to: "f1", type: "transition", label: "new" },
              { id: "ft1", from: "f1", to: "f2", type: "transition", label: "pay [avail]" },
              { id: "ft2", from: "f2", to: "f3", type: "transition", label: "scanGate" },
              { id: "ft3", from: "f3", to: "f5", type: "transition", label: "arrive" },
              { id: "ft4", from: "f1", to: "f4", type: "transition", label: "after(10m)" },
              { id: "ft5", from: "f2", to: "f4", type: "transition", label: "cancel" },
              { id: "ft6", from: "f4", to: "f5", type: "transition", label: "refund" }
            ]
          }
        },
        {
          titleAr: "السيناريو 2: معمل التصنيع LabAccess (Timeout + Eligibility)",
          titleEn: "Scenario 2: LabAccess Equipment Booking (after 15m + certified)",
          scenarioAr: "حجز الطابعة في LabAccess يبدأ Reserved. عند حضور العضو وفحص المشرف لشهادة السلامة (checkIn [certified]) يصير InUse ثم عند الإرجاع returnGear() ينتهي ◉. أما إذا ما حضر بعد 15 دقيقة (after(15m)) يتحول لحاله إلى Released → ◉!",
          scenarioEn: "LabAccess Reservation starts Reserved → checkIn [certified] → InUse → returnGear() → Final ◉. Missing arrival triggers after(15m) → Released → Final ◉!",
          referenceModel: {
            nodes: [
              { id: "p0", type: "initial", label: "Start", x: 64, y: 130 },
              { id: "p1", type: "state", label: "Reserved", x: 205, y: 130 },
              { id: "p2", type: "state", label: "InUse", x: 455, y: 130 },
              { id: "p3", type: "state", label: "Released", x: 455, y: 280 },
              { id: "p4", type: "final", label: "End", x: 705, y: 195 }
            ],
            edges: [
              { id: "pe0", from: "p0", to: "p1", type: "transition", label: "reserve" },
              { id: "pe1", from: "p1", to: "p2", type: "transition", label: "checkIn [certified]" },
              { id: "pe2", from: "p2", to: "p4", type: "transition", label: "returnGear" },
              { id: "pe3", from: "p1", to: "p3", type: "transition", label: "after(15m)" },
              { id: "pe4", from: "p3", to: "p4", type: "transition", label: "notifyFree" }
            ]
          }
        },
        {
          titleAr: "السيناريو 3: كتاب المكتبة (Bidirectional Bezier)",
          titleEn: "Scenario 3: Library Book Lifecycle",
          scenarioAr: "الكتاب يبدأ New → activate → Available. من Available يمكن حجزه (reserve ↔ release مع Reserved) أو استعارته (borrow ↔ return مع Borrowed).",
          scenarioEn: "A Book starts as New, activates to Available, and transitions bidirectionally to Reserved (reserve/release) or Borrowed (borrow/return).",
          referenceModel: {
            nodes: [
              { id: "s0", type: "initial", label: "Start", x: 70, y: 185 },
              { id: "s1", type: "state", label: "New", x: 195, y: 185 },
              { id: "s2", type: "state", label: "Available", x: 400, y: 185 },
              { id: "s3", type: "state", label: "Reserved", x: 650, y: 95 },
              { id: "s4", type: "state", label: "Borrowed", x: 650, y: 275 }
            ],
            edges: [
              { id: "t0", from: "s0", to: "s1", type: "transition", label: "start" },
              { id: "t1", from: "s1", to: "s2", type: "transition", label: "activate" },
              { id: "t2", from: "s2", to: "s3", type: "transition", label: "reserve" },
              { id: "t3", from: "s3", to: "s2", type: "transition", label: "release" },
              { id: "t4", from: "s2", to: "s4", type: "transition", label: "borrow" },
              { id: "t5", from: "s4", to: "s2", type: "transition", label: "return" }
            ]
          }
        }
      ]
    });
  }
})();
