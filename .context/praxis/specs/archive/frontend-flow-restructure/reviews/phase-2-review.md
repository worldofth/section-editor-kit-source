# Code Review: frontend-flow-restructure - Phase 2: Composition & Altitude Architecture

## Summary

Phase 2 authored the composition-and-reference model as a framework reference doc (ffr-2-1), validated it
live in the Astro playground with an agent-browser proof (ffr-2-2), and recorded the architecture narrative
into both governing specs' Architecture Overviews while reopening both (ffr-2-3). The phase is markdown/docs
only: it touches no source code. Its load-bearing output is the ffr-2-2 live proof (assumptions A2 and A6),
which is the evidentiary gate for Phase 3's six-source pin-schema lock.

The central discipline of the phase — describe the graph model richly while locking no byte-exact pin field
schema, so that no Phase-2 deliverable becomes a rogue seventh parity source ahead of Phase 3 — held cleanly
across all three deliverables. The live proof is real (not asserted): all five screenshots are present and
their md5s independently reproduce the claimed determinism, A6 slot-swap, and A2 propagation. The throwaway
example was fully cleaned up. AVL rows A2 and A6 in `frontend-flow-restructure/spec.md` were correctly moved
Pending → Confirmed with substantive evidence.

One handoff-narrative defect surfaced (a cross-spec AVL conflation in ffr-2-3's documentation-result), but it
did not corrupt any shipped deliverable — the framework spec's AVL was never edited. This is the first Phase 2
review (a prior `phase-1-review.md` exists but no Phase 2 review), so this is not a re-review.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/references/composition-model.md` | +135 (new) | PASS |
| `.frameworks/frontend/references/context-consumption.md` | +3/-1 (one-clause cross-link) | PASS |
| `.context/praxis/specs/frontend-framework/spec.md` | +20 (Architecture Overview paragraph) | PASS |
| `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` | +21 (Architecture Overview paragraph) | PASS |
| `.context/praxis/specs/frontend-flow-restructure/spec.md` | +4/-4 (AVL rows A2, A6 → Confirmed) | PASS |
| `tasks/ffr-2-2/handoffs/screenshots/*.png` | 5 new PNGs | PASS (md5-verified) |
| `tasks/ffr-2-2/handoffs/validation-evidence.md` | +154 (new) | PASS |
| progress sessions 006–008, task/handoff indexes | bookkeeping | PASS |

No `.ts` / `.tsx` / `.php` / `.astro` / `.mjs` / `.css` file changed in the phase (`git diff 8f42a86e..HEAD
--name-only` filtered for source extensions → zero hits). The Astro playground tree is byte-clean of the
throwaway example.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | Phase touches zero source; no compilable change. |
| Lint | N/A | Deliverables are `.frameworks/` markdown + praxis spec/handoff files. |
| Tests | PASS (baseline) | No source changed since the ffr-2-2 evaluator ran the full suite green (135/135 files, 2123/2123 tests) at commit `5e256175`; nothing after it touches source, so the baseline is unchanged. |
| Build | PASS (baseline) | ffr-2-2 evaluator re-ran `npm run design:build` from a clean state: `1 page(s) built` (baseline `website` page only), no throwaway route, `dist/index.html` regenerated. Independently reconfirmed: `playground/src/pages/` holds only `website`; `rg -i 'ffr-2-2|_ffr' playground/dist/index.html` → zero hits. |

## What's Good

- **The Phase-3 boundary was honoured by construction, not by luck.** `composition-model.md` names the
  `{ altitude, id, variant }` triple and the retained `meta.yaml` keys only descriptively, writes no
  enumerated field list and no example `meta.yaml` block (zero tables, zero code fences in the whole doc),
  and defers the exact field shapes / link-key field name / altitude-folder-`pin-id` reconciliation to
  Phase 3 in four distinct places plus the closing NOT-do section. The live pin template still carries no
  reference/link keys (`rg -n 'reference|link' .frameworks/frontend/templates/pin-meta.yaml` → exit 1),
  confirming the doc did not redraw a schema the templates lack.
- **The live proof is genuinely load-bearing and independently reproducible.** The five screenshots exist and
  their md5s recompute exactly as claimed: `determinism-1 == determinism-2 == a6-before` = `fe7f776…`
  (byte-identical determinism), `a6-after` = `70b78eb…` (differs — A6 slot swap), `a2-after` = `e03a0b2…`
  (differs — A2 propagation). The demonstration exercised a real named `<slot name="cta-button" />` (the
  first named-slot precedent in the playground) with a one-line frontmatter-import + tag re-point for A6, and
  an A2 edit confined entirely to the referenced child's own file — not a copy-paste of two static pages.
- **Cleanup was thorough and verified.** No `_ffr-2-2` / `ffr-2-2-example` residue survives under
  `playground/src` or `playground/dist`; the regenerated nav lists no example route; `git status` at handoff
  showed only this task's own handoff bookkeeping.
- **Grounding in the real ffr-1-1/1-2 built tree is exact.** The Astro conventions (build-then-serve, plain
  `class`, real `<slot>`, no `class:list`/`{expr}`/`client:*`, frontmatter-import slot-fill, the
  `src/pages/<t>/<p>/<v>.astro` → `dist/<t>/<p>/<v>.html` served map, unbounded config-driven altitude) match
  the live files verbatim rather than the plan's earlier guess.
- **Cross-spec consistency is clean.** Both governing specs' Architecture edits mirror `composition-model.md`,
  carry unambiguous reopen notes with correct closure dates (framework 2026-08-06, quality-floor 2026-08-09),
  name the quality-floor↔framework reconciliation as Phase 9's forthcoming work rather than performing it,
  and leave every `## Data Models` and non-Architecture section byte-identical.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The two High-severity failure modes this phase is gated on — a premature schema lock in any Phase-2
deliverable, and an unproven/copy-paste A2/A6 — were both checked concretely and did not occur. See
Appendix A for the schema-lock readiness verdict.

### Medium (M)

None.

### Low (L)

**L1 — ffr-2-3's documentation-result AVL audit conflates the framework spec's AVL with the
frontend-flow-restructure AVL.**
`tasks/ffr-2-3/handoffs/documentation-result-1.md` § "Assumption Validation Log Audit" states it audited
"The frontend-framework/spec.md ... Assumption Validation Log (level-3 heading at line 102) with seven rows
(A1–A7)" and then asserts "A2 and A6 closed in ffr-2-2", "A3 ... noted as Confirmed in ffr-2-2", and "A5 ...
noted as Confirmed in ffr-1-review". Those closures belong to a *different* AVL — the one in
`frontend-flow-restructure/spec.md` (six rows, A1–A6), where A2/A6 are the composition assumptions ffr-2-2
actually closed. `frontend-framework/spec.md`'s own A1–A7 are unrelated assumptions (A2 = content-stage
messaging, A6 = raw-Tailwind→Blade port — both still Pending; A3/A5 were Confirmed by the *old*
`frontend-framework` spec's `fr-2-review`/`fr-1-review`, not by any `ffr-*` task). The audit walked the wrong
spec's log and mis-attributed this spec's closures to it.
*Failure scenario / impact:* purely a handoff-narrative inaccuracy — `git diff 8f42a86e..HEAD --
.context/praxis/specs/frontend-framework/spec.md` shows the framework spec's AVL was never edited (only the
one Architecture Overview paragraph was added), and the AVL that actually mattered
(`frontend-flow-restructure/spec.md` A2/A6) was correctly updated by ffr-2-2's documentation step. No shipped
deliverable is corrupted. The risk is that a future reader trusting this audit narrative could believe the
framework spec's A2/A6/A3 were touched by this phase, or that this phase's AVL discipline was exercised
against the framework spec (it was not). Low severity because ffr-2-3 closes no AVL rows by design (its audit
was informational), the correct log was already properly updated, and the fix is a one-paragraph correction
to a handoff file. Route to review-fix: correct the ffr-2-3 documentation-result to name
`frontend-flow-restructure/spec.md` (six rows, A2/A6 closed by ffr-2-2 in the predecessor step) as the
spec-under-review's AVL, or state plainly that ffr-2-3 audits no AVL because its narrative-only edit closes no
rows.

### Process Observations

#### Common Friction Points

- **Astro drops `_`-prefixed `src/pages/` path segments from route generation (ffr-2-2).** The task prompt's
  literal suggested example path `src/pages/_ffr-2-2-example/` silently built zero routes; the generator
  diagnosed it by comparing the build's route list to the expected route, renamed the directory (dropping the
  leading underscore), and rebuilt successfully. This is a real platform gotcha that will bite the real-page
  authoring tasks in Phases 5/6/7. It is not currently documented in `composition-model.md` or any generator
  template. (Captured as a Section 3 template recommendation and a Section 2 lesson candidate.)
- **Edit-after-Write requires a fresh Read (ffr-2-2).** The generator hit "File has not been read yet" editing
  a just-Written `.astro` file; a one-call Read cleared it. Tool-harness friction, not a prompt problem — no
  action.

#### Effective Patterns

- **Batched runtime-read lists resolved first-try (all three tasks).** ffr-2-1 batched every runtime-read file
  (references, pin templates, live Astro tree, spec sections) into two parallel Read groups with no re-read;
  ffr-2-3 located both specs' `## Architecture Overview` / `## Data Models` headings via a single
  `rg -n '^## '` per file before reading, so each Edit anchor was copied verbatim and landed first attempt.
- **agent-browser capture discipline was flawless (ffr-2-2).** The `close → set viewport → open → snapshot -i
  → screenshot` sequence worked first-try at all three checkpoints, absolute screenshot paths never
  silent-failed, and the port-probe cleanup (curl exit 7, not `pgrep`) confirmed server-down in one shot —
  the exact patterns codified in the project's agent-browser memory notes.
- **`git diff` immediately after each surgical Edit (ffr-2-3)** confirmed a single correctly-scoped hunk on
  first check with no revert-and-redo cycle.

#### Prompt Improvement Recommendations

- The ffr-2-2 generator explicitly suggested adding the Astro underscore-routing note to a durable surface.
  Adopt it (Section 3, Recommendation 1) so future Astro-playground authoring tasks skip the one
  build-and-diagnose cycle this task spent discovering it.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

All three Phase 2 tasks carry an empty `lessons` array in `tasks/index.yaml` (`ffr-2-1`, `ffr-2-2`, `ffr-2-3`
all `lessons: []`), and all three progress sessions record `lessons_applied: []`. There is therefore no
prescription-vs-application discrepancy to flag. The base template's lesson-alignment dimension here reduces
to confirming no lesson was silently skipped and that the phase's disciplines were applied by construction —
which they were:

- **Phase-3 boundary restraint (applied by construction, ffr-2-1 and ffr-2-3).** No lesson id was assigned,
  but the `cross-source-schema-parity` discipline (weight 5) was honoured in spirit: every Phase-2 deliverable
  describes the graph model without freezing a field list, and the reviewer independently confirmed no schema
  leaked (Appendix A). This is the single most important discipline of the phase and it held.
- **Build-then-serve / determinism-before-capture (applied by construction, ffr-2-2).** The direct parallel to
  `bundle-rebuild-precondition-for-typescript-regressions`: every capture followed an explicit
  `npm run design:build`, and the determinism pair was captured before any edit. Effective — the A2 proof
  depends entirely on this discipline (the rebuild is what makes the child restyle observable in the page's
  built output).

No lesson was prescribed-but-unmentioned; no lesson was claimed-but-contradicted; no non-prescribed lesson was
violated.

### Suggested Actions

- **New lesson candidate (platform, weight 2): "Astro excludes `_`-prefixed `src/pages/` segments from
  routing."** A page-route directory or file segment beginning with `_` under `src/pages/` silently produces
  zero built routes (component directories are unaffected — they are not scanned for routing). Evidence:
  ffr-2-2 spent one build-and-diagnose cycle discovering this; Phases 5/6/7 author real pages and will hit the
  same wall. Low weight because it is a single, mechanical platform fact, but it recurs across the remaining
  playground-authoring phases. (Alternatively, if this is judged too narrow for a lesson, capturing it in
  `composition-model.md` per Section 3 Recommendation 1 is sufficient.)
- No weight adjustments, deprecations, or merges recommended. No existing lesson was exercised in a way that
  suggests a summary rewrite.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **ffr-2-1 (author `composition-model.md`).** Prompt effectiveness: high. The task-creation reasoning
  (`task-creation-result.md`) optimised the prompt for exactly one thing — describe the graph model richly
  while locking no pin schema — and named the concrete failure shapes (no locked field list, no canonical
  `meta.yaml` block) plus a Phase-3 deferral instruction. The generator produced precisely that: a from-scratch
  reference doc that defers the schema in four places. The advisory template
  (`generator/praxis-reference-or-template-authoring.md`) was a partial fit (written for `.frameworks/praxis/`
  surgical edits, not from-scratch frontend-framework authoring); the task author composed in
  `skill-implementation.md`'s Content-Authoring Adaptation (empty `context[]` + annotated runtime-read list)
  to bridge the gap — a clean, documented composition, not a deviation. Validations: `validations: []` was
  correct for a markdown-only deliverable; the `evaluator/prompt-markdown-only.md` Phase-Q Phase-3-boundary
  check (grep the live pin templates for `reference`/`link`) was the right guard and caught nothing because
  nothing leaked.
- **ffr-2-2 (validate live).** Prompt effectiveness: high, with one prompt-literal defect. The frontmatter-
  import + named-slot mechanism the prompt anticipated as "the extension under proof" worked on first attempt.
  The one prompt issue: the literal suggested path `src/pages/_ffr-2-2-example/` is unbuildable under Astro's
  routing rules (see L-observation). Validations (`build`, `browser`) were correct; the evaluator ran in
  evidence-verification mode (the throwaway example was deleted before handoff) and independently recomputed
  every md5 rather than trusting the log — the right call for a proof whose artefacts are intentionally
  ephemeral.
- **ffr-2-3 (record narrative in both specs).** Prompt effectiveness: high. The scoped mirror-edit into two
  `## Architecture Overview` sections executed exactly as intended, with Data Models and all non-Architecture
  sections untouched. The one blemish is downstream of the generator, in the documentation step's AVL audit
  narrative (L1) — the generator's own work was clean.

### Manifest Summary

| Task | Advisory (generator) template | Evaluator template | Template Deviations |
|------|-------------------------------|--------------------|---------------------|
| ffr-2-1 | `generator/praxis-reference-or-template-authoring.md` | `evaluator/prompt-markdown-only.md` (Po narrower infra-driving form) | Composed in `skill-implementation.md` Content-Authoring Adaptation for from-scratch shape; surgical TOUCH/NOT-TOUCH + Cold-Read Pre-Flight dropped. Documented, expected. |
| ffr-2-2 | `generator/general.md` | evidence-verification (browser gate cross-checked, not re-run) | Pages dir renamed `_ffr-2-2-example/` → `ffr-2-2-example/` (Astro routing); pre-approved planner divergence for the named-slot mechanism. |
| ffr-2-3 | `generator/skill-implementation.md` | `evaluator/prompt-markdown-only.md` (Phase Po skipped with documented project-bound rationale) | None. Single anchored Edit per spec. |

### Pattern Observations

- **Customisation candidates:** None recurring across 2+ tasks. ffr-2-1's template composition was a
  single-task, well-reasoned adaptation, not a systemic misfit.
- **Context removal candidates:** None. All three tasks used empty/minimal frozen `context[]` in favour of
  annotated runtime-read lists (correct, since every source is live-drifting), so there is no unused-context
  pattern to prune.
- **Optional step candidates:** None. Phase Po was run in its narrower form (ffr-2-1) or skipped with
  documented rationale (ffr-2-3) — both correct, not a skip pattern needing a template change.
- **Handoff format candidates:** The documentation-result handoff's AVL-audit sub-section admitted a cross-spec
  conflation (L1). This is a format-guidance gap worth a targeted sharpening (Recommendation 2).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.frameworks/frontend/references/composition-model.md` § `## The Astro static-subset
  conventions` (primary), and optionally `templates/generator/general.md` where it briefs Astro-playground
  authoring tasks.
- **Change**: Add a one-sentence note that Astro excludes any `_`-prefixed path segment under `src/pages/`
  from route generation, so real or throwaway page-route directories must not be underscore-prefixed
  (component directories under `src/components/` are unaffected).
- **Evidence**: ffr-2-2's generator spent one build-and-diagnose cycle discovering this when the task prompt's
  literal `src/pages/_ffr-2-2-example/` example built zero routes; the generator explicitly recommended
  capturing it. Phases 5, 6, and 7 all author real pages under `src/pages/`.
- **Rationale**: A single durable sentence removes a repeatable build-and-diagnose cycle from every future
  playground-authoring task and closes a doc/reality gap in the exact reference those tasks re-read at runtime.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/handoff/documentation-result.md` § the Assumption-Validation-Log
  audit guidance (and/or `evaluator/prompt-markdown-only.md`'s AVL check).
- **Change**: Instruct the documentation step to name explicitly *which* spec's AVL it is auditing — the
  spec-under-review's own log (here `frontend-flow-restructure/spec.md`) — and to distinguish it from any
  other governing spec the task also edits (here `frontend-framework/spec.md`, which carries its own unrelated
  A1–A7). A one-line "the AVL under audit is `<spec-under-review>/spec.md`; do not conflate it with a governing
  spec's own AVL" guard would have prevented L1.
- **Evidence**: ffr-2-3's documentation-result audited `frontend-framework/spec.md`'s AVL (7 rows) and
  attributed this spec's A2/A6 closures to it (L1). The task edits two governing specs plus reads the
  restructure spec, so the ambiguity was structurally invited.
- **Rationale**: Multi-spec tasks are common in this codebase; a spec-under-review anchor in the audit guidance
  prevents cross-spec AVL conflation in handoff narratives.

---

## Phase 2-Specific Analyses

### Appendix A — Composition-Model Schema-Lock Readiness

**Verdict: READY.** The composition model is validated solidly enough for Phase 3 (ffr-3-1) to lock the pin
schema to the graph model. The verdict rests on three independently re-verified pillars:

1. **The A6 slot-swap proof holds.** `a6-before.png` (`fe7f776…`) → `a6-after.png` (`70b78eb…`) — md5s
   independently recomputed by the reviewer and **differ**, corroborating the recorded one-line re-point
   (frontmatter `import` swap + `slot="cta-button"` tag swap on the same page file, section/element files
   untouched) and the snapshot-resolved label change "Element variant A" → "Element variant B". The mechanism
   exercised is a real named `<slot name="cta-button" />` — the first named-slot precedent in the playground —
   not two hand-written static pages.

2. **The A2 propagation proof holds.** `a6-after.png` (`70b78eb…`, pre-restyle page capture) → `a2-after.png`
   (`e03a0b2…`, post-restyle page capture) — md5s independently recomputed and **differ**, with the recorded
   edit confined entirely to the referenced child's own file (`ButtonVariantB.astro`), the page and section
   untouched. Restyle-propagates-by-reference is demonstrated with no separate "move it back up" step.

3. **Determinism is real.** `determinism-1.png == determinism-2.png == a6-before.png` = `fe7f776…`
   (byte-identical across three captures of the unchanged page) — recomputed by the reviewer — establishing the
   capture pipeline is deterministic before either edit, so the differing A6/A2 hashes are causally attributable
   to the source edits rather than capture noise.

**Phase-3 boundary integrity (no premature schema lock in any Phase-2 deliverable):** confirmed.
`composition-model.md` locks no field schema (zero tables, zero code fences; the `{ altitude, id, variant }`
triple and retained `meta.yaml` keys appear only descriptively; the field shapes, link-key field name, and
altitude-folder-`pin-id` reconciliation are deferred to Phase 3 in four places plus the NOT-do section). Both
governing specs' Architecture edits add no reference/link key and no altitude-as-folder field shape to any
`## Data Models` section — `git diff` confirms each edit is a single hunk landing entirely between the last
Architecture-Overview sentence and the unchanged `## Data Models` heading, and both specs' Data Models sections
carry zero diff. The live `pin-meta.yaml` still has no reference/link keys
(`rg -n 'reference|link' … pin-meta.yaml` → exit 1). No rogue seventh parity source was created; the six
canonical parity sources remain the schema of record for Phase 3.

**Residual risks (named and routed):** the only open finding is L1 (a handoff-narrative AVL conflation in
ffr-2-3's documentation-result), which does not touch schema readiness — the framework spec's AVL was never
edited, and the restructure spec's A2/A6 were correctly closed. It is routed to review-fix as a documentation
correction and does not gate Phase 3. The Phase-7-owned `init/SKILL.md` DRIFT-GUARD coordination note remains
correctly re-carried (see the coordination-note sweep below); Phase 2 raised no new open coordination notes.

**Open coordination-note sweep:** The canonical greppable `n: [ffr-1-1]` / `n: [ffr-1-2]` markers for
`.frameworks/frontend/routes/init/SKILL.md` (Phase 7 / ffr-7-1 owns the DRIFT-GUARD mirror lockstep) are still
present in session-001 and session-003 and were **not** touched by Phase 2 — correctly re-carried, not
silently dropped and not falsely closed (option (c): the surface belongs to a not-yet-run phase). The
Phase-1-review L2 note (unstyled nav shell, also Phase 7 / ffr-7-1) likewise remains open and correctly owned.
Phase 2 touched no source that would resolve either. No new open coordination notes were raised by Phase 2's
tasks.

---

## Recommendation: APPROVE

Phase 2 delivered its load-bearing outcome: the composition model is authored, live-proven (A2 and A6
independently md5-verified against present screenshots with a real determinism baseline), and recorded into
both governing specs without locking any pin field schema. The Phase-3 boundary held across all three
deliverables, the throwaway proof was cleaned up completely, and cross-spec consistency is clean with Data
Models untouched. Appendix A returns **READY** — Phase 3 may lock the six-source pin schema to the graph model.

The single finding (L1) is a handoff-narrative inaccuracy in ffr-2-3's documentation-result that corrupts no
shipped deliverable and does not gate Phase 3; it should be corrected via review-fix (a one-paragraph edit)
alongside adopting the two Section 3 template recommendations, but none of these block approval. No Critical,
High, or Medium findings. Approve and proceed to Phase 3.
