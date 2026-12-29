// Hub page: show a line of progress under each activity link.
import { load, readData } from "./common.js";

const { verbs } = readData("de-verbs");
const { words } = readData("de-vocab");

const fmt = (m) => `${Math.round(m).toLocaleString("de-DE")} m`;
const set = (id, text) => {
  const node = document.querySelector(`[data-progress="${id}"]`);
  if (node && text) node.textContent = text;
};

const konj = load("konj.stats", { misses: {}, right: 0, wrong: 0 });
if (konj.right + konj.wrong) {
  const weak = {};
  for (const [key, n] of Object.entries(konj.misses)) {
    const inf = key.split("|")[0];
    weak[inf] = (weak[inf] || 0) + n;
  }
  const worst = Object.entries(weak).sort((a, b) => b[1] - a[1])[0];
  const pct = Math.round((konj.right / (konj.right + konj.wrong)) * 100);
  set("konjugator", `${pct}% of ${konj.right + konj.wrong} forms right${worst ? ` · trickiest: ${worst[0]}` : ""}`);
}

const dive = load("dive", { best: 0, runs: 0 });
if (dive.runs) set("tauchgang", `Best dive ${fmt(dive.best)} · ${dive.runs} dive${dive.runs === 1 ? "" : "s"}`);

const vocab = load("vocab", { cards: {} });
const seen = Object.values(vocab.cards);
if (seen.length) {
  const total = words.length + verbs.length;
  const known = seen.filter((c) => c.box >= 3).length;
  const due = seen.filter((c) => c.due <= Date.now()).length;
  set("wortschatz", `${known} of ${total} words known${due ? ` · ${due} due now` : ""}`);
}
