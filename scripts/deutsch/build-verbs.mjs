// Generates data/deutsch/verbs.json: full conjugation tables for the
// Konjugator. Each verb below lists only what can't be derived by rule
// (strong past stems, participles, vowel changes); everything else is
// generated. Run with: node scripts/deutsch/build-verbs.mjs
//
// Spec fields:
//   inf    infinitive (with separable prefix, e.g. "anrufen")
//   en     English meaning
//   sep    separable prefix ("an"); the rest of inf is conjugated
//   pres   all six present forms, or [du, er] when only those change
//   pret   ich-form of the Präteritum ("ging"); omit for weak verbs
//   pp     Partizip II; omit for weak verbs
//   aux    "sein" when the Perfekt uses sein (default haben)
//   k2     synthetic Konjunktiv II ich-form ("käme"), accepted alongside würde
//   k2only true when the synthetic form is the standard one (sein, modals)
//   impDu  du-imperative when it isn't the plain stem ("gib", "sei")
//   imp    full imperative [du, ihr, Sie] for the truly irregular
//   noImp  modal verbs have no imperative

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const VERBS = [
  // ── Core irregulars ──
  { inf: "sein", en: "to be", pres: ["bin", "bist", "ist", "sind", "seid", "sind"], pret: "war", pp: "gewesen", aux: "sein", k2: "wäre", k2only: true, imp: ["sei", "seid", "seien Sie"] },
  { inf: "haben", en: "to have", pres: ["habe", "hast", "hat", "haben", "habt", "haben"], pret: "hatte", pp: "gehabt", k2: "hätte", k2only: true },
  { inf: "werden", en: "to become", pres: ["werde", "wirst", "wird", "werden", "werdet", "werden"], pret: "wurde", pp: "geworden", aux: "sein", k2: "würde", k2only: true, impDu: "werde" },
  { inf: "wissen", en: "to know (a fact)", pres: ["weiß", "weißt", "weiß", "wissen", "wisst", "wissen"], pret: "wusste", pp: "gewusst", k2: "wüsste", impDu: "wisse" },
  { inf: "tun", en: "to do", pres: ["tue", "tust", "tut", "tun", "tut", "tun"], pret: "tat", pp: "getan", k2: "täte" },

  // ── Modal verbs ──
  { inf: "können", en: "can, to be able to", pres: ["kann", "kannst", "kann", "können", "könnt", "können"], pret: "konnte", pp: "gekonnt", k2: "könnte", k2only: true, noImp: true },
  { inf: "müssen", en: "must, to have to", pres: ["muss", "musst", "muss", "müssen", "müsst", "müssen"], pret: "musste", pp: "gemusst", k2: "müsste", k2only: true, noImp: true },
  { inf: "dürfen", en: "may, to be allowed to", pres: ["darf", "darfst", "darf", "dürfen", "dürft", "dürfen"], pret: "durfte", pp: "gedurft", k2: "dürfte", k2only: true, noImp: true },
  { inf: "sollen", en: "should, to be supposed to", pres: ["soll", "sollst", "soll", "sollen", "sollt", "sollen"], pret: "sollte", pp: "gesollt", k2: "sollte", k2only: true, noImp: true },
  { inf: "wollen", en: "to want", pres: ["will", "willst", "will", "wollen", "wollt", "wollen"], pret: "wollte", pp: "gewollt", k2: "wollte", k2only: true, noImp: true },
  { inf: "mögen", en: "to like", pres: ["mag", "magst", "mag", "mögen", "mögt", "mögen"], pret: "mochte", pp: "gemocht", k2: "möchte", k2only: true, noImp: true },

  // ── Strong verbs ──
  { inf: "gehen", en: "to go", pret: "ging", pp: "gegangen", aux: "sein", k2: "ginge" },
  { inf: "kommen", en: "to come", pret: "kam", pp: "gekommen", aux: "sein", k2: "käme" },
  { inf: "sehen", en: "to see", pres: ["siehst", "sieht"], pret: "sah", pp: "gesehen", k2: "sähe", impDu: "sieh" },
  { inf: "geben", en: "to give", pres: ["gibst", "gibt"], pret: "gab", pp: "gegeben", k2: "gäbe", impDu: "gib" },
  { inf: "nehmen", en: "to take", pres: ["nimmst", "nimmt"], pret: "nahm", pp: "genommen", k2: "nähme", impDu: "nimm" },
  { inf: "sprechen", en: "to speak", pres: ["sprichst", "spricht"], pret: "sprach", pp: "gesprochen", impDu: "sprich" },
  { inf: "essen", en: "to eat", pres: ["isst", "isst"], pret: "aß", pp: "gegessen", impDu: "iss" },
  { inf: "lesen", en: "to read", pres: ["liest", "liest"], pret: "las", pp: "gelesen", impDu: "lies" },
  { inf: "helfen", en: "to help", pres: ["hilfst", "hilft"], pret: "half", pp: "geholfen", impDu: "hilf" },
  { inf: "treffen", en: "to meet", pres: ["triffst", "trifft"], pret: "traf", pp: "getroffen", impDu: "triff" },
  { inf: "vergessen", en: "to forget", pres: ["vergisst", "vergisst"], pret: "vergaß", pp: "vergessen", impDu: "vergiss" },
  { inf: "werfen", en: "to throw", pres: ["wirfst", "wirft"], pret: "warf", pp: "geworfen", impDu: "wirf" },
  { inf: "sterben", en: "to die", pres: ["stirbst", "stirbt"], pret: "starb", pp: "gestorben", aux: "sein", impDu: "stirb" },
  { inf: "empfehlen", en: "to recommend", pres: ["empfiehlst", "empfiehlt"], pret: "empfahl", pp: "empfohlen", impDu: "empfiehl" },
  { inf: "fahren", en: "to drive, to travel", pres: ["fährst", "fährt"], pret: "fuhr", pp: "gefahren", aux: "sein" },
  { inf: "schlafen", en: "to sleep", pres: ["schläfst", "schläft"], pret: "schlief", pp: "geschlafen" },
  { inf: "tragen", en: "to carry, to wear", pres: ["trägst", "trägt"], pret: "trug", pp: "getragen" },
  { inf: "fallen", en: "to fall", pres: ["fällst", "fällt"], pret: "fiel", pp: "gefallen", aux: "sein" },
  { inf: "gefallen", en: "to please (be liked)", pres: ["gefällst", "gefällt"], pret: "gefiel", pp: "gefallen" },
  { inf: "halten", en: "to hold, to stop", pres: ["hältst", "hält"], pret: "hielt", pp: "gehalten" },
  { inf: "lassen", en: "to let, to leave", pres: ["lässt", "lässt"], pret: "ließ", pp: "gelassen" },
  { inf: "laufen", en: "to run, to walk", pres: ["läufst", "läuft"], pret: "lief", pp: "gelaufen", aux: "sein" },
  { inf: "waschen", en: "to wash", pres: ["wäschst", "wäscht"], pret: "wusch", pp: "gewaschen" },
  { inf: "wachsen", en: "to grow", pres: ["wächst", "wächst"], pret: "wuchs", pp: "gewachsen", aux: "sein" },
  { inf: "fangen", en: "to catch", pres: ["fängst", "fängt"], pret: "fing", pp: "gefangen" },
  { inf: "laden", en: "to load", pres: ["lädst", "lädt"], pret: "lud", pp: "geladen" },
  { inf: "raten", en: "to guess, to advise", pres: ["rätst", "rät"], pret: "riet", pp: "geraten" },
  { inf: "schlagen", en: "to hit, to beat", pres: ["schlägst", "schlägt"], pret: "schlug", pp: "geschlagen" },
  { inf: "stoßen", en: "to push, to bump", pres: ["stößt", "stößt"], pret: "stieß", pp: "gestoßen" },
  { inf: "bleiben", en: "to stay", pret: "blieb", pp: "geblieben", aux: "sein" },
  { inf: "schreiben", en: "to write", pret: "schrieb", pp: "geschrieben" },
  { inf: "finden", en: "to find", pret: "fand", pp: "gefunden" },
  { inf: "trinken", en: "to drink", pret: "trank", pp: "getrunken" },
  { inf: "singen", en: "to sing", pret: "sang", pp: "gesungen" },
  { inf: "beginnen", en: "to begin", pret: "begann", pp: "begonnen" },
  { inf: "gewinnen", en: "to win", pret: "gewann", pp: "gewonnen" },
  { inf: "schwimmen", en: "to swim", pret: "schwamm", pp: "geschwommen", aux: "sein" },
  { inf: "springen", en: "to jump", pret: "sprang", pp: "gesprungen", aux: "sein" },
  { inf: "liegen", en: "to lie (be lying)", pret: "lag", pp: "gelegen" },
  { inf: "sitzen", en: "to sit", pret: "saß", pp: "gesessen" },
  { inf: "stehen", en: "to stand", pret: "stand", pp: "gestanden" },
  { inf: "verstehen", en: "to understand", pret: "verstand", pp: "verstanden" },
  { inf: "heißen", en: "to be called", pret: "hieß", pp: "geheißen" },
  { inf: "rufen", en: "to call", pret: "rief", pp: "gerufen" },
  { inf: "fliegen", en: "to fly", pret: "flog", pp: "geflogen", aux: "sein" },
  { inf: "ziehen", en: "to pull, to move", pret: "zog", pp: "gezogen" },
  { inf: "verlieren", en: "to lose", pret: "verlor", pp: "verloren" },
  { inf: "schließen", en: "to close", pret: "schloss", pp: "geschlossen" },
  { inf: "bieten", en: "to offer", pret: "bot", pp: "geboten" },
  { inf: "verbieten", en: "to forbid", pret: "verbot", pp: "verboten" },
  { inf: "scheinen", en: "to shine, to seem", pret: "schien", pp: "geschienen" },
  { inf: "steigen", en: "to climb", pret: "stieg", pp: "gestiegen", aux: "sein" },
  { inf: "leihen", en: "to lend", pret: "lieh", pp: "geliehen" },
  { inf: "schneiden", en: "to cut", pret: "schnitt", pp: "geschnitten" },
  { inf: "leiden", en: "to suffer", pret: "litt", pp: "gelitten" },
  { inf: "greifen", en: "to grab", pret: "griff", pp: "gegriffen" },
  { inf: "bitten", en: "to ask (for), to request", pret: "bat", pp: "gebeten" },
  { inf: "entscheiden", en: "to decide", pret: "entschied", pp: "entschieden" },
  { inf: "riechen", en: "to smell", pret: "roch", pp: "gerochen" },
  { inf: "frieren", en: "to freeze, to be cold", pret: "fror", pp: "gefroren" },
  { inf: "lügen", en: "to lie (tell a lie)", pret: "log", pp: "gelogen" },
  { inf: "schweigen", en: "to be silent", pret: "schwieg", pp: "geschwiegen" },
  { inf: "vergleichen", en: "to compare", pret: "verglich", pp: "verglichen" },

  // ── Mixed verbs (weak endings, changed stem) ──
  { inf: "denken", en: "to think", pret: "dachte", pp: "gedacht", k2: "dächte" },
  { inf: "bringen", en: "to bring", pret: "brachte", pp: "gebracht", k2: "brächte" },
  { inf: "kennen", en: "to know (be familiar with)", pret: "kannte", pp: "gekannt" },
  { inf: "nennen", en: "to name", pret: "nannte", pp: "genannt" },
  { inf: "rennen", en: "to run, to race", pret: "rannte", pp: "gerannt", aux: "sein" },
  { inf: "brennen", en: "to burn", pret: "brannte", pp: "gebrannt" },

  // ── Weak (regular) verbs ──
  { inf: "machen", en: "to make, to do" },
  { inf: "sagen", en: "to say" },
  { inf: "fragen", en: "to ask" },
  { inf: "spielen", en: "to play" },
  { inf: "lernen", en: "to learn" },
  { inf: "wohnen", en: "to live (reside)" },
  { inf: "kaufen", en: "to buy" },
  { inf: "brauchen", en: "to need" },
  { inf: "glauben", en: "to believe" },
  { inf: "hören", en: "to hear" },
  { inf: "leben", en: "to live" },
  { inf: "lieben", en: "to love" },
  { inf: "suchen", en: "to look for" },
  { inf: "zeigen", en: "to show" },
  { inf: "stellen", en: "to put (upright)" },
  { inf: "legen", en: "to lay, to put" },
  { inf: "hoffen", en: "to hope" },
  { inf: "kochen", en: "to cook" },
  { inf: "schmecken", en: "to taste" },
  { inf: "zahlen", en: "to pay" },
  { inf: "bezahlen", en: "to pay (for)" },
  { inf: "erzählen", en: "to tell (a story)" },
  { inf: "besuchen", en: "to visit" },
  { inf: "versuchen", en: "to try" },
  { inf: "gehören", en: "to belong" },
  { inf: "erklären", en: "to explain" },
  { inf: "bestellen", en: "to order" },
  { inf: "fühlen", en: "to feel" },
  { inf: "führen", en: "to lead" },
  { inf: "holen", en: "to fetch" },
  { inf: "kosten", en: "to cost" },
  { inf: "warten", en: "to wait" },
  { inf: "arbeiten", en: "to work" },
  { inf: "antworten", en: "to answer" },
  { inf: "heiraten", en: "to marry" },
  { inf: "mieten", en: "to rent" },
  { inf: "baden", en: "to bathe" },
  { inf: "reden", en: "to talk" },
  { inf: "öffnen", en: "to open" },
  { inf: "rechnen", en: "to calculate" },
  { inf: "zeichnen", en: "to draw" },
  { inf: "atmen", en: "to breathe" },
  { inf: "reisen", en: "to travel", aux: "sein" },
  { inf: "tanzen", en: "to dance" },
  { inf: "putzen", en: "to clean" },
  { inf: "grüßen", en: "to greet" },
  { inf: "küssen", en: "to kiss" },
  { inf: "wandern", en: "to hike", aux: "sein" },
  { inf: "ändern", en: "to change" },
  { inf: "feiern", en: "to celebrate" },
  { inf: "erinnern", en: "to remind" },
  { inf: "sammeln", en: "to collect" },
  { inf: "lächeln", en: "to smile" },
  { inf: "studieren", en: "to study (at university)" },
  { inf: "telefonieren", en: "to phone" },
  { inf: "passieren", en: "to happen", aux: "sein" },
  { inf: "probieren", en: "to try (taste)" },
  { inf: "reparieren", en: "to repair" },
  { inf: "funktionieren", en: "to work (function)" },
  { inf: "benutzen", en: "to use" },
  { inf: "entdecken", en: "to discover" },
  { inf: "verkaufen", en: "to sell" },
  { inf: "vermieten", en: "to rent out" },
  { inf: "danken", en: "to thank" },
  { inf: "schenken", en: "to give (as a gift)" },
  { inf: "packen", en: "to pack" },

  // ── Separable verbs ──
  { inf: "anrufen", en: "to call (phone)", sep: "an", pret: "rief", pp: "angerufen" },
  { inf: "aufstehen", en: "to get up", sep: "auf", pret: "stand", pp: "aufgestanden", aux: "sein" },
  { inf: "einkaufen", en: "to go shopping", sep: "ein" },
  { inf: "mitkommen", en: "to come along", sep: "mit", pret: "kam", pp: "mitgekommen", aux: "sein" },
  { inf: "ankommen", en: "to arrive", sep: "an", pret: "kam", pp: "angekommen", aux: "sein" },
  { inf: "abfahren", en: "to depart", sep: "ab", pres: ["fährst", "fährt"], pret: "fuhr", pp: "abgefahren", aux: "sein" },
  { inf: "einladen", en: "to invite", sep: "ein", pres: ["lädst", "lädt"], pret: "lud", pp: "eingeladen" },
  { inf: "fernsehen", en: "to watch TV", sep: "fern", pres: ["siehst", "sieht"], pret: "sah", pp: "ferngesehen", impDu: "sieh" },
  { inf: "aufmachen", en: "to open", sep: "auf" },
  { inf: "zumachen", en: "to close", sep: "zu" },
  { inf: "anfangen", en: "to start", sep: "an", pres: ["fängst", "fängt"], pret: "fing", pp: "angefangen" },
  { inf: "aufhören", en: "to stop", sep: "auf" },
  { inf: "vorstellen", en: "to introduce", sep: "vor" },
  { inf: "zurückkommen", en: "to come back", sep: "zurück", pret: "kam", pp: "zurückgekommen", aux: "sein" },
  { inf: "aussteigen", en: "to get off (a vehicle)", sep: "aus", pret: "stieg", pp: "ausgestiegen", aux: "sein" },
  { inf: "einsteigen", en: "to get on (a vehicle)", sep: "ein", pret: "stieg", pp: "eingestiegen", aux: "sein" },
  { inf: "umziehen", en: "to move (house)", sep: "um", pret: "zog", pp: "umgezogen", aux: "sein" },
  { inf: "mitnehmen", en: "to take along", sep: "mit", pres: ["nimmst", "nimmt"], pret: "nahm", pp: "mitgenommen", impDu: "nimm" },
  { inf: "aufräumen", en: "to tidy up", sep: "auf" },
  { inf: "abholen", en: "to pick up", sep: "ab" },
  { inf: "ausgeben", en: "to spend (money)", sep: "aus", pres: ["gibst", "gibt"], pret: "gab", pp: "ausgegeben", impDu: "gib" },
  { inf: "zuhören", en: "to listen", sep: "zu" },
  { inf: "kennenlernen", en: "to get to know", sep: "kennen" },
];

