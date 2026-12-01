# Full-Spec Review: docs-voice-remediation

## Executive Summary

`docs-voice-remediation` is a coherent, complete, and cleanly-closed trust-signal repair of the already-shipped `docs-site`. The four phases cohere into exactly the closed loop the spec set out to build: prevention (voice.yaml + rulebook wired into the content-authoring templates and the markdown evaluator) and detection (a mechanical vitest gate over both rendered trees) are independent, neither is load-bearing alone, and the root-cause generator em dashes were removed at source rather than hand-patched. Every acceptance criterion passes or is on-track, all five assumption rows are `Confirmed` with grounded evidence, the tree-wide em-dash sweep is clean, and all three validation gates are green at HEAD. Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` | new (~12k) | PASS — condensed digest with a full provenance header citing voice.yaml + sessions |
| `.context/praxis/templates/generator/product-docs-content.md` | voice authority added to Context reads (Mode-B live-read); Discipline 5 voice-conformance added; line-13 disclaimer softened | PASS — prevention wiring is live and greppable |
| `.context/praxis/templates/generator/skill-implementation.md` | standing Mode-B runtime-read note in § Content-Authoring Adaptation | PASS |
| `.context/praxis/templates/evaluator/prompt-markdown-only.md` | anti-pattern grep discipline (em dash + banned terms) | PASS — replay-not-trust semantics, correct per-file zero-fallback loop |
| `docs-site/src/lib/field-reference/generate.mjs` | two em-dash format strings de-dashed (`: one of`, `(do not edit)`) | PASS — fixed at source; zero em dashes remain |
| `docs-site/src/lib/field-reference/generate.test.ts` | expectations flipped; regression-lock via Unicode escape | PASS |
| `docs-site/src/content/docs/**/*.mdx` (31 pages) | construction-aware em-dash elimination + terminology + heading policy | PASS — tree-wide sweep = 0; meaning preserved per phase-3 review |
| `docs-site/src/lib/__checks__/no-emdash.test.ts` | new detection gate (dual-tree, em dash + 4 banned terms, per-line allowlist) | PASS — mechanically sound, correctly scoped |

## What's Good

- **The loop is genuinely closed, and the two halves are genuinely independent.** Prevention lives in the authoring path (templates the next content task actually reads, carried as live-read Mode-B entries so a stale paraphrase cannot win). Detection lives in the test path (a vitest gate auto-run by `docs-test`, walking `src/content/**` and the generated `_generated/**` tree). A regression that an agent authors past the prompt is still caught mechanically; a gate that a future content-only scope forgets to extend is still caught at authoring. Neither is load-bearing alone.
- **Root cause was fixed at source, not patched downstream.** The 45 generated em dashes were removed by editing the two `generate.mjs` format strings and regenerating; the freshness guard (`check:field-reference`) and A3's `rg -c` sweep confirm no hand-editing of `_generated/`.
- **The detection gate is unusually careful.** It matches U+2014 by codepoint (never widening to ASCII hyphen / en dash / minus), pins non-zero file-discovery counts so a broken walk fails loudly instead of green-vacuously, shares one read per file across all passes, keys the banned-term allowlist per `(file, line, term)` so a new violation on any other line of an exempted file is still caught, and self-guards against the literal-glyph-in-regex trap that bit dvr-2-1. It is scoped to exactly four terms and deliberately, explicitly not widened to `block` or the hype adjectives.
- **Terminology discipline held under iteration.** The A5 `component` code-surface calls were resolved to the same disposition (kept, matching `FieldRenderer` vocabulary) in every task that touched them, after two independent evaluator-driven reverts of an invented "renderer" reword — the code-reference-verification discipline worked as designed.

---

## Section 1: Code Findings

No Critical, High, or Medium findings. The spec is closure-ready. One Low finding is recorded for completeness; it does not block closure.

### Critical (C)

None.

### High (H)

None. Specifically checked and cleared:
- **Defense-in-depth loop break** — not present. Prevention wiring is greppable and live-read in all three template files; the detection gate mechanically fails on a reintroduced em dash across both rendered trees (verified by construction and by the gate's own file-discovery sanity assertions).
- **Absent `in-plugin-docs` dependency reference** (the only High the closure appendix contemplates) — not present. The reference exists (six occurrences under the stale working title `docs-voice-rewrite` in `in-plugin-docs/spec.md`), and `dvr-final` Edit 3 is single-owned and scoped to rename it. See Appendix A, Criterion 6.
- **Missing canonical phase-review docs** (dual-write retroactive sweep) — not present. `reviews/phase-{1,2,3,4}-review.md` all exist.

### Medium (M)

None. All five AVL rows read `Confirmed` with grounded evidence (Appendix B), so the "phase produced clean evidence but the cell never flipped" Medium is not triggered.

### Low (L)

**L1 — `advisory_template` label drift in `tasks/index.yaml` for the two code-work tasks.** `dvr-2-1` and `dvr-4-1` both carry `advisory_template: generator/general.md`, while their actual deliverable is JS/TS code work (a generator edit and a vitest gate). `general.md` is the correct broad fallback and caused no execution problem — both tasks passed cleanly — so this is a cosmetic catalogue-labelling nit, not a mis-selection with consequences. No action required for closure; noted only so the manifest audit is complete.

### End-to-End Data Flow Analysis

This spec produces no application data; the "flow" is the remediation loop itself, traced end-to-end:

1. **Root cause → source fix.** The 472 em dashes traced to (a) authored prose across 31 pages and (b) two `generate.mjs` format strings emitting 45 generated fragments. Phase 2 edited the two strings; regeneration + `check:field-reference` (green) confirm the generated tree is now dash-free at source, and A3's `rg -c '—' _generated/` = 0 confirms no residue.
2. **Authored prose → construction-aware conversion.** Phase 3's seven batches converted every authored em dash by construction (colon / full stop / parentheses / comma-pair), with a per-page `rg '—'` = 0 gate and an evaluator meaning-preservation read. The tree-wide sweep (Appendix A, Criterion 1) is now 0.
3. **Prevention wiring → next content task.** The voice authority is carried into `product-docs-content.md` (Context reads + Discipline 5), `skill-implementation.md` (standing note), and `prompt-markdown-only.md` (evaluator anti-pattern grep). A future content task authored through this template reads voice.yaml + the rulebook live.
4. **Detection gate → every test run.** The gate consumes the same two trees on every `npm test`, so a regression that slips (3) is caught here. The gate's dependency on Phases 2 and 3 (it lands last, green on arrival) is honoured: `dvr-4-1` depends on all seven Phase-3 tasks plus `dvr-2-1`.

No break, dead end, or produced-but-unconsumed artifact. The one artifact that is still "produced but not yet consumed" is intentional: the `in-plugin-docs` unblock, which `dvr-final` finalizes (Appendix A, Criterion 6).

### Cross-Phase Consistency

- **Conversion discipline** was applied identically across all seven Phase-3 batches: colon-stack avoidance via sentence-split or comma-appositive, redundant-conjunction drop, grammatical comma insertions before coordinating conjunctions. The deviations logged in `tasks/index.yaml` are self-consistent across batches (dvr-3-1 D1–D5, dvr-3-2 D1–D7, dvr-3-7's caption/bullet splits) and each cites the prior batch it mirrors (e.g. dvr-3-7 mirrors dvr-3-2's "Here's" construction, dvr-3-7 mirrors dvr-3-3's `block`→`entry` fix). No batch resolved a construction in a way that changed a technical claim.
- **A5 `component` code-surface judgment** resolved to the *same* disposition (kept, code-vocabulary-matching) in every task that touched it — dvr-3-3 (`config-and-yaml.mdx:140`) and dvr-3-5 (`composing-pages.mdx:74`), both after an evaluator reverted an invented "renderer" reword. The final gate allowlist encodes exactly these two `(file, line, term)` entries and nothing else.
- **Heading policy (A4)** applied consistently: genuine UI/product labels retained caps (`Apply All`, `Rebuild Index`, `Inactive Fields`, `Post Types`, `Sections and Post Types`, IA/track-card labels), everything else sentence-cased. Exercised light in dvr-3-1/dvr-3-4 and label-dense in dvr-3-6, all validated by evaluator read.
- **Em-dash-in-regex hazard** was handled identically in both code phases: Unicode-escape (`—`), never the literal glyph, in both `generate.test.ts` (Phase 2) and `no-emdash.test.ts` (Phase 4). Both phases self-caught a first-draft literal-glyph paste via the write→self-sweep→test sequence.

### Completeness Check

All eight requirements (R1–R8) are satisfied:
- R1 (zero em dashes in content surface) — tree-wide sweep = 0.
- R2 (construction-aware conversion) — evaluated per batch; A1 Confirmed.
- R3 (terminology) — no `content type` in prose; the two product-prose `component` sites (`changelog.mdx`, `index.mdx` description) remediated to "config-driven section editor"; the two genuine React refs kept per judgment. Only those two allowlisted `component` occurrences remain in content.
- R4 (heading policy) — applied and validated.
- R5 (generator fixed at source) — `generate.mjs` carries no em dash; tests flipped; gates green.
- R6 (persisted rulebook) — exists at the `system/` path with provenance header.
- R7 (prevention wiring) — all three template files wired; explicitly NOT routed through `content-phase-review.md`.
- R8 (detection gate) — dual-tree vitest gate + scoped banned-term grep with allowlist, auto-run by `docs-test`.

No planned capability was dropped; no unplanned scope crept in.

### Component Boundary Analysis

The two arenas stayed cleanly separated as designed: the **docs-site Astro package** owns the generator fix, content edit, and gate (all gated by existing `docs-build`/`docs-test`/`check:field-reference` tokens, no new wiring); the **praxis framework** owns the rulebook and template wiring under `.context/`. No overlapping responsibility, no gap (the gate covers both trees a content-only scope would miss), no stale reference. The rulebook correctly defers to voice.yaml as authoritative ("where the two diverge, voice.yaml wins").

### Previous Review Integration

- **Phase 1** — APPROVE. No deferred items.
- **Phase 2** — APPROVE, with one coordination note (L1) about docs-site em dashes outside the field-reference subsystem. That note was driven to closure by the dvr-2-review review-fix (all 8 enumerated files → 0) and is now marked `(closed: dvr-2-review)` in `reviews/phase-2-review.md:330`. Reconciled against this review's tree-wide sweep: the sweep is clean, so the note is confirmed **REMEDIATED**.
- **Phase 3** — REQUEST_CHANGES (AVL closure + template R1/R2/R3), remediated in session-013; `dvr-3-review` subsequently `passed`. No residual.
- **Phase 4** — APPROVE, with two Low findings and a REQUEST_CHANGES remediation cycle (L1 gate-scope widen of the content root to `src/content`, L2 shared-read) applied in session-015. The gate as it stands at HEAD reflects those fixes (`CONTENT_DIR` = `src/content`, single shared `fileContents` map).

Nothing fell through the cracks.

### Spec Fidelity

Implementation matches the spec. The 13 logged deviations (vs an expected ~3/10 tasks) are almost entirely Phase-3 construction-aware restructures — which is precisely the evidence the A1 review trigger was designed to surface, not silent drift: each is documented with a rationale confirming the technical claim was preserved. The two intentional out-of-scope boundaries held: the positioning-spine rewrite was not touched, and the recursive-descent section-data contract remained non-applicable (this spec consumes no section data). The banned-term gate was held to four terms, not widened.

### Process Observations

#### Systemic Friction Points
- **The em-dash-in-its-own-detector trap** recurred across both code phases (dvr-2-1 and dvr-4-1): a first-draft literal U+2014 glyph pasted into a regex/lock assertion would pass the file's own assertions while reintroducing the very glyph being banned. Both phases caught it via the write→self-sweep→test sequence. This is now well-documented in both test files' comments and in the evaluator template's authoring note.
- **The `rg -c` multi-file zero-omission gotcha** was independently re-derived by four Phase-3 evaluators (ripgrep's `-c` omits zero-match files and exits 1 on a fully-clean batch). The evaluator template was hardened to prescribe the per-file loop with `|| echo 0` fallback.

#### Phase-over-Phase Improvement
Clear improvement: Phase 3 batches increasingly cited the specific prior batch and commit they mirrored, so later batches inherited the earlier construction vocabulary rather than re-deriving it. Phase 4 explicitly incorporated the dvr-2-1 self-trip lesson as a pre-approved expectation rather than rediscovering it.

#### Step-Specific Patterns
Generator reflections centred on construction choices (colon-stack avoidance); evaluator reflections centred on grep mechanics (the `rg -c` gotcha) and code-reference verification (rejecting the invented "renderer" term against `FieldRenderer.tsx`). The evaluator's independent-replay stance — replaying the self-grep rather than trusting the handoff — repeatedly caught precision loss the generator's own reasoning missed.

#### Prompt Improvement Recommendations
1. **`evaluator/prompt-markdown-only.md`** already absorbed the two hard-won mechanics (per-file zero-fallback loop; codepoint-not-glyph authoring note). No further change needed; these are the correct durable homes.
2. **`generator/skill-implementation.md`** correctly generalized the voice-authority Mode-B standing note beyond docs ("any content-authoring task whose deliverable is prose the reader reads for tone"). This is the right altitude — see Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

The most-prescribed lessons across the spec were `enumerate-then-reconcile-for-completeness-contracts` (every Phase-3 task), `test-failures-never-out-of-scope` (every code/content task), `handoff-runtime-read` (all code + several content tasks), `fix-all-errors`, and `out-of-scope-validation`.

- **`handoff-runtime-read`** — strongly confirmed by the code. dvr-2-1 located both format strings by string marker (`GENERATED by`, `one of`) rather than the spec's ~L178/~L186 hypotheses, landing at the actual lines 178/186; dvr-4-1 verified all five static-context sources by marker before editing. The live-read discipline is also now baked into the template wiring itself (the Mode-B "live file wins" instruction), which is the strongest possible form of the lesson landing.
- **`test-failures-never-out-of-scope`** — confirmed: every phase drove all three gates green rather than passing through a "baseline" red.
- **`enumerate-then-reconcile-for-completeness-contracts`** — confirmed by the per-page `rg '—'` = 0 self-grep + explicit zero-hit evidence per page across all seven batches.
- **`schema-generation-invariant`** (dvr-2-1) — confirmed: fragments regenerated via the generator, never hand-edited; freshness guard green.

The code confirms the self-reports; no contradiction found.

### Suggested Actions

- **New lesson candidate (weight 3, category testing): "a mechanical detector must not contain the token it detects."** The em-dash-in-regex trap recurred in two independent phases and is a general hazard for any grep/lint/gate whose pattern is the banned artifact (em dash, a banned word, a forbidden import). The mitigation (write the pattern via an escape/codepoint, and run write→self-sweep→test before trusting the assertion) is general and reusable beyond this spec. Currently it lives only as inline comments in two test files; promoting it to a lesson would make it prescribable to future gate-authoring tasks.
- **No weight adjustments, deprecations, or merges warranted.** The prescribed set was appropriate and effective across all phases.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

#### Per-Task Analysis
Task-creation intent matched execution well across the board. The clearest signal is the review-driven correction on `dvr-final`: the create-next-tasks phase-999 review (finding H1) caught that Edit 3 had been framed as verify-only on the false assumption that `in-plugin-docs/spec.md` already named `docs-voice-remediation` — it names the stale `docs-voice-rewrite` six times and the new name zero times, so a verify-only grep would have false-passed Criterion 6 off `active.yaml`'s own summary line. The review reframed it as a rename with a single owner (barring `dvr-review-full`'s review-fix from performing it). This is the review loop working exactly as intended.

The `dvr-2-review` task-creation likewise pre-empted an expensive discovery: it required the reviewer to enumerate the docs-site em dashes owned by no phase and emit a literal `COORDINATION-NOTE (open)`, surfacing the spec-level `rg -c '—' docs-site/` = 0 vs R1-code-comment-exemption tension at Phase 2 rather than at closure.

#### Cross-Phase Task Design Patterns
- **Prompt quality evolution**: improved. Later Phase-3 task prompts explicitly named the sibling batch and commit to mirror, reducing re-derivation.
- **Task-creation handoff usefulness**: high — the dvr-2-review coordination-note design and the dvr-final rename correction both prevented closure-time surprises.
- **create-next-tasks review loop effectiveness**: strong — it caught the dvr-final Criterion-6 false-pass (H1) and the dvr-2-review acceptance-criterion-coverage gap (M1/L1) before execution.
- **Systemic patterns**: no template was consistently mis-selected in a consequential way; validations arrays were correct (the code tasks correctly carried `docs-test`/`docs-build`/`check:field-reference`).

### Manifest Summary
| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| dvr-1-1 | 1 | generator/skill-implementation.md (advisory) | rulebook authoring | none material |
| dvr-1-2 | 1 | generator/skill-implementation.md (advisory) | 3-file template wiring | convention landed as un-numbered standing note vs planned numbered item (live structure differed) |
| dvr-2-1 | 2 | generator/general.md (advisory) | marker-based location; test-flip | none (self-corrected glyph paste) |
| dvr-3-1 … dvr-3-7 | 3 | generator/product-docs-content.md (advisory) | construction-aware conversion; per-page self-grep; A4/A5 judgment | restructures as A1 evidence, not deviation-from-approach |
| dvr-4-1 | 4 | generator/general.md (advisory) | dual-tree gate; per-line allowlist | none (self-corrected glyph paste; scope-root widened at review) |
| dvr-final | 999 | generator/general.md (advisory) | 3-file close-out incl. cross-spec rename | Edit 3 reframed verify→rename by review H1 |

### Cross-Phase Template Usage

**Template: `generator/product-docs-content.md`** (used in 7 Phase-3 tasks) — well-evolved. This spec's Phase 1 *added* the voice authority to this exact template, and Phase 3 was the first cohort to run through the newly-wired version. Later batches followed the voice-conformance discipline more fluently than earlier ones (mirroring prior-batch constructions), evidence the wiring landed effectively rather than being ignored.

**Template: `review/phase-review.md`** (used in 4 phase reviews) — no change needed; produced consistent structure across all four.

### Customisation Frequency
| Customisation | Occurrences | Tasks | Recommendation |
|--------------|-------------|-------|----------------|
| Per-page `rg '—'` = 0 self-grep + explicit zero-hit evidence | 7 | dvr-3-1 … dvr-3-7 | Already encoded as Discipline 5 in `product-docs-content.md` and as the evaluator anti-pattern grep — no further action. |
| Codepoint/escape-not-glyph authoring note for gate/lock code | 2 | dvr-2-1, dvr-4-1 | Candidate for the new lesson in Section 2; already an authoring note in the evaluator template. |
| Marker-based (not line-number) location of edit sites | 2 | dvr-2-1, dvr-4-1 | Already covered by `handoff-runtime-read`; keep as customisation. |

### Composition Diagram Accuracy
Template selections were sound. The two code tasks used `generator/general.md` (advisory), which is the correct broad fallback for small JS/TS edits and caused no deviation (Section 1 L1 is a cosmetic label nit only). The content tasks correctly used `generator/product-docs-content.md`. No systematic mis-selection.

### Specific Recommendations

**Recommendation 1** (priority: low, scope: single-template)
- **Template**: `.context/praxis/templates/generator/skill-implementation.md`
- **Change**: The standing Mode-B voice-authority note added by this spec already generalizes correctly beyond docs ("any content-authoring task whose deliverable is prose the reader reads for tone"). No change needed; recorded here as confirmation the generalization is at the right altitude for the blocked `in-plugin-docs` phases 2–5 to inherit.
- **Evidence**: dvr-1-2 (phase 1) authored the note; `in-plugin-docs` phases 2–5 (onboarding/support/handover registers) are the intended next consumers.
- **Rationale**: The prevention half of the loop only pays off if the next prose-authoring task inherits it; the standing-note framing ensures it does.

---

## Closure-Specific Analyses

### Appendix A: Acceptance-Criteria Closure Audit

All commands run from `/data/projects/wp-component-editor/`.

| # | Criterion | Method | Observed | Verdict |
|---|-----------|--------|----------|---------|
| 1 | Tree-wide em-dash sweep = 0 (headline, broader than the gate scope) | `cd docs-site && rg -c '—' -g '!node_modules' . \| rg -v ':0$'` | No non-zero file; sweep clean across the whole `docs-site/` tree (incl. `.astro`, styles, config, scripts) | **PASS** |
| 2 | `docs-build`, `docs-test`, `docs-check-field-reference` green at HEAD | Ran each, redirected to logfile, read `$?` | `docs-test` exit=0 (3 files, 99 tests passed), `docs-check-field-reference` exit=0, `docs-build` exit=0 | **PASS** |
| 3 | The three template files each carry a greppable voice.yaml / rulebook reference | `rg -n 'voice.yaml\|voice-rulebook' <file>` per file | product-docs-content.md (L13/37/53/61), skill-implementation.md (L73), prompt-markdown-only.md (L416) all hit | **PASS** |
| 4 | `voice-rulebook.md` exists at the `system/` path with a provenance header | `ls` + `head` | Present (~12k); provenance header cites voice.yaml + six sessions/syntheses | **PASS** |
| 5 | Content banned-term grep clean under the agreed allowlist | The Phase 4 gate encodes this; `docs-test` green | Banned-term gate (4 terms, per-line allowlist for the two A5 sites) passed within the green suite | **PASS** |
| 6 | `in-plugin-docs` dependency reference resolves to this spec's name | `rg -n 'docs-voice-remediation\|docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/ .context/praxis/specs/active.yaml` | `in-plugin-docs/spec.md` carries the reference as the stale `docs-voice-rewrite` ×6 (phases 2–5 dependency cells, the "run that first" note, the slug-provisionality note) — the expected pre-close state. `dvr-final` Edit 3 is single-owned and scoped to rename all six to `docs-voice-remediation` (confirmed in its generator/evaluator prompts and task-creation handoff). The reference EXISTS; nothing is absent for `dvr-final` to resolve. | **PASS-on-track** |

Criterion 1's tree-wide sweep confirms the dvr-2-review coordination-note surface (the `.astro`/styles/manifest/RECIPE em dashes outside the field-reference subsystem) is clean — the note is REMEDIATED, not live. No FAIL routes to Section 1. Per the prompt, the surviving `docs-voice-rewrite` occurrences are NOT flagged as a defect: they are the expected pre-close state that `dvr-final` discharges.

### Appendix B: Assumption Validation Log Full Closure Audit

| Row | Current Status | Validation Method (closing phase) | Audit verdict | Finding |
|-----|----------------|-----------------------------------|---------------|---------|
| A1 — construction-aware `—` conversion preserves meaning, no comma-splices | `Confirmed` | Phase 3 (dvr-3-1…dvr-3-7): 245 conversions across all 31 pages, 16 forced restructures, evaluator + generator independent meaning-preservation reads; tree-wide sweep = 0; phase-3-review independent spot-check on `reference/` group confirmed no fact/path/count/identifier changed | Closed with grounded evidence (the per-batch conversion counts and restructure rationales are logged in `tasks/index.yaml` deviations and the AVL row) | none |
| A2 — small allowlist keeps banned-term gate low-false-positive | `Confirmed` | Phase 4 (dvr-4-1): pre-solved allowlist (2 files / 3 `component` occurrences, word-boundary patterns) validated against the live tree — zero false positives, zero false negatives across the dual-tree suite; verified sound in both under- and over-suppression directions | Closed with grounded evidence; the gate code (`no-emdash.test.ts`) matches the described design exactly | none |
| A3 — generated em dashes come only from the two `generate.mjs` format strings | `Confirmed` | Phase 2 (dvr-2-1): regeneration + `rg -c '—' _generated/` = 0 (exit 1); no third emit site; no schema-data field carries an em dash | Closed with grounded evidence; re-confirmed by this review's tree-wide sweep | none |
| A4 — retain genuine UI-label heading caps, sentence-case the rest | `Confirmed` | Phase 3 (dvr-3-1, dvr-3-4, dvr-3-6): eight+ heading judgments; label-dense headings in dvr-3-6 (`Apply All`/`Rebuild Index`/`Inactive Fields`/`Post Types`) retained caps, step-titles sentence-cased; evaluator-validated | Closed with grounded evidence | none |
| A5 — two genuine-React-reference `component` prose uses left to task-level judgment | `Confirmed` | Phase 3 (dvr-3-1, dvr-3-3, dvr-3-5): both borderline sites (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) kept as `component` per code-surface exemption, verified against `FieldRenderer.tsx`; two evaluator-driven "renderer" reverts | Closed with grounded evidence; the gate allowlist encodes exactly these two sites | none |

**Closure verdict: all five AVL rows are `Confirmed` with grounded, phase-attributed evidence.** A clean AVL is a positive closure signal here — no row was left at `Assumed`/`Pending` after its evidence landed, so no spec.md AVL edit is required.

---

## Recommendation: APPROVE

The spec is coherent and complete as a whole. The defense-in-depth loop it was written to build is genuinely closed and its two halves are independent: prevention is wired live into the authoring path across all three template files, and detection is a mechanical dual-tree vitest gate that fails on any reintroduced em dash or scoped banned term, with the root-cause generator em dashes removed at source. Every acceptance criterion passes (Criterion 6 is PASS-on-track, discharged by the already-scoped, single-owned `dvr-final` rename — not a defect at review time). All three validation gates are green at HEAD, the tree-wide em-dash sweep is clean, all four canonical phase-review docs exist (dual-write complete), the sole prior coordination note is remediated, and all five assumption rows are `Confirmed` with grounded evidence. The one Low finding (a cosmetic `advisory_template` label on two code tasks) is a nit that can be waived or fixed in passing. Nothing blocks closure; hand off to `dvr-final`.

---

## Process Reflection

This review was almost entirely a *confirmation* exercise rather than a *discovery* one, which is itself the signal worth recording: the four phase reviews, the create-next-tasks review gate, and the coordination-note register did their jobs, so the cross-phase view surfaced no new defects — every closure concern (the tree-wide sweep, the AVL, the dual-write, the unblock reference) reconciled cleanly against evidence the pipeline had already laid down. The two places the review had to be careful were mechanical, not analytical: (1) the acceptance-criterion em-dash sweep initially mis-parsed because `rg -c -- '—' . -g …` treats everything after `--` as positional paths (the `-g` flag landed after the `--` terminator and was read as a filename) — re-running with the glob before any `--` fixed it; and (2) an exploratory `rg -rn` on the `dvr-final` folder mangled its own output because `-r` is ripgrep's `--replace`, not grep-style recursion (both hazards are already documented in this project's CLAUDE.md, and this session re-confirmed why). The substantive judgment the prompt correctly pre-loaded — that the surviving `docs-voice-rewrite` reference is the expected pre-close state and not a finding — was the one place a naive closure review could have spuriously blocked; verifying `dvr-final`'s scope directly (rather than pattern-matching "stale name = defect") was what kept Criterion 6 correctly at PASS-on-track.
