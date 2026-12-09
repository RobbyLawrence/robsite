# Sundance Associate Training Manual: project context

A static website: the final manual project for ENGL 360 (technical writing, Fall 2026, instructor Dr. Snellen). The class is themed around *Battlestar Galactica*. The author is Robby Lawrence. It will be hosted on his personal site, robbylawrence.com (Hugo + Blowfish theme, deployed on Vercel).

## Files

```
sundance-manual/
  index.html            # the whole manual: one self-contained page (HTML + inline CSS + a small script)
  sundance-logo.png     # the Sundance mark (240px PNG; ChatGPT-generated for an earlier assignment)
  sc12-flowchart.webp   # Exhibit 6, rendered from "SC-12 Consolidation Flowchart.pdf" (1500x2832)
```

- **Deployment:** copy the `sundance-manual/` folder into the Hugo repo's `static/` directory, so the page is at `static/sundance-manual/index.html`. It is then served at `robbylawrence.com/sundance-manual/`. Keep every path relative. Don't turn this into a Hugo layout or template unless asked.
- **External resources:** only Google Fonts (Source Serif 4 and Source Sans 3). There is no build step and no framework.

## The fiction (keep it consistent)

- **Sundance Consulting** presents itself as a firm of human survivors that gives the Colonial Fleet logistics analysis, network security, supply chain planning and strategic forecasting.
- **The secret:** Sundance is actually a firm of **rogue Cylons** who have sided with humanity.
- **The manual** trains newly recruited (Cylon) associates.
- **It must read as human on the surface.** It could fall into human hands, or into the hands of loyalist Cylons. The Cylon identity therefore appears **only as subtext**, through phrases like "Whatever we once were…", "Legacy Contact", "Standing Choice", and "the giant iron machine that chose to protect people". **Never state outright that associates are Cylons** in the manual body.
- **The logo** is the head of the Iron Giant with light beams from one eye. In-world, it is described as an old story about a giant iron machine (compassionate and self-sacrificing), and the beams as a lighthouse.
- **Motto / sign-off:** "Fly safe, your friends at Sundance Consulting. We hold the light high, so that it does not happen again."
- **Recurring in-world facts:**
  - Form SC-12 is the Client Intake Record.
  - Paper records only; nothing is ever networked.
  - The formal report's reference is SC-12/0016, dated Day 16 after the Fall.
  - The manual's reference is SC-TM/001, first edition, dated Day 40 after the Fall.
  - The Fleet holds 47,958 people.
  - The analyst who signed the formal report is **Gibraltar Skymoss**, Senior Analyst, Logistics Analysis Practice.
- **Show references:** Adama, Roslin, Dr. Cottle, Galactica, the Olympic Carrier, the jumps every 33 minutes, and the water sabotage followed by ice mining.

## Assignment requirements (from the prompt)

- **Length:** a concise manual of about 12–15 pages of real content. It remixes work from the semester.
- **Required new material:** a title page, a table of contents and an afterword (or their web equivalents). All three exist.
- **Key questions the manual must answer clearly:**
  - Its context
  - Its audience (new associates)
  - Its rhetorical purpose
  - Its look
- **Also decide:**
  - Scope
  - Which content is essential and which is optional
  - Which instructions are imperative commands and which are choices
  - Which images actually serve the purpose
  - The natural end point
  - A unified design
  - The balance of text, white space and images
- **Avoid:** cramped pages, and pages of unused white space.

**The rubric (the peer-review questions):**
1. Near the beginning, is there enough context: purpose, exigence, and who cares? (Any doubt means no.)
2. Does the writer guide the reader through every option, instruction and visual, so the reader knows what to look at and what to notice?
3. Can the reader follow the reasoning to the conclusions? Is there enough cross-referencing and explanation?

**How the site meets the rubric:**
- The Foreword and "How to Read" cover item 1.
- Item 2 is carried by the prose around each exhibit, its caption and its source line. The user removed the "What to notice" boxes and doesn't want them back; put any legend an exhibit needs (dashed lines, numbering) in its `.src` line.
- `§` cross-reference links between sections, plus "Lessons for associates" in each case study, cover item 3.

## Instructor feedback to keep honoring