export const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
export const TENSES = [
  { id: "praesens", name: "Präsens" },
  { id: "perfekt", name: "Perfekt" },
  { id: "praeteritum", name: "Präteritum" },
  { id: "futur", name: "Futur I" },
  { id: "konjunktiv2", name: "Konjunktiv II" },
  { id: "imperativ", name: "Imperativ" },
];

const INSEPARABLE = /^(be|ge|er|ver|zer|ent|emp|miss)/;

// "arbeiten" -> "arbeit", "wandern" -> "wander", "tun" -> "tu"
function stemOf(inf) {
  if (/(el|er)n$/.test(inf)) return inf.slice(0, -1);
  if (inf.endsWith("en")) return inf.slice(0, -2);
  return inf.slice(0, -1);
}

// Stems that need a linking -e- before -st/-t: arbeit-, red-, öffn-, atm-.
function needsE(stem) {
  return /[td]$/.test(stem) || /([^aeiouäöülrhmn]|ch)[mn]$/.test(stem);
}

function weakPresent(inf) {
  const s = stemOf(inf);
  const e = needsE(s) ? "e" : "";
  const sibilant = /(s|ß|z|x)$/.test(s);
  let ich = s + "e";
  if (/eln$/.test(inf)) ich = s.slice(0, -2) + "le"; // sammeln -> sammle
  return [
    ich,
    sibilant ? s + "t" : s + e + "st",
    s + e + "t",
    inf,
    s + e + "t",
    inf,
  ];
}

