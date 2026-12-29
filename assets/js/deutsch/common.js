// Shared helpers for the German trainer: answer grading, progress storage,
// and the ä/ö/ü/ß keyboard.

// ── Grading ──────────────────────────────────────────────────────────────────

// Fold to a comparable form: case, punctuation, spacing, and umlauts typed
// as ae/oe/ue or ss all compare equal.
export function fold(s) {
  return s
    .toLowerCase()
    .replace(/[.,!?;:"„“”«»()]/g, " ")
    .replace(/[’']/g, "")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

// Lighter cleanup that keeps umlauts, used to tell an exact answer from one
// that only matched after folding.
function tidy(s) {
  return s.toLowerCase().replace(/[.,!?;:"„“”«»()]/g, " ").replace(/\s+/g, " ").trim();
}

// Edit distance where swapping two neighbouring letters ("Ziet") counts as
// one edit (optimal string alignment).
export function editDistance(a, b) {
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

// Compare an answer to a list of accepted answers.
// Returns { ok, exact, expected }: ok means it counts, exact means it needed
// no forgiveness (umlaut spelling or a typo), expected is the closest form.
// `typos` allows that many character edits per 10 characters.
export function grade(answer, accepted, { typos = 0 } = {}) {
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
      const allowed = Math.max(1, Math.floor((e.length / 10) * typos));
      if (d <= allowed && (!best || d < best.d)) best = { d, exp };
    }
    if (best) return { ok: true, exact: false, expected: best.exp };
  }
  return { ok: false, exact: false, expected: list[0] };
}

// ── Storage ──────────────────────────────────────────────────────────────────
// Progress lives in this browser only. Every access is guarded because
// storage can be blocked (private mode, disabled site data).

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(`deutsch.${key}`);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(`deutsch.${key}`, JSON.stringify(value));
  } catch {
    // Progress just won't persist.
  }
}

// ── Spaced repetition (shared with the Konjugator) ──────────────────────────

const DAY = 24 * 60 * 60 * 1000;
export const BOX_INTERVALS = [0, 1, 3, 7, 16, 35].map((d) => d * DAY);

// Send a vocab card back to box 0 so it comes up in the next Wortschatz
// session. Used when a verb is missed in the Konjugator.
export function flagCard(id) {
  const progress = load("vocab", { cards: {} });
  progress.cards[id] = { box: 0, due: Date.now() };
  save("vocab", progress);
}

// ── Misc ─────────────────────────────────────────────────────────────────────

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function readData(id) {
  return JSON.parse(document.getElementById(id).textContent);
}

export function el(tag, attrs = {}, ...children) {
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

// replaceChildren that skips null/false, for optional children.
export function fill(node, ...children) {
  node.replaceChildren(...children.flat().filter((c) => c != null && c !== false));
}

// ── Umlaut keyboard ──────────────────────────────────────────────────────────
// Buttons that type into whichever text input last had focus. mousedown is
// cancelled so the input keeps focus (and the phone keyboard stays open).

let target = null;
document.addEventListener("focusin", (e) => {
  if (e.target.matches?.("input[type=text]")) target = e.target;
});

export function umlautBar() {
  const bar = el("div", { class: "de-umlauts", "aria-label": "Special characters" });
  for (const ch of ["ä", "ö", "ü", "ß"]) {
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

// Text inputs tuned for German answers: no autocorrect or autocapitalize.
export function textInput(attrs = {}) {
  return el("input", {
    type: "text",
    autocomplete: "off",
    autocapitalize: "off",
    autocorrect: "off",
    spellcheck: "false",
    ...attrs,
  });
}
