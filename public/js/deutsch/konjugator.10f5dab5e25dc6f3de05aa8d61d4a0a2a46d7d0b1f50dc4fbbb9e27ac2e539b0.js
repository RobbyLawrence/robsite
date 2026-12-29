(() => {
  // ns-hugo-imp:/Users/robertlawrence/website/robbylawrence/assets/js/deutsch/common.js
  function fold(s) {
    return s.toLowerCase().replace(/[.,!?;:"„“”«»()]/g, " ").replace(/[’']/g, "").replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, " ").trim();
  }
  function tidy(s) {
    return s.toLowerCase().replace(/[.,!?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim();
  }
  function editDistance(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }
  function grade(answer, accepted, { typos = 0 } = {}) {
    const list = Array.isArray(accepted) ? accepted : [accepted];
    const a = fold(answer);
    if (!a) return { ok: false, exact: false, expected: list[0] };
    for (const exp of list) {
      if (tidy(answer) === tidy(exp)) return { ok: true, exact: true, expected: exp };
    }
    for (const exp of list) {
      if (a === fold(exp)) return { ok: true, exact: false, expected: exp };
    }
    if (typos > 0) {
      let best = null;
      for (const exp of list) {
        const e = fold(exp);
        const d = editDistance(a, e);
        const allowed = Math.max(1, Math.floor(e.length / 10 * typos));
        if (d <= allowed && (!best || d < best.d)) best = { d, exp };
      }
      if (best) return { ok: true, exact: false, expected: best.exp };
    }
    return { ok: false, exact: false, expected: list[0] };
  }
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(`deutsch.${key}`);
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch {
      return fallback;
    }
  }
  function save(key, value) {
    try {
      localStorage.setItem(`deutsch.${key}`, JSON.stringify(value));
    } catch {
    }
  }
  var DAY = 24 * 60 * 60 * 1e3;
  var BOX_INTERVALS = [0, 1, 3, 7, 16, 35].map((d) => d * DAY);
  function flagCard(id) {
    const progress = load("vocab", { cards: {} });
    progress.cards[id] = { box: 0, due: Date.now() };
    save("vocab", progress);
  }
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function readData(id) {
    return JSON.parse(document.getElementById(id).textContent);
  }
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
    }
    for (const c of children.flat()) {
      if (c != null && c !== false) node.append(c instanceof Node ? c : String(c));
    }
    return node;
  }
  function fill(node, ...children) {
    node.replaceChildren(...children.flat().filter((c) => c != null && c !== false));
  }
  var target = null;
  document.addEventListener("focusin", (e) => {
    if (e.target.matches?.("input[type=text]")) target = e.target;
  });
  function umlautBar() {
    const bar = el("div", { class: "de-umlauts", "aria-label": "Special characters" });
    for (const ch of ["\xE4", "\xF6", "\xFC", "\xDF"]) {
      const b = el("button", { type: "button", tabindex: "-1" }, ch);
      b.addEventListener("mousedown", (e) => e.preventDefault());
      b.addEventListener("click", () => {
        if (!target || !document.contains(target)) return;
        const { selectionStart: s, selectionEnd: t, value } = target;
        target.value = value.slice(0, s) + ch + value.slice(t);
        target.setSelectionRange(s + 1, s + 1);
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.focus();
      });
      bar.append(b);
    }
    return bar;
  }
  function textInput(attrs = {}) {
    return el("input", {
      type: "text",
      autocomplete: "off",
      autocapitalize: "off",
      autocorrect: "off",
      spellcheck: "false",
      ...attrs
    });
  }

  // <stdin>
  var { persons, tenses, verbs } = readData("de-verbs");
  var root = document.getElementById("de-app");
  var IMP_PERSONS = ["du", "ihr", "Sie"];
  var KINDS = [
    ["all", "All"],
    ["weak", "Regular"],
    ["strong", "Strong"],
    ["mixed", "Mixed"],
    ["modal", "Modal"],
    ["irregular", "Irregular"],
    ["sep", "Separable"]
  ];
  var prefs = load("konj.prefs", { mode: "table", kind: "all", tenses: ["praesens", "perfekt", "praeteritum"] });
  var stats = load("konj.stats", { misses: {}, right: 0, wrong: 0 });
  var state = { verb: null, cells: [], rapid: null, streak: 0 };
  function personsFor(tense) {
    return tense === "imperativ" ? IMP_PERSONS : persons;
  }
  function verbPool() {
    if (prefs.kind === "all") return verbs;
    if (prefs.kind === "sep") return verbs.filter((v) => v.sep);
    return verbs.filter((v) => v.kind === prefs.kind && !v.sep);
  }
  function activeTenses(v) {
    return tenses.filter((t) => prefs.tenses.includes(t.id) && v.forms[t.id]);
  }
  function record(v, tense, i, ok) {
    const key = `${v.inf}|${tense}|${i}`;
    if (ok) {
      stats.right++;
      if (stats.misses[key] && --stats.misses[key] <= 0) delete stats.misses[key];
    } else {
      stats.wrong++;
      stats.misses[key] = (stats.misses[key] || 0) + 1;
      flagCard(`v:${v.inf}`);
    }
    save("konj.stats", stats);
  }
  function stripPronoun(answer, tense, i) {
    const p = personsFor(tense)[i];
    const options = p.split("/").map((s) => s.toLowerCase());
    const a = answer.trim();
    for (const o of options) {
      if (o !== "sie" && a.toLowerCase().startsWith(o + " ")) return a.slice(o.length + 1);
    }
    if (tense !== "imperativ" && /^sie\s/i.test(a) && i >= 2) return a.slice(4);
    return a;
  }
  function checkCell(cell) {
    const { v, tense, i, input, note } = cell;
    if (cell.done || !input.value.trim()) return null;
    const r = grade(stripPronoun(input.value, tense, i), v.forms[tense][i]);
    cell.done = true;
    input.readOnly = true;
    input.classList.add(r.ok ? "ok" : "bad");
    if (!r.ok) note.textContent = r.expected;
    else if (!r.exact) note.textContent = `spelled ${r.expected}`;
    record(v, tense, i, r.ok);
    updateScore();
    return r.ok;
  }
  function controls() {
    const modeTabs = el(
      "div",
      { class: "de-tabs", role: "tablist" },
      [
        ["table", "Full table"],
        ["rapid", "Rapid fire"],
        ["weak", "Weak spots"]
      ].map(
        ([id, label]) => el(
          "button",
          {
            type: "button",
            role: "tab",
            "aria-selected": String(prefs.mode === id),
            onclick: () => {
              prefs.mode = id;
              save("konj.prefs", prefs);
              start();
            }
          },
          label
        )
      )
    );
    const tenseChips = el(
      "div",
      { class: "de-chips" },
      el("span", { class: "de-label" }, "Tenses"),
      tenses.map(
        (t) => el(
          "button",
          {
            type: "button",
            class: "de-chip",
            "aria-pressed": String(prefs.tenses.includes(t.id)),
            onclick: () => {
              const on = prefs.tenses.includes(t.id);
              if (on && prefs.tenses.length === 1) return;
              prefs.tenses = on ? prefs.tenses.filter((x) => x !== t.id) : [...prefs.tenses, t.id];
              save("konj.prefs", prefs);
              start(state.verb);
            }
          },
          t.name
        )
      )
    );
    const kindChips = el(
      "div",
      { class: "de-chips" },
      el("span", { class: "de-label" }, "Verbs"),
      KINDS.map(
        ([id, label]) => el(
          "button",
          {
            type: "button",
            class: "de-chip",
            "aria-pressed": String(prefs.kind === id),
            onclick: () => {
              prefs.kind = id;
              save("konj.prefs", prefs);
              start();
            }
          },
          label
        )
      )
    );
    return el("div", { class: "de-controls" }, modeTabs, tenseChips, prefs.mode !== "weak" && kindChips);
  }
  function verbPicker(current) {
    const list = el(
      "datalist",
      { id: "de-verb-list" },
      verbs.map((v) => el("option", { value: v.inf }, v.en))
    );
    const input = textInput({ list: "de-verb-list", placeholder: "Pick a verb\u2026", "aria-label": "Verb" });
    input.addEventListener("change", () => {
      const v = verbs.find((x) => x.inf === input.value.trim().toLowerCase());
      if (v) start(v);
    });
    return el(
      "div",
      { class: "de-picker" },
      input,
      list,
      el("button", { type: "button", class: "de-btn", onclick: () => start(pickNext(current)) }, "Random verb \u21BB"),
      umlautBar()
    );
  }
  function pickNext(current) {
    const pool = verbPool().filter((v) => v !== current);
    return pick(pool.length ? pool : verbs);
  }
  function renderTable(v) {
    state.cells = [];
    const kindLabel = v.sep ? "separable" : v.kind === "weak" ? "regular" : v.kind;
    const head = el(
      "div",
      { class: "de-verb-head" },
      el("h2", {}, v.inf),
      el("p", {}, v.en, el("span", { class: "de-tag" }, kindLabel), el("span", { class: "de-tag" }, `Perfekt with ${v.aux}`))
    );
    const blocks = activeTenses(v).map(
      (t) => el(
        "section",
        { class: "de-tense" },
        el("h3", {}, t.name),
        personsFor(t.id).map((p, i) => {
          const input = textInput({ "aria-label": `${t.name}, ${p}` });
          const note = el("span", { class: "de-note", "aria-live": "polite" });
          const cell = { v, tense: t.id, i, input, note, done: false };
          state.cells.push(cell);
          input.addEventListener("keydown", (e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            checkCell(cell);
            const next = state.cells.find((c) => !c.done && c !== cell);
            if (next) next.input.focus();
          });
          input.addEventListener("blur", () => checkCell(cell));
          return el("label", { class: "de-row" }, el("span", { class: "de-person" }, p), el("span", { class: "de-cell" }, input, note));
        })
      )
    );
    const score = el("p", { class: "de-score", id: "de-score", "aria-live": "polite" });
    const actions = el(
      "div",
      { class: "de-actions" },
      el("button", { type: "button", class: "de-btn", onclick: () => state.cells.forEach(checkCell) }, "Check all"),
      el(
        "button",
        {
          type: "button",
          class: "de-btn subtle",
          onclick: () => {
            for (const c of state.cells) {
              if (c.done) continue;
              if (c.input.value.trim()) checkCell(c);
              else {
                c.done = true;
                c.input.readOnly = true;
                c.input.classList.add("bad");
                c.note.textContent = c.v.forms[c.tense][c.i][0];
                record(c.v, c.tense, c.i, false);
              }
            }
            updateScore();
          }
        },
        "Reveal"
      ),
      el("button", { type: "button", class: "de-btn primary", onclick: () => start(pickNext(v)) }, "Next verb \u2192")
    );
    return el("div", {}, verbPicker(v), head, el("div", { class: "de-tenses" }, blocks), score, actions);
  }
  function updateScore() {
    const done = state.cells.filter((c) => c.done);
    const right = done.filter((c) => c.input.classList.contains("ok")).length;
    const score = document.getElementById("de-score");
    if (score) score.textContent = `${right} / ${state.cells.length} correct${done.length < state.cells.length ? ` \xB7 ${state.cells.length - done.length} left` : ""}`;
  }
  function nextQuestion() {
    if (prefs.mode === "weak") {
      const keys = Object.keys(stats.misses);
      if (!keys.length) return null;
      const bag = keys.flatMap((k) => Array(Math.min(stats.misses[k], 5)).fill(k));
      const [inf, tense, i] = pick(bag).split("|");
      const v2 = verbs.find((x) => x.inf === inf);
      if (!v2 || !v2.forms[tense]) {
        delete stats.misses[`${inf}|${tense}|${i}`];
        return nextQuestion();
      }
      return { v: v2, tense, i: Number(i) };
    }
    const v = pick(verbPool());
    const ts = activeTenses(v);
    if (!ts.length) return nextQuestion();
    const t = pick(ts).id;
    return { v, tense: t, i: Math.floor(Math.random() * personsFor(t).length) };
  }
  function renderRapid() {
    const q = nextQuestion();
    state.rapid = q;
    if (!q) {
      return el(
        "div",
        { class: "de-empty" },
        el("p", {}, "No weak spots yet. Forms you get wrong in the other modes collect here."),
        el("button", { type: "button", class: "de-btn primary", onclick: () => (prefs.mode = "rapid", save("konj.prefs", prefs), start()) }, "Go to Rapid fire")
      );
    }
    const { v, tense, i } = q;
    const tName = tenses.find((t) => t.id === tense).name;
    const person = personsFor(tense)[i];
    const input = textInput({ class: "de-big-input", "aria-label": `${person} form of ${v.inf}, ${tName}` });
    const feedback = el("p", { class: "de-feedback", "aria-live": "polite" });
    let checked = false;
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (checked) return start();
      if (!input.value.trim()) return;
      checked = true;
      const r = grade(stripPronoun(input.value, tense, i), v.forms[tense][i]);
      record(v, tense, i, r.ok);
      input.readOnly = true;
      input.classList.add(r.ok ? "ok" : "bad");
      state.streak = r.ok ? state.streak + 1 : 0;
      feedback.textContent = r.ok ? r.exact ? "Richtig!" : `Richtig, spelled ${r.expected}` : `${person} ${r.expected}`;
      feedback.className = `de-feedback ${r.ok ? "ok" : "bad"}`;
      if (r.ok) setTimeout(() => document.contains(input) && start(), r.exact ? 700 : 1600);
      else feedback.append(el("span", { class: "de-hint" }, " \xB7 Enter to continue"));
    });
    const remaining = prefs.mode === "weak" ? Object.keys(stats.misses).length : null;
    const card = el(
      "div",
      { class: "de-rapid" },
      el("p", { class: "de-rapid-meta" }, tName, " \xB7 ", v.en),
      el("p", { class: "de-rapid-prompt" }, el("span", { class: "de-person" }, person), " ", el("strong", {}, v.inf)),
      input,
      umlautBar(),
      feedback,
      el(
        "p",
        { class: "de-rapid-foot" },
        `Streak ${state.streak}`,
        remaining != null ? ` \xB7 ${remaining} weak form${remaining === 1 ? "" : "s"} left` : ""
      )
    );
    setTimeout(() => input.focus(), 0);
    return card;
  }
  function start(verb) {
    fill(root, controls());
    if (prefs.mode === "table") {
      state.verb = verb || pickNext(null);
      root.append(renderTable(state.verb));
    } else {
      root.append(renderRapid());
    }
  }
  start();
})();
