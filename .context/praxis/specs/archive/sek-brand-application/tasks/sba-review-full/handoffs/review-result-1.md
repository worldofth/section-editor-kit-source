<!-- Dual-write handoff copy. Canonical: .context/praxis/specs/sek-brand-application/reviews/full-spec-review.md -->

# Full-Spec Review: sek-brand-application

**Review date:** 2026-07-15 (sba-review-full, closure review)
**Reviewer basis:** `.context/praxis/templates/review/full-spec-review.md` adapted per `tasks/sba-review-full/review/prompt.md`
**Spec commit range:** `c90801ab` (spec + plan) .. `96410311` (phase-999 task folders), 971 changed files

## Executive Summary

The spec is mechanically excellent and closes with a fully verified green state: 13/13 validation gates pass at HEAD (re-run by this review, including `make test` and both Playwright projects dispatched sequentially), the zero-grep sweep is dry with every hit reconciled to a sanctioned class, all three brand-file edits trace to recorded maker approvals, and the AVL is terminal on all eight rows. The one substantive defect is documentary, not code: the spec's closure record (closure-audit acceptance walk, spec.md, sessions 032–034) presents "the editor renders the brand" as Met with no trace of the spec's most consequential human decision — the Phase 5 aesthetic rejection, halt, and redo intent — whose four concrete critiques all remain unaddressed in the shipped theme, exactly as the maker planned when deferring the redo to a future phase. The rejection is durably recorded upstream (session-021, the sba-5-review human-decision handoff, `plans/frontend-framework/ai-design-workflow-research.md`), so this is a fixable honesty gap in the closure record, not silent loss of the decision; together with two bookkeeping errors it warrants REQUEST_CHANGES rather than APPROVE.

## Changes Overview

971 files changed across the spec range. Per the prompt, files were read selectively by risk (brand-consuming CSS/token surfaces, strings stores, handshake and cross-boundary files, the three brand files); areas assessed via the phase reviews of record plus targeted verification at HEAD.

| Area | Files | Changes | Assessment |
|------|-------|---------|------------|
| `.context/` (spec bookkeeping, task folders, sessions, brand files) | 575 | Spec artefacts + 3 approved brand-file edits | WARN — brand edits PASS (all maker-approved, verified); spec.md phases table + deviation counter stale (M1/M2); closure record silent on Phase 5 rejection (H1) |
| `src/` (editor, admin islands, strings stores, generated tokens) | 159 | Rename, strings extraction, retheme, voice pass, amber retone | PASS — gates green; sampled: `index.css`, `tokens.generated.css`, `FieldRenderer.tsx:382` (retone verified at HEAD), `src/strings/*`, admin strings stores |
| `site/` (both plugin trees, sek-core, sage theme) | 150 | Total rename incl. free↔pro handshake, PHP strings, admin chrome | PASS — both PHPUnit suites green at HEAD (467/1413 + 261/1369); handshake atomic per phase-2 review |
| `tests/e2e/` | 34 | Fixture/container/env renames, assertion updates, sba-7-review fixes | PASS — 25+2skip / 33 passed at HEAD, sequential dispatch; `add a section` locator and migration-toast copy verified present |
| `cli/` | 15 | `sek` identity, strings module | PASS — 51/51 at HEAD |
| `scripts/`, `docker/`, `packages/`, root configs | ~37 | Token generator, infra rename, sek-core package | PASS — `check:tokens`/`check:schema` green; generator's brand-file path is the sanctioned Decision-4 reference |

## What's Good

