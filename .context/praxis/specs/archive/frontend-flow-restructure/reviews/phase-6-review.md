# Code Review: frontend-flow-restructure - Phase 6: design Route Rework

## Summary

Phase 6 reworks the `design` route — the core loop of the whole `frontend` framework — onto the Astro composition-model substrate the earlier phases built, while preserving its full apparatus and its four-phase see→react→refine structure. Two tasks:

- **ffr-6-1** (load-bearing, 8hr, opus): migrated `design/SKILL.md` across four substrate axes — render primitive (raw standalone Tailwind-HTML under `playground/{target}/{page}/` → Astro composition-model `.astro` variants under `playground/src/pages/{target}/{page}/`, served via `design:build`/`design:preview`), input (flat `wireframes/{page}.md` + "page-scaffold sections" → rendered wireframe `.astro` variants + `pages/{page}/wireframes/` notes), pin-write (`library/{pin-id}/` → altitude-keyed `pages|sections|elements/{...}/design/{pin-id}/`), and rendered-half naming (`index.html` → the two-tree `.astro` shape). Reconciled the `index.html`→`.astro` prose across four parity sources in lockstep (design SKILL, library SKILL, pin-meta.yaml, pin-rationale.md), reworded the `routes.md` design entry, rewrote the frontmatter `description`, and proved the reworked mechanics via a live agent-browser road-test on Astro built output.
- **ffr-6-2** (1hr, sonnet): migrated `design/adversarial-pre-read.md`'s input contract to the `.astro` variant primitive and the built-output served-URL path shape, reconciled cell-for-cell against ffr-6-1's reworked Phase 3 handover.

Both migrations landed cleanly. All four axes moved with zero residue on every acceptance grep; the full apparatus (detector floor, motion pass, expressive-budget direction-contract, fresh-context adversarial pre-read) is preserved and now drives built output; the eight pin-schema keys are untouched (prose-only reconciliation); boundary integrity holds (only the six sanctioned source files plus task bookkeeping changed); the road-test evidence is genuine and independently reproducible; and both prescribed lessons were genuinely applied. No findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/design/SKILL.md` | +/-112 | PASS — all four substrate axes migrated; apparatus preserved; frontmatter override authorised |
| `.frameworks/frontend/routes/design/adversarial-pre-read.md` | +4/-4 | PASS — four substrate-reference wording hunks; methodology untouched; producer-consumer reconciled |
| `.frameworks/frontend/routes/library/SKILL.md` | +7/-7 | PASS — rendered-half naming prose only; `library/{pin-id}/` read-location deliberately retained (Phase 8) |
| `.frameworks/frontend/templates/pin-meta.yaml` | +2/-2 | PASS — `interactivity-flags` comment only; eight keys/shapes/order unchanged |
| `.frameworks/frontend/templates/pin-rationale.md` | +2/-2 | PASS — two rendered-half-naming sentences; schema-anchor block unchanged |
| `.frameworks/frontend/routes.md` | +1/-1 | PASS — `## Design` entry reworded; `## Status` "six routes" unchanged |
| spec/task/progress bookkeeping | — | PASS — indexes, sessions 017/018, handoffs, screenshots |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Markdown/YAML-only diff — zero `.ts`/`.tsx`/`.php`/`.mjs`/`.css` source touched (independently confirmed via `git diff --name-only`) |
| Lint | N/A | Same — no source surface |
| Tests | PASS | No-source-regression guard; both evaluators ran the full suite green (135 files / 2123 tests). Diff cannot affect any test — zero source files changed |
| Build | N/A | Markdown deliverable |

The four migration axes were independently re-run by this review (not trusting the evaluator passes):

