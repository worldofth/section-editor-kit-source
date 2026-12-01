# Code Review: docs-voice-remediation - Phase 3: Content voice remediation

## Summary

Phase 3 is the construction-aware voice-remediation of the 31 authored docs-site pages, executed
across seven tasks (dvr-3-1 … dvr-3-7) batched by section-group. It eliminated every em dash
(U+2014) from `docs-site/src/content/`, fixed terminology (`content type` → `post type`, retired
product-`component` prose), applied the heading policy (A4), cleaned the two frontmatter
`description` em dashes and the two `index.mdx` JSX card titles, and disposed the two borderline
React-reference `component` sites (A5). It is a line-edit under a truthfulness pin, not a rewrite:
the git diff shows 446 insertions against 446 deletions across 31 content files — a line-for-line
punctuation/clause-rejoining swap with no net line growth, the signature of a meaning-preserving
edit rather than a rewrite.

The load-bearing risks here are not code-correctness but **meaning preservation** (assumption A1)
and **completeness** (every U+2014 gone from the tree). Both hold. The independent tree-wide sweep
returns zero em dashes across the entire `docs-site/` tree (content, generated, and everything
else), the terminology residue sweep returns zero `content type` hits in prose, and a
meaning-preservation spot-check across the most fact-dense pages (the `reference/` group) confirms
no fact, path, count, or identifier was altered. The two A5 iteration cycles (dvr-3-3, dvr-3-5)
both resolved correctly — each reverted an invented "renderer"/"field renderer" term back to the
codebase's own `component`/`component registry` vocabulary, verified against `FieldRenderer.tsx`.

The one finding is that the three Assumption Validation Log rows this phase was scoped to close
(A1, A4, A5) still read `Pending` in `spec.md` — the per-task documentation steps deliberately
left them Pending pending completion of all seven batches, and no step flipped them once the phase
finished. That is the canonical Medium "unchanged Pending row for a now-validated assumption"
finding; its fix is a small `spec.md` edit and this review supplies the exact Confirmed-row cell
values (Appendix B).

## Changes Overview

| File (group) | Changes | Assessment |
|------|---------|------------|
| index.mdx + getting-started/ (dvr-3-1, 3 pages) | +/- across 3 files | PASS — worst offender (`your-first-section.mdx`, 32) clean; frontmatter + JSX card titles clean |
| core-concepts/ (dvr-3-2, 6 pages) | +/- across 6 files | PASS — 7 restructures + 4 terminology fixes, meaning held |
| defining-sections batch A (dvr-3-3, 4 pages) | +/- across 4 files | PASS — A5 `config-and-yaml.mdx:140` iteration resolved to codebase vocab |
| defining-sections batch B (dvr-3-4, 3 pages) | +/- across 3 files | PASS — `content type` → `post type` landed exhaustively |
| editing/ (dvr-3-5, 5 pages) | +/- across 5 files | PASS — A5 `composing-pages.mdx:74` iteration resolved; `lost-values.mdx` comma-contrast sound |
| schema-evolution/ (dvr-3-6, 4 pages) | +/- across 4 files | PASS — UI-label headings (`Apply All`, `Rebuild Index`) correctly capitalized |
| reference/ + changelog.mdx (dvr-3-7, 5 pages + 1) | +/- across 6 files | PASS — most fact-dense group; facts, paths, counts all preserved |
| **Total** | **31 content files, +446/-446** | **PASS** |
| `spec.md` (AVL partial-evidence narratives) | edited across batches | WARN — A1/A4/A5 rows still `Pending` (M1) |

No `_generated/*.mdx` fragment was touched (independently confirmed: the phase diff's only
non-`content/docs/` entries are bookkeeping files — session `.md`s, task indexes, handoffs, and the
`spec.md` AVL narrative). The edit boundary held: content tasks edited content prose only.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No TypeScript/source touched; prose-only phase |
| Lint | N/A | No lint gate for `.mdx` content |
| Tests | N/A (per-task) | Review task carries `validations: []`; per-task gate was `docs-build` |
| Build (`docs-build`) | PASS | Ran `cd docs-site && npm run build` independently → exit 0; no MDX/JSX broke, no import dangles |
| Em-dash sweep (content) | PASS | `rg -c --pcre2 '\x{2014}' docs-site/src/content/` → zero (31 `.mdx` files, path validity confirmed) |
| Em-dash sweep (generated) | PASS | `rg -c --pcre2 '\x{2014}' docs-site/src/lib/field-reference/_generated/` → zero (43 fragments) |
| Em-dash sweep (whole tree) | PASS | `rg -c '\x{2014}' docs-site/ -g '!node_modules'` → zero (spec acceptance criterion) |
| Terminology residue | PASS | `rg -n 'content type' docs-site/src/content/` → zero in prose |

