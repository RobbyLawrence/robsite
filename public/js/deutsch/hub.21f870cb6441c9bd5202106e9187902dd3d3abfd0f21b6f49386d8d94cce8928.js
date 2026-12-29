(() => {
  // ns-hugo-imp:/Users/robertlawrence/website/robbylawrence/assets/js/deutsch/common.js
  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(`deutsch.${key}`);
      return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
    } catch {
      return fallback;
    }
  }
  var DAY = 24 * 60 * 60 * 1e3;
  var BOX_INTERVALS = [0, 1, 3, 7, 16, 35].map((d) => d * DAY);
  function readData(id) {
    return JSON.parse(document.getElementById(id).textContent);
  }
  var target = null;
  document.addEventListener("focusin", (e) => {
    if (e.target.matches?.("input[type=text]")) target = e.target;
  });

  // <stdin>
  var { verbs } = readData("de-verbs");
  var { words } = readData("de-vocab");
  var fmt = (m) => `${Math.round(m).toLocaleString("de-DE")} m`;
  var set = (id, text) => {
    const node = document.querySelector(`[data-progress="${id}"]`);
    if (node && text) node.textContent = text;
  };
  var konj = load("konj.stats", { misses: {}, right: 0, wrong: 0 });
  if (konj.right + konj.wrong) {
    const weak = {};
    for (const [key, n] of Object.entries(konj.misses)) {
      const inf = key.split("|")[0];
      weak[inf] = (weak[inf] || 0) + n;
    }
    const worst = Object.entries(weak).sort((a, b) => b[1] - a[1])[0];
    const pct = Math.round(konj.right / (konj.right + konj.wrong) * 100);
    set("konjugator", `${pct}% of ${konj.right + konj.wrong} forms right${worst ? ` \xB7 trickiest: ${worst[0]}` : ""}`);
  }
  var dive = load("dive", { best: 0, runs: 0 });
  if (dive.runs) set("tauchgang", `Best dive ${fmt(dive.best)} \xB7 ${dive.runs} dive${dive.runs === 1 ? "" : "s"}`);
  var vocab = load("vocab", { cards: {} });
  var seen = Object.values(vocab.cards);
  if (seen.length) {
    const total = words.length + verbs.length;
    const known = seen.filter((c) => c.box >= 3).length;
    const due = seen.filter((c) => c.due <= Date.now()).length;
    set("wortschatz", `${known} of ${total} words known${due ? ` \xB7 ${due} due now` : ""}`);
  }
})();
