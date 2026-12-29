// Converts vocab.tsv into data/deutsch/vocab.json for the Wortschatz cards.
// Run with: node scripts/deutsch/build-vocab.mjs
//
// Plural column: a plural form, "-" for no plural, or "pl" for words that only
// exist in the plural (die Eltern), which are quizzed in that form.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const words = [];
for (const line of readFileSync(path.join(here, "vocab.tsv"), "utf8").split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [topic, de, en, article, plural] = line.split("\t");
  const w = { topic, de, en };
  if (article) {
    w.article = article;
    if (plural === "pl") w.pluralOnly = true;
    else if (plural !== "-") w.plural = plural;
  }
  words.push(w);
}

const dest = path.join(here, "../../data/deutsch/vocab.json");
writeFileSync(dest, JSON.stringify({ words }) + "\n");
console.log(`Wrote ${words.length} words to ${path.relative(process.cwd(), dest)}`);
