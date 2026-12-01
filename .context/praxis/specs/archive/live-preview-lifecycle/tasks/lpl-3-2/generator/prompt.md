# Generator — lpl-3-2: Exercise and record the global-wrapper fragment path (A8)

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document —
`.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md` — plus one edit to
the spec's Assumption Validation Log row A8. You exercise the live-preview fragment path for a
`__global_wrapper__` section on the premium Docker site, categorise what happens as exactly one of
three outcomes (A works / B degraded / C broken), and record it with verbatim evidence. You do
NOT fix anything you find — Outcome C in particular may be a pre-existing premium gap whose fix
scope is a human decision (the spec's Review Trigger), not a diagnostic side quest.

Read `generator/architectural-question.md` in your task folder FIRST — it carries the question,
the three outcomes with their empirical signatures and action paths, the verification discipline
(observe before source-reading), and the mandatory dual-recording convention for the outcome
decision. This prompt is the runbook; that file is the decision framework.

The working directory is `/data/projects/wp-component-editor/`.

## Read these files (runtime-read list)

- `generator/architectural-question.md` (task folder) — the decision framework. First.
- The latest lpl-3-1 generator-result: Glob
  `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-*.md` and
  read the highest-numbered file. You are diagnosing against the NEW client — its tracked-id
  removal scoping and lifecycle semantics define what "the preview survives" means. lpl-3-1 must
  have status `passed` in `tasks/index.yaml` before you start; if it does not, STOP and report.
- `.context/praxis/research/live-preview-lifecycle/render-threading-map.md` — §1 (the fragment
  path renders by `templatePath`; the caller chains) and the "recursive re-entry: global sections"
  subsection (the `sek/render_global_section` action, `Bootstrap.php` handler, orphan path). This
  is ground-truth context for EXPLAINING your observation — read it, but do not let it decide the
  categorisation before you observe.
- `.context/praxis/specs/live-preview-lifecycle/spec.md` — the AVL (row A8 is yours to update),
  the "What We Don't Know" entry for the global-wrapper question, and the Review Triggers section.
- `.context/praxis/config/commands.json` — premium-site URLs, credentials, `wp-login-flow`, the
  `sek-preview-payload-capture` snippet (under `browser-testing`), and Docker commands.

## Setup — throwaway page (create, exercise, delete)

Never mutate an existing page: site DB state is not git-restorable, so creation + deletion is the
only clean restore path.

1. Docker preflight: `make up SITE=premium`, `make isAccessible SITE=premium`. Resolve the premium
   CLI container name via `make ps SITE=premium` (expected shape `sek_premium_php_cli`; never
   guess a container name).
2. Confirm a global section exists to reference:
   `docker exec <premium-cli> wp db query 'SELECT * FROM wp_sek_global_sections LIMIT 5' --url=<premium-url>`
   (adjust table prefix per the site; if no global sections exist, create one through the admin UI
   first — the Global Sections admin page — and record that step). If the global-sections feature
   itself cannot produce a row, that is a blocker to surface, not to work around.
3. Create a throwaway page (`wp post create --post_type=page --post_status=publish
   --post_title='A8 diagnostic' --porcelain`) and record its id. Through the editor UI (agent-
   browser), add TWO sections to it: one `__global_wrapper__` reference pointing at the existing
   global section, and one ordinary sibling section (any migrated template, e.g. cta-1). Save.
4. In cleanup (ALWAYS, regardless of outcome): delete the throwaway page
   (`wp post delete <id> --force`), delete any global section you created in step 2, and verify
   `git status` shows only the deliverable, the spec.md AVL edit, and task-folder artifacts.

agent-browser discipline: `agent-browser --help` first; `snapshot -i` then `@ref` (never label
text); viewport `1280 900`; screenshots to
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/handoffs/screenshots/` via explicit
absolute paths; `agent-browser close` before any relaunch. The preview iframe has no `src` —
verify loads via the network log plus `contentDocument`.

## Probes — capture verbatim evidence

Install the `sek-preview-payload-capture` fetch patch on the IFRAME's `contentWindow` (the
snippet in `commands.json`; clear the network log and reload first — it is a rolling buffer).
Then, with the throwaway page open in the editor and preview loaded:

1. **Baseline observation**: the full-page preview DOM — how does the global wrapper's resolved
   content render? Do its children carry anchors (they should NOT, per lpl-2-1)? Does any element
   carry the wrapper instance's own id? Screenshot + record.
2. **Probe 1 — edit the global reference**: change the wrapper's reference field (or a field
   inside it if the UI exposes one). Read `window.__sekCaptures`: record the fragments POST
   request body (does `sections[]` include the wrapper? with what `templatePath`?) and the raw
   response text (usable HTML? `sek-preview-error` div? empty? a `warnings` entry?). Record the
   preview DOM's reaction and the iframe console output verbatim.
3. **Probe 2 — edit the sibling section**: change a text field on the ordinary section. Record
   the same captures. The load-bearing questions: does the sibling update correctly in place, and
   does the global wrapper's DOM survive untouched (the new client's tracked-id scoping should
   leave its anchor-less children alone)?
4. **Repeat-edit check**: perform a second edit on each to distinguish a one-off failure from a
   poisoned update cycle (this is the B-vs-C discriminator).
5. THEN read the source (`PreviewController::renderFragments`, `usePreview.ts` :143–176,
   `Bootstrap.php`'s `sek/render_global_section` handler) and write the mechanism explanation for
   what you observed.

Categorise per `architectural-question.md`: exactly one outcome, verbatim evidence for it,
one-sentence rejections for the other two.

## Deliverable — `a8-global-wrapper-findings.md`

At `.context/praxis/specs/live-preview-lifecycle/a8-global-wrapper-findings.md`, following
`generator/audit.md`'s Default Deliverable Structure adapted for this diagnostic:

1. **Header** — date, task id, working-tree-at-start assertion, target (premium site, throwaway
   page id, global-section row id), fixture-isolation assertion (throwaway page created and
   deleted).
2. **Summary** — the outcome letter and a two-sentence verdict.
3. **Outcome decision block** (replaces the per-unit table) — `## Outcome decision: A/B/C`, the
   empirical signature observed, the two rejected outcomes each with a one-sentence rationale.
4. **Findings / evidence** — the verbatim request/response payloads from both probes, DOM
   before/after descriptions, console output, screenshot paths. Cite suspected source locations
   by stable identifier (`renderFragments`, the `sek/render_global_section` handler) with the
   mechanism explanation.
5. **Recommendations for successor(s)** — Outcome A: none needed beyond the AVL close. Outcome B:
   the documented-limitation wording candidate for lpl-5-1's theme guide. Outcome C: the explicit
   statement that the spec Review Trigger fires and a human scope decision is required before any
   fix task exists.
6. **Out-of-scope observations** — anything noticed and left untouched (pre-existing errors,
   unrelated console noise).
7. **Git status confirmation** — assertion that the tree shows only the deliverable, the spec.md
   AVL edit, and task-folder artifacts, and that the throwaway page and any created global
   section were deleted.

## The AVL row edit

Edit `spec.md`'s A8 row yourself (this task's second permitted file change): `Current Status` per
the outcome (A → `Confirmed`, B → `Refined`, C → `Challenged`, or `Invalidated` only on
conclusive evidence), `Validated When` → `Phase 3 (lpl-3-2)`, `Validation Method` → "direct
exercise on premium Docker site, three-outcome recording", `Outcome` → one sentence naming the
outcome letter and the observed behaviour. After the edit, `git diff -- <spec.md path>` must show
a real hunk.

