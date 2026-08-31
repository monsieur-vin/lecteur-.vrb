/* Un pas après l'autre
   Application d'accompagnement, 100% locale.
   Toutes les données sont stockées dans le localStorage du navigateur :
   rien n'est envoyé sur un serveur. */

(function () {
  "use strict";

  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem("upapo:" + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem("upapo:" + key, JSON.stringify(value));
      } catch (e) {
        /* stockage indisponible (navigation privée, etc.) : on continue sans planter */
      }
    },
    remove(key) {
      try { localStorage.removeItem("upapo:" + key); } catch (e) {}
    },
  };

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------------- Navigation ---------------- */
  function showView(name) {
    $$(".view").forEach((v) => {
      const match = v.id === "view-" + name;
      v.hidden = !match;
      v.classList.toggle("is-active", match);
    });
    $$(".nav__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.view === name));
    $("#main").scrollIntoView({ behavior: "smooth", block: "start" });
    $(".nav").classList.remove("is-open");
  }

  $$(".nav__btn").forEach((btn) =>
    btn.addEventListener("click", () => showView(btn.dataset.view))
  );
  $$("[data-goto]").forEach((el) =>
    el.addEventListener("click", () => showView(el.dataset.goto))
  );

  const navToggle = $("#navToggle");
  if (navToggle) {
    navToggle.addEventListener("click", () => $(".nav").classList.toggle("is-open"));
  }

  /* ---------------- Modale d'urgence ---------------- */
  const crisisModal = $("#crisisModal");
  $("#openCrisis").addEventListener("click", () => (crisisModal.hidden = false));
  $$("[data-close-modal]").forEach((el) =>
    el.addEventListener("click", () => (crisisModal.hidden = true))
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") crisisModal.hidden = true;
  });

  /* ---------------- Check-in humeur ---------------- */
  const moodEchoes = {
    1: "Merci de l'avoir dit. Quand c'est très lourd, respirer ensemble peut aider — et le 3114 est là, jour et nuit.",
    2: "C'est courageux de te reconnaître ainsi. Sois doux·ce avec toi aujourd'hui.",
    3: "Un entre-deux, c'est déjà quelque chose. Prendre soin de toi, même un peu, compte.",
    4: "Contente que ça aille un peu mieux. Note peut-être une petite raison à garder.",
    5: "Ces moments-là sont précieux. Tu peux les noter dans « Mes raisons » pour plus tard.",
  };
  const moodEcho = $("#moodEcho");
  $$(".mood__btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".mood__btn").forEach((b) => b.classList.remove("is-picked"));
      btn.classList.add("is-picked");
      const val = btn.dataset.mood;
      moodEcho.textContent = moodEchoes[val] || "";
      const log = store.get("moodLog", []);
      log.push({ v: Number(val), t: Date.now() });
      store.set("moodLog", log.slice(-60));
      if (val === "1") crisisModal.hidden = false;
    });
  });

  /* ---------------- Respiration ---------------- */
  const patterns = {
    "478": [
      { label: "Inspire", cls: "is-in", s: 4 },
      { label: "Retiens", cls: "is-in", s: 7 },
      { label: "Souffle doucement", cls: "is-out", s: 8 },
    ],
    "4444": [
      { label: "Inspire", cls: "is-in", s: 4 },
      { label: "Retiens", cls: "is-in", s: 4 },
      { label: "Souffle", cls: "is-out", s: 4 },
      { label: "Pause", cls: "is-out", s: 4 },
    ],
    "55": [
      { label: "Inspire", cls: "is-in", s: 5 },
      { label: "Souffle", cls: "is-out", s: 5 },
    ],
  };

  const circle = $("#breathCircle");
  const label = $("#breathLabel");
  const countEl = $("#breathCount");
  const toggleBtn = $("#breathToggle");
  const patternSel = $("#breathPattern");

  let breathing = false;
  let breathTimer = null;
  let phaseIdx = 0;
  let cycles = 0;

  function runPhase() {
    const seq = patterns[patternSel.value];
    const phase = seq[phaseIdx];
    circle.style.setProperty("--phase", phase.s + "s");
    circle.classList.remove("is-in", "is-out");
    // force reflow so the transition restarts
    void circle.offsetWidth;
    circle.classList.add(phase.cls);
    label.textContent = phase.label;

    let remaining = phase.s;
    countEl.textContent = remaining + "…";
    const tick = setInterval(() => {
      remaining -= 1;
      if (remaining > 0) countEl.textContent = remaining + "…";
    }, 1000);

    breathTimer = setTimeout(() => {
      clearInterval(tick);
      phaseIdx += 1;
      if (phaseIdx >= seq.length) {
        phaseIdx = 0;
        cycles += 1;
      }
      if (breathing) runPhase();
    }, phase.s * 1000);
  }

  function startBreathing() {
    breathing = true;
    phaseIdx = 0;
    cycles = 0;
    toggleBtn.textContent = "Arrêter";
    runPhase();
  }
  function stopBreathing() {
    breathing = false;
    clearTimeout(breathTimer);
    circle.classList.remove("is-in", "is-out");
    label.textContent = cycles > 0 ? "Bien joué 🌿" : "Prêt·e ?";
    countEl.textContent = cycles > 0 ? cycles + " respiration" + (cycles > 1 ? "s" : "") + " complète" + (cycles > 1 ? "s" : "") + ". Prends ton temps." : "";
    toggleBtn.textContent = "Commencer";
  }

  toggleBtn.addEventListener("click", () => (breathing ? stopBreathing() : startBreathing()));
  patternSel.addEventListener("change", () => {
    if (breathing) { stopBreathing(); startBreathing(); }
  });

  /* ---------------- Se déculpabiliser ---------------- */
  const compassionLines = [
    "Tu n'es pas ta pire nuit. Tu es aussi tous les matins que tu ne connais pas encore.",
    "Demander de l'aide, ce n'est pas être un poids. C'est laisser les autres t'aimer.",
    "La douleur qui t'a mené·e ici était réelle. Elle mérite du soin, pas des reproches.",
    "Tu as survécu à 100 % de tes pires journées jusqu'ici. C'est une sacrée statistique.",
    "Ce que tu ressens n'est pas la vérité sur ta vie — c'est le brouillard d'une tempête.",
    "Être encore là aujourd'hui, après ce que tu as traversé, c'est déjà une forme de courage.",
    "Tu n'as pas à mériter ta place ici. Tu as le droit d'exister, simplement.",
    "La culpabilité ment quand elle te dit que tout est ta faute. Tu faisais de ton mieux avec ce que tu avais.",
    "Se reconstruire n'est pas linéaire. Un jour en arrière ne défait pas les pas d'avant.",
    "Tes proches préfèrent mille fois te savoir en difficulté et vivant·e, que sans toi.",
    "Tu as le droit de ne pas aller bien. Tu as aussi le droit d'aller mieux, à ton rythme.",
    "Le fait que ce soit dur ne veut pas dire que tu t'y prends mal. Certaines choses sont juste dures.",
  ];
  const compassionText = $("#compassionText");
  let lastLine = -1;
  function nextCompassion() {
    let i;
    do { i = Math.floor(Math.random() * compassionLines.length); }
    while (i === lastLine && compassionLines.length > 1);
    lastLine = i;
    compassionText.textContent = compassionLines[i];
  }
  $("#compassionNext").addEventListener("click", nextCompassion);
  nextCompassion();

  // Recadrage des pensées
  const reframeList = $("#reframeList");
  function renderReframes() {
    const items = store.get("reframes", []);
    reframeList.innerHTML = "";
    items.forEach((it, idx) => {
      const li = document.createElement("li");
      const strike = document.createElement("span");
      strike.className = "strike";
      strike.textContent = it.from;
      const kind = document.createElement("span");
      kind.textContent = it.to;
      const del = document.createElement("button");
      del.className = "item-del";
      del.type = "button";
      del.setAttribute("aria-label", "Supprimer");
      del.textContent = "✕";
      del.addEventListener("click", () => {
        const arr = store.get("reframes", []);
        arr.splice(idx, 1);
        store.set("reframes", arr);
        renderReframes();
      });
      if (it.from) li.appendChild(strike);
      li.appendChild(kind);
      li.appendChild(del);
      reframeList.appendChild(li);
    });
  }
  $("#reframeSave").addEventListener("click", () => {
    const from = $("#reframeIn").value.trim();
    const to = $("#reframeOut").value.trim();
    if (!to) { flash("#reframeHint", "Écris d'abord la réponse douce 🤍"); return; }
    const arr = store.get("reframes", []);
    arr.push({ from, to });
    store.set("reframes", arr);
    $("#reframeIn").value = "";
    $("#reframeOut").value = "";
    renderReframes();
    flash("#reframeHint", "Gardé ✓");
  });
  renderReframes();

  /* ---------------- Mes raisons ---------------- */
  const reasonsList = $("#reasonsList");
  const reasonsEmpty = $("#reasonsEmpty");
  function renderReasons() {
    const items = store.get("reasons", []);
    reasonsList.innerHTML = "";
    reasonsEmpty.style.display = items.length ? "none" : "block";
    items.forEach((txt, idx) => {
      const li = document.createElement("li");
      const heart = document.createElement("span");
      heart.className = "heart";
      heart.textContent = "❤";
      const span = document.createElement("span");
      span.className = "txt";
      span.textContent = txt;
      const del = document.createElement("button");
      del.className = "item-del";
      del.type = "button";
      del.setAttribute("aria-label", "Supprimer");
      del.textContent = "✕";
      del.addEventListener("click", () => {
        const arr = store.get("reasons", []);
        arr.splice(idx, 1);
        store.set("reasons", arr);
        renderReasons();
      });
      li.append(heart, span, del);
      reasonsList.appendChild(li);
    });
  }
  function addReason() {
    const input = $("#reasonIn");
    const txt = input.value.trim();
    if (!txt) return;
    const arr = store.get("reasons", []);
    arr.push(txt);
    store.set("reasons", arr);
    input.value = "";
    renderReasons();
  }
  $("#reasonAdd").addEventListener("click", addReason);
  $("#reasonIn").addEventListener("keydown", (e) => { if (e.key === "Enter") addReason(); });
  renderReasons();

  // Lettre à moi-même
  const letterIn = $("#letterIn");
  letterIn.value = store.get("letter", "");
  $("#letterSave").addEventListener("click", () => {
    store.set("letter", letterIn.value);
    flash("#letterHint", "Enregistré ✓");
  });

  /* ---------------- Petits pas ---------------- */
  const stepsList = $("#stepsList");
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function renderSteps() {
    const data = store.get("steps", {});
    const today = data[todayKey()] || [];
    stepsList.innerHTML = "";
    today.forEach((step, idx) => {
      const li = document.createElement("li");
      if (step.done) li.classList.add("done");
      const check = document.createElement("button");
      check.className = "item-check" + (step.done ? " on" : "");
      check.type = "button";
      check.setAttribute("aria-label", step.done ? "Marquer non fait" : "Marquer comme fait");
      check.textContent = step.done ? "✓" : "";
      check.addEventListener("click", () => {
        const d = store.get("steps", {});
        d[todayKey()][idx].done = !d[todayKey()][idx].done;
        store.set("steps", d);
        renderSteps();
        updateStreak();
      });
      const span = document.createElement("span");
      span.className = "txt";
      span.textContent = step.text;
      const del = document.createElement("button");
      del.className = "item-del";
      del.type = "button";
      del.setAttribute("aria-label", "Supprimer");
      del.textContent = "✕";
      del.addEventListener("click", () => {
        const d = store.get("steps", {});
        d[todayKey()].splice(idx, 1);
        store.set("steps", d);
        renderSteps();
        updateStreak();
      });
      li.append(check, span, del);
      stepsList.appendChild(li);
    });
  }
  function addStep(text) {
    const t = (text || $("#stepIn").value).trim();
    if (!t) return;
    const data = store.get("steps", {});
    if (!data[todayKey()]) data[todayKey()] = [];
    data[todayKey()].push({ text: t, done: false });
    store.set("steps", data);
    $("#stepIn").value = "";
    renderSteps();
  }
  $("#stepAdd").addEventListener("click", () => addStep());
  $("#stepIn").addEventListener("keydown", (e) => { if (e.key === "Enter") addStep(); });
  $$(".chip").forEach((chip) =>
    chip.addEventListener("click", () => addStep(chip.dataset.step))
  );

  function updateStreak() {
    const data = store.get("steps", {});
    const today = data[todayKey()] || [];
    const doneCount = today.filter((s) => s.done).length;
    const card = $("#streakCard");
    const text = $("#streakText");
    if (doneCount > 0) {
      card.hidden = false;
      const msgs = [
        "Un pas accompli aujourd'hui. C'est une vraie victoire. 🌱",
        doneCount + " petits pas aujourd'hui. Chacun compte, vraiment.",
        "Tu avances, même doucement. Sois fier·e de toi.",
      ];
      text.textContent = doneCount === 1 ? msgs[0] : msgs[1];
    } else {
      card.hidden = true;
    }
  }
  renderSteps();
  updateStreak();

  /* ---------------- Plan de sécurité ---------------- */
  const safetyForm = $("#safetyForm");
  const safety = store.get("safety", {});
  $$("[data-safety]", safetyForm).forEach((el) => {
    if (safety[el.dataset.safety] !== undefined) el.value = safety[el.dataset.safety];
  });
  safetyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const obj = {};
    $$("[data-safety]", safetyForm).forEach((el) => (obj[el.dataset.safety] = el.value));
    store.set("safety", obj);
    flash("#safetyHint", "Plan enregistré ✓");
  });
  $("#safetyPrint").addEventListener("click", () => window.print());

  /* ---------------- Effacer les données ---------------- */
  $("#clearData").addEventListener("click", () => {
    const ok = window.confirm(
      "Effacer toutes tes données de cet appareil (raisons, pas, plan de sécurité, lettre) ? Cette action est définitive."
    );
    if (!ok) return;
    ["reasons", "steps", "safety", "letter", "reframes", "moodLog"].forEach((k) => store.remove(k));
    window.location.reload();
  });

  /* ---------------- Liens profonds (raccourcis PWA) ---------------- */
  const validViews = ["accueil", "respirer", "compassion", "raisons", "pas", "securite", "ressources"];
  function openFromHash() {
    const h = (window.location.hash || "").replace("#", "");
    if (validViews.includes(h)) showView(h);
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();

  /* ---------------- Installation sur téléphone (PWA) ---------------- */
  let deferredPrompt = null;
  const installRow = $("#installRow");
  const installBtn = $("#installBtn");
  const installIos = $("#installIos");

  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  // Android / Chrome : bouton d'installation natif
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone) installRow.hidden = false;
  });
  installBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try { await deferredPrompt.userChoice; } catch (e) {}
    deferredPrompt = null;
    installRow.hidden = true;
  });
  window.addEventListener("appinstalled", () => { installRow.hidden = true; });

  // iOS : pas de prompt natif, on affiche la marche à suivre
  if (isIos && !isStandalone) installIos.hidden = false;

  /* ---------------- Service worker (hors-ligne) ---------------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {
        /* échec silencieux : l'app reste utilisable en ligne */
      });
    });
  }

  /* ---------------- Utilitaire ---------------- */
  function flash(sel, msg) {
    const el = $(sel);
    if (!el) return;
    el.textContent = msg;
    setTimeout(() => { el.textContent = ""; }, 2500);
  }
})();
