(() => {
  "use strict";

  // same key as the old version, so existing progress keeps working
  const STORAGE_KEY = "devtrack-java-backend-v2";
  const THEME_KEY = "java-log-theme";
  const $ = (sel) => document.querySelector(sel);

  const notes = [
    "Tick a topic, the bar moves. Simple.",
    "Small progress is still progress.",
    "Consistency > intensity.",
    "Revise yesterday's topic first.",
    "Don't just watch. Type the code."
  ];

  const state = load();
  let filter = "all";
  let toastTimer;
  const openPhases = new Set();

  /* ---------- storage ---------- */
  function load() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        completed: p.completed || {},
        entries: Array.isArray(p.entries) ? p.entries : [],
        updatedAt: p.updatedAt || null
      };
    } catch {
      return { completed: {}, entries: [], updatedAt: null };
    }
  }

  function save() {
    state.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      $("#saveStatus").textContent = "Saved in this browser";
    } catch {
      $("#saveStatus").textContent = "Couldn't save, export a backup";
      toast("Browser storage is blocked. Export a backup.");
    }
  }

  /* ---------- data helpers ---------- */
  const phases = window.ROADMAP.map((ph, pi) => ({
    title: ph.title,
    range: ph.range,
    topics: ph.topics.map(([time, title], ti) => ({
      id: `${pi}-${ti}-${time.replaceAll(":", "")}`,
      time, title
    }))
  }));
  const allTopics = phases.flatMap(p => p.topics);
  const total = allTopics.length;
  const isDone = (id) => Boolean(state.completed[id]);
  const doneCount = () => allTopics.filter(t => isDone(t.id)).length;

  // local date as YYYY-MM-DD (toISOString gives UTC, which is wrong late at night in India)
  function ymd(d = new Date()) {
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${d.getFullYear()}-${m}-${day}`;
  }
  function fromYmd(s) { return new Date(`${s}T12:00:00`); }
  function pretty(s, opts = { day: "numeric", month: "short", year: "numeric" }) {
    const d = fromYmd(s);
    return isNaN(d) ? s : d.toLocaleDateString("en-IN", opts);
  }
  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function minutesByDay() {
    const map = {};
    state.entries.forEach(e => { map[e.date] = (map[e.date] || 0) + (Number(e.minutes) || 0); });
    return map;
  }
  function streak() {
    const map = minutesByDay();
    const d = new Date();
    if (!map[ymd(d)]) d.setDate(d.getDate() - 1); // today not logged yet? don't break the streak
    let n = 0;
    while (map[ymd(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function currentPhaseIndex() {
    const i = phases.findIndex(p => p.topics.some(t => !isDone(t.id)));
    return i === -1 ? phases.length - 1 : i;
  }

  /* ---------- render: top section ---------- */
  function renderTop() {
    const done = doneCount();
    const pct = total ? Math.round(done / total * 100) : 0;
    countTo($("#bigPercent"), pct);
    $("#bigCaption").textContent = `${done} of ${total} topics done`;
    countTo($("#statDone"), done);
    countTo($("#statLeft"), total - done);
    const mins = state.entries.reduce((s, e) => s + (Number(e.minutes) || 0), 0);
    $("#statHours").textContent = (mins / 60).toFixed(mins % 60 === 0 ? 0 : 1);
    countTo($("#statStreak"), streak());

    // segmented bar, one block per phase
    $("#segments").innerHTML = phases.map(p => {
      const d = p.topics.filter(t => isDone(t.id)).length;
      const w = Math.round(d / p.topics.length * 100);
      return `<div class="seg ${w === 100 ? "complete" : ""}" title="${esc(p.title)}: ${d}/${p.topics.length}"><i style="width:${w}%"></i></div>`;
    }).join("");

    // "currently on"
    const next = allTopics.find(t => !isDone(t.id));
    if (next) {
      const ph = phases[currentPhaseIndex()];
      $("#nowTopic").textContent = next.title;
      $("#nowPhase").textContent = ph.title;
    } else {
      $("#nowTopic").textContent = "Everything is ticked. Time to build projects.";
      $("#nowPhase").textContent = "";
    }
  }

  /* ---------- render: heat strip ---------- */
  function renderHeat() {
    const map = minutesByDay();
    const today = new Date();
    const cells = [];
    for (let i = 34; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = ymd(d);
      const m = map[key] || 0;
      const lvl = m === 0 ? "" : m < 45 ? "l1" : m < 120 ? "l2" : "l3";
      const cls = [lvl, i === 0 ? "today" : ""].filter(Boolean).join(" ");
      cells.push(`<span class="${cls}" style="animation-delay:${(34 - i) * 14}ms" title="${pretty(key, { day: "numeric", month: "short" })}: ${m} min"></span>`);
    }
    $("#heat").innerHTML = cells.join("");
  }

  /* ---------- render: roadmap ---------- */
  function renderRoadmap() {
    const q = $("#searchInput").value.trim().toLowerCase();
    const cur = currentPhaseIndex();
    if (!openPhases.size && !q) openPhases.add(cur);

    const html = phases.map((p, pi) => {
      const doneAll = p.topics.filter(t => isDone(t.id)).length;
      const pct = Math.round(doneAll / p.topics.length * 100);

      const visible = p.topics.filter(t => {
        const okQ = !q || t.title.toLowerCase().includes(q) || t.time.includes(q);
        const okF = filter === "all" || (filter === "done" ? isDone(t.id) : !isDone(t.id));
        return okQ && okF;
      });
      if (!visible.length) return "";

      const open = q || filter !== "all" ? true : openPhases.has(pi);
      const cls = ["phase", open ? "open" : "", pi === cur && doneAll < p.topics.length ? "current" : "", doneAll === p.topics.length ? "all-done" : ""].join(" ");

      return `<article class="${cls}" data-phase="${pi}">
        <button class="phase-head" aria-expanded="${open}">
          <span class="phase-no">${String(pi + 1).padStart(2, "0")}</span>
          <span class="phase-name"><h3>${esc(p.title)}</h3><p>${esc(p.range)}</p></span>
          <span class="phase-count">${doneAll}/${p.topics.length}</span>
          <span class="arrow">›</span>
        </button>
        <div class="phase-bar"><i style="width:${pct}%"></i></div>
        <div class="topics">
          ${visible.map(t => `<label class="topic ${isDone(t.id) ? "done" : ""}">
            <input type="checkbox" data-topic="${t.id}" ${isDone(t.id) ? "checked" : ""}>
            <span class="box"></span>
            <span class="t-name">${esc(t.title)}</span>
            <span class="t-time">${esc(t.time)}</span>
          </label>`).join("")}
          ${!q && filter === "all" ? `<div class="phase-foot"><button class="link-btn" data-markall="${pi}">${doneAll === p.topics.length ? "Clear this phase" : "Mark whole phase done"}</button></div>` : ""}
        </div>
      </article>`;
    }).join("");

    $("#roadmapList").innerHTML = html || `<div class="empty">Nothing matches that search.</div>`;
  }

  /* ---------- render: journal ---------- */
  function renderJournal() {
    const list = $("#journalList");
    const entries = [...state.entries].sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));
    if (!entries.length) {
      list.innerHTML = `<div class="empty">Nothing logged yet. First entry goes on the left.</div>`;
      return;
    }
    list.innerHTML = entries.slice(0, 30).map(e => `<article class="entry">
      <button class="del" data-del="${esc(e.id)}" aria-label="Delete entry" title="Delete">×</button>
      <div class="entry-date">${esc(pretty(e.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" }))}</div>
      <h4>${esc(e.topic)}</h4>
      ${e.notes ? `<p>${esc(e.notes)}</p>` : ""}
      <span class="mins">${Number(e.minutes) || 0} min</span>
    </article>`).join("");
  }

  function renderAll() { renderTop(); renderHeat(); renderRoadmap(); renderJournal(); }

  /* ---------- small UI bits ---------- */
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // numbers roll up to their value instead of just changing
  function countTo(el, to) {
    const from = Number(el.dataset.v || 0);
    el.dataset.v = to;
    if (reduceMotion || from === to) { el.textContent = to; return; }
    const start = performance.now(), dur = 550;
    (function step(now) {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }

  // little paper-bits burst when a phase gets finished
  function burst(anchor) {
    if (reduceMotion || !anchor) return;
    const r = anchor.getBoundingClientRect();
    const colors = ["#c8501e", "#3f7d5a", "#f6c445", "#5b7fc7", "#d9608a"];
    for (let i = 0; i < 26; i++) {
      const bit = document.createElement("i");
      bit.className = "confetti";
      const angle = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 110;
      bit.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${colors[i % colors.length]};--dx:${Math.cos(angle) * dist}px;--dy:${Math.sin(angle) * dist - 40}px;--rot:${Math.random() * 540 - 270}deg`;
      document.body.appendChild(bit);
      setTimeout(() => bit.remove(), 1100);
    }
  }

  // sections fade up as you scroll to them
  function initReveal() {
    const targets = document.querySelectorAll(".numbers, .heat-section, .block-head, .phases, .journal-grid");
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver((items) => {
      items.forEach(it => { if (it.isIntersecting) { it.target.classList.add("in"); io.unobserve(it.target); } });
    }, { threshold: 0.12 });
    targets.forEach(t => { t.classList.add("reveal"); io.observe(t); });
  }
  function toast(msg) {
    const n = $("#toast");
    n.textContent = msg;
    n.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => n.classList.remove("show"), 2400);
  }

  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    document.querySelector('meta[name="theme-color"]').content = t === "dark" ? "#171512" : "#f4efe6";
  }
  function initTheme() {
    let t = null;
    try { t = localStorage.getItem(THEME_KEY); } catch {}
    if (!t) t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    setTheme(t);
  }

  /* ---------- backup ---------- */
  function exportBackup() {
    const payload = { app: "Java Backend Log", version: 2, exportedAt: new Date().toISOString(), completed: state.completed, entries: state.entries, updatedAt: state.updatedAt };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `java-backend-progress-${ymd()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Backup downloaded.");
  }
  function importBackup(file) {
    const r = new FileReader();
    r.onload = () => {
      try {
        const data = JSON.parse(r.result);
        if (!data || typeof data.completed !== "object" || !Array.isArray(data.entries)) throw new Error();
        if (!confirm("This replaces the progress saved in this browser. Continue?")) return;
        state.completed = data.completed;
        state.entries = data.entries;
        save(); renderAll();
        toast("Backup restored.");
      } catch {
        toast("That file doesn't look like a backup.");
      }
    };
    r.readAsText(file);
  }

  /* ---------- events ---------- */
  $("#roadmapList").addEventListener("change", (e) => {
    const box = e.target.closest("[data-topic]");
    if (!box) return;
    if (box.checked) state.completed[box.dataset.topic] = true;
    else delete state.completed[box.dataset.topic];
    const pi = Number(box.closest(".phase").dataset.phase);
    const finished = box.checked && phases[pi].topics.every(t => isDone(t.id));
    save(); renderAll();
    if (finished) {
      burst(box);
      toast(`"${phases[pi].title}" done. Phase complete!`);
    }
  });

  $("#roadmapList").addEventListener("click", (e) => {
    const mark = e.target.closest("[data-markall]");
    if (mark) {
      const p = phases[Number(mark.dataset.markall)];
      const allDone = p.topics.every(t => isDone(t.id));
      p.topics.forEach(t => { if (allDone) delete state.completed[t.id]; else state.completed[t.id] = true; });
      save(); renderAll();
      if (!allDone) burst(e.target);
      return;
    }
    const head = e.target.closest(".phase-head");
    if (head) {
      const idx = Number(head.closest(".phase").dataset.phase);
      if (openPhases.has(idx)) openPhases.delete(idx); else openPhases.add(idx);
      renderRoadmap();
    }
  });

  $("#searchInput").addEventListener("input", renderRoadmap);

  document.querySelectorAll(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      filter = chip.dataset.filter;
      renderRoadmap();
    });
  });

  $("#dailyForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const date = $("#studyDate").value;
    const minutes = Number($("#studyMinutes").value);
    const topic = $("#studyTopic").value.trim();
    const notesVal = $("#studyNotes").value.trim();
    if (!date || !topic || !Number.isFinite(minutes) || minutes < 0) return toast("Fill in the date, minutes and topic.");
    state.entries.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, date, minutes, topic, notes: notesVal, createdAt: Date.now() });
    save(); renderAll();
    e.target.reset();
    $("#studyDate").value = ymd();
    toast("Entry saved. Nice.");
  });

  $("#journalList").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del]");
    if (!btn) return;
    if (!confirm("Delete this entry?")) return;
    state.entries = state.entries.filter(x => x.id !== btn.dataset.del);
    save(); renderAll();
    toast("Entry deleted.");
  });

  $("#exportBtn").addEventListener("click", exportBackup);
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) importBackup(e.target.files[0]);
    e.target.value = "";
  });

  $("#themeBtn").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
  });

  /* ---------- go ---------- */
  initTheme();
  $("#studyDate").value = ymd();
  $("#stickyNote").textContent = notes[new Date().getDate() % notes.length];
  renderAll();
  initReveal();
})();