- `rg -n 'playground/\{target\}|\.\./\.\./playground\.css|raw-Tailwind-HTML|standalone HTML' design/SKILL.md` → **zero hits**.
- `rg -n 'wireframes/\{page\}\.md|page-scaffold' design/SKILL.md` → **zero hits**.
- `rg -n 'library/\{pin-id\}' design/SKILL.md` → **zero hits**.
- `rg -n 'index\.html' design/SKILL.md library/SKILL.md pin-meta.yaml pin-rationale.md` → exactly **two hits**, both `playground/dist/index.html` in design/SKILL.md (the generated nav shell — the explicitly permitted non-pin exception). Zero rendered-half-naming residue.
- Eight pin-meta.yaml keys present, in canonical order, unchanged shapes: `page` / `altitude` / `variant-basis` / `interactivity-flags` / `provenance` / `budget-profile` / `child-references` / `render-link`. design/SKILL.md Element 4 restates all eight byte-symmetric with the templates.

## What's Good

- **Clean four-axis migration with no half-migrated residue.** Every acceptance grep returns exactly the expected zero/permitted-exception result. The one classification subtlety — the two `playground/dist/index.html` hits are the nav shell, not a pin rendered-half — is correctly carved out and self-documented in the SKILL (Boundaries, line 196).
- **Apparatus preserved as the inverse of Phase 5's omission check.** Where the wireframe route (Phase 5) deliberately OMITS floor/motion/budget/adversarial, design RETAINS all four, each now driving built output and each keeping its "sharpens the human's read here — it never gates" framing and the two-gates-only rule verbatim. The four-phase gate count is exactly 4 (`Wait for user to explicitly approve moving forward` × 4); the human-selects-the-reference gate at Phase 2's close and the single sanctioned first-level adversarial `Task` dispatch at Phase 3's close both survive.
- **Prose-only parity reconciliation with keys locked.** The four-source `index.html`→`.astro` sweep touched only rendered-half-naming prose; the eight schema keys, their shapes, and their order are byte-for-byte unchanged in both templates — exactly what the Phase-3 byte-symmetric investment protects. The library edit touched only rendered-half naming; its `library/{pin-id}/` read-location is deliberately retained for Phase 8.
- **Genuine, independently reproducible road-test.** The two determinism captures both hash to `c2ceb4bc52d2ff2a2b6cec6b7c6a9e40` (re-hashed by this review); the throwaway fixture cleanup was independently confirmed (three `ls` errors, port-probe connection-refused); the altitude-pin + `render-link` round-trip resolves. Ran main-thread with no nested subagent dispatch per `conversational-skill-validation-discipline`; the evaluator verified recorded evidence rather than re-running.
- **Both prescribed lessons genuinely applied, not merely cited.** `content-equality-dirty-tracking-neuters-force-refresh` is visible in the code: SKILL line 87 states re-pointing a slot "is a real edit... never a re-emit of the same unchanged reference; there is no 'refresh in place' affordance." No dead re-emit control was introduced.

---

## Section 1: Code Findings

Issues found in the code changes, categorised by severity. **No findings at any severity.** Every load-bearing dimension the phase was scoped to deliver was independently verified and holds.

### Critical (C)

None.

### High (H)

None. All four BLOCK-eligible migration axes landed (primitive is `.astro`, input is rendered-wireframe, pins are altitude-keyed `design/`, rendered-half naming is `.astro`); no apparatus was dropped; the road-test proved the reworked mechanics on built output; nothing leaked into a later-phase-owned file.

### Medium (M)

None. The non-enforced bidirectional movement (design ⇄ wireframe, and back to content-hierarchy) is present in three places (description, Philosophy line 16, Boundaries line 182). ffr-6-2's reviewer contract reconciles cell-for-cell against design's Phase 3 handover with no producer-consumer drift. No coordination note was dropped or malformed.

### Low (L)

None.

**Load-bearing verifications (all pass):**

