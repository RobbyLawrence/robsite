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
  var { words } = readData("de-vocab");
  var { verbs } = readData("de-verbs");
  var root = document.getElementById("de-app");
  var TOPICS = [
    ["people", "Menschen"],
    ["home", "Zuhause"],
    ["food", "Essen"],
    ["town", "Stadt"],
    ["travel", "Reisen"],
    ["time", "Zeit"],
    ["nature", "Natur"],
    ["body", "K\xF6rper"],
    ["work", "Arbeit & Dinge"],
    ["clothes", "Kleidung"],
    ["adj", "Adjektive"],
    ["small", "Kleine W\xF6rter"],
    ["verbs", "Verben"]
  ];
  var CARDS = [
    ...words.map((w) => ({
      id: `w:${w.de}`,
      topic: w.topic,
      en: w.pluralOnly ? `${w.en} (plural)` : w.en,
      answer: w.article ? `${w.article} ${w.de}` : w.de,
      noun: w.article ? w.de : null,
      extra: w.plural ? `Plural: die ${w.plural}` : w.article && !w.pluralOnly ? "No plural" : null
    })),
    ...verbs.map((v) => ({ id: `v:${v.inf}`, topic: "verbs", en: v.en, answer: v.inf, noun: null, extra: null }))
  ];
  var prefs = load("vocab.prefs", { topics: TOPICS.map(([id]) => id), direction: "en-de", fresh: 10 });
  var progress = load("vocab", { cards: {} });
  var session = null;
  function selectedCards() {
    return CARDS.filter((c) => prefs.topics.includes(c.topic));
  }
  function counts(cards) {
    const now = Date.now();
    let fresh = 0;
    let learning = 0;
    let known = 0;
    let due = 0;
    for (const c of cards) {
      const p = progress.cards[c.id];
      if (!p) fresh++;
      else {
        if (p.box >= 3) known++;
        else learning++;
        if (p.due <= now) due++;
      }
    }
    return { fresh, learning, known, due };
  }
  function schedule(card, ok) {
    const p = progress.cards[card.id] || { box: 0, due: 0 };
    p.box = ok ? Math.min(5, p.box + 1) : 0;
    p.due = Date.now() + BOX_INTERVALS[p.box];
    progress.cards[card.id] = p;
    save("vocab", progress);
  }
  function renderSetup() {
    const cards = selectedCards();
    const c = counts(cards);
    const total = cards.length || 1;
    const meter = el(
      "div",
      { class: "voc-meter", role: "img", "aria-label": `${c.known} known, ${c.learning} learning, ${c.fresh} new` },
      el("span", { class: "known", style: `width:${c.known / total * 100}%` }),
      el("span", { class: "learning", style: `width:${c.learning / total * 100}%` })
    );
    const topicChips = el(
      "div",
      { class: "de-chips" },
      el("span", { class: "de-label" }, "Topics"),
      el(
        "button",
        {
          type: "button",
          class: "de-chip",
          "aria-pressed": String(prefs.topics.length === TOPICS.length),
          onclick: () => {
            prefs.topics = prefs.topics.length === TOPICS.length ? [] : TOPICS.map(([id]) => id);
            save("vocab.prefs", prefs);
            renderSetup();
          }
        },
        "All"
      ),
      TOPICS.map(
        ([id, label]) => el(
          "button",
          {
            type: "button",
            class: "de-chip",
            "aria-pressed": String(prefs.topics.includes(id)),
            onclick: () => {
              prefs.topics = prefs.topics.includes(id) ? prefs.topics.filter((t) => t !== id) : [...prefs.topics, id];
              save("vocab.prefs", prefs);
              renderSetup();
            }
          },
          label
        )
      )
    );
    const option = (key, value, label) => el(
      "button",
      {
        type: "button",
        class: "de-chip",
        "aria-pressed": String(prefs[key] === value),
        onclick: () => {
          prefs[key] = value;
          save("vocab.prefs", prefs);
          renderSetup();
        }
      },
      label
    );
    const plan = Math.min(c.due, 40) + Math.min(c.fresh, prefs.fresh);
    fill(
      root,
      el(
        "div",
        { class: "voc-stats" },
        el("div", {}, el("strong", {}, c.known), " known"),
        el("div", {}, el("strong", {}, c.learning), " learning"),
        el("div", {}, el("strong", {}, c.fresh), " new"),
        el("div", {}, el("strong", {}, c.due), " due now")
      ),
      meter,
      el(
        "div",
        { class: "de-controls" },
        topicChips,
        el(
          "div",
          { class: "de-chips" },
          el("span", { class: "de-label" }, "Direction"),
          option("direction", "en-de", "English \u2192 type German"),
          option("direction", "de-en", "German \u2192 English (flip)")
        ),
        el(
          "div",
          { class: "de-chips" },
          el("span", { class: "de-label" }, "New words"),
          [5, 10, 20].map((n) => option("fresh", n, String(n)))
        )
      ),
      el(
        "div",
        { class: "de-actions" },
        el(
          "button",
          { type: "button", class: "de-btn primary", id: "voc-start", disabled: !plan, onclick: startSession },
          plan ? `Start: ${plan} card${plan === 1 ? "" : "s"} \u2192` : "Nothing due. Pick more topics or come back later"
        )
      )
    );
    document.getElementById("voc-start").focus();
  }
  function startSession() {
    const now = Date.now();
    const cards = selectedCards();
    const due = cards.filter((c) => progress.cards[c.id] && progress.cards[c.id].due <= now).sort((a, b) => progress.cards[a.id].due - progress.cards[b.id].due).slice(0, 40);
    const fresh = cards.filter((c) => !progress.cards[c.id]).slice(0, prefs.fresh);
    session = { queue: shuffle([...due, ...fresh]), total: due.length + fresh.length, right: 0, wrong: 0, seen: 0 };
    nextCard();
  }
  function requeue(card) {
    session.queue.splice(Math.min(3, session.queue.length), 0, card);
  }
  function nextCard() {
    const card = session.queue.shift();
    if (!card) return renderDone();
    if (prefs.direction === "en-de") renderTyped(card);
    else renderFlip(card);
  }
  function frame(card, ...body) {
    const left = session.queue.length + 1;
    fill(
      root,
      el(
        "div",
        { class: "voc-top" },
        el("button", { type: "button", class: "de-btn subtle", onclick: renderSetup }, "\u2190 Stop"),
        el("span", {}, `${left} left`)
      ),
      el("div", { class: "voc-card" }, el("p", { class: "voc-topic" }, TOPICS.find(([id]) => id === card.topic)[1]), ...body)
    );
  }
  function alsoFits(card, answer) {
    const words2 = (s) => new Set(s.toLowerCase().split(/[^a-zäöüß]+/).filter((w) => w.length > 2 && w !== "the"));
    const mine = words2(card.en);
    return CARDS.find((c) => c !== card && grade(answer, c.answer).ok && [...words2(c.en)].some((w) => mine.has(w)));
  }
  function renderTyped(card) {
    const input = textInput({ class: "de-big-input", placeholder: card.noun ? "der / die / das \u2026" : "Auf Deutsch\u2026", "aria-label": `German for ${card.en}` });
    const feedback = el("div", { class: "voc-feedback", "aria-live": "polite" });
    let done = false;
    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (done) return nextCard();
      const value = input.value.trim();
      if (!value) return;
      done = true;
      input.readOnly = true;
      const r = grade(value, card.answer, { typos: card.answer.length >= 6 ? 1 : 0 });
      let verdict;
      let msg;
      if (r.ok) {
        verdict = "ok";
        msg = r.exact ? "Richtig!" : `Richtig, spelled ${card.answer}`;
      } else if (card.noun && grade(value.split(/\s+/).pop(), card.noun).ok) {
        verdict = "almost";
        msg = `Watch the article: ${card.answer}`;
      } else {
        const other = alsoFits(card, value);
        if (other) {
          verdict = "almost";
          msg = `${other.answer} works too, but this card is ${card.answer}`;
        } else {
          verdict = "bad";
          msg = card.answer;
        }
      }
      resolve(card, verdict);
      input.classList.add(verdict === "ok" ? "ok" : verdict === "almost" ? "almost" : "bad");
      fill(
        feedback,
        el("p", { class: `voc-answer ${verdict}`, lang: "de" }, msg),
        card.extra ? el("p", { class: "voc-extra" }, card.extra) : null,
        el("p", { class: "de-hint" }, "Enter to continue")
      );
    });
    frame(card, el("p", { class: "voc-prompt" }, card.en), input, umlautBar(), feedback);
    input.focus();
  }
  function renderFlip(card) {
    const back = el("div", { class: "voc-back", hidden: true });
    const reveal = el("button", { type: "button", class: "de-btn primary", onclick: flip }, "Show answer (Space)");
    let flipped = false;
    function flip() {
      if (flipped) return;
      flipped = true;
      reveal.remove();
      back.hidden = false;
      fill(
        back,
        el("p", { class: "voc-prompt small" }, card.en),
        card.extra ? el("p", { class: "voc-extra" }, card.extra) : null,
        el(
          "div",
          { class: "de-actions" },
          el("button", { type: "button", class: "de-btn", onclick: () => answer("bad") }, "1 \xB7 Didn't know"),
          el("button", { type: "button", class: "de-btn primary", onclick: () => answer("ok") }, "2 \xB7 Knew it")
        )
      );
    }
    function answer(verdict) {
      document.removeEventListener("keydown", onKey);
      resolve(card, verdict);
      nextCard();
    }
    function onKey(e) {
      if (!document.contains(back)) return document.removeEventListener("keydown", onKey);
      if (e.key === " " && !flipped) {
        e.preventDefault();
        flip();
      } else if (flipped && (e.key === "1" || e.key === "2")) {
        answer(e.key === "2" ? "ok" : "bad");
      }
    }
    document.addEventListener("keydown", onKey);
    frame(card, el("p", { class: "voc-prompt", lang: "de" }, card.answer), reveal, back);
    reveal.focus();
  }
  function resolve(card, verdict) {
    session.seen++;
    if (verdict === "ok") {
      session.right++;
      schedule(card, true);
    } else if (verdict === "almost") {
      requeue(card);
    } else {
      session.wrong++;
      schedule(card, false);
      requeue(card);
    }
  }
  function renderDone() {
    const c = counts(selectedCards());
    fill(
      root,
      el(
        "div",
        { class: "voc-card done" },
        el("h2", {}, "Fertig!"),
        el("p", {}, `${session.right} right, ${session.wrong} missed.`),
        el("p", {}, `${c.known} words known \xB7 ${c.learning} learning \xB7 ${c.fresh} still new`),
        el(
          "div",
          { class: "de-actions" },
          el("button", { type: "button", class: "de-btn", onclick: renderSetup }, "Back"),
          el("button", { type: "button", class: "de-btn primary", id: "voc-more", onclick: startSession }, "Keep going \u2192")
        )
      )
    );
    document.getElementById("voc-more").focus();
  }
  renderSetup();
})();
