/* ==========================================================================
   CPCS 351 — Chapter 05 Simulator: Pen-and-Paper Black-Box Testing Worksheet
   Tools: 1) EP Number-Line Splitter, 2) BVA Ruler (4n+1 / 6n+1), 3) Decision Table (2^n)
   ========================================================================== */
(function () {
  "use strict";

  const isAr = () => (window.SE_UI ? window.SE_UI.getLang() === "ar" : true);
  const pal = () => (window.SE_UI ? window.SE_UI.getPalette() : {
    bg: "#d9d1c2", sheet: "#e6dfd0", card: "#ded6c5", inset: "#d2c9b7",
    border: "#121418", ink: "#121418", muted: "#454d5c",
    cobalt: "#1d4ed8", vermilion: "#dc2626", emerald: "#15803d", amber: "#d97706"
  });

  /* ==================== PRESETS (FROM SLIDES 22-32) ==================== */
  const EP_PRESETS = [
    {
      nameAr: "تاريخ اليوم (1 إلى 31 — Slide 23)",
      nameEn: "Day of Month (1 to 31 — Slide 23)",
      parts: [
        { label: "≤ 0", valid: false, sample: 0 },
        { label: "1 .. 31", valid: true, sample: 15 },
        { label: "≥ 32", valid: false, sample: 35 }
      ]
    },
    {
      nameAr: "طول اسم المستخدم (6 إلى 10 أحرف — Slide 24)",
      nameEn: "Username Length (6 to 10 chars — Slide 24)",
      parts: [
        { label: "0 .. 5", valid: false, sample: 3 },
        { label: "6 .. 10", valid: true, sample: 8 },
        { label: "≥ 11", valid: false, sample: 13 }
      ]
    },
    {
      nameAr: "العمر (18 إلى 80 ما عدا 60 إلى 65 — Slide 25)",
      nameEn: "Age (18 to 80 EXCEPT 60 to 65 — Slide 25)",
      parts: [
        { label: "≤ 17", valid: false, sample: 12 },
        { label: "18 .. 59", valid: true, sample: 30 },
        { label: "60 .. 65", valid: false, sample: 62 },
        { label: "66 .. 80", valid: true, sample: 72 },
        { label: "≥ 81", valid: false, sample: 85 }
      ]
    }
  ];

  const BVA_PRESETS = [
    { nameAr: "تاريخ اليوم (1 إلى 31 — Slide 27)", nameEn: "Date (1 to 31 — Slide 27)", min: 1, max: 31, step: 1, dec: 0, vars: 1 },
    { nameAr: "اسم المستخدم (6 إلى 10 أحرف — Slide 28)", nameEn: "Username (6 to 10 chars — Slide 28)", min: 6, max: 10, step: 1, dec: 0, vars: 1 },
    { nameAr: "عدد عشري بخانة واحدة (0.2 إلى 0.8 — Slide 29)", nameEn: "Float 1-Decimal (0.2 to 0.8 — Slide 29)", min: 0.2, max: 0.8, step: 0.1, dec: 1, vars: 1 }
  ];

  const DT_PRESETS = [
    {
      nameAr: "تسجيل الدخول بالإيميل وكلمة المرور (Slide 31–32)",
      nameEn: "Email & Password Login (Slide 31–32)",
      conds: ["Email Valid?", "Password Valid?"],
      rules: [
        { vals: ["F", "F"], act: "Error: Enter email" },
        { vals: ["T", "F"], act: "Error: Enter password" },
        { vals: ["F", "T"], act: "Error: Enter email" },
        { vals: ["T", "T"], act: "Login processed" }
      ],
      choices: ["Error: Enter email", "Error: Enter password", "Login processed"]
    },
    {
      nameAr: "خصم الشحن المجاني (عضو VIP + فاتورة ≥ 200)",
      nameEn: "Free Shipping Discount (VIP Member + Order ≥ 200)",
      conds: ["VIP Member?", "Order ≥ 200?"],
      rules: [
        { vals: ["F", "F"], act: "Standard Shipping" },
        { vals: ["T", "F"], act: "Free Shipping" },
        { vals: ["F", "T"], act: "Free Shipping" },
        { vals: ["T", "T"], act: "Free + 10% Off" }
      ],
      choices: ["Standard Shipping", "Free Shipping", "Free + 10% Off"]
    }
  ];

  let tool = "ep";   // "ep" | "bva" | "dt"
  let mode = "demo"; // "demo" | "diy"
  let epIdx = 0;
  let bvaIdx = 0;
  let dtIdx = 0;
  let customEp = null;
  let customBva = null;

  const fmt = (num, dec) => (dec > 0 ? num.toFixed(dec) : String(num));

  function activeEp() { return customEp || EP_PRESETS[epIdx % EP_PRESETS.length]; }
  function activeBva() { return customBva || BVA_PRESETS[bvaIdx % BVA_PRESETS.length]; }
  function activeDt() { return DT_PRESETS[dtIdx % DT_PRESETS.length]; }

  /* ==================== RENDER EP WORKSHEET ==================== */
  function renderEP() {
    const paper = document.getElementById("bb-paper");
    const log = document.getElementById("bb-log");
    const p = pal();
    const ep = activeEp();
    const nParts = ep.parts.length;
    const validCnt = ep.parts.filter(x => x.valid).length;
    const invCnt = nParts - validCnt;

    const W = 740, H = 132;
    const segW = (W - 40) / nParts;
    let svg = `<svg class="interactive-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, monospace">`;
    ep.parts.forEach((pt, i) => {
      const x = 20 + i * segW;
      const col = pt.valid ? p.emerald : p.vermilion;
      const tag = pt.valid ? "VALID" : "INVALID";
      svg += `<rect x="${x + 4}" y="18" width="${segW - 8}" height="74" rx="4" fill="${p.sheet}" stroke="${col}" stroke-width="2"/>`;
      svg += `<text x="${x + segW / 2}" y="38" text-anchor="middle" fill="${col}" font-size="10.5" font-weight="800">${tag}</text>`;
      svg += `<text x="${x + segW / 2}" y="58" text-anchor="middle" fill="${p.ink}" font-size="13" font-weight="700">${pt.label}</text>`;
      svg += `<text x="${x + segW / 2}" y="79" text-anchor="middle" fill="${p.cobalt}" font-size="10.5" font-weight="700">${mode === "demo" ? "Pick: " + pt.sample : "Pick: ?"}</text>`;
    });
    svg += `<text x="${W / 2}" y="116" text-anchor="middle" fill="${p.muted}" font-size="11">Total Partitions = ${nParts} (${validCnt} Valid + ${invCnt} Invalid) → Minimum 1 Test Case per Partition</text>`;
    svg += "</svg>";

    const mathHtml = `
      <div class="bb-math-box">
        <math display="block">
          <msub><mi>T</mi><mtext>EP</mtext></msub><mo>=</mo><msub><mi>P</mi><mtext>valid</mtext></msub><mo>+</mo><msub><mi>P</mi><mtext>invalid</mtext></msub>
          <mo>=</mo><mn>${validCnt}</mn><mo>+</mo><mn>${invCnt}</mn><mo>=</mo><mn>${nParts}</mn><mspace width="0.3em"/><mtext>test cases</mtext>
        </math>
      </div>`;

    let diyHtml = "";
    if (mode === "diy") {
      diyHtml = `
        <div class="bb-diy-grid">
          <div class="bb-diy-cell">
            <label>${isAr() ? "عدد الفئات الصالحة (Valid)" : "Valid Partitions Count"}</label>
            <input type="number" id="ep-in-valid" placeholder="?" />
          </div>
          <div class="bb-diy-cell">
            <label>${isAr() ? "عدد الفئات غير الصالحة (Invalid)" : "Invalid Partitions Count"}</label>
            <input type="number" id="ep-in-inv" placeholder="?" />
          </div>
          <div class="bb-diy-cell">
            <label>${isAr() ? "أقل عدد حالات اختبار (EP)" : "Min EP Test Cases"}</label>
            <input type="number" id="ep-in-tot" placeholder="?" />
          </div>
        </div>
        <div style="margin-top:12px;">
          <button type="button" class="btn btn-primary" id="ep-diy-check">${isAr() ? "تحقق من الحل" : "Check Answer"}</button>
        </div>`;
    }

    paper.innerHTML = `
      <div class="exam-paper-head">
        <span>EP WORKSHEET · ${isAr() ? ep.nameAr : ep.nameEn}</span>
        <span>${nParts} PARTITIONS</span>
      </div>
      ${svg}
      ${mode === "demo" ? mathHtml : diyHtml}
    `;

    if (mode === "diy") {
      paper.querySelector("#ep-diy-check")?.addEventListener("click", () => {
        const v = Number(document.getElementById("ep-in-valid").value);
        const iv = Number(document.getElementById("ep-in-inv").value);
        const tot = Number(document.getElementById("ep-in-tot").value);
        const checks = [
          ["ep-in-valid", v === validCnt],
          ["ep-in-inv", iv === invCnt],
          ["ep-in-tot", tot === nParts]
        ];
        let score = 0;
        checks.forEach(([id, ok]) => {
          const el = document.getElementById(id);
          el.classList.toggle("is-ok", ok);
          el.classList.toggle("is-bad", !ok);
          if (ok) score++;
        });
        log.textContent = score === 3
          ? (isAr() ? `✓ ممتاز! 3/3 — عدد الفئات الصالحة ${validCnt} وغير الصالحة ${invCnt} والمجموع ${nParts} حالات اختبار.` : `✓ Perfect 3/3! ${validCnt} valid + ${invCnt} invalid = ${nParts} EP test cases.`)
          : (isAr() ? `حصلت على ${score}/3 — عدّ الفئات الحمراء والخضراء في خط الأعداد فوق!` : `Got ${score}/3 — count the green (valid) and red (invalid) partitions above!`);
      });
      log.textContent = isAr() ? "احسب عدد الفئات الصالحة وغير الصالحة وأقل عدد حالات اختبار ثم اضغط تحقق." : "Count valid partitions, invalid partitions, and minimum EP test cases, then click Check.";
    } else {
      log.textContent = isAr()
        ? `في EP نختبر كل فئة مرة واحدة بقيمة ممثلة: ${ep.parts.map(pt => pt.sample).join("، ")}.`
        : `In EP we test each partition once using one representative value: ${ep.parts.map(pt => pt.sample).join(", ")}.`;
    }
  }

  /* ==================== RENDER BVA WORKSHEET ==================== */
  function renderBVA() {
    const paper = document.getElementById("bb-paper");
    const log = document.getElementById("bb-log");
    const p = pal();
    const b = activeBva();
    const lowOut = Number((b.min - b.step).toFixed(b.dec));
    const lowIn = Number(b.min.toFixed(b.dec));
    const lowPlus = Number((b.min + b.step).toFixed(b.dec));
    const highMinus = Number((b.max - b.step).toFixed(b.dec));
    const highIn = Number(b.max.toFixed(b.dec));
    const highOut = Number((b.max + b.step).toFixed(b.dec));
    const nom = Number(((b.min + b.max) / 2).toFixed(b.dec));
    const tStd = 4 * b.vars + 1;
    const tRob = 6 * b.vars + 1;

    const W = 740, H = 160;
    const pts = [
      { x: 76, val: fmt(lowOut, b.dec), tag: "min−step", sub: "Invalid", col: p.vermilion },
      { x: 174, val: fmt(lowIn, b.dec), tag: "min", sub: "Valid", col: p.emerald },
      { x: 272, val: fmt(lowPlus, b.dec), tag: "min+step", sub: "Valid", col: p.emerald },
      { x: 370, val: fmt(nom, b.dec), tag: "nominal", sub: "Valid", col: p.cobalt },
      { x: 468, val: fmt(highMinus, b.dec), tag: "max−step", sub: "Valid", col: p.emerald },
      { x: 566, val: fmt(highIn, b.dec), tag: "max", sub: "Valid", col: p.emerald },
      { x: 664, val: fmt(highOut, b.dec), tag: "max+step", sub: "Invalid", col: p.vermilion }
    ];

    let svg = `<svg class="interactive-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, monospace">`;
    svg += `<line x1="40" y1="74" x2="700" y2="74" stroke="${p.border}" stroke-width="3"/>`;
    svg += `<line x1="174" y1="74" x2="566" y2="74" stroke="${p.emerald}" stroke-width="5"/>`;
    svg += `<line x1="125" y1="30" x2="125" y2="116" stroke="${p.vermilion}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    svg += `<line x1="615" y1="30" x2="615" y2="116" stroke="${p.vermilion}" stroke-width="1.6" stroke-dasharray="4 3"/>`;
    svg += `<text x="125" y="22" text-anchor="middle" fill="${p.vermilion}" font-size="10" font-weight="700">Lower Boundary</text>`;
    svg += `<text x="615" y="22" text-anchor="middle" fill="${p.vermilion}" font-size="10" font-weight="700">Upper Boundary</text>`;

    pts.forEach(pt => {
      svg += `<circle cx="${pt.x}" cy="74" r="8.5" fill="${p.sheet}" stroke="${pt.col}" stroke-width="2.8"/>`;
      svg += `<text x="${pt.x}" y="53" text-anchor="middle" fill="${pt.col}" font-size="12" font-weight="800">${mode === "demo" || pt.tag === "nominal" || pt.tag === "min+step" || pt.tag === "max−step" ? pt.val : "?"}</text>`;
      svg += `<text x="${pt.x}" y="100" text-anchor="middle" fill="${p.muted}" font-size="9.2">${pt.tag}</text>`;
      svg += `<text x="${pt.x}" y="114" text-anchor="middle" fill="${pt.col}" font-size="8.2" font-weight="700">${pt.sub}</text>`;
    });
    svg += `<text x="${W / 2}" y="142" text-anchor="middle" fill="${p.ink}" font-size="10.2">Range: [${fmt(b.min, b.dec)}, ${fmt(b.max, b.dec)}]  ·  Step = ${b.step}  ·  n = ${b.vars} variable(s)  ·  7 Robust Points Shown</text>`;
    svg += "</svg>";

    const mathHtml = `
      <div class="bb-math-box">
        <math display="block">
          <mtext>Standard BVA (4n+1 = ${tStd}):</mtext><mspace width="0.5em"/>
          <mo>{</mo><mn>${fmt(lowIn, b.dec)}</mn><mo>,</mo><mn>${fmt(lowPlus, b.dec)}</mn><mo>,</mo><mn>${fmt(nom, b.dec)}</mn><mo>,</mo><mn>${fmt(highMinus, b.dec)}</mn><mo>,</mo><mn>${fmt(highIn, b.dec)}</mn><mo>}</mo>
        </math>
        <math display="block">
          <mtext>Robust BVA (6n+1 = ${tRob}):</mtext><mspace width="0.5em"/>
          <mo>{</mo><mn>${fmt(lowOut, b.dec)}</mn><mo>,</mo><mn>${fmt(lowIn, b.dec)}</mn><mo>,</mo><mn>${fmt(lowPlus, b.dec)}</mn><mo>,</mo><mn>${fmt(nom, b.dec)}</mn><mo>,</mo><mn>${fmt(highMinus, b.dec)}</mn><mo>,</mo><mn>${fmt(highIn, b.dec)}</mn><mo>,</mo><mn>${fmt(highOut, b.dec)}</mn><mo>}</mo>
        </math>
        <div style="margin-top:8px; font-size:0.84rem; color:var(--ink-muted); border-top:1px dashed var(--border); padding-top:6px;">
          ${isAr()
            ? `<strong>ملاحظة اختبارية مهمة:</strong> بعض السلايدات وأسئلة الاختبارات تطلب 4 قيم سريعة فقط حول الحدين: <code>{${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}, ${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}}</code> (أو <code>{min−1, min, max−1, max}</code>). اكتب بوضوح أي قاعدة تستخدم عشان تضمن الدرجة الكاملة.`
            : `<strong>Exam Note:</strong> Some textbooks &amp; practice sets use the 4-value shorthand around the edges: <code>{${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}, ${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}}</code> (or <code>{min−1, min, max−1, max}</code>). Label your chosen convention clearly!`}
        </div>
      </div>`;

    let diyHtml = "";
    if (mode === "diy") {
      diyHtml = `
        <div class="bb-diy-grid">
          <div class="bb-diy-cell"><label>min − step</label><input type="text" id="bva-in-1" placeholder="?" /></div>
          <div class="bb-diy-cell"><label>min (Valid)</label><input type="text" id="bva-in-2" placeholder="?" /></div>
          <div class="bb-diy-cell"><label>max (Valid)</label><input type="text" id="bva-in-3" placeholder="?" /></div>
          <div class="bb-diy-cell"><label>max + step</label><input type="text" id="bva-in-4" placeholder="?" /></div>
        </div>
        <div style="margin-top:12px;">
          <button type="button" class="btn btn-primary" id="bva-diy-check">${isAr() ? "تحقق من الحدود الأربعة" : "Check 4 Boundaries"}</button>
        </div>`;
    }

    paper.innerHTML = `
      <div class="exam-paper-head">
        <span>BVA WORKSHEET · ${isAr() ? b.nameAr : b.nameEn}</span>
        <span>STEP = ${b.step}</span>
      </div>
      ${svg}
      ${mode === "demo" ? mathHtml : diyHtml}
    `;

    if (mode === "diy") {
      paper.querySelector("#bva-diy-check")?.addEventListener("click", () => {
        const expected = [lowOut, lowIn, highIn, highOut];
        let score = 0;
        expected.forEach((exp, idx) => {
          const el = document.getElementById("bva-in-" + (idx + 1));
          const val = Number(el.value.trim());
          const ok = el.value.trim() !== "" && Math.abs(val - exp) < 1e-6;
          el.classList.toggle("is-ok", ok);
          el.classList.toggle("is-bad", !ok);
          if (ok) score++;
        });
        log.textContent = score === 4
          ? (isAr() ? `✓ بطل! 4/4 — القيم الحدية هي ${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}, ${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}.` : `✓ Perfect 4/4! Boundaries: ${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}, ${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}.`)
          : (isAr() ? `جبت ${score}/4 — تذكر الخطوة هنا = ${b.step}!` : `Got ${score}/4 — remember step size = ${b.step}!`);
      });
      log.textContent = isAr() ? `أدخل القيم الأربعة حول الحدين (الخطوة = ${b.step}) ثم اضغط تحقق.` : `Enter the 4 boundary values (step = ${b.step}), then click Check.`;
    } else {
      log.textContent = isAr()
        ? `نختبر طرفي كل حد: الحد السفلي (${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}) والحد العلوي (${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}).`
        : `Test both sides of each boundary: lower (${fmt(lowOut, b.dec)}, ${fmt(lowIn, b.dec)}) and upper (${fmt(highIn, b.dec)}, ${fmt(highOut, b.dec)}).`;
    }
  }

  /* ==================== RENDER DECISION TABLE WORKSHEET ==================== */
  function renderDT() {
    const paper = document.getElementById("bb-paper");
    const log = document.getElementById("bb-log");
    const dt = activeDt();
    const n = dt.conds.length;
    const totalRules = Math.pow(2, n);

    const headCols = dt.rules.map((_, i) => `<th>R${i + 1}</th>`).join("");
    const condRows = dt.conds.map((c, ci) => `
      <tr>
        <td class="dt-lbl">${c}</td>
        ${dt.rules.map(r => `<td class="${r.vals[ci] === "T" ? "dt-t" : "dt-f"}">${r.vals[ci]}</td>`).join("")}
      </tr>
    `).join("");

    const actionCells = dt.rules.map((r, ri) => {
      if (mode === "demo") return `<td><strong>${r.act}</strong></td>`;
      return `<td><select id="dt-sel-${ri}" style="width:100%;"><option value="">?</option>${dt.choices.map(ch => `<option value="${ch}">${ch}</option>`).join("")}</select></td>`;
    }).join("");

    const mathHtml = `
      <div class="bb-math-box">
        <math display="block">
          <mtext>No. of Combinations</mtext><mo>=</mo><msup><mn>2</mn><mi>n</mi></msup>
          <mo>=</mo><msup><mn>2</mn><mn>${n}</mn></msup><mo>=</mo><mn>${totalRules}</mn><mspace width="0.3em"/><mtext>rules</mtext>
        </math>
      </div>`;

    paper.innerHTML = `
      <div class="exam-paper-head">
        <span>DECISION TABLE · ${isAr() ? dt.nameAr : dt.nameEn}</span>
        <span>2^${n} = ${totalRules} RULES</span>
      </div>
      ${mathHtml}
      <div class="table-scroll">
        <table class="swiss-table dt-table">
          <thead><tr><th class="dt-lbl">${isAr() ? "الشروط / الأفعال" : "Conditions / Actions"}</th>${headCols}</tr></thead>
          <tbody>
            ${condRows}
            <tr><td class="dt-lbl">${isAr() ? "النتيجة المتوقعة (Action)" : "Expected Action"}</td>${actionCells}</tr>
          </tbody>
        </table>
      </div>
      ${mode === "diy" ? `<div style="margin-top:12px;"><button type="button" class="btn btn-primary" id="dt-diy-check">${isAr() ? "تحقق من جدول القرارات" : "Check Decision Table"}</button></div>` : ""}
    `;

    if (mode === "diy") {
      paper.querySelector("#dt-diy-check")?.addEventListener("click", () => {
        let score = 0;
        dt.rules.forEach((r, ri) => {
          const sel = document.getElementById("dt-sel-" + ri);
          const ok = sel.value === r.act;
          sel.classList.toggle("is-ok", ok);
          sel.classList.toggle("is-bad", !ok);
          if (ok) score++;
        });
        log.textContent = score === dt.rules.length
          ? (isAr() ? `✓ ممتاز! ${score}/${dt.rules.length} — غطّيت كل قواعد جدول القرارات بدقة!` : `✓ Perfect ${score}/${dt.rules.length}! Every Decision Table rule is right!`)
          : (isAr() ? `جبت ${score}/${dt.rules.length} — راجع الأعمدة الحمراء حسب قيم T/F.` : `Got ${score}/${dt.rules.length} — check the red columns against T/F conditions.`);
      });
      log.textContent = isAr() ? "اختر النتيجة المتوقعة (Action) لكل عمود من القواعد ثم اضغط تحقق." : "Select the expected action for each rule column, then click Check.";
    } else {
      log.textContent = isAr()
        ? `عدد التركيبات = 2^${n} = ${totalRules} قواعد تغطي كل حالات True/False الممكنة.`
        : `Total combinations = 2^${n} = ${totalRules} rules covering all possible True/False combinations.`;
    }
  }

  function renderAll() {
    document.querySelectorAll("[data-bb-tool]").forEach(b => b.setAttribute("aria-pressed", b.getAttribute("data-bb-tool") === tool ? "true" : "false"));
    document.getElementById("bb-mode-demo")?.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
    document.getElementById("bb-mode-diy")?.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
    if (tool === "ep") renderEP();
    else if (tool === "bva") renderBVA();
    else renderDT();
  }

  document.querySelectorAll("[data-bb-tool]").forEach(btn => {
    btn.addEventListener("click", () => { tool = btn.getAttribute("data-bb-tool"); renderAll(); });
  });
  document.getElementById("bb-mode-demo")?.addEventListener("click", () => { mode = "demo"; renderAll(); });
  document.getElementById("bb-mode-diy")?.addEventListener("click", () => { mode = "diy"; renderAll(); });
  document.getElementById("bb-preset-next")?.addEventListener("click", () => {
    customEp = null;
    customBva = null;
    if (tool === "ep") epIdx = (epIdx + 1) % EP_PRESETS.length;
    else if (tool === "bva") bvaIdx = (bvaIdx + 1) % BVA_PRESETS.length;
    else dtIdx = (dtIdx + 1) % DT_PRESETS.length;
    renderAll();
  });
  document.getElementById("bb-rand")?.addEventListener("click", () => {
    if (tool === "ep") {
      const lo = 5 + Math.floor(Math.random() * 15);
      const hi = lo + 20 + Math.floor(Math.random() * 30);
      const hasGap = Math.random() < 0.5;
      if (hasGap) {
        const g1 = lo + 8;
        const g2 = g1 + 4;
        customEp = {
          nameAr: `نطاق عشوائي (${lo} إلى ${hi} ما عدا ${g1}..${g2})`,
          nameEn: `Random Range (${lo} to ${hi} EXCEPT ${g1}..${g2})`,
          parts: [
            { label: `≤ ${lo - 1}`, valid: false, sample: lo - 3 },
            { label: `${lo} .. ${g1 - 1}`, valid: true, sample: lo + 3 },
            { label: `${g1} .. ${g2}`, valid: false, sample: g1 + 2 },
            { label: `${g2 + 1} .. ${hi}`, valid: true, sample: g2 + 4 },
            { label: `≥ ${hi + 1}`, valid: false, sample: hi + 5 }
          ]
        };
      } else {
        customEp = {
          nameAr: `نطاق عشوائي (${lo} إلى ${hi})`,
          nameEn: `Random Range (${lo} to ${hi})`,
          parts: [
            { label: `≤ ${lo - 1}`, valid: false, sample: lo - 2 },
            { label: `${lo} .. ${hi}`, valid: true, sample: Math.round((lo + hi) / 2) },
            { label: `≥ ${hi + 1}`, valid: false, sample: hi + 3 }
          ]
        };
      }
    } else if (tool === "bva") {
      const isFloat = Math.random() < 0.35;
      const vars = 1 + Math.floor(Math.random() * 3);
      if (isFloat) {
        const lo = Number((0.1 * (1 + Math.floor(Math.random() * 4))).toFixed(1));
        const hi = Number((lo + 0.5 + 0.1 * Math.floor(Math.random() * 4)).toFixed(1));
        customBva = { nameAr: `نطاق عشري عشوائي (${lo} إلى ${hi})`, nameEn: `Random Float (${lo} to ${hi})`, min: lo, max: hi, step: 0.1, dec: 1, vars };
      } else {
        const lo = 1 + Math.floor(Math.random() * 20);
        const hi = lo + 10 + Math.floor(Math.random() * 40);
        customBva = { nameAr: `نطاق عشوائي (${lo} إلى ${hi})`, nameEn: `Random Range (${lo} to ${hi})`, min: lo, max: hi, step: 1, dec: 0, vars };
      }
    } else {
      dtIdx = (dtIdx + 1) % DT_PRESETS.length;
    }
    renderAll();
  });

  window.addEventListener("se:lang", renderAll);
  window.addEventListener("se:theme", renderAll);
  renderAll();
})();