- **Render primitive → Astro.** Fan-out is N `.astro` variants under `playground/src/pages/{target}/{page}/` in the composition-model static subset (plain `class`, real `<slot>`, no `className`/`class:list`/`{expr}`/`client:*`), importing `playground.css` in frontmatter, served via `build.format: 'file'`. The direction-contract lives in the `.astro` frontmatter fence so it never reaches built HTML yet stays in the source handed to the reviewer (a well-reasoned substrate-forced adaptation of "an HTML comment that does not render"). Zero raw-HTML-primitive residue.
- **Input → rendered wireframe variants.** design consumes the rendered wireframe `.astro` variants + `pages/{page}/wireframes/` notes as starting variants; zero flat-path / page-scaffold residue. Soft-input degrade survives (no wireframe renders → offer sitemap+sketch or recommend `/frontend wireframe`, never refuse).
- **Pin-write → altitude `design/` folders.** Pins land in `pages/{page}/design/{pin-id}/` (and section/element equivalents), created ad hoc pre-Phase-7; Pre-init Refusal fires only when the *target* tree is absent; the re-entry probe filters by `meta.yaml` `page` across the altitude `design/` folders (Context Loading steps 3 and 9).
- **Rendered-half naming → `.astro`.** The pin is three durable files (`rationale.md`, `content.md`, `meta.yaml`) under `.context/` + the rendered `.astro` bound by `render-link` — never "four files including index.html."
- **Four-source reconciliation with keys intact.** Zero rendered-half `index.html` residue across all four sources; eight keys unchanged, canonical order, prose-only edits (verified against each diff hunk).
- **Frontmatter.** `name: design`, `argument-hint: <target> <page>`, `user-invocable: true`, `model: opus`, `effort: max` preserved verbatim; `description` rewritten to the Astro substrate (authorised override recorded as Deviation 1; `praxis-route-update.md` line 146 forbids frontmatter change, which the generator flagged as a deviation, and the manifest records the override as pre-approved at task-creation). No stale-substrate trigger phrases remained to reword.
- **Boundary integrity.** `git diff --name-status` over the phase shows exactly the six sanctioned source files (design SKILL, adversarial-pre-read, library SKILL, pin-meta.yaml, pin-rationale.md, routes.md) plus task-folder bookkeeping. `wireframe/SKILL.md`, `content-hierarchy/SKILL.md`, `init/SKILL.md`, `composition-model.md`, and both governing specs' Data Models are untouched. `routes.md` `## Status` still reads "All six routes."
- **ffr-6-2 contract.** Four substrate-reference hunks; the reviewer's methodology (three-artefact-plus-variant read, `limitations` caveat, derived-not-felt disposition, no pass/fail/ranking) is unchanged. The one deviation (fixing the line-9 "HTML-comment declaration" phrase not named in the prompt's two examples) is correctly in-scope — it is the same substrate-mismatch shape and directly contradicts design SKILL line 89. The "No browser, no re-render" path now names the built-output served URL matching composition-model.md and design SKILL's own Phase 3 nav URL.

### Process Observations

#### Common Friction Points

- **Coordination notes are not inline SKILL comments for route-authoring tasks.** Both the ffr-6-1 generator and evaluator reflections note that coordination-note origin text lives only in each task's own `generator-result-N.md` "Coordination notes" section (not as inline `COORDINATION-NOTE` comments in the SKILL files, unlike `scripts/generate-playground-nav.mjs`), forcing a search-and-discover step to locate the verbatim origin text to cross-check closures against. This recurred across two agents on the same task.
- **25k-token truncation on large template/context reads.** ffr-6-1 generator (`skill-implementation.md` 433 lines, lessons index 455 lines) and evaluator (`prompt-markdown-only.md` 637 lines) both hit the read cap; load-bearing content was on the first page in every case, but the truncation notice required a judgement call rather than an automatic continue. A recurring, low-cost friction.

#### Effective Patterns

- The four-source `index.html`→`.astro` sweep landed first-attempt with byte-exact `old_string` matches and an immediately-clean acceptance grep — the enumerate-then-reconcile discipline held.
- The full Astro road-test (build → preview → agent-browser open/snapshot/screenshot → floor + motion → md5 determinism → pin round-trip → cleanup) ran with zero tool retries; absolute screenshot paths saved correctly first call, per the house pattern.
- ffr-6-2's runtime-read-first discipline surfaced the exact producer wording ("comment block at the top of its `.astro` frontmatter fence") that grounded the in-scope line-9 fix, avoiding a stale mechanism description one bullet from the corrected line.

