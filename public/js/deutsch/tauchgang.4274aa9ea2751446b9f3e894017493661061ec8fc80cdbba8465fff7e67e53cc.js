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
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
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
  var phrases = readData("de-phrases");
  var root = document.getElementById("de-app");
  var ZONES = [
    { id: "sunlight", name: "Sonnenlichtzone", en: "Sunlight zone", from: 0, gain: 25, drain: 2, refill: 12, how: "Pick the matching translation (keys 1\u20134)." },
    { id: "twilight", name: "D\xE4mmerungszone", en: "Twilight zone", from: 200, gain: 80, drain: 1.5, refill: 15, how: "Type the missing word." },
    { id: "midnight", name: "Mitternachtszone", en: "Midnight zone", from: 1e3, gain: 250, drain: 1.2, refill: 18, how: "Translate into German." },
    { id: "abyss", name: "Tiefsee", en: "The abyss", from: 4e3, gain: 300, drain: 1.4, refill: 20, how: "Put the words in order." }
  ];
  var WRONG_PENALTY = 12;
  var PX_PER_STEP = 120;
  var LANDMARKS = [
    { depth: 3800, text: "3.800 m \xB7 Tiefe der Titanic", en: "Depth of the Titanic wreck" },
    { depth: 10935, text: "10.935 m \xB7 Challengertief", en: "The deepest point of the ocean" }
  ];
  var record = load("dive", { best: 0, runs: 0 });
  var zoneAt = (d) => ZONES.findLast((z) => d >= z.from);
  var fmt = (m) => `${Math.round(m).toLocaleString("de-DE")} m`;
  var game = null;
  function newGame() {
    return {
      phase: "question",
      // question | feedback | over
      depth: 0,
      // target depth in metres
      shown: 0,
      // animated depth
      oxygen: 100,
      streak: 0,
      correct: 0,
      missed: [],
      queues: {},
      zone: ZONES[0],
      q: null
    };
  }
  function draw(zoneId) {
    const qs = game.queues[zoneId] ||= [];
    if (!qs.length) qs.push(...shuffle(phrases[zoneId]));
    return qs.pop();
  }
  function multipleChoice() {
    const item = draw("sunlight");
    const toEn = Math.random() < 0.5;
    const [from, to] = toEn ? ["de", "en"] : ["en", "de"];
    const others = shuffle(phrases.sunlight.filter((p) => p !== item)).slice(0, 3);
    const options = shuffle([item, ...others]);
    let chosen = null;
    const buttons = options.map(
      (o, i) => el(
        "button",
        {
          type: "button",
          class: "dive-option",
          onclick: () => {
            chosen = o;
            submit();
          }
        },
        el("kbd", {}, i + 1),
        o[to]
      )
    );
    const node = el(
      "div",
      {},
      el("p", { class: "dive-direction" }, toEn ? "What does this mean?" : "How do you say this in German?"),
      el("p", { class: "dive-prompt", lang: from }, item[from]),
      el("div", { class: "dive-options" }, buttons)
    );
    return {
      node,
      review: [item.de, item.en],
      keys: (e) => {
        const n = Number(e.key);
        if (n >= 1 && n <= options.length) buttons[n - 1].click();
      },
      check: () => {
        if (!chosen) return null;
        buttons.forEach((b, i) => {
          b.disabled = true;
          if (options[i] === item) b.classList.add("ok");
          else if (options[i] === chosen) b.classList.add("bad");
        });
        return { ok: chosen === item, exact: true, answer: item[to] };
      }
    };
  }
  function cloze() {
    const item = draw("twilight");
    const [, before, word, after] = item.de.match(/^(.*)\[(.+?)\](.*)$/);
    const input = textInput({ class: "dive-gap", size: Math.max(word.length, 4), "aria-label": "Missing word" });
    const node = el(
      "div",
      {},
      el("p", { class: "dive-direction" }, item.en),
      el("p", { class: "dive-prompt", lang: "de" }, before, input, after)
    );
    const full = item.de.replace(/[[\]]/g, "");
    return {
      node,
      focus: input,
      review: [full, item.en],
      check: () => {
        if (!input.value.trim()) return null;
        input.readOnly = true;
        const r = grade(input.value, word, { typos: word.length >= 6 ? 1 : 0 });
        input.classList.add(r.ok ? "ok" : "bad");
        return { ...r, answer: full };
      }
    };
  }
  function translate() {
    const item = draw("midnight");
    const input = textInput({ class: "dive-text", placeholder: "Auf Deutsch\u2026", "aria-label": "German translation" });
    const node = el(
      "div",
      {},
      el("p", { class: "dive-direction" }, "Translate into German"),
      el("p", { class: "dive-prompt", lang: "en" }, item.en),
      input
    );
    return {
      node,
      focus: input,
      disputable: true,
      review: [item.de[0], item.en],
      check: () => {
        if (!input.value.trim()) return null;
        input.readOnly = true;
        const r = grade(input.value, item.de, { typos: 1 });
        input.classList.add(r.ok ? "ok" : "bad");
        return { ...r, answer: r.expected };
      }
    };
  }
  function wordOrder() {
    const item = draw("abyss");
    const words = item.de.replace(/[.,!?]/g, "").split(/\s+/);
    const tiles = shuffle(words.map((w, i) => ({ w, i })));
    const placed = [];
    const line = el("div", { class: "dive-line", "aria-live": "polite" });
    const bank = el("div", { class: "dive-bank" });
    function render() {
      fill(
        line,
        ...placed.length ? placed.map((t) => el("button", { type: "button", class: "dive-tile placed", onclick: () => unplace(t) }, t.w)) : [el("span", { class: "dive-line-hint" }, "Tap words in order\u2026")]
      );
      fill(
        bank,
        ...tiles.map(
          (t) => el("button", { type: "button", class: "dive-tile", disabled: placed.includes(t), onclick: () => place(t) }, t.w)
        )
      );
    }
    function place(t) {
      if (!placed.includes(t)) placed.push(t);
      render();
    }
    function unplace(t) {
      placed.splice(placed.indexOf(t), 1);
      render();
    }
    render();
    const node = el(
      "div",
      {},
      el("p", { class: "dive-direction" }, "Build the German sentence"),
      el("p", { class: "dive-prompt", lang: "en" }, item.en),
      line,
      bank
    );
    return {
      node,
      disputable: true,
      review: [item.de, item.en],
      keys: (e) => {
        if (e.key === "Backspace" && placed.length) {
          e.preventDefault();
          placed.pop();
          render();
        }
      },
      check: () => {
        if (placed.length < words.length) return null;
        const ok = placed.map((t) => t.w).join(" ") === words.join(" ");
        line.classList.add(ok ? "ok" : "bad");
        fill(bank);
        line.querySelectorAll("button").forEach((b) => b.disabled = true);
        return { ok, exact: true, answer: item.de };
      }
    };
  }
  var BUILDERS = { sunlight: multipleChoice, twilight: cloze, midnight: translate, abyss: wordOrder };
  var ui = {};
  function buildShell() {
    ui.canvas = el("canvas", { class: "dive-canvas", "aria-hidden": "true" });
    ui.depth = el("span", { class: "dive-depth" });
    ui.zone = el("span", { class: "dive-zone" });
    ui.o2fill = el("span", { class: "dive-o2-fill" });
    ui.o2 = el("span", { class: "dive-o2", role: "meter", "aria-label": "Oxygen", "aria-valuemin": 0, "aria-valuemax": 100 }, el("span", { class: "dive-o2-label" }, "O\u2082"), el("span", { class: "dive-o2-track" }, ui.o2fill));
    ui.streak = el("span", { class: "dive-streak" });
    ui.banner = el("div", { class: "dive-banner", "aria-live": "polite" });
    ui.panel = el("div", { class: "dive-panel" });
    ui.hud = el("div", { class: "dive-hud" }, el("div", {}, ui.depth, ui.zone), el("div", { class: "dive-hud-right" }, ui.o2, ui.streak));
    ui.wrap = el("div", { class: "dive" }, ui.canvas, ui.hud, ui.banner, ui.panel);
    fill(root, ui.wrap);
  }
  function showIntro() {
    ui.hud.hidden = true;
    ui.panel.className = "dive-panel intro";
    fill(
      ui.panel,
      el("h2", {}, "Tauchgang"),
      el("p", {}, "Every right answer takes the U-Boot deeper. Your oxygen drains while you think: right answers top it up, wrong ones cost extra."),
      el(
        "ul",
        { class: "dive-zones" },
        ZONES.map((z) => el("li", {}, el("strong", {}, `${fmt(z.from)}+`), ` ${z.name}: ${z.how}`))
      ),
      record.best ? el("p", { class: "dive-best" }, `Best dive: ${fmt(record.best)}`) : null,
      el(
        "div",
        { class: "dive-actions start" },
        el("button", { type: "button", class: "de-btn primary", id: "dive-start", onclick: () => startGame() }, "Abtauchen \u2193"),
        // Zones you've reached before can be started directly.
        ZONES.slice(1).filter((z) => record.best >= z.from).map((z) => el("button", { type: "button", class: "de-btn subtle", onclick: () => startGame(z.from) }, `Start at ${fmt(z.from)}`))
      )
    );
    ui.panel.querySelector("#dive-start").focus();
  }
  function startGame(from = 0) {
    game = newGame();
    game.depth = game.shown = from;
    scene.lastZone = null;
    scene.landmarks.clear();
    ui.hud.hidden = false;
    ui.panel.className = "dive-panel";
    nextQuestion();
  }
  function nextQuestion() {
    game.phase = "question";
    game.zone = zoneAt(game.depth);
    game.q = BUILDERS[game.zone.id]();
    const submitRow = game.zone.id === "sunlight" ? null : el("div", { class: "dive-actions" }, game.q.focus ? umlautBar() : null, el("button", { type: "button", class: "de-btn primary", onclick: submit }, "Check \u21B5"));
    fill(ui.panel, game.q.node, submitRow);
    game.q.focus?.focus();
  }
  function submit() {
    if (!game || game.phase !== "question") return;
    const r = game.q.check();
    if (!r) return;
    game.phase = "feedback";
    if (r.ok) onCorrect(r);
    else onWrong(r);
  }
  function onCorrect(r) {
    game.correct++;
    game.streak++;
    game.oxygen = Math.min(100, game.oxygen + game.zone.refill);
    game.depth += game.zone.gain;
    const msg = el("p", { class: "dive-feedback ok" }, pickPraise(), r.exact ? null : el("span", {}, ` \xB7 ${r.answer}`));
    ui.panel.append(msg);
    setTimeout(nextQuestion, r.exact ? 650 : 1800);
  }
  function onWrong(r) {
    game.streak = 0;
    game.oxygen -= WRONG_PENALTY;
    game.missed.push(game.q.review);
    if (game.oxygen <= 0) return gameOver();
    const cont = el("button", { type: "button", class: "de-btn primary", onclick: nextQuestion }, "Weiter \u21B5");
    const dispute = game.q.disputable && el(
      "button",
      {
        type: "button",
        class: "de-btn subtle",
        onclick: () => {
          game.missed.pop();
          game.oxygen = Math.min(100, game.oxygen + WRONG_PENALTY);
          onCorrect({ exact: true });
          cont.remove();
          dispute.remove();
        }
      },
      "I was right"
    );
    ui.panel.querySelector(".dive-actions")?.remove();
    ui.panel.append(el("p", { class: "dive-feedback bad" }, el("span", { class: "dive-label" }, "Answer: "), el("span", { lang: "de" }, r.answer)), el("div", { class: "dive-actions" }, dispute, cont));
    cont.focus();
  }
  var PRAISE = ["Richtig!", "Super!", "Genau!", "Toll!", "Prima!", "Sehr gut!", "Klasse!"];
  function pickPraise() {
    return game.streak >= 5 && game.streak % 5 === 0 ? `${game.streak} in Folge!` : PRAISE[Math.floor(Math.random() * PRAISE.length)];
  }
  function gameOver() {
    game.phase = "over";
    game.oxygen = 0;
    const best = game.depth > record.best;
    record.best = Math.max(record.best, game.depth);
    record.runs++;
    save("dive", record);
    ui.panel.className = "dive-panel intro";
    fill(
      ui.panel,
      el("h2", {}, "Sauerstoff leer!"),
      el("p", { class: "dive-result" }, `You reached ${fmt(game.depth)} in the ${game.zone.en.toLowerCase()}.`),
      el("p", { class: "dive-best" }, best ? "New best dive!" : `Best: ${fmt(record.best)}`),
      game.missed.length ? el(
        "details",
        { class: "dive-review", open: true },
        el("summary", {}, `Review (${game.missed.length})`),
        el(
          "ul",
          {},
          game.missed.map(([de, en]) => el("li", {}, el("strong", { lang: "de" }, de), el("span", {}, en)))
        )
      ) : null,
      el("button", { type: "button", class: "de-btn primary", id: "dive-again", onclick: () => startGame() }, "Nochmal \u2193")
    );
    ui.panel.querySelector("#dive-again").focus();
  }
  document.addEventListener("keydown", (e) => {
    if (!game || game.phase === "over") return;
    if (game.phase === "feedback") return;
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    } else if (!(e.target instanceof HTMLInputElement)) {
      game.q.keys?.(e);
    }
  });
  var COLOR_STOPS = [
    [0, [79, 179, 232]],
    [200, [29, 111, 165]],
    [1e3, [12, 47, 87]],
    [4e3, [4, 18, 42]],
    [11e3, [1, 3, 8]]
  ];
  function colorAt(d) {
    for (let i = 1; i < COLOR_STOPS.length; i++) {
      const [d1, c1] = COLOR_STOPS[i];
      const [d0, c0] = COLOR_STOPS[i - 1];
      if (d <= d1 || i === COLOR_STOPS.length - 1) {
        const t = Math.max(0, Math.min(1, (d - d0) / (d1 - d0)));
        return c0.map((c, k) => Math.round(c + (c1[k] - c) * t));
      }
    }
  }
  var rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  var scene = { w: 0, h: 0, t: 0, snow: [], bubbles: [], creatures: [], lastBanner: 0, landmarks: /* @__PURE__ */ new Set(), lastZone: null };
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const { width, height } = ui.canvas.getBoundingClientRect();
    scene.w = width;
    scene.h = height;
    ui.canvas.width = Math.round(width * dpr);
    ui.canvas.height = Math.round(height * dpr);
    ui.canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!scene.snow.length) {
      for (let i = 0; i < 70; i++) {
        scene.snow.push({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 1.6 + 0.4, drift: Math.random() * 6 + 2 });
      }
    }
  }
  function subPos() {
    return { x: scene.w * 0.5, y: Math.min(scene.h * 0.3, 150) + Math.sin(scene.t * 1.3) * 4 };
  }
  function spawnCreature(zone) {
    const kinds = {
      sunlight: ["fish", "fish", "fish"],
      twilight: ["fish", "jelly", "jelly"],
      midnight: ["jelly", "angler", "angler"],
      abyss: ["angler", "jelly"]
    }[zone.id];
    const kind = kinds[Math.floor(Math.random() * kinds.length)];
    const dir = Math.random() < 0.5 ? 1 : -1;
    scene.creatures.push({
      kind,
      dir,
      x: dir > 0 ? -60 : scene.w + 60,
      y: scene.h * (0.15 + Math.random() * 0.75),
      speed: kind === "fish" ? 30 + Math.random() * 40 : 8 + Math.random() * 12,
      size: kind === "fish" ? 8 + Math.random() * 8 : 12 + Math.random() * 10,
      hue: Math.random() * 60 + 170,
      phase: Math.random() * 10,
      school: kind === "fish" ? Math.floor(Math.random() * 4) + 1 : 1
    });
  }
  function drawFish(ctx, c, alpha) {
    ctx.fillStyle = `rgba(10,30,50,${0.55 * alpha})`;
    for (let k = 0; k < c.school; k++) {
      const x = c.x - c.dir * k * 22 + Math.sin(c.phase + k) * 4;
      const y = c.y + (k % 2 ? 12 : -8) * (k > 0) + Math.sin(scene.t * 2 + k) * 3;
      const s = c.size * (1 - k * 0.1);
      const wag = Math.sin(scene.t * 10 + k) * s * 0.25;
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * 0.45, 0, 0, Math.PI * 2);
      ctx.moveTo(x - c.dir * s * 0.8, y);
      ctx.lineTo(x - c.dir * s * 1.6, y - s * 0.5 + wag);
      ctx.lineTo(x - c.dir * s * 1.6, y + s * 0.5 + wag);
      ctx.fill();
    }
  }
  function drawJelly(ctx, c) {
    const pulse = 1 + Math.sin(scene.t * 2 + c.phase) * 0.12;
    const s = c.size * pulse;
    const glow = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, s * 2.5);
    glow.addColorStop(0, `hsla(${c.hue},90%,70%,0.35)`);
    glow.addColorStop(1, `hsla(${c.hue},90%,70%,0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(c.x - s * 3, c.y - s * 3, s * 6, s * 6);
    ctx.fillStyle = `hsla(${c.hue},90%,75%,0.6)`;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, s, s * 0.7, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = `hsla(${c.hue},90%,75%,0.45)`;
    ctx.lineWidth = 1;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(c.x + k * s * 0.35, c.y);
      for (let j = 1; j <= 5; j++) {
        ctx.lineTo(c.x + k * s * 0.35 + Math.sin(scene.t * 2 + j + k + c.phase) * 3, c.y + j * s * 0.4);
      }
      ctx.stroke();
    }
  }
  function drawAngler(ctx, c) {
    const s = c.size;
    const lureX = c.x + c.dir * s * 1.6;
    const lureY = c.y - s * 1.1 + Math.sin(scene.t * 3 + c.phase) * 2;
    ctx.fillStyle = "rgba(40,50,60,0.55)";
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, s * 1.2, s * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(60,70,80,0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(c.x + c.dir * s * 0.4, c.y - s * 0.8);
    ctx.quadraticCurveTo(c.x + c.dir * s * 1.2, c.y - s * 1.8, lureX, lureY);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.beginPath();
    ctx.arc(c.x + c.dir * s * 0.6, c.y + s * 0.2, 1.5, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(lureX, lureY, 0, lureX, lureY, s * 1.8);
    const flicker = 0.75 + Math.sin(scene.t * 7 + c.phase) * 0.15;
    glow.addColorStop(0, `rgba(190,255,230,${flicker})`);
    glow.addColorStop(0.2, `rgba(120,240,210,${0.4 * flicker})`);
    glow.addColorStop(1, "rgba(120,240,210,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lureX - s * 2, lureY - s * 2, s * 4, s * 4);
  }
  function drawSub(ctx, { x, y }, lit) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#eec35e";
    ctx.beginPath();
    ctx.ellipse(0, 0, 58, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c99a35";
    ctx.beginPath();
    ctx.ellipse(0, 6, 54, 12, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = "#eec35e";
    ctx.beginPath();
    ctx.roundRect(-14, -34, 30, 18, 5);
    ctx.fill();
    ctx.strokeStyle = "#c99a35";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, -34);
    ctx.lineTo(6, -44);
    ctx.lineTo(14, -44);
    ctx.stroke();
    ctx.fillStyle = "#c99a35";
    ctx.beginPath();
    ctx.moveTo(-50, -4);
    ctx.lineTo(-66, -16);
    ctx.lineTo(-62, 0);
    ctx.lineTo(-66, 16);
    ctx.lineTo(-50, 4);
    ctx.fill();
    const blade = Math.abs(Math.sin(scene.t * 14)) * 10 + 2;
    ctx.fillStyle = "#8a6a25";
    ctx.fillRect(-72, -blade, 4, blade * 2);
    for (const px of [-22, 0, 22]) {
      ctx.fillStyle = "#6b5220";
      ctx.beginPath();
      ctx.arc(px, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = lit ? "#fff4c2" : "#9fd8f5";
      ctx.beginPath();
      ctx.arc(px, -2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lit ? "#fffbe6" : "#c99a35";
    ctx.beginPath();
    ctx.arc(56, 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  var dark = null;
  function frame(now) {
    const dt = Math.min(0.1, (now - (scene.last || now)) / 1e3);
    scene.last = now;
    scene.t += dt;
    const ctx = ui.canvas.getContext("2d");
    const { w, h } = scene;
    const g = game;
    const shownBefore = g ? g.shown : 0;
    if (g) {
      g.shown += (g.depth - g.shown) * Math.min(1, dt * 2.2);
      if (g.phase === "question") {
        g.oxygen -= g.zone.drain * dt;
        if (g.oxygen <= 0) {
          game.missed.push(game.q.review);
          gameOver();
        }
      }
      updateHud();
    }
    const depth = g ? g.shown : 0;
    const zone = zoneAt(depth);
    const scroll = g ? (g.shown - shownBefore) / zone.gain * PX_PER_STEP : 0;
    const top = colorAt(depth);
    const bottom = colorAt(depth + 400);
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, rgb(top));
    bg.addColorStop(1, rgb(bottom));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    if (depth < 260) {
      const a = (1 - depth / 260) * 0.12;
      ctx.fillStyle = `rgba(255,255,240,${a})`;
      for (let k = 0; k < 5; k++) {
        const x0 = (k + 0.5) / 5 * w + Math.sin(scene.t * 0.4 + k) * 30;
        ctx.beginPath();
        ctx.moveTo(x0 - 20, 0);
        ctx.lineTo(x0 + 20, 0);
        ctx.lineTo(x0 + 90, h);
        ctx.lineTo(x0 + 10, h);
        ctx.fill();
      }
    }
    const sub = subPos();
    const step = zone.gain;
    ctx.font = "11px 'Fira Code', monospace";
    ctx.textAlign = "right";
    const first = Math.floor((depth - sub.y / PX_PER_STEP * step) / step) * step;
    for (let d = Math.max(0, first); d < depth + (h - sub.y) / PX_PER_STEP * step + step; d += step) {
      const y = sub.y + (d - depth) / step * PX_PER_STEP;
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(w - 14, y, 14, 1);
      ctx.fillText(fmt(d), w - 18, y + 4);
    }
    ctx.fillStyle = `rgba(255,255,255,${depth > 150 ? 0.45 : 0.25})`;
    for (const p of scene.snow) {
      p.y -= scroll * (0.6 + p.r * 0.3) + p.drift * dt * 0.3;
      p.x += Math.sin(scene.t + p.drift) * 0.1;
      if (p.y < -5) p.y = h + 5, p.x = Math.random() * w;
      if (p.y > h + 5) p.y = -5, p.x = Math.random() * w;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (g && Math.random() < dt * 0.25 && scene.creatures.length < 5) spawnCreature(zone);
    scene.creatures = scene.creatures.filter((c) => c.x > -120 && c.x < w + 120 && c.y > -100);
    for (const c of scene.creatures) {
      c.x += c.dir * c.speed * dt;
      c.y -= scroll * 0.8;
      c.phase += dt;
      if (c.kind === "fish") drawFish(ctx, c, Math.max(0.2, 1 - depth / 1500));
    }
    if (Math.random() < dt * (g && g.phase !== "over" ? 12 : 4)) {
      scene.bubbles.push({ x: sub.x - 70, y: sub.y + (Math.random() - 0.5) * 10, r: Math.random() * 3 + 1.5, life: 1 });
    }
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1;
    scene.bubbles = scene.bubbles.filter((b) => b.life > 0);
    for (const b of scene.bubbles) {
      b.y -= 40 * dt + scroll;
      b.x += Math.sin(scene.t * 4 + b.r) * 0.4 - 15 * dt;
      b.life -= dt * 0.5;
      ctx.globalAlpha = Math.max(0, b.life);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const darkness = Math.min(0.9, Math.max(0, (depth - 250) / 3e3) * 0.9);
    if (darkness > 0) {
      dark ||= document.createElement("canvas");
      if (dark.width !== ui.canvas.width || dark.height !== ui.canvas.height) {
        dark.width = ui.canvas.width;
        dark.height = ui.canvas.height;
      }
      const dctx = dark.getContext("2d");
      const dpr = ui.canvas.width / w;
      dctx.setTransform(1, 0, 0, 1, 0, 0);
      dctx.clearRect(0, 0, dark.width, dark.height);
      dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dctx.fillStyle = `rgba(0,0,6,${darkness})`;
      dctx.fillRect(0, 0, w, h);
      dctx.globalCompositeOperation = "destination-out";
      const halo = dctx.createRadialGradient(sub.x, sub.y, 10, sub.x, sub.y, 120);
      halo.addColorStop(0, "rgba(0,0,0,0.9)");
      halo.addColorStop(1, "rgba(0,0,0,0)");
      dctx.fillStyle = halo;
      dctx.fillRect(0, 0, w, h);
      const lx = sub.x + 56;
      const ly = sub.y + 4;
      const ang = 0.35 + Math.sin(scene.t * 0.5) * 0.12;
      const len = Math.max(w, h);
      const cone = dctx.createRadialGradient(lx, ly, 0, lx, ly, len * 0.7);
      cone.addColorStop(0, "rgba(0,0,0,0.85)");
      cone.addColorStop(1, "rgba(0,0,0,0)");
      dctx.fillStyle = cone;
      dctx.beginPath();
      dctx.moveTo(lx, ly);
      dctx.lineTo(lx + Math.cos(ang - 0.28) * len, ly + Math.sin(ang - 0.28) * len);
      dctx.lineTo(lx + Math.cos(ang + 0.28) * len, ly + Math.sin(ang + 0.28) * len);
      dctx.closePath();
      dctx.fill();
      dctx.globalCompositeOperation = "source-over";
      ctx.drawImage(dark, 0, 0, w, h);
    }
    drawSub(ctx, sub, darkness > 0.1);
    for (const c of scene.creatures) {
      if (c.kind === "jelly") drawJelly(ctx, c);
      if (c.kind === "angler") drawAngler(ctx, c);
    }
    if (g && g.phase !== "over") {
      const z = zoneAt(g.depth);
      if (scene.lastZone && z !== scene.lastZone) banner(`${z.name} \xB7 ${fmt(z.from)}`, `${z.en}: ${z.how}`);
      scene.lastZone = z;
      for (const l of LANDMARKS) {
        if (g.depth >= l.depth && !scene.landmarks.has(l.depth)) {
          scene.landmarks.add(l.depth);
          banner(l.text, l.en);
        }
      }
    }
    requestAnimationFrame(frame);
  }
  function banner(title, sub) {
    fill(ui.banner, el("strong", {}, title), el("span", {}, sub));
    ui.banner.classList.remove("show");
    void ui.banner.offsetWidth;
    ui.banner.classList.add("show");
  }
  function updateHud() {
    const g = game;
    ui.depth.textContent = fmt(g.shown);
    ui.zone.textContent = zoneAt(g.depth).name;
    const o2 = Math.max(0, g.oxygen);
    ui.o2fill.style.width = `${o2}%`;
    ui.o2.setAttribute("aria-valuenow", Math.round(o2));
    ui.o2.classList.toggle("low", o2 < 25);
    ui.streak.textContent = g.streak >= 2 ? `${g.streak}\xD7 Serie` : "";
  }
  buildShell();
  new ResizeObserver(resize).observe(ui.canvas);
  resize();
  showIntro();
  requestAnimationFrame(frame);
})();