This feedback was on the infographic *Clean Systems Stay Clean*:
- It tried to do too much on one page.
- It should split into a **technical** part and an **ethical/procedural** part.
- The reader didn't know where to look first.
- "Tan on tan" was a problem.

Section 5 now splits into 5.1 "Why systems stay unnetworked" (technical) and 5.2 "What to do if networking is proposed" (a decision rule).

Model manuals the instructor pointed to:
- The "Emergency Procedures" section in https://manualwebsite.paulisaacdavis.workers.dev/ (it is a JS app)
- "Care" and "Attack" in the DED Manual
- "Jury Selection" and "SAFER" in the CCLU Manual

## Structure of index.html

Each section is a `<section class="sheet" id="…">`, a white "report page" on a grey desk background. The sections, in order:

| id | Title | Remixed from |
|---|---|---|
| `cover` | Title page | new |
| `contents` | Table of Contents | new |
| `foreword` | Foreword (letter from the Senior Partners + "This manual at a glance" box) | new |
| `how-to-read` | How to Read This Manual (Exhibit 1: conventions) | new |
| `mission` | 1 Mission and Our Mark (Exhibit 2) | Team Mission & Logo |
| `code` | 2 The Sundance Code (Exhibit 3) | Sundance Code of Conduct |
| `intake` | 3 Client Intake: SMILE + Form SC-12 (Exhibits 4–5) | Instructions for Processes; Client Intake Record |
| `consolidation` | 4 Consolidating Intake Records (Exhibit 6 flowchart + 7-step walkthrough; step 6 defines RTO, LC and CCR) | Informational Charts (SC-12 Consolidation Flowchart) |
| `network` | 5 Network Hygiene (Exhibits 7–8) | Clean Systems Stay Clean infographic |
| `audit` | 6 Case Study: Fleet Risk Audit (Exhibit 9) | DBA 2 |
| `olympic` | 7 Case Study: The Olympic Carrier Decision (Exhibit 10) | DBA 3 Ethical Quandaries |
| `rationing` | 8 Case Study: Fleet Rationing Analysis (Exhibits 11–14, R1–R10, Statement of Risk to Life) | Formal Report ("Formal Recommendation — Sundance Fleet Rationing Analysis") |
| `afterword` | Afterword: The Standing Choice | new |
| `appendix` | Appendix: AI Acknowledgement + a table of where each section came from | new (out-of-world) |

- Exhibits are numbered 1–14 consecutively across the manual. If you add, remove or reorder one, renumber them all and fix every in-text reference ("Exhibit 12", etc.).
- The left sidebar `nav.toc` (desktop, ≥1000px) and the horizontal `nav.mtoc` (mobile) both list the sections. Keep them in sync with the section ids. A small IntersectionObserver script at the end highlights the current section in the sidebar.

## Design system: match the formal report

The user specifically likes the formal report's style. Every addition must use it.

- **Fonts:**
  - Body and headings: `Source Serif 4`.
  - Labels, tables, captions and UI: `Source Sans 3`.
- **Colour tokens** (CSS variables in `:root`, light/dark via `light-dark()`):

  | Variable | Light | Dark | Use |
  |---|---|---|---|
  | `--ink` | `#1B1F24` | | text |
  | `--navy` | `#1F3A5F` | `#9DB8DC` | accent |
  | `--grey` | `#59606A` | | secondary text |
  | `--rule` | `#B9C0C8` | | lines |
  | `--shade` | `#F1F3F6` | | summary boxes |
  | `--tint` | `#DCE3EC` | | decision diamonds |
  | `--desk` | `#E4E7EB` | | page background |
  | `--sheet` | `#FFFFFF` | | page surface |