#### Prompt Improvement Recommendations

1. **Name the coordination-note origin location in route-authoring task prompts.** The ffr-6-1 generator and evaluator reflections both recommend the prompt cite that origin verbatim text lives in each predecessor's `handoffs/generator-result-1.md` "Coordination notes" section (not inline SKILL comments). Landing this in the generator/evaluator prompt boilerplate for route-authoring tasks would remove a repeated search step. (Section 3 Recommendation 1.)
2. **Pre-cite the permitted `playground/dist/index.html` nav-shell exception.** The ffr-6-1 generator reflection suggests a one-line note that the two legitimate residual `index.html` hits are the nav shell, so the generator/evaluator does not re-derive the "genuinely different non-pin index.html" carve-out. (Section 3 Recommendation 2.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ffr-6-1** — prescribed `conversational-skill-validation-discipline` and `content-equality-dirty-tracking-neuters-force-refresh`; self-reported both plus four carried process lessons (`cross-source-schema-parity`, `deterministic-dispatch-vs-dynamic-execution`, `handoff-runtime-read`, `spec-assumption-verification`).

- **`conversational-skill-validation-discipline`** — CONFIRMED by evidence. The road-test ran main-thread with no nested subagent dispatch (the generator IS the runtime), and the evaluator verified recorded evidence (screenshots re-hashed, cleanup independently `ls`-probed) rather than re-running — precisely the discipline's two halves. Effective: it produced a genuine, reproducible road-test rather than an assumed-correct claim.
- **`content-equality-dirty-tracking-neuters-force-refresh`** — CONFIRMED by code. The composition model's reference re-pointing is a live neuter-risk (an identical re-emitted reference renders nothing new); the rework explicitly frames slot re-pointing as a real edit and states there is no "refresh in place" affordance (SKILL line 87). No dead re-emit control was introduced. Effective in preventive mode.
- `cross-source-schema-parity` (weight 5) applied as the parity spine — the four-source prose sweep is subdiscipline 4 (renamed-identifier prose sweep), with the eight keys confirmed untouched and the SKILL aligned to the templates (never the reverse). `deterministic-dispatch-vs-dynamic-execution` kept arg-resolution distinct from the gate loop. Both confirmed.

**ffr-6-2** — prescribed `handoff-runtime-read`, `spec-assumption-verification`, `cross-source-schema-parity`, `agent-git-discipline`; all four self-reported and confirmed (runtime-read of the live producer file grounded the in-scope line-9 fix; the cell-for-cell reconciliation table is the parity discipline; no `git commit` was run).

No discrepancies: no lesson claimed-but-contradicted, no non-prescribed lesson clearly violated, no prescribed lesson unmentioned.

### Suggested Actions

- **New lessons**: None. The patterns exercised here (four-axis substrate migration, inverse-of-omission apparatus preservation, main-thread road-test) are already captured by `cross-source-schema-parity` and `conversational-skill-validation-discipline`.
- **Weight adjustments**: None. `content-equality-dirty-tracking-neuters-force-refresh` applied cleanly in preventive mode a second time (after ffr-6-1's authoring context) but a single preventive-mode application does not warrant a weight bump.
- **Summary rewrites / deprecations / merges**: None.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ffr-6-1** (`generator/praxis-route-update.md` + `skill-implementation.md` combined; `evaluator/prompt-markdown-with-browser-roadtest.md`; `documentation/deviation.md`)

- **Prompt effectiveness**: High. The prompt held four substrate migrations at once without a half-migrated route, naming each axis's sections-to-touch and stale references to retire. The generator produced exactly what the task-creation reasoning intended — the evaluator's six task-specific greps all returned the expected results first-try.
- **Prompt issues**: The only friction (coordination-note origin location; large-read truncation) is generic to the template family, not traceable to this task's prompt ambiguity.
- **Template catalogue usage**: The combined `praxis-route-update.md` + `skill-implementation.md` shape (ffr-5-1's proven pattern) fit a wholesale render-primitive migration of an existing route exactly. The `prompt-markdown-with-browser-roadtest.md` evaluator — generator records the road-test, evaluator verifies rather than re-runs — is the correct home for a `[browser]`-gated markdown deliverable.
- **Validations accuracy**: `validations: [browser]` (changed from the create-tasks placeholder `[]`, human-confirmed) is right — driving the playground + agent-browser gate is design's defining identity. The evaluator caught what it should (boundary integrity, apparatus preservation, cleanup) without re-running the browser.

**ffr-6-2** (`generator/praxis-reference-or-template-authoring.md`; `evaluator/prompt-markdown-only.md`; `documentation/standard.md`)

- **Prompt effectiveness**: High. A targeted substrate-reference migration with no methodology drift; the runtime-read-first + producer-consumer-reconciliation discipline handled the fact that ffr-6-1's handover did not exist at authoring time.
- **Prompt issues**: None material. The generator's one deviation was correctly scoped and well-documented.
- **Template catalogue usage**: `praxis-reference-or-template-authoring.md` fit a targeted reviewer-prompt update (not a from-scratch author, not a full rewrite). `prompt-markdown-only.md` with no Phase Br is right — the reviewer has no browser by contract.
- **Validations accuracy**: `validations: []` correct — a targeted markdown edit with no source/build/browser surface; `npm run test` as the no-source-regression guard is the appropriate floor.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-6-1 | templates/base/standard-pipeline.yaml | 11 | Combined generator (route-update + skill-implementation); authorised frontmatter-rewrite override; empty `context[]` + folded runtime-read list; four-source lockstep parity sweep; browser road-test verified-not-re-run |
| ffr-6-2 | templates/base/standard-pipeline.yaml | 6 | Reference-or-template-authoring generator for a targeted reviewer-prompt update; empty `context[]` + runtime-read list; runtime dependency on ffr-6-1's not-yet-existing handover |

### Pattern Observations

- **Customisation candidates**: The empty-`context[]` + folded-in annotated runtime-read-list convention now appears in every route/reference-authoring task across this spec (ffr-2-1 / ffr-3-1 / ffr-4-1 / ffr-5-1 / ffr-6-1 / ffr-6-2). This is a stable, deliberate house convention rather than a per-task workaround — worth promoting from a per-task customisation note to a documented default for framework-authoring tasks, so future task-creation does not re-derive it each time.
- **Context removal candidates**: None (context arrays are already empty by convention).
- **Optional step candidates**: None — every pipeline step ran and produced load-bearing output.
- **Handoff format candidates**: None — every downstream step parsed its predecessor's handoff without friction.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/generator/praxis-route-update.md` § predecessor-runtime-read discipline (and the matching sweep line in `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` § coordination-note verification).
- **Change**: Add one sentence stating that for route-authoring tasks, coordination-note origin text lives in each predecessor's `handoffs/generator-result-N.md` "Coordination notes" section — not as inline `COORDINATION-NOTE` comments in the SKILL files (which is the convention only for infra scripts like `generate-playground-nav.mjs`).
- **Evidence**: ffr-6-1 generator reflection ("an rg sweep across .frameworks/... returned zero hits; had to locate ffr-5-1's and ffr-3-1's handoffs directly") and ffr-6-1 evaluator reflection (identical friction, explicit suggestion). Two agents, same task, same lost step.
- **Rationale**: Removes a repeated search-and-discover step on every route-authoring task that closes or carries a coordination note.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` § Phase Q index.html-residue grep guidance (or the design-route task prompt binding).
- **Change**: Pre-cite that the two legitimate residual `index.html` hits in the design SKILL are `playground/dist/index.html` (the generated nav shell), so the classifier does not independently re-resolve the "genuinely different non-pin index.html" carve-out.
- **Evidence**: ffr-6-1 generator reflection suggestion.
- **Rationale**: Cosmetic — removes one verification step on the design-route residue grep specifically.

---

## Phase 6-Specific Analyses

No phase-specific appendix. Per the prompt, Phase 6 is a single-route rework with no quantitative per-key or per-source matrix to build (unlike ffr-3-review's six-source parity-audit matrix). The four-source `index.html`→`.astro` reconciliation is a bounded prose-parity check routed into Section 1's load-bearing verifications, not an appendix.

**AVL disposition.** `spec.md`'s Assumption Validation Log has **no row scoped to Phase 6** (confirmed by reading the level-3 `### Assumption Validation Log` heading): A1 (Phase 1), A2/A6 (Phase 2), A4 (Phase 3), A3 (Phase 5) are all already Confirmed; A5 is Phase-8 (Pending). Disposition: **reviewed, no AVL row in scope this phase**. The design rework's live road-test corroborates already-Confirmed rows (the composition-model slot/reference mechanism exercised again, byte-identical determinism on built output) as corroborating context only — no row status changed and no Phase-6 row was invented.

**Coordination-note sweep disposition.**

- **Closed in this review** (resolved-in-phase by ffr-6-1; source `(open)` tokens flipped to `(closed: phase-6-review)`):
  - `[ffr-5-1] design/SKILL.md` page-scaffold + flat `wireframes/{page}.md` consumption → flipped in `progress/session-015.md`. Reworked to rendered-wireframe ingestion; zero residue confirmed.
  - `[ffr-3-1] index.html vs .astro` rendered-half naming → flipped in `progress/session-011.md`. Four-source reconciliation landed; zero residue, eight keys untouched. (ffr-6-1 additionally recorded both closures as `(closed: ffr-6-1)` in its own session-017 "Closed Coordination Notes" section.)
- **Opened by this phase** (carry-forward integrity confirmed): `[ffr-6-1]` → ffr-8-1 — library still READS pins from the flat `library/{pin-id}/` location while design now WRITES them into the altitude `design/` folders; `rg -n 'library/\{pin-id\}' library/SKILL.md` returns a hit (Element 3, line 128), confirming the read-location was deliberately left for Phase 8 while only its rendered-half naming was reconciled. Well-formed.
- **Re-carried** (belong to not-yet-run phases, verified untouched by this phase's diff): `[ffr-1-1]` init/SKILL.md DRIFT-GUARD infra mirrors → Phase 7; `[ffr-1-2]` init/SKILL.md nav-script mirror → Phase 7; `[ffr-5-1]` init/SKILL.md deleted `page-scaffold.md` in template list → Phase 7; `[ffr-4-1]` init/SKILL.md altitude scaffold → Phase 7; `[ffr-3-1]` governing-spec count/audit prose outside Data Models → Phase 9 (ffr-9-2).

---

## Recommendation: APPROVE

All four Astro-render-migration axes landed with zero residue on every acceptance grep; the full design apparatus (floor, motion, expressive-budget direction-contract, adversarial pre-read) is preserved and now drives built output, with the see→react→refine loop, the human-selects-the-reference gate, and the single sanctioned adversarial dispatch all intact; the four-source rendered-half reconciliation is clean with the eight schema keys untouched; ffr-6-2's reviewer contract reconciles cell-for-cell against design's reworked handover; the road-test evidence is genuine and independently reproducible (screenshots re-hashed byte-identical, cleanup independently probed, no lingering subtree); boundary integrity holds with no leak into any later-phase-owned file; and both prescribed lessons were genuinely applied.

No BLOCK condition is present: no migration axis stalled, no apparatus was dropped, the road-test proved the reworked mechanics on built output, and nothing leaked into an init/spec-Data-Models surface a later phase owns. No fixable finding warrants REQUEST_CHANGES. The two Section 3 template recommendations are forward process improvements, not defects in this phase's deliverable.

Ready to mark Phase 6 review passed and proceed to Phase 7.