// ich-form -> six forms. Weak-style (ends in -e: "machte", "wurde", "wäre")
// or strong-style ("ging", "fand", "las").
function pastForms(ich) {
  if (ich.endsWith("e")) {
    return [ich, ich + "st", ich, ich + "n", ich + "t", ich + "n"];
  }
  const dt = /[td]$/.test(ich);
  const sib = /(s|ß|z|sch)$/.test(ich);
  return [
    ich,
    ich + (dt || sib ? "est" : "st"),
    ich,
    ich + "en",
    ich + (dt ? "et" : "t"),
    ich + "en",
  ];
}

function weakPret(inf) {
  const s = stemOf(inf);
  return s + (needsE(s) ? "ete" : "te");
}

function weakPP(inf) {
  const s = stemOf(inf);
  const end = needsE(s) ? "et" : "t";
  if (inf.endsWith("ieren") || INSEPARABLE.test(inf)) return s + end;
  return "ge" + s + end;
}

const SEIN = ["bin", "bist", "ist", "sind", "seid", "sind"];
const HABEN = ["habe", "hast", "hat", "haben", "habt", "haben"];
const WERDEN = ["werde", "wirst", "wird", "werden", "werdet", "werden"];
const WUERDE = ["würde", "würdest", "würde", "würden", "würdet", "würden"];