## What's Good

- **Completeness is airtight and independently reproduced.** Every task ran the inventory-independent
  per-page `rg -c` sweep rather than trusting a line-number inventory; the tree-wide re-run for this
  review confirms zero em dashes not just in the content tree but across the entire `docs-site/`
  tree. The phase-2 review had predicted "409 [em dashes] across 31 files" were Phase-3-owned and
  would be cleared here — Phase 3 cleared all 409. A clean cross-phase reconciliation.
- **Meaning preservation is genuinely construction-aware, not mechanical.** Conversions chose the
  right target per context: `— see` → `. See` (sentence split), definition-list `—` → `:` (colon),
  clarifying-contrast `—` → `,` (comma, e.g. `lost-values.mdx`), and colon-stack hazards →
  sentence split with `Here's`/`Here are`. The `json-schema.mdx` conversions preserve the schema
  path, the `oneOf` "43" count, and every identifier while recasting the surrounding em dashes as
  parentheticals — exactly the truthfulness pin the phase demanded on its most fact-dense page.
- **The A5 iteration cycles enforced code-reference verification, not trust-earlier-reasoning.**
  Both dvr-3-3 and dvr-3-5 caught an invented "renderer" term, verified against `FieldRenderer.tsx`
  doc comments that the codebase says "component"/"component registry", and reverted. dvr-3-5's
  evaluator additionally caught and corrected a mis-citation of the dvr-3-3 precedent — the
  discipline held under a second-order error.