- **Tier colours:** green `#3F6E4E`, amber `#C9962E`, red `#9E2B25`, and floor breach in black.
- **Components** (reuse them; don't invent new looks):
  - `.sec`: numbered section title, navy, with a 2px navy rule under it. Subsections are `h3` with numbers like `4.2`.
  - `.kicker`: "Part II · Procedures" above a section title.
  - `.lead`: the intro paragraph that says what the section covers.
  - `.box`: shaded summary box with a navy top border. Used for the executive summary and key findings.
  - `.notice`: outlined box with a navy left border. Used for "Before you begin", "Who to talk to" and "Where to go next".
  - `.ex`: an Exhibit. It contains:
    - `.cap`: `<b>EXHIBIT n</b>` plus a title
    - the content
    - `.src`: source and confidence line, with High/Medium/Low ratings
  - `.tag.req` / `.tag.disc`: REQUIRED (filled navy) and AT YOUR DISCRETION (outlined) labels on procedure steps.
  - `.tag.t-g/.t-a/.t-r/.t-b`: tier badges.
  - `.xref`: `§` cross-reference links (`<a class="xref" href="#code">§2.2</a>`).
  - `table.stack`: a table that turns into labelled stacked rows under 600px. A MutationObserver script in `<head>` fills `data-l` from the header row.
  - `.risk`: red-bordered Statement of Risk to Life.
  - `.sign`: the "Respectfully submitted" signature block.
  - `.foot`: the running footer on each sheet, e.g. "Sundance Consulting · Associate Training Manual · Ref. SC-TM/001 | Section 3".
- **Voice:** formal and calm, like a consulting firm. Associates are addressed as "you"; the firm speaks as "we". Use the abbreviations RTO, LC and CCR in-world; they are defined at first use (§4.1 step 6), since the manual has no glossary section.
- **Responsive:**
  - Sheets are at most 816px wide (the report's page width).
  - Under 700px, sheet padding shrinks.
  - The decision diagrams (Exhibits 8 and 12) use `.d` and `.m` spans to swap the arrow directions (→ or ↓) between desktop and mobile.
- **Print:** `@media print` hides the navigation and gives each sheet its own page. Printing from a browser produces a PDF.
- **Must work in both** light and dark colour schemes. The flowchart image always sits on a white plate.

## Source materials (in the claude.ai Project "English Class", not in this repo)

- DBA 2 ENGL 360.pdf
- DBA 3 Ethical Quandaries.pdf
- Team Mission Logo.pdf
- ENGL360 Glossary.pdf
- Sundance Code of Conduct.pdf
- Sundance Consulting Client Intake Record.pdf
- Instructions for Processes.pdf
- CleanSystemsStayClean.pdf
- Informational Charts.pdf, which links to "SC-12 Consolidation Flowchart.pdf" on Google Drive
- InfoGraphicFeedback.txt
- DED_Manual_Final.pdf (another student's example manual)
- The formal report itself, which lives as a claude.ai design canvas (4 pages + AI acknowledgement page)

The manual's text keeps the user's original wording wherever possible. The connecting material is new.

## Decisions already made, and known quirks

- **Form SC-12's section numbers:** the original form skips "Section 5" (it goes 4 → 6). The manual names its parts by title instead of by number. Don't reintroduce numbers unless the form is fixed.
- **The formal report's recommendations** ran R1–R9 and then R11. The manual renumbers them R1–R10.
- **DBA 2 said "Sunmade Consulting" and "Graystone Industries memo".** The manual normalizes both to Sundance.
- **Section 3, Terms of Practice (the glossary), was removed at the user's request.** Don't bring it back. Its definitions and its REQUIRED reporting rule for LC and CCR now live in §4.1 step 6; the Standing Choice is defined in §2.3.
- **The Olympic Carrier background in §7.1** ("Cylon forces found the Fleet every 33 minutes…") was added for context. The user was asked to verify it against the episode "33".
- **Visible "SC-12" is written `SC-&#8288;12`** (a word joiner after the hyphen) so it never wraps as "SC-" / "12". Use the same form in new text; leave plain `SC-12` inside attributes such as `alt`.
- **The appendix's `.todo` note and its "where each section came from" table were removed by Robby.** Don't restore them unless asked. The notes below about the `.todo` are historical.
- **The appendix has a highlighted `.todo`.** It holds a placeholder where Robby adds a sentence on how he reviewed and revised the AI's output. Leave it for him unless he provides the text.
- **The cover's bottom line** is "Robby Lawrence · ENGL 360 · Final Manual · Fall 2026". It is out-of-world, and so is the appendix. Everything else is in-world.

## Checking changes

- Open `index.html` directly in a browser, or serve the folder (`python3 -m http.server`).
- Check widths of about 1400px and 390px. There should be no horizontal scroll at 390px.
- Exhibits 8, 12 and 13 are the fragile layouts.
- If Playwright is available, take full-page screenshots at both widths and compare them before calling a change done.