- **The ledger-driven rename held to spec exit.** The Phase 1 authorisation contract (122 rows after a three-iteration review) executed across three strata with zero collisions, and the closure discipline is genuinely strong: the zero-grep sweep re-run at HEAD by this review is dry, and sba-8-2's inventory-independent re-enumeration (seeded from the live tree, not the ledger) is the mature form of the completeness discipline this spec invented at Phase 1.
- **The bidirectional brand contract executed cleanly.** Exactly three files under `.context/brand/` changed in the spec range; each edit traces to a recorded, quoted maker decision (sba-4-1 sign-off; sba-8-1 blanket `approve` over four quoted write-backs; sba-8-review's `fix all low` reconciliation). tokens.json has not been touched since the maker-approved CAM16 write-back and carries the provenance note verbatim.
- **The generative pipeline is authoritative at HEAD.** `check:tokens` green, freshness test in the suite, and no hand-transcribed value found on the sampled token surfaces — `schema-generation-invariant` held through a rename, a retheme, and a review-fix.
- **The strings layer did its job.** Extraction was byte-identical (Phase 3), which made the voice pass (Phase 7) a reviewable diff over a single surface; the banned-terms/em-dash tripwire is dry over store *values* at HEAD (remaining hits are code comments and React component names, not user-facing copy).
- **The review cadence caught real defects every time it was tested:** two unextracted `wp_die()` literals (P3), four value-asserting e2e specs broken by renames (P7), the ambient-amber banner (P8). Three lessons and a generator template were born from this spec and are already in the catalogue.
- **Honest failure handling.** sba-7-2 was recorded as a failed task (not massaged into a pass) before its iteration-4 recovery; sba-8-2 root-caused its own Playwright false-red rather than accepting or silently discarding it. The audit trail is unusually trustworthy.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

**H1 — The closure record is silent on the Phase 5 aesthetic rejection and the pending redo (documentation honesty, spec-level).**
At the sba-5-review human gate the maker approved the phase mechanically but rejected the rendered theme aesthetically, with four concrete critiques and an explicit process conclusion recorded in `tasks/sba-5-review/handoffs/human-decision-result-1.md`: (1) surface `#F4F0E9` too warm — maker hand-tuned `#F7F5F2` as preferred; (2) neutral hovers should draw on brand hues; (3) semantic tokens should reference primitives via `var()` rather than duplicating raw hex; (4) lavender focus borders rejected in favour of greens; conclusion: stop the spec, build a frontend-exploration framework, return and redo the application in a new phase. All four critiques remain unaddressed at HEAD, verified directly: `src/styles/tokens.generated.css:35` still emits `--sek-color-surface: #F4F0E9` as raw hex duplicating `--sek-color-neutral-95` (:29); `src/index.css:55` still maps `--color-ring: var(--sek-color-secondary)` (lavender); hover tokens unchanged. That is *consistent with the recorded plan* (the redo belongs to a future phase) — the defect is that the closure record never says so:

- `closure-audit.md` walks acceptance criterion 3 ("editor renders the brand") as **Met** with one recorded nuance — the field-edge arena drift — and no mention of the aesthetic rejection.
- `spec.md` (AVL A2, Acceptance Criteria, phases table) carries no trace of the rejection, the halt, or the redo intent.
- Sessions 032–034 declare the spec "closure-ready" without revisiting it; the resumption itself has **no progress session at all** — it exists only as the owner commit `baa27734` ("resume spec") flipping `tasks/index.yaml`'s `next_task`.

The prompt's appendix item 1 defines this precisely: a closure that reads "brand fully applied" with the rejection untraced is silent drift over the spec's most consequential human decision. Mitigation exists — the rejection and redo intent ARE durably recorded outside the spec in `plans/frontend-framework/ai-design-workflow-research.md` (which names the rejection, the `#F4F0E9 → #F7F5F2` correction, and the `var()` aliasing principle as the framework's founding trigger) and `plans/frontend-future-plans.md` — so the decision is not lost, and the finding is High rather than Block-level. One aggravating detail: the maker's hand-tuned `#F7F5F2` value exists *only* inside the sba-5-review handoff and the plans research doc; it was never written back to any brand or spec artefact the redo phase will read as an input.
**Fix (review-fix scale):** add a closure disposition to `spec.md` (phases-table note on row 5 or a closure note under the AVL) stating plainly that the spec closes with the theme in a maker-rejected aesthetic state pending the planned frontend-exploration-then-redo arc, cross-referencing session-021, the sba-5-review human-decision handoff, and `plans/frontend-framework/`; reconcile `closure-audit.md` criterion 3 to state both facts (enumerated properties landed and browser-verified; rendered result aesthetically rejected, redo deferred by maker decision).

### Medium (M)

**M1 — Deviation counter off-by-one.** `tasks/index.yaml` `meta.deviation_tracking` reads `current_count: 7`, but the task entries contain exactly **6** `budget_counted: true` deviations (sba-2-3 ×1, sba-7-1 ×3, sba-7-2 ×2), and a sweep of all 34 session files finds no seventh orchestrator-level budget-counted deviation. The roster (`tasks_with_deviations` including sba-2-1/sba-2-2, which carry only `budget_counted: false` entries) is the intentional sba-2-review M1 convention — tasks with *any* recorded deviation are listed while only budget-counted ones consume the budget — and should stay. **Fix:** correct `current_count` 7 → 6 (or record the seventh's location if the orchestrator can name one; none was found here).

**M2 — spec.md phases table stale at closure.** Rows 1, 3, 4, 5, 6, 7 still read `pending` in the Status column; only rows 2 and 8 read `complete` — despite all eight phases being complete and phase-reviewed. sba-8-2's prompt routed the phases-table update to the documentation step; it landed only partially. **Fix:** flip all rows to `complete` (row 5 ideally carrying the H1 disposition note).

### Low (L)

**L1 — `system/index.md` colour paragraph still says "All values Lab-approximated; regenerate with CAM16 tooling before committing tokens in code" (line 44).** This contradicts tokens.json's own provenance note (CAM16-certain since sba-4-1, 2026-07-11) and the retired-caveat acceptance criterion. It survived because the sba-8-1/sba-8-review write-backs touched only the amber and temperature passages, and the write-back contract said "no other brand-file edit is authorised" — so this is correctly *unfixed* under that contract, but it is now stale guidance a future brand reader will follow needlessly. **Fix:** route a one-line reconciliation through the human-decision gate (a brand-file edit needs maker approval; do not apply unilaterally).

**L2 — The sba-8-review review-fix's validation set was narrower than sba-8-2's gate set, leaving a formal coverage gap at HEAD until this review.** Session-033 re-ran type-check, lint, Vitest (incl. `FieldRenderer.test.tsx`), build:free, build:premium after the `FieldRenderer.tsx:382` retone — but not php-test, Playwright, or any live render. The risk was low (className-only change, banner text unchanged), and this review closed the mechanical gap by re-running the full set at HEAD (all green, see Running Validation) — recorded as Low for the process pattern: a review-fix that touches runtime source after the closure audit should either re-run the closure gate set or explicitly delegate that to the full-spec review, which is what effectively happened here undocumented. The *live-render* half of the gap remains and is handled as the deferred item below, not silently passed.

### Running Validation (gates at HEAD, run by this review)

| Gate | Result |
|------|--------|
| type-check / lint | exit 0 / exit 0 |
| test (Vitest) | 131 files / 2053 tests, all passed |
| build:free / build:premium | exit 0 / exit 0 |
| lint-config / lint-config-field-types | exit 0 / exit 0 |
| check-schema / check-tokens | exit 0 / exit 0 ("Tokens are up to date" — generative pipeline authoritative at HEAD) |
| cli-test | 51/51 passed |
| php-test (`make test`, both suites) | Free 467 tests / 1413 assertions / 1 skipped (baseline); Premium 261 tests / 1369 assertions, OK |
| Playwright spot-check-free | 25 passed, 2 skipped (`--output test-results/sba-review-full-free`) |
| Playwright spot-check-premium | 33 passed (`--output test-results/sba-review-full-premium`) — dispatched **sequentially** after free, per `playwright-concurrent-dispatch-shared-docker-race` |

Both docker sites were brought up fresh for this run (`make up-all`, both `isAccessible` HTTP 200). **13/13 green.** No gate was verified from record alone.

**Deferred live-verification item (for the human-decision Closure-Phase Sidebar):** the retoned free-tier "field type not available" banner (`FieldRenderer.tsx:382`, SEK muted idiom) has never been live-rendered since the fix — the last full live pass (sba-8-1's 18 screenshots) predates the retone, and session-033 records no agent-browser evidence. Options per the review prompt: run a targeted agent-browser spot-check on the free site's Kitchen Sink fixture, waive with rationale (className-only change to an idiom already live-verified on WysiwygField), or block. Not silently passed here.

### End-to-End Data Flow Analysis

The spec's four data spines all connect end to end:

1. **Ledger → rename → sweep.** Phase 1's ledger rows (126 final) were consumed row-complete by sba-2-1/2/3; the closure sweep (sba-2-3, re-run sba-8-2, re-run here) confirms no legacy identifier survived outside sanctioned classes. No orphan rows; two row-less stragglers discovered in-flight were added as rows before being fixed (the discipline working as designed).
2. **tokens.json → generate:tokens → tokens.generated.css → @theme inline → components → .sek-admin.** Verified live: the emitted CSS matches a fresh generation (check:tokens), `src/index.css` consumes only `--sek-*` vars through `@theme inline`, the islands consume the same `:root`-scoped vars. Primitives stay unreachable from application code per the brand tier rule.
3. **Strings surface research → stores (P3) → voice pass (P7) → test assertions.** The stores are the single review surface; Phase 7 edited only stores + tests; the four e2e specs sba-7-review fixed assert the current copy at HEAD (verified: `kitchen-sink.spec.ts:391` `/add a section/i`; `migrations-per-page.spec.ts:384` current migration-toast text).
4. **App findings → brand write-backs.** sba-4-1 (tokens certainty), sba-8-1 (temperature, amber), sba-8-review (amber reconciliation) — every producer has a recorded consumer and vice versa.

**One dangling data point:** the maker's hand-tuned `#F7F5F2` surface value, produced at the sba-5-review gate, is consumed by nothing durable the redo phase will read (part of H1).

### Cross-Phase Consistency

Strong. The `sek` prefix is uniform across all strata; the strings-store module shape established at sba-3-1 was mirrored by 3-2/3-3 via predecessor-read (per lesson, confirmed by the phase-3 review); the `.sek-admin` scope wrapper (P6) deliberately mirrors `.sek-editor`'s scoping machinery (P5) with one reasoned divergence (no preflight extension — documented judgement call with hazard analysis); the amber retone (P8) reuses the exact muted idiom of `WysiwygField.tsx` rather than inventing a new one. The only pattern drift found — the field-edge arena unification via out-of-pipeline owner commits `4f0d8692`/`baa27734` — was surfaced at sba-8-1, maker-confirmed as a standing decision, and reconciled into `session-020.md` via a dated supersession addendum at sba-8-review. Dispositioned, not silent.

### Completeness Check

Everything the spec and plan promised was built: total shim-free rename, fresh installs under `sek` names, per-language string stores, the generative token pipeline with freshness gate, the retheme (as specified — see H1 for the aesthetic verdict), islands + PHP chrome, the voice pass, and the brand write-backs. Unplanned additions, all recorded: the fourth admin island (`sections-list`, pre-approved reality correction at sba-3-2), the TLS-ignore Playwright setting (human-authorised after an outside-repo ACME/DNS blocker was correctly flagged rather than worked around), and two new ledger rows at sba-2-3. Planned-but-dropped: none found. The gaps are documentary (H1, M2, L1), not functional.

### Component Boundary Analysis

- **Free↔pro handshake:** renamed atomically in sba-2-1 with the priority-5/10/20 hierarchy and duplicate version guard preserved verbatim under new names (`SEK_PRO_REQUIRES_SEK_VERSION`); both PHPUnit suites green at HEAD is the standing proof.
- **Editor scope vs admin islands vs preview iframe:** the three-arena sovereignty model held — `.sek-editor` and `.sek-admin` are parallel non-overlapping scopes; the preview iframe interior verified untouched at Phase 5/8.
- **PHP↔JS globals, code↔DB keys, host↔container names:** all cross-boundary identifiers moved both-sides-together per ledger boundary flags; the Playwright suites passing on fresh infra is the three-layer env-var proof.
- No stale cross-component references surfaced by the sweep or the sampled reads.

### Previous Review Integration

Every phase review's findings were remediated in-phase via review-fix (phases 1, 2, 3, 4, 6, 7, 8) or explicitly accepted as-is by the human (phase 5's L1–L3, verbatim "make no changes, just approve as is"). Items deferred across phase boundaries were tracked and landed: the phase-5-review's A7 annotation concern resolved at sba-8-review (L1 relabel); sba-8-1's amber-banner follow-up landed as sba-8-review M1; the field-edge documentation debt (sba-8-1 → closure-audit observation 1) landed as sba-8-review L2. Nothing fell through the cracks except the closure-record honesty gap itself (H1) — which no phase review owned because it is a closure-time property. For the dual-write retroactive sweep, see **Phase 999-Specific Analyses, item 3** (its single home in this review).

### Spec Fidelity

High fidelity with recorded deviations only. The Decisions Register was honoured: rename total and shim-free (1, 2), stores per-language with one review surface (3), CAM16 write-back with maker sign-off (4), dark mode stripped (5), fonts screen-gated (6), motion policy incl. the ease-in-out eviction with dnd-kit untouched (7), re-materialisation not redesign (8 — A2 Confirmed), three-arena sovereignty (9), `.context/` history preserved (10 — the sweep's sanctioned-exception classes are exactly this decision). One spec-time target self-corrected with rationale: `_sek_preview_sections` retired at Phase 1 when the ledger live-verified the source form absent (recorded in spec.md itself). Intentional deviations: 20 recorded across task entries, six budget-counted (see M1); silent drift: none found in code — the one silent-drift instance is documentary (H1's closure record).

### Process Observations

#### Systemic Friction Points

1. **Completeness-contract methodology** was the spec's recurring struggle: prompt inventories consistently lagged the live tree (sba-2-3's two straggler rows, sba-3-3's Bootstrap-location correction, sba-6-2's hook-name verification, sba-7-1's MetaBox survivor), and sba-7-2 failed three iterations on progressively narrower sweep heuristics before iteration 4's inventory-independent per-key enumeration closed it. The arc from `enumerate-then-reconcile`'s birth (Phase 1) to its blanket-exclusion failure mode (Phase 7) to the mature inventory-independent form (sba-8-2) is the spec's central process lesson.
2. **Shared-Docker Playwright dispatch**: the concurrent-dispatch false-red (sba-8-2) — root-caused, lessoned, and confirmed avoidable by this review's clean sequential run.
3. **Outside-repo infrastructure** (Traefik ACME DNS-01 for the new `sek.*` subdomains) cost sba-2-2 two iterations; the flag→human-decision→implement handling was exemplary, but domain renames with off-repo components are a predictable two-iteration tax worth pricing into future plans.
4. **Exit-code capture friction** (`PIPESTATUS` reading empty in this shell) recurred across evaluator runs; the base template now carries the logfile-redirect guidance, applied by this review.

#### Phase-over-Phase Improvement

Clear learning effect: Phase 2's implementation tasks needed 3 iterations each (sba-2-1, sba-2-2) while Phases 3–6 ran predominantly iteration-1 passes with richer prompts citing predecessor handoffs; the regression at sba-7-2 (4 iterations, 1 recorded failure) was a task-shape mismatch (see Section 3), not a return of earlier friction. Late-phase tasks demonstrably consumed earlier phases' lessons (sba-8-2 running the sba-2-3 sweep byte-identically; sba-6-2's negative assertions honouring the sba-2-2-era screen-gate hazard).

#### Step-Specific Patterns

Generators repeatedly *discovered* beyond the prompt inventory (live-read wins); evaluators repeatedly *reproduced independently* (the sweep re-runs, the idempotence checks) — the split worked. Evaluator browser scenarios were the step most often customised (agent-browser interactive flow substituted for the Playwright-Dispatch variant in every visual task, per the governing lesson), which sba-6-review already partially templatised.

#### Prompt Improvement Recommendations

Consolidated into Section 3 (Specific Recommendations) to avoid duplication: the completeness-contract machinery for content-rewrite tasks (evidence: phases 2, 3, 7), and the closure-audit variant note for `generator/audit.md` (evidence: phase 8, this review).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **`refactors-replace`** (prescribed 10+ tasks, phases 2–7): applied and code-confirmed — the dry sweep at HEAD is the direct evidence no dual naming or dual paths survived.
- **`enumerate-then-reconcile-for-completeness-contracts`** (authored Phase 1; prescribed phases 2, 3, 5, 7): effective where applied at the token level; its failure mode (category-level blanket exclusions defeating the reconcile step) surfaced at sba-7-2 and was corrected in-arc; sba-8-2's inventory-independent re-enumeration is the lesson's mature application. Self-reports match the code and sweep evidence.
- **`test-failures-never-out-of-scope`** (prescribed near-universally): honoured — e.g. sba-5-3 fixing the `react-hooks/refs` lint conflict in-task, sba-6-2 fixing latent PHPUnit enqueue-state pollution, sba-7-1 fixing MetaBoxTest in-diff. No pass-through of red found anywhere in the arc.
- **Docker triad** (`docker-runner-env-var-propagation-is-three-layers`, `host-vs-container-path-discipline`, `docker-exec-container-name-hardcoding-coupling`, sba-2-2): applied; A5's fresh-infra suite passes are the confirmation.
- **`schema-generation-invariant`** (sba-2-1, sba-4-1, sba-5-3): applied and enforced by two freshness gates green at HEAD.
- **`portal-container-radix` + `bundle-rebuild-precondition-for-typescript-regressions`** (phases 5–6): applied; A4's dialog-through-portal evidence confirms.
- **Born this spec:** `enumerate-then-reconcile-for-completeness-contracts` (P1), `negative-enqueue-assertion-discipline` (P6), `string-rename-breaks-value-asserting-e2e-specs` (P7), `playwright-concurrent-dispatch-shared-docker-race` (P8) — all four already carried their weight within the same spec (the last one saved this review a false-red).

### Suggested Actions

1. **New lesson (process, weight 3): spec-trajectory human decisions must land in spec-level durable records at decision time.** A halt, an aesthetic rejection, a resumption, or a redo intent recorded only in a task handoff, a progress session, or a commit message will be invisible to the closure record and to future sessions reading spec.md. Evidence: H1 — the Phase 5 rejection lived in `human-decision-result-1.md` + session-021; the resumption lived only in commit `baa27734`'s message; closure then read "all criteria met." The fix pattern: write the decision into spec.md (phases table note / decisions register addendum) in the same session that records it.
2. **No weight changes recommended.** The four spec-born lessons are at appropriate weights for their evidence base; `enumerate-then-reconcile` was already sharpened in-arc with the blanket-exclusion caveat.
3. **No deprecations or merges.** Every prescribed lesson in this spec was exercised; none is dormant.

---

## Section 3: Template Catalogue Recommendations

*Sampling note: this section is grounded in all 28 `manifest.yaml` files (customisation counts aggregated mechanically; sba-5-1's read in full as representative), the task index's template assignments, the phase reviews' template-recommendation records, and the task-creation/handoff evidence read for the closure questions. Task-creation-result handoffs were sampled, not exhaustively read; per-task prompt-effectiveness verdicts below lean on iteration counts and phase-review records where the handoff was not read directly.*

### Task Design Assessment

#### Per-Task Analysis (by template family)

- **`generator/audit.md`** (sba-1-1, sba-8-1, sba-8-2): high fit. sba-1-1's three-iteration arc was completeness-contract growing pains, not template mismatch. sba-8-1 stretched the template into a five-step audit-with-human-gated-write-back hybrid — successfully, now noted in the catalogue. sba-8-2 had to deliberately invert the template's "you do not run tests" boundary (a closure audit's gates ARE its substance).
- **`generator/refactor.md`** (sba-2-1/2/3, sba-3-1/2/3, sba-5-1): the workhorse, 7 tasks. Removal discipline consistently effective (zero-grep, byte-identical extraction, dark-mode strip). Iteration counts fell from 3 (sba-2-1, sba-2-2 — blast radius plus an outside-repo blocker) to 1 across Phase 3 and sba-5-1: a learning effect, with prompts increasingly front-loading predecessor handoff reads.
- **`generator/react-component.md`** (sba-5-2/3/4): good fit; sba-5-2's single retry was an evaluator-standards iteration, not template failure.
- **`generator/react-island-on-php.md`** (sba-6-1): exact fit — the six WordPress-host wiring points map directly; the task's 7 recorded judgement-call deviations were all pre-approved prompt-named choices, evidence of a prompt that anticipated its decision space well.
- **`generator/general.md`** (sba-4-1, sba-6-2, sba-7-1, sba-7-2): fit for three of four. **sba-7-2 is the outlier**: a content rewrite over an enumerable key-space ran 3 failed iterations on narrowing sweep heuristics — the template carries no completeness-contract machinery, and the voice-rewrite task shape needed exactly that (see Recommendation 1).
- **Validations accuracy:** validations arrays were correct and complete throughout; the one gap found was procedural, not compositional — the review-fix step's validation scope after a post-closure-audit source change (L2).

#### Cross-Phase Task Design Patterns

- **Prompt quality evolution:** visible and material — early prompts under-specified live-tree reality (Phase 2's straggler rows); by Phases 6–8, prompts named their own escape hatches, decision spaces, and reality-correction clauses (sba-6-1's seven pre-approved judgement calls; sba-3-2's fourth-island reality correction), which converted would-be deviations into recorded choices.
- **Task-creation handoff usefulness:** the predecessor-read discipline (sba-3-2/3-3 mirroring sba-3-1's module shape) worked as designed and is the clearest cross-phase reuse of authoring intent.
- **create-next-tasks review loop:** effective — the phase-review REQUEST_CHANGES gates caught the e2e assertion breaks (P7) and the amber violation (P8) before closure; the loop's one structural blind spot is closure-record honesty across the whole spec (H1), which only a full-spec review sees.
- **Systemic pattern:** the only repeated task-design failure class was completeness certification for enumerable surfaces — three phases (2, 3, 7) hit it, each converging on per-key/per-row enumeration as the fix.

### Manifest Summary

All 18 implementation tasks + 8 phase reviews were created from `templates/base/standard-pipeline.yaml`; no structural pipeline deviations except sba-8-1's five-step human-gated write-back extension (catalogued at sba-8-review).

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|---------------|----------------|---------------------|
| sba-1-1 | 1 | standard-pipeline.yaml | 10 | none |
| sba-2-1 | 2 | standard-pipeline.yaml | 6 | none |
| sba-2-2 | 2 | standard-pipeline.yaml | 7 | none |
| sba-2-3 | 2 | standard-pipeline.yaml | 6 | none |
| sba-3-1 | 3 | standard-pipeline.yaml | 4 | none |
| sba-3-2 | 3 | standard-pipeline.yaml | 5 | none |
| sba-3-3 | 3 | standard-pipeline.yaml | 5 | none |
| sba-4-1 | 4 | standard-pipeline.yaml | 9 | maker sign-off pause point added |
| sba-5-1 | 5 | standard-pipeline.yaml | 4 | none |
| sba-5-2 | 5 | standard-pipeline.yaml | 5 | none |
| sba-5-3 | 5 | standard-pipeline.yaml | 5 | none |
| sba-5-4 | 5 | standard-pipeline.yaml | 4 | none |
| sba-6-1 | 6 | standard-pipeline.yaml | 6 | none |
| sba-6-2 | 6 | standard-pipeline.yaml | 7 | none |
| sba-7-1 | 7 | standard-pipeline.yaml | 8 | none |
| sba-7-2 | 7 | standard-pipeline.yaml | 6 | none |
| sba-8-1 | 8 | standard-pipeline.yaml | 6 | five-step audit + human gate + write-back (catalogued) |
| sba-8-2 | 8 | standard-pipeline.yaml | 4 | audit.md "no tests" boundary inverted (deliberate) |

### Cross-Phase Template Usage

**`generator/refactor.md`** (7 tasks, phases 2–5): followed structure throughout; evolution well-evolved — the deletion-list-as-authorisation-contract customisation recurred and matured (ledger rows → strings inventory → dark-mode deletion list).
**`generator/general.md`** (4 tasks, phases 4–7): followed for script/PHP work; stretched for copywriting-with-completeness (sba-7-2) — poorly-evolved for that sub-shape (same gap would recur; see Recommendation 1).
**`generator/audit.md`** (3 tasks, phases 1, 8): well-evolved — the sba-8-1 hybrid was catalogued at sba-8-review; the closure-audit inversion (sba-8-2) is not yet captured (Recommendation 2).
**`generator/react-component.md`** (3 tasks, phase 5): followed; no change needed.
**`evaluator/prompt.md`** (all tasks): the agent-browser interactive-flow substitution recurred across every visual task (5-1 through 6-2, 8-1); sba-6-review's browser-preconditions edit and sba-8-review's sequential-dispatch caution have partially formalised this — adequate for now.
**`review/phase-review.md`** (8 reviews): consistent; the canonical-template-vs-predecessor drift risk (project memory note) did not materialise in this spec's reviews.

### Customisation Frequency

| Customisation | Occurrences | Tasks | Recommendation |
|---------------|-------------|-------|----------------|
| Agent-browser interactive flow replaces Playwright-Dispatch variant in evaluator, with bundle-freshness precondition | 7 | sba-5-1/2/3/4, 6-1, 6-2, 8-1 | Largely formalised (sba-6-review, sba-8-review edits); keep as customisation — the variant choice is task-shaped |
| Docker preflight before php-test/browser steps | 6+ | sba-2-2, 5-1, 5-4, 6-2, 8-1, 8-2 | Incorporate into evaluator template as a standing precondition line for any `php-test`/`browser` validation |
| Self-contained prompt with annotated runtime-read list, static context declined | 4+ | sba-4-1, 5-1, 5-3, 8-2 | Keep as customisation; it is the `handoff-runtime-read` lesson expressing itself, not a template gap |
| Sweep-table-in-handoff exit requirement | 4 | sba-2-3, 7-1, 7-2, 8-2 | Already a lesson; no template change |
| Deletion-list / inventory as authorisation contract | 4 | sba-2-1, 3-1, 5-1, 7-1 | Candidate for a refactor.md default section ("enumerate the removal surface before editing") |

### Composition Diagram Accuracy

No systematic misselections. Template choices matched task shapes in 17 of 18 implementation tasks; the near-miss (sba-7-2 on `general.md`) was a right-family/missing-machinery case rather than a wrong-template case — the diagram's criteria could not have selected better, which is why the fix belongs in the template (Recommendation 1) rather than the diagram.

### Specific Recommendations

**Recommendation 1** (priority: medium, scope: single-template)
- **Template**: `templates/generator/general.md`
- **Change**: add a conditional section for content-rewrite tasks over enumerable key-spaces (string stores, config tables): require an inventory-independent per-key enumeration with a reconcile table as the exit criterion, and ban category-level blanket exclusions from the sweep.
- **Evidence**: sba-7-2 (phase 7) failed 3 iterations on narrowing heuristics before per-key enumeration passed; sba-2-3 (phase 2) and sba-8-2 (phase 8) succeeded under `audit.md` using exactly this discipline.
- **Rationale**: the failure mode is predictable and template-preventable; the lesson exists but the template is where a generator meets it at authoring time.

**Recommendation 2** (priority: low, scope: single-template)
- **Template**: `templates/generator/audit.md`
- **Change**: add a closure-audit variant note: for spec/phase closure audits, the "you do not run tests" boundary inverts — running the gate set and sweeps IS the audit substance; the no-fix discipline still holds.
- **Evidence**: sba-8-2 (phase 8) needed a deliberate documented override; this closure review operated under the same inversion.
- **Rationale**: prevents a future closure-audit generator from either skipping gates (obeying the letter) or improvising the inversion without record.

**Recommendation 3** (priority: low, scope: cross-template)
- **Template**: `templates/review/full-spec-review.md` (or the review-fix step template)
- **Change**: when a review-fix changes runtime source after a closure audit's gate run, require the fix to either re-run the closure gate set or explicitly hand the residual gate set to the full-spec review with a named list.
- **Evidence**: sba-8-review review-fix (phase 8) re-ran 5 of the closure audit's gates after changing `FieldRenderer.tsx`; the remainder went unrun until this review closed the gap (L2).
- **Rationale**: keeps "green at HEAD" a continuously true statement rather than one that silently lapses between the closure audit and spec-final.

*Already applied during the spec (verified, no further action): the `audit-with-human-gated-write-back` catalogue note, the evaluator sequential-dispatch caution, the strings-extraction generator template (born Phase 3), and the sba-6-review react-island retheme-inversion + browser-preconditions edits.*

---

## Phase 999-Specific Analyses

### 1. Phase-5 aesthetic-rejection disposition

**The trail:** `tasks/sba-5-review/handoffs/human-decision-result-1.md` records the gate verbatim — mechanical APPROVE ("make no changes, just approve as is"), aesthetic rejection with four concrete critiques (surface `#F4F0E9` too warm, maker hand-tuned `#F7F5F2`; neutral hovers should draw on brand hues; semantic tokens should reference primitives via `var()`, e.g. `--sek-color-surface: var(--sek-color-neutral-95)`; lavender focus borders rejected in favour of greens), and the process conclusion (stop the spec, build a frontend-exploration framework, return and redo the application in a new phase). Session-021 records the halt (`next_task: null`). The resumption has **no session**: owner commits `4f0d8692` ("frontend fixes" — field-edge padding/border/label-spacing polish only) and `baa27734` ("Field-edge border cleanup, frontend-framework research, resume spec" — flipped `next_task` and added `plans/frontend-framework/ai-design-workflow-research.md`) restarted the spec into Phase 6.

**(a) Durably recorded?** PARTIALLY. The rejection, all four critiques, and the redo intent are durably and findably recorded in `plans/frontend-framework/ai-design-workflow-research.md` (its opening Trigger paragraph names the rejection and diagnoses it) and `plans/frontend-future-plans.md`, plus session-021 and the handoff. They appear **nowhere in spec.md, the phases table, or any closure artefact** — a future session reading only the spec's own record would not learn the theme was rejected.

**(b) Do Phases 6–8 contradict or partially address the critiques?** NO — verified at HEAD: surface still `#F4F0E9` (tokens.generated.css:35), semantic tokens still raw-hex duplicates of primitives, `--color-ring` still lavender (index.css:55), hover tokens unchanged. The owner's own commits touched field-edge geometry, not the four critique surfaces. This consistency is *correct* under the recorded plan (redo deferred to a dedicated phase after the frontend-exploration framework); no later task partially relitigated the aesthetics, so there is no cross-phase contradiction to assess. The amber retone (sba-8-review) used the neutral muted idiom, consistent with "lavender sparingly."

**(c) Does the closure record state the theme closes maker-rejected?** NO. closure-audit criterion 3 reads "Met, with a recorded nuance" where the nuance is only the field-edge drift; sessions 032/034 and spec.md are silent. **Verdict: FAIL → finding H1** (High, per this review's prompt). The rejection itself is not a defect and is not reported as one; the redo plan is sound and already in motion (the plans/ research doc exists, dated 2026-07-12).

### 2. Brand write-back integrity audit

Exactly three files under `.context/brand/` changed in the spec's commit range (verified via `git diff --name-only c90801ab..HEAD -- .context/brand/`): `system/tokens.json`, `syntheses/system.md`, `system/index.md`. Reconciliation against recorded maker decisions:

| Edit | Commit | Maker decision of record | Verdict |
|------|--------|--------------------------|---------|
| tokens.json CAM16 write-back + provenance note | `04e37d1c` (sba-4-1) | sba-4-1 sign-off, session-014 ("approved as-is", 24/32 hexes, 20/20 AA) | APPROVED, landed |
| system.md + index.md temperature & amber passages | `7880ee5d` (sba-8-1) | sba-8-1 human gate: verbatim `approve` over four quoted write-backs, byte-for-byte instruction (`human-decision-result-1.md`) | APPROVED, landed (verified byte-present) |
| system.md + index.md amber reconciliation ("fired, then remediated") | `9eb41aa1` (sba-8-review) | sba-8-review Decision 1 explicitly authorised reconciling the "remains unfixed" framing | APPROVED, landed |

- **tokens.json unchanged since the maker-approved write-back** — its only spec-range commit is sba-4-1; the provenance note is intact verbatim ("Colour values are CAM16-certain: regenerated by scripts/generate-tokens.mjs (sek-brand-application sba-4-1, 2026-07-11)... do not hand-edit"). `check:tokens` green at HEAD confirms no hand-edit drift between brand file and emitted CSS.
- **Amber passages** in both files read exactly the "tripwire fired, then remediated" shape, with the tripwire retained as a standing test. Confirmed.
- **Temperature write-back stays app-scoped and partial** — both files carry "app-scoped confirmation only; marketing surfaces... remain unverified and should re-run this reading independently." No inflated global claim. Confirmed.
- **No unapproved brand edit exists.** One stale passage found (`system/index.md:44`'s Lab-approximated caveat, predating the spec) → L1, routed to the maker rather than fixed unilaterally.

**Verdict: PASS.**

### 3. Dual-Write Retroactive Sweep

Re-run mechanically at review time (not taken on trust):

```
for p in 1 2 3 4 5 6 7 8; do test -f reviews/phase-${p}-review.md || echo "MISSING: phase-${p}-review.md"; done
→ (no output; all eight present)
```

All eight canonical `reviews/phase-{N}-review.md` files exist (plus the two phase-1 re-review documents from that phase's iteration arc), matching `meta.phases` 1–8. Every phase review also has its per-task `handoffs/review-result-1.md`. **Verdict: OK** — the dual-write discipline held for all eight phases; no retroactive propagation needed. (Referenced from Section 1's Previous Review Integration; reported only here.)

### 4. Zero-grep and gate-set closure re-affirmation

**Sweep at HEAD (re-run with the exact command and exclusion set of record — 10 exclusion globs per rename-ledger/closure-audit):** all 8 canonical forms swept. Results match sba-8-2's record exactly:

- `wce`: 5 files — 2 lockfiles (integrity-hash substring noise), 3 immutable `tests/e2e/shared/regression-test-evidence*.md` historical audit records. Sanctioned.
- `wpce`: 1 file — same historical-record class. Sanctioned.
- `cf-section-editor`: 0 hits. `wp-component-editor`: 6 files, all spot-checked live — `scripts/generate-tokens.mjs:17` (the Decision-4 brand-file path under permanently-unrenamed `.context/`), `docker/*/docker-compose.yml` host bind-mount paths (real filesystem), `scripts/worktrees/wp-setup.sh`, `features-summary.md` (discovery-subject cross-reference), `plans/discovery-future-plans.md` (slash-command example). All sanctioned classes per Decisions Register item 10.
- Doubled-backslash forms (`WCE\Tests`, `WPCE\Core\`, `WCEPro\Tests`): 0 hits.

**Sweep verdict: DRY.** (Method note: this review's first sweep pass used unquoted globs and returned a false-dry; it was caught by a sanity re-run with quoted globs against a known-hit file and corrected before being relied on.)

**Gates at HEAD: 13/13 green, all run by this review** (see Running Validation table) — including `make test` (both suites) and both Playwright projects dispatched sequentially with `--output test-results/sba-review-full-{free,premium}` after bringing both docker sites up fresh. This closes the sba-8-review gap (session-033 re-ran only the 5 JS gates after the FieldRenderer retone; nothing was verified from record alone here). **Verdict: PASS — no wet sweep, no red gate.**

### 5. Deviation-tracking reconciliation

Counted at review time: `budget_counted: true` entries across all task entries = **6** (sba-2-3 ×1, sba-7-1 ×3, sba-7-2 ×2). A full sweep of all 34 session files found **no seventh** orchestrator-level budget-counted deviation (the resume-arc owner commits are not recorded as deviations anywhere, and no session narrative claims a budget-counted deviation outside the task entries). `meta.deviation_tracking.current_count: 7` is therefore **off-by-one → finding M1** for review-fix to correct to 6. Roster verification: sba-2-1 and sba-2-2 appear in `tasks_with_deviations` carrying only `budget_counted: false` entries — this matches the sba-2-review M1 convention (roster = any recorded deviation; count = budget-counted only) and is intentional; **do not change the roster**. Budget context: 6 counted against an expected 5–7 for 18 implementation tasks — within budget.

### 6. AVL closure re-affirmation

All eight rows read terminal, non-Pending states grounded in the validating phase (verified against spec.md at HEAD):

| Row | Status at closure | Grounded in | Check |
|-----|-------------------|-------------|-------|
| A1 | Confirmed | Phase 2 (sba-2-3) | PASS — re-affirmed by this review's dry sweep |
| A2 | Confirmed | Phase 5 (sba-5-4) | PASS (structural claim only; the aesthetic verdict is H1's subject, correctly outside A2's scope) |
| A3 | Confirmed | Phase 6 (sba-6-2) | PASS — negative-enqueue PHPUnit assertions green at HEAD |
| A4 | Confirmed | Phase 6 (sba-6-1) | PASS |
| A5 | Validated | Phase 2 (sba-2-2 iter 3) | PASS — re-affirmed at HEAD by full suite run |
| A6 | Confirmed (app-scoped, partial) | Phase 8 (sba-8-1) | PASS — partiality correctly preserved |
| A7 | **Refined** | Phase 8 (sba-8-1; remediated sba-8-review) | PASS — canonical label present post-L1 fix; no "Challenged" residue in the row |
| A8 | Confirmed | Phase 4 (sba-4-1) | PASS — check:tokens green at HEAD |

**Verdict: PASS — no Pending/Assumed rows, no non-canonical labels.**

### 7. Acceptance-criteria closure re-walk

spec.md Acceptance Criteria (plan Success Criteria are the same set restated):

| # | Criterion | Verdict | Evidence at HEAD |
|---|-----------|---------|------------------|
| 1 | Zero legacy greps; fresh sites under new names; CLI answers to `sek` | **MET** | This review's dry sweep; both sites up HTTP 200 under `sek.*` domains; CLI suite 51/51 |
| 2 | `generate:tokens` green with AA; tokens.json CAM16-certain, caveat retired; freshness test | **MET** | `check:tokens` green; provenance note verbatim; freshness test in suite. (L1: a stale Lab-approximated line survives in `system/index.md`, outside tokens.json — does not unmake the criterion) |
| 3 | Editor renders the brand (cream field, green primary, lavender focus/selection, Manrope/Roboto Mono, radius 0/2/4/pill, ease-out ladder, reduced-motion collapse, no dark mode, preview iframe untouched) | **MET mechanically; aesthetically REJECTED by the maker, redo deferred by recorded decision** | Every enumerated property landed and was browser-verified (Phases 5, 8; 18-screenshot live pass). The maker rejected the rendered whole at the sba-5-review gate with four concrete critiques, all still standing at HEAD; the honest closure verdict states both facts (per this review's prompt) — the closure-audit's bare "Met with nuance" does not, which is finding H1 |
| 4 | Strings through stores; violation list closed; no em dashes; expressive tier reviewed with maker approval | **MET** | Stores at HEAD; tripwire dry over store values (re-run); Phase 7 closure + Phase 8 maker gate |
| 5 | Islands + PHP admin branded; non-SEK chrome untouched; fonts SEK-screens-only | **MET** | Phase 6 closure; negative-enqueue assertions green in this review's `make test` |
| 6 | Brand write-backs with maker sign-off (tokens, temperature, amber) | **MET** | Appendix 2: all three write-backs approved and landed, byte-verified |
| 7 | Full gate set green at spec exit | **MET** | 13/13 at HEAD, run by this review |

No criterion is UNMET or silently dropped. Criterion 3's dual-fact verdict is the required honest form; the closure record's failure to state it is H1 (already filed), not a new finding.

---

## Recommendation: REQUEST_CHANGES

The spec's code, gates, sweep, brand contract, and AVL are all closure-clean — verified at HEAD by this review, not from record: 13/13 gates green (including both PHPUnit suites and both Playwright projects run sequentially), the zero-grep sweep dry with every hit sanctioned, every brand-file edit maker-approved and landed, all eight assumptions terminal. Nothing here approaches BLOCK: there is no unapproved brand edit and no misrepresentation of a maker decision — the rejection is faithfully recorded where it happened; it is the *closure record* that omits it.

REQUEST_CHANGES rather than APPROVE because the appendix checks surfaced fixable gaps, and one of them is High:

- **H1** — the closure record must state plainly that the spec closes with the theme in a maker-rejected aesthetic state pending the planned frontend-exploration-then-redo arc (spec.md disposition note + closure-audit criterion-3 reconciliation + cross-reference to `plans/frontend-framework/`), and should carry the maker's hand-tuned `#F7F5F2` somewhere the redo phase will read.
- **M1** — deviation counter 7 → 6 (roster unchanged).
- **M2** — phases table rows 1, 3–7 flipped to `complete`.
- **L1** — `system/index.md` Lab-approximated caveat reconciliation, routed through maker approval.
- **L2** — process note only; the gate gap it names was closed by this review.
- **Deferred live-verification item** for the human-decision Closure-Phase Sidebar: the retoned `FieldRenderer.tsx:382` banner has no post-fix live-render evidence — spot-check via agent-browser, waive with rationale, or block.

All fixes are review-fix-scale documentation/bookkeeping edits; none touches runtime code. Once applied, the spec is coherent, honest, and ready for `sba-final`.