- **UI-label heading policy applied with judgment.** `Apply All`, `Rebuild Index`, `Inactive
  Fields`, `Sections and Post Types`, `Post Types` stayed capitalized (genuine product labels,
  grounded in each page's own prose) while `Step N —` headings were sentence-cased to `Step N:`.
- **The `docs-build`-as-Phase-0 evaluator override was consistent and well-reasoned** across all
  seven tasks, each citing the `lpl-5-1` single-trivial-gate precedent and the prose-line-edit
  rationale.

---

## Section 1: Code Findings

Issues found in the changes, by severity. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The two assumptions no grep can verify — meaning preservation (A1) and truthfulness — were
spot-checked against `git diff` on the densest pages and hold. No comma-splice, run-on, dropped
information, shifted emphasis, or changed fact was found in the sample (reference group,
`json-schema.mdx`, the two A5 sites, the dvr-3-7 caption splits).

### Medium (M)

**M1 — AVL rows A1, A4, A5 still `Pending` after the phase scoped to close them.**
`spec.md:86` (A1), `:89` (A4), `:90` (A5) all read `Current Status: Pending`. Each row's own
narrative states the Pending is provisional: A1 "Stays Pending — not overclaimed to Confirmed on
partial batch evidence before remaining three content tasks (dvr-3-5 through dvr-3-7) complete";
A4 "full exercise deferred to dvr-3-6 … Stays Pending"; A5 "remaining A5 judgment call
(`composing-pages.mdx:74`) deferred to later batch. Stays Pending." All the deferred conditions are
now met — all seven batches are complete, dvr-3-6 exercised the label-density heading judgments, and
`composing-pages.mdx:74` was disposed in dvr-3-5. The AVL is the spec contract; the full-spec review
needs to see closed assumptions, not Pending ones. This is the canonical "unchanged Pending row for
a now-validated assumption" Medium — the fix is a `spec.md` edit, not a code change. This review
independently confirms the tree-wide evidence supports closure and supplies the exact Confirmed-row
cell values in Appendix B for review-fix to write.

*Failure scenario if unaddressed:* the full-spec `dvr-review-full` reads three Pending rows for
assumptions Phase 3 was the sole owner of, cannot tell whether they held, and either re-derives the
closure (wasted cycle) or ships a spec whose headline assumption (A1) reads unvalidated.

### Low (L)

None. (The recurring `rg -c` zero-match evaluator friction is a template-prompt issue, routed to
Section 3 Recommendation 2, not a code defect in this phase's deliverable.)

### Process Observations

#### Common Friction Points

- **`rg -c` silently omits zero-match files (four independent re-discoveries).** The evaluator
  process reflections for dvr-3-1, dvr-3-2, dvr-3-6, and dvr-3-7 each independently hit and worked
  around the same behaviour: the prompt's batched `rg -c '\x{2014}' <file1> … <fileN>` example
  returns empty output (and exits 1) when *all* files are clean, because ripgrep's `-c` drops
  zero-match files from multi-file output instead of printing `<file>:0`. dvr-3-2's reflection notes
  this was "the second consecutive dvr-3 task where the evaluator had to discover and work around
  this independently"; dvr-3-7's (ripgrep 15.2.0) reconciled it with a per-file loop and a
  `${c:-0}` fallback. Every future em-dash-zero-baseline evaluation will hit this until the example
  command is fixed. Routed to Section 3 Recommendation 2.

#### Effective Patterns

- **Inventory-independent per-page sweep as the completeness contract.** Every task treated the
  per-page `rg -c` count (not a line-number inventory) as the load-bearing evidence, so the
  completeness claim never depended on fragile line-number hypotheses that reworded contexts would
  drift. This is `enumerate-then-reconcile-for-completeness-contracts` applied exactly as intended.
- **Independent line-by-line re-verification of disclosed deviations.** Evaluators re-verified the
  generator's disclosed restructures against live files rather than trusting the handoff — the
  discipline that caught the A5 "renderer" precision-sacrifice and the dvr-3-5 mis-citation.

#### Prompt Improvement Recommendations

- Fix the `rg -c` example in `evaluator/prompt-markdown-only.md` (see Section 3, Recommendation 2).
- Consider the content-domain deviation-type taxonomy entries dvr-3-7's documentation reflection
  proposed (`content_voice_adjustment`, `construction_aware_conversion`) — see Section 2.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Every Phase 3 task prescribed `enumerate-then-reconcile-for-completeness-contracts` and
`test-failures-never-out-of-scope`; dvr-3-2/3-4/3-5/3-6 additionally prescribed
`handoff-runtime-read`, `out-of-scope-validation`, and `fix-all-errors`.

- **`enumerate-then-reconcile-for-completeness-contracts`** (prescribed all 7): confirmed applied —
  the per-page `rg -c` sweep is the enumeration, and the tree-wide zero is the reconciliation. Code
  evidence (zero em dashes tree-wide) corroborates the self-reports. Effective.
- **`test-failures-never-out-of-scope`** (prescribed all 7): applied in preventive mode — the
  `docs-build` gate ran green on every task and this review re-confirmed exit 0. dvr-3-7's mid-sweep
  `block` → `entry` hard-banned-term fix (discovered outside the em-dash mandate) was pulled in
  rather than deferred, which is this lesson's spirit. Effective.
- **`handoff-runtime-read`** (prescribed 4): applied — line numbers/counts were treated as
  task-creation-time hypotheses located live by marker, never trusted verbatim. dvr-3-7's evaluator
  re-verified every cited count/commit/line against live files. Effective.
- **`out-of-scope-validation`** (prescribed 4): applied correctly — no content task edited a
  `_generated` fragment (independently confirmed) or drifted into unowned files.
- **`fix-all-errors`** (prescribed 4): applied — dvr-3-7 mirrored the sibling-page `block` → `entry`
  precedent in both occurrences as a required hard-mechanical fix.

No discrepancies between prescribed / self-reported / code-evidence were found. No lesson was
claimed-but-contradicted, and no non-prescribed lesson was violated.

### Suggested Actions

- **No new lessons required.** The phase's discipline is already well-covered by the existing five
  lessons; the A5 code-reference-verification pattern (revert invented term to codebase vocab,
  verified against the source doc comment) is a specific application of
  `out-of-scope-validation` + the truthfulness pin, not a new general pattern worth its own lesson
  at spec scope.
- **Consider a summary-sharpening note (low priority):** dvr-3-7's documentation reflection proposed
  content-domain deviation types (`content_voice_adjustment`, `construction_aware_conversion`). This
  is a deviation-*template* taxonomy suggestion, not a lesson; it belongs in Section 3 if pursued.
  Not a lesson change.
- **No weight adjustments, deprecations, or merges** are indicated by this phase.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

All seven content tasks share one design shape: `generator/product-docs-content.md` adapted as a
"departure-within-adaptation" (a net-new authoring brief repurposed for a line-edit — keeping the
truthfulness pin, Discipline 5 voice-conformance, and prose conventions; dropping Discipline 2
screenshot-reconcile and Discipline 3 source-of-definition attribution), plus
`evaluator/prompt-markdown-only.md` with `docs-build` composed as Phase 0.

- **Prompt effectiveness:** high. The generator produced exactly the intended construction-aware
  line-edit; the "departure-within-adaptation" framing worked — no task tried to author net-new
  content or ran the dropped disciplines. The A1-probe framing on dvr-3-1 (first-batch reality-test,
  worst offender deliberately front-loaded) produced the meaning-preservation evidence the whole
  phase's closure rests on.
- **Prompt issues:** the only recurring friction is the `rg -c` example command (below); it cost
  each evaluator a re-derivation but never a wrong verdict.
- **Template catalogue usage:** the `product-docs-content.md` selection was a deliberate stretch
  (authoring template for an editing task). It fit *because* the adaptation was explicitly
  documented per task. This is a signal (Recommendation 1).
- **Validations accuracy:** `docs-build` as the sole gate was correct — it is the backstop that no
  MDX/JSX broke; the em-dash and banned-term greps are prompt-level acceptance gates, not
  `commands.json` tokens, which is the right split.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| dvr-3-1 | templates/base/standard-pipeline.yaml | 3 (empty-context Mode-B read; predecessor rulebook/wiring; `docs-build` Phase-0 override) | `product-docs-content.md` used as line-edit not authoring; Disc. 2/3 dropped; Phase Po skipped |
| dvr-3-2 | standard-pipeline.yaml | same shape | same; +7 restructures/4 terminology fixes as A1 evidence |
| dvr-3-3 | standard-pipeline.yaml | same shape | same; A5 iteration (2 evaluator passes) |
| dvr-3-4 | standard-pipeline.yaml | same shape | same; `content type` → `post type`; no deviations |
| dvr-3-5 | standard-pipeline.yaml | same shape | same; A5 iteration (2 evaluator passes) |
| dvr-3-6 | standard-pipeline.yaml | same shape | same; no deviations |
| dvr-3-7 | standard-pipeline.yaml | same shape | same; +4 construction/terminology deviations |

### Pattern Observations

- **Customisation candidates:** the `docs-build`-as-Phase-0 override appears in **all 7 tasks** — a
  documented override of `prompt-markdown-only.md`'s empty-validations/build-routes-to-standard
  precondition, applied identically each time (prose line-edit; load-bearing checks are the em-dash
  sweep + banned-term grep + meaning-preservation read; `lpl-5-1` precedent). A 7/7 repeated
  customisation is the textbook signal for codification (Recommendation 1).
- **Customisation candidates:** the `product-docs-content.md` "departure-within-adaptation"
  (authoring template → line-edit) also appears in all 7 tasks with the identical keep/drop split.
  Candidate for a dedicated line-edit variant or a documented adaptation recipe (Recommendation 3).
- **Handoff format candidates:** the `rg -c` example in the evaluator template produced output four
  evaluators could not read as specified (Recommendation 2).
- **Context removal candidates:** none — the Mode-B empty-`context[]` runtime-read pattern means
  there were no unused staged context files to remove.
- **Optional step candidates:** Phase Po (portability) was skipped-with-rationale in every task
  (project's own product docs, not portable) — already handled by rationale, no change needed.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `templates/evaluator/prompt-markdown-only.md` § the precondition/"when to use" block
  that states the empty-validations / build-routes-to-standard rule.
- **Change**: add a codified escape clause — "When the deliverable is a prose line-edit whose
  load-bearing checks are content greps + a meaning-preservation read, a single build gate
  (`docs-build`) MAY be composed as Phase 0 rather than routing to the standard evaluator; cite the
  `lpl-5-1` single-trivial-gate precedent." This turns a per-task documented override (used 7/7
  times this phase) into a first-class selectable pattern.
- **Evidence**: dvr-3-1 through dvr-3-7 each recorded the identical override in `manifest.yaml`
  customisations and `task-creation-result.md`; the override was correct every time and never
  challenged by an evaluator.
- **Rationale**: eliminates seven identical hand-authored override justifications on the next
  content-remediation phase and removes the risk a future task-author mis-routes a prose line-edit
  to the heavier standard evaluator.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt-markdown-only.md` § the Phase E em-dash-sweep worked
  example (the `rg -c '\x{2014}' <files>` command block).
- **Change**: rewrite the example as a per-file loop with an explicit zero fallback (e.g.
  `for f in <files>; do printf '%s:%s\n' "$f" "$(rg -c '\x{2014}' "$f" || echo 0)"; done`) and add a
  one-line note: "ripgrep's `-c` omits zero-match files from multi-file output and exits 1 when the
  whole invocation matches nothing — the batched form yields silent no-output on an all-clean set,
  which is easy to misread as a broken command."
- **Evidence**: dvr-3-1, dvr-3-2 ("second consecutive… had to discover and work around this
  independently"), dvr-3-6, and dvr-3-7 (ripgrep 15.2.0, `${c:-0}` fallback) each independently hit
  and worked around this; dvr-3-7's reflection explicitly asks for the template phrasing to note it.
- **Rationale**: four independent re-derivations of the same workaround is pure avoidable friction;
  every future em-dash-zero-baseline evaluation hits it until the example is fixed.

**Recommendation 3** (priority: low)
- **Template**: `templates/generator/product-docs-content.md` § its opening scope/"when to use"
  statement.
- **Change**: add a short "Line-edit adaptation" note documenting the keep/drop recipe when this
  template is repurposed for editing existing prose rather than authoring new: keep the truthfulness
  pin, Discipline 5 (voice-conformance), and prose conventions; drop Discipline 2 (screenshot
  reconcile) and Discipline 3 (source-of-definition attribution). Optionally pair with the
  deviation-type taxonomy note dvr-3-7 proposed (`content_voice_adjustment`,
  `construction_aware_conversion`) in the deviation template.
- **Evidence**: all 7 tasks documented the identical departure-within-adaptation in
  `task-creation-result.md`.
- **Rationale**: makes a repeatedly-improvised adaptation explicit; low priority because the
  improvisation succeeded every time.

---

## Phase 3-Specific Analyses

### Appendix A: Content-Remediation Completeness Verdict

Acceptance-criterion sweep, re-run independently of the task evaluators' recorded passes (path
validity confirmed: 31 content `.mdx` files, 43 generated fragments both present under the swept
paths):

| Tree | Command | Count | Verdict |
|------|---------|-------|---------|
| Content (Phase 3's) | `rg -c --pcre2 '\x{2014}' docs-site/src/content/` | 0 | **MET** |
| Generated (Phase 2's) | `rg -c --pcre2 '\x{2014}' docs-site/src/lib/field-reference/_generated/` | 0 | **MET** |
| Whole tree (spec acceptance) | `rg -c '\x{2014}' docs-site/ -g '!node_modules'` | 0 | **MET** |
| Other dash glyphs (en-dash U+2013 / bar U+2015 / minus U+2212) | `rg -n --pcre2 '[\x{2013}\x{2015}\x{2212}]' docs-site/src/content/` | 0 | **MET** (no substitution-by-lookalike) |
| Terminology residue | `rg -n 'content type' docs-site/src/content/` | 0 | **MET** (`post type` fix landed: `config-editor.mdx`, `global-sections-authoring.mdx`) |
| Retired-`component` prose (`index.mdx`, `changelog.mdx`) | `rg -n 'component' <both>` | code-imports only | **MET** (both reworded to "config-driven section editor"; remaining hits are Astro import statements) |
| A5 React-ref `component` kept sites | `config-and-yaml.mdx:140`, `composing-pages.mdx:74` | present, `component` | **MET** (correctly kept, codebase vocab) |
| Generated fragments untouched by Phase 3 | phase diff `--name-only` filtered | 0 `_generated` edits | **MET** |

Both trees are clean; the spec's zero-em-dash acceptance criterion across `docs-site/` (excluding
`node_modules`) is MET. No `check:field-reference`-owned fragment was edited by a content task.

**Meaning-preservation spot-check.** Sampled converted lines against `git diff be3d02b6..567441d1`:

- `reference/field-types-catalogue.mdx` — `— see [JSON-Schema…]` → `. See […]` (sentence split);
  caption `—` → `. Here's/Here are` splits (tabs/repeater/children) each still name exactly what the
  screenshot shows; definition-list `—` → `:`. Facts and field-type identifiers preserved.
- `reference/json-schema.mdx` — the schema path
  `wp-content/plugins/section-editor-kit/schemas/section.schema.json` recast from em-dash-flanked to
  parenthetical; the `oneOf` **43** count, `SectionConfigField`, and "compatible with at least one"
  semantics all preserved; `— never a hand-edit` → `, never a hand-edit` (comma).
- `defining-sections/config-and-yaml.mdx:140` (A5) — `field component (FieldRenderer's component
  registry)` retained, matching `FieldRenderer.tsx:194-199` doc comment.
- `editing/composing-pages.mdx:74` (A5) — `the same component the root page uses` retained;
  independent `rg -ni '\brenderer\b'` across the batch returns zero (invented term gone).

No comma-splice, run-on, dropped information, shifted emphasis, or changed fact was found in the
sample. A1 evidence holds tree-wide.

### Appendix B: Assumption Validation Log Closure Audit

Rows Phase 3 was scoped to close. Independent audit verdict:

| Row | Current Status | Validation Method (recorded) | Audit verdict | Finding |
|-----|----------------|------------------------------|---------------|---------|
| A1 — construction-aware `—` conversion preserves meaning | **Pending** | Line-edit audit across all batches; combined ~245+ conversions cited through dvr-3-4, generator+evaluator meaning-preservation reads, no comma-splices/run-ons/dropped info | **CLOSE → Confirmed.** First-batch reality-test (dvr-3-1, worst offender front-loaded) happened and produced grounded evidence; tree-wide zero + this review's independent spot-check on the densest pages confirm meaning held across all 31 pages. Narrative only accumulates through dvr-3-4; the dvr-3-5/6/7 evidence exists in their handoffs but was never folded in and the row never flipped. | M1 |
| A4 — retain genuine UI-label heading caps, sentence-case the rest | **Pending** | dvr-3-1 five `Step N —` → `Step N:` conversions; dvr-3-4 `Sections and Post Types` retention; "full exercise deferred to dvr-3-6" | **CLOSE → Confirmed.** dvr-3-6 exercised the higher-label-density headings; this review confirms `Apply All`, `Rebuild Index`, `Inactive Fields`, `Post Types` stayed capitalized while step-titles were sentence-cased. The deferred condition is met. | M1 |
| A5 — two genuine-React-ref `component` prose uses left to task judgment | **Pending** | dvr-3-1 `install.mdx:31` "block editor" (frame-ownership, preserved); dvr-3-3 `config-and-yaml.mdx:140` iteration → kept; "remaining call `composing-pages.mdx:74` deferred to later batch" | **CLOSE → Confirmed.** Both borderline sites now disposed: `config-and-yaml.mdx:140` and `composing-pages.mdx:74` both kept as `component`, verified against `FieldRenderer.tsx`; both iteration cycles resolved (evaluator-result-2 PASS in dvr-3-3 and dvr-3-5). The deferred judgment call is complete. | M1 |

All three rows meet their own stated close conditions and the tree-wide evidence supports closure;
none can remain `Pending` after the phase that owned them. Routed as **M1** (single Medium; fix is a
`spec.md` edit). Cell values review-fix should write:

- **A1** — `Current Status`: `Confirmed`; `Validated When`: `Phase 3 (dvr-3-1 through dvr-3-7)`;
  `Outcome`: append "All seven batches complete; meaning-preservation held across all 31 pages with
  no comma-splices, run-ons, or dropped information; tree-wide `rg -c '\x{2014}' docs-site/` = 0 and
  phase-3-review independent spot-check on the `reference/` group (incl. `json-schema.mdx` fact
  density) confirmed no fact/path/count/identifier changed. Confirmed at dvr-3-review."
- **A4** — `Current Status`: `Confirmed`; `Validated When`: `Phase 3 (dvr-3-1, dvr-3-4, dvr-3-6)`;
  `Outcome`: append "dvr-3-6 exercised the label-dense headings; `Apply All`/`Rebuild Index`/
  `Inactive Fields`/`Post Types` retained caps, step-titles sentence-cased. Policy validated.
  Confirmed at dvr-3-review."
- **A5** — `Current Status`: `Confirmed`; `Validated When`: `Phase 3 (dvr-3-1, dvr-3-3, dvr-3-5)`;
  `Outcome`: append "Both borderline sites (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) kept
  as `component` per code-surface exemption, verified against `FieldRenderer.tsx`; both iteration
  cycles resolved. Task-level judgment with code-reference verification validated. Confirmed at
  dvr-3-review."

(A2 remains legitimately `Pending` — it is Phase 4's detection-gate assumption, not in Phase 3's
scope. A3 is already `Confirmed` from Phase 2. Neither is a Phase 3 finding.)

### Coordination-Note Disposition

No live open coordination note was carried into Phase 3. The `rg -n 'COORDINATION-NOTE \(open\)'`
sweep over the spec's progress + tasks returns only (a) template *instruction* text in prompt files
and (b) self-grep *command* lines inside session files — no live tokens. The one substantive prior
note (the dvr-2-review note tracking em dashes in 8 files outside content/generated/field-reference
scope, incl. `screenshots/manifest.yaml` + `RECIPE.md`) was already flipped to
`(closed: dvr-2-review)` in `phase-2-review.md:330` and `review-result-1.md:51` during session-005,
and this review independently re-confirms its subject is clean (`rg -c --pcre2 '\x{2014}'` on both
files → 0). That note also predicted "409 [em dashes] across 31 files" were Phase-3-owned; Phase 3
cleared all of them (whole-tree sweep → 0). Nothing to disposition, nothing to carry forward.

---

## Recommendation: REQUEST_CHANGES

Phase 3 is, on its deliverable, excellent: the construction-aware em-dash elimination is complete
and independently verified across all 31 pages and tree-wide (`rg -c '\x{2014}' docs-site/` = 0),
`docs-build` passes clean, meaning preservation holds under an independent spot-check of the most
fact-dense pages, terminology fixes (`content type` → `post type`, retired `component` prose) are
exhaustive, the heading policy is applied with judgment, both A5 iteration cycles resolved correctly
to codebase vocabulary, and no `_generated` fragment was touched. There are **no Critical, High, or
Low findings**, and no coordination note to carry.

The single blocker is **M1**: the three AVL rows this phase was the sole owner of — A1 (the phase's
headline assumption), A4, and A5 — still read `Pending` in `spec.md`, even though every deferred
close-condition is now met and the tree-wide evidence supports closure. The AVL is the spec
contract; `dvr-review-full` must see closed assumptions. This is the canonical Medium the base
template names ("an unchanged Pending row for a now-validated assumption is a finding … the fix is a
small edit to spec.md"), and it should be fixed before phase close rather than deferred. The fix is
purely a `spec.md` edit; Appendix B supplies the exact Confirmed-row cell values so the review-fix
is mechanical. Once M1 lands, the phase is clean for advance to Phase 4.

Route M1 to review-fix. No task should be marked `failed` (this is a spec-bookkeeping gap, not a
deliverable defect).

---

### Process Reflection

`content-phase-review.md` was correctly NOT used: this spec's premise is that the human-owned de-AI
loop never ran for the docs-site, so `phase-review.md` is the right shape and its absence is not a
gap. This review layered the phase-specific concerns as the compact two-appendix pattern
(Content-Remediation Completeness Verdict + AVL Closure Audit) rather than the four-appendix pattern,
matching the task-creation intent — the phase's only phase-specific concerns are content
completeness and assumption closure, so two appendices, not four. The independence discipline
(re-run the sweeps, do not trust the evaluators' recorded passes) surfaced nothing the tasks had
missed, which is itself the confirmation the per-task gates were sound; the one thing the tasks
structurally could not do — flip the phase-owned AVL rows to Confirmed on whole-phase evidence — is
exactly the review-scoped gap M1 captures.
