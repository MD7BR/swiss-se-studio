/* ==========================================================================
   CPCS 351 · Chapter 09 Simulator: Security & Privacy Incident Classifier
   Dual-mode (Watch Demo / Run Yourself) + Fisher-Yates randomizer
   ========================================================================== */
(function () {
  "use strict";

  const CASES = [
    {
      ar: "تطبيق حجز مواعيد يطلب عنوان المنزل الكامل، جهات الاتصال، وموقع الـ GPS، والصور لمجرد حجز موعد عادي.",
      en: "An appointment booking app demands home address, contacts, GPS location, and photos just to book a routine slot.",
      cat: "Privacy",
      ctrl: "Data Minimization",
      expAr: "هذي مشكلة خصوصية (Privacy) وليست تشفير! الحل هو Data Minimization (جمع أقل بيانات مطلوبة فقط).",
      expEn: "This is a Privacy issue, not encryption! Fix: Data Minimization (collect only strictly required fields)."
    },
    {
      ar: "موظف استقبال سجل دخوله بحسابه الرسمي وفتح السجل الطبي السري لمريض ليس له علاقة بقسمه.",
      en: "A receptionist logs in with valid credentials and opens a confidential medical record unrelated to their department.",
      cat: "Confidentiality",
      ctrl: "Least Privilege",
      expAr: "انتهاك للسرية (Confidentiality) ناتج عن ضعف Authorization! الحل: تطبيق Least Privilege (أقل صلاحية ممكنة).",
      expEn: "Confidentiality breach from excess Authorization! Fix: enforce Least Privilege."
    },
    {
      ar: "النظام يفحص صلاحية المستخدم مرة واحدة عند تسجيل الدخول ثم ينفذ كل طلبات تعديل البيانات اللاحقة بدون إعادة فحص.",
      en: "The system verifies access once at login, then executes all later data requests without re-checking authorization.",
      cat: "Confidentiality",
      ctrl: "Complete Mediation",
      expAr: "ينتهك مبدأ Complete Mediation: لازم نفحص الصلاحية عند كل وصول لكل كائن وليس مرة واحدة فقط!",
      expEn: "Violates Complete Mediation: every access to every object must be checked, not just once at login!"
    },
    {
      ar: "مهاجم أرسل قيما خارج النطاق (Integer/Buffer Overflow) فعدّل رصيد الحساب في قاعدة البيانات بشكل غير مصرح به.",
      en: "An attacker sends out-of-range input (Buffer/Integer Overflow) that modifies an account balance without authorization.",
      cat: "Integrity",
      ctrl: "Input Validation",
      expAr: "تعديل غير مصرح به للبيانات = انتهاك السلامة (Integrity)! الحل: التحقق الصارم من المدخلات وفحص الحدود.",
      expEn: "Unauthorized data modification = Integrity breach! Fix: strict Input Validation and bounds checking."
    },
    {
      ar: "هجوم حجب خدمة (DoS) أغرق خادم المواعيد بطلبات وهمية حتى توقفت الخدمة تماما عن جميع المستخدمين.",
      en: "A Denial-of-Service (DoS) flood overwhelms the booking server until no legitimate user can access it.",
      cat: "Availability",
      ctrl: "Redundancy / DoS Defense",
      expAr: "توقف النظام عن العمل = انتهاك التوافر (Availability) وخطر تشغيلي (Operational Risk).",
      expEn: "System outage = Availability breach and Operational Risk."
    },
    {
      ar: "عند حدوث خطأ في قراءة ملف الصلاحيات، النظام يسمح للمستخدم بالدخول كمدير لحاله بدل رفض الطلب.",
      en: "When the permissions file fails to load, the system defaults to granting admin access instead of denying it.",
      cat: "Confidentiality",
      ctrl: "Fail-Safe Default",
      expAr: "ينتهك مبدأ Fail-Safe Default: الافتراضي دايم هو الرفض (Deny) حتى يثبت الإذن الصريح!",
      expEn: "Violates Fail-Safe Default: default decision must always be DENY unless explicit permission is verified!"
    }
  ];

  function init() {
    const scenEl = document.getElementById("ch09-scenario");
    const logEl = document.getElementById("ch09-log");
    const diyPanel = document.getElementById("ch09-diy-panel");
    const demoCtrls = document.getElementById("ch09-demo-ctrls");
    const badge = document.getElementById("ch09-badge");
    const selCat = document.getElementById("ch09-sel-cat");
    const selCtrl = document.getElementById("ch09-sel-ctrl");
    const btnDemo = document.getElementById("ch09-mode-demo");
    const btnDiy = document.getElementById("ch09-mode-diy");
    if (!scenEl) return;

    let mode = "demo";
    let idx = 0;

    function isAr() { return !window.SE_UI || window.SE_UI.getLang() !== "en"; }

    function render() {
      const c = CASES[idx];
      const ar = isAr();
      badge.textContent = (idx + 1) + " / " + CASES.length;
      scenEl.innerHTML = "<strong>" + (ar ? "الحادث الأمني:" : "Security Incident:") + "</strong> " + (ar ? c.ar : c.en);
      diyPanel.hidden = mode !== "diy";
      demoCtrls.hidden = mode !== "demo";
      btnDemo.setAttribute("aria-pressed", mode === "demo" ? "true" : "false");
      btnDiy.setAttribute("aria-pressed", mode === "diy" ? "true" : "false");
      btnDemo.classList.toggle("btn-primary", mode === "demo");
      btnDiy.classList.toggle("btn-primary", mode === "diy");

      if (mode === "demo") {
        logEl.innerHTML = "<strong>[" + c.cat + " → " + c.ctrl + "]</strong> " + (ar ? c.expAr : c.expEn);
      } else {
        logEl.textContent = ar ? "اختر المجال المتأثر والمبدأ الصحيح ثم اضغط «تحقق من إجابتي»." : "Pick the affected domain and matching principle, then click Check Answer.";
      }
    }

    btnDemo.addEventListener("click", function () { mode = "demo"; render(); });
    btnDiy.addEventListener("click", function () {
      mode = "diy";
      selCat.value = "";
      selCtrl.value = "";
      render();
    });
    document.getElementById("ch09-prev")?.addEventListener("click", function () {
      idx = (idx - 1 + CASES.length) % CASES.length;
      render();
    });
    document.getElementById("ch09-next")?.addEventListener("click", function () {
      idx = (idx + 1) % CASES.length;
      render();
    });
    document.getElementById("ch09-random")?.addEventListener("click", function () {
      idx = (idx + 1 + Math.floor(Math.random() * (CASES.length - 1))) % CASES.length;
      selCat.value = "";
      selCtrl.value = "";
      render();
    });
    document.getElementById("ch09-check")?.addEventListener("click", function () {
      const c = CASES[idx];
      const ar = isAr();
      const ok1 = selCat.value === c.cat;
      const ok2 = selCtrl.value === c.ctrl;
      if (ok1 && ok2) {
        logEl.innerHTML = '<span style="color:var(--emerald-ink);font-weight:800;">✓ ' + (ar ? "صح 100%! " + c.expAr : "100% Correct! " + c.expEn) + '</span>';
      } else {
        logEl.innerHTML = '<span style="color:var(--vermilion-ink);font-weight:800;">✗ ' + (ar ? "راجع اختيارك — حاول مرة ثانية أو اضغط «اكشف الحل»." : "Check your selections — try again or click Reveal.") + '</span>';
      }
    });
    document.getElementById("ch09-reveal")?.addEventListener("click", function () {
      const c = CASES[idx];
      const ar = isAr();
      selCat.value = c.cat;
      selCtrl.value = c.ctrl;
      logEl.innerHTML = "<strong>[" + c.cat + " → " + c.ctrl + "]</strong> " + (ar ? c.expAr : c.expEn);
    });

    window.addEventListener("se:lang", render);
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