// Each cell is a list of accepted answers; the first is the one shown.
function conjugate(v) {
  const base = v.sep ? v.inf.slice(v.sep.length) : v.inf;
  const withSep = (f) => (v.sep ? `${f} ${v.sep}` : f);

  let pres;
  if (v.pres && v.pres.length === 6) pres = v.pres;
  else {
    pres = weakPresent(base);
    if (v.pres) [pres[1], pres[2]] = v.pres;
  }

  const pret = pastForms(v.pret || weakPret(base));
  const pp = v.pp || (v.sep ? v.sep + weakPP(base) : weakPP(base));
  const aux = v.aux === "sein" ? SEIN : HABEN;

  const t = {};
  t.praesens = pres.map((f) => [withSep(f)]);
  t.praeteritum = pret.map((f) => [withSep(f)]);
  t.perfekt = aux.map((a) => [`${a} ${pp}`]);
  t.futur = WERDEN.map((w) => [`${w} ${v.inf}`]);

  const wuerde = WUERDE.map((w) => `${w} ${v.inf}`);
  if (v.k2) {
    const synth = pastForms(v.k2).map(withSep);
    // wärest/wäret are formal; wärst/wärt are what people actually say.
    const short = (f) => f.replace(/^wärest$/, "wärst").replace(/^wäret$/, "wärt");
    t.konjunktiv2 = synth.map((f, i) => {
      const forms = short(f) !== f ? [short(f), f] : [f];
      return v.k2only ? forms : [wuerde[i], ...forms];
    });
  } else {
    t.konjunktiv2 = wuerde.map((f) => [f]);
  }

  if (!v.noImp) {
    let du, ihr, sie;
    if (v.imp) [du, ihr, sie] = v.imp;
    else {
      const s = stemOf(base);
      du = v.impDu || s;
      ihr = pres[4];
      sie = `${base} Sie`;
      // Plain-stem imperatives also take an optional -e ("mach"/"mache"),
      // and t/d stems need it ("arbeite").
      if (!v.impDu && needsE(s)) du = s + "e";
      if (!v.impDu && /(el|er)n$/.test(base)) du = pres[0]; // sammle, wandere
    }
    const altE = !v.imp && !v.impDu && !needsE(stemOf(base)) && !/eln$|ern$/.test(base);
    const sepSie = v.sep ? `${base} Sie ${v.sep}` : sie;
    t.imperativ = [
      altE ? [withSep(du), withSep(du + "e")] : [withSep(du)],
      [withSep(ihr)],
      [sepSie],
    ];
  }
  return t;
}

function kind(v) {
  if (["sein", "haben", "werden", "wissen", "tun"].includes(v.inf)) return "irregular";
  if (v.noImp) return "modal";
  if (v.pret && !v.pret.endsWith("e")) return "strong";
  if (v.pret) return "mixed";
  return "weak";
}

const out = {
  persons: PERSONS,
  tenses: TENSES,
  verbs: VERBS.map((v) => ({
    inf: v.inf,
    en: v.en,
    kind: kind(v),
    sep: Boolean(v.sep),
    aux: v.aux === "sein" ? "sein" : "haben",
    forms: conjugate(v),
  })),
};

const here = path.dirname(fileURLToPath(import.meta.url));
const dest = path.join(here, "../../data/deutsch/verbs.json");
writeFileSync(dest, JSON.stringify(out) + "\n");
console.log(`Wrote ${out.verbs.length} verbs to ${path.relative(process.cwd(), dest)}`);