## Boundaries — the no-fix discipline

You MUST NOT fix anything you find. No PHP edits, no client edits, no template edits, no test
edits — under ANY outcome. The downstream scope is defined by what you record; a silent fix here
destroys the triage trail and, for Outcome C, pre-empts a human decision the spec explicitly
reserves. The only files you create or modify: the deliverable, the spec.md A8 row, screenshots
under `handoffs/screenshots/`, and your handoff/reflection artifacts. The evaluator fails this
task if anything else is modified or staged.

You do not run tests or validation suites (there is no code diff to validate). You do not run
state-changing git commands. You do not spawn sub-agents.

## Lessons applied

One lesson is prescribed — `three-outcome-diagnostic-framework` (weight 4): follow
`architectural-question.md`'s verification discipline (observe → categorise → act), record the
outcome via the dual-recording convention (the `## Outcome decision:` heading literal AND
`deviations[0]` with `pre_approved: true, budget_counted: false`), and scope your actions exactly
to the chosen outcome's action path. Enumerate the lesson by id in your handoff with the concrete
artefacts that fired it.

## Process reflection

Write `handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-2/`) per
`.context/praxis/templates/handoff/process-reflection.md`, with a `predecessor_reads:` field
naming lpl-3-1. Tool-call friction only (agent-browser retries, capture-snippet mechanics,
WP-CLI discovery loops) — the findings belong in the deliverable.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the diagnostic run and the deliverable produced; the outcome letter
   up front. Include the `## Outcome decision: A/B/C` heading section per the dual-recording
   convention.
2. **Files changed** — exactly: the deliverable (new), spec.md (A8 row), screenshots. Confirm the
   throwaway page and any created global section were deleted and the tree is otherwise clean.
3. **Deviations** — `deviations[0]` is the outcome decision (`pre_approved: true,
   budget_counted: false`); add further entries only for genuine procedure departures.
4. **Lessons applied** — `three-outcome-diagnostic-framework`, with the evidence pointers.
