# Session 004 — cg-2-1 documentation

**Date:** 2026-08-03  
**Task:** cg-2-1 — translate-to-angle template + fixed angle-artefact schema + ./content convention  
**Status:** passed

## Summary

This session completes the documentation step for cg-2-1 after a single generator/evaluator iterate loop. The generator authored the translate-to-angle template over two iterations: iter-1 produced the core deliverable (template, schema, convention), and iter-2 applied two structural fixes (added the missing Boundaries section, wrote the missing process-reflection artefact) in response to evaluator iter-1 findings. Evaluator iter-2 confirmed both fixes and returned a clean pass. This session records that outcome, updates task and progress indexes, and verifies the assumption validation log disposition.

## Narrative: What Was Authored

The core deliverable is `.context/praxis/templates/generator/translate-to-angle.md`, a generator template that instructs a future agent how to assemble a fixed angle artefact for a content piece. The template documents:

**Role and goal:** The step's job is assembly and citation from a fixed corpus bundle, not invention. This grounding in ratified altitude rule (`production-workflow-v1.md`) establishes translate-to-angle as a true commit gate — the angle is written once and immutable for the life of the piece.

**Runtime corpus read-bundle:** Eight sources spanning discovery, brand, and marketing corpus, each with explicit pull-instructions so the future executing agent re-verifies sources live rather than trusting a stale template snapshot. This discipline—verify-at-authoring-time *and* verify-at-runtime — applied the prescribed `spec-assumption-verification` lesson directly on the category-noun seam: the template documents the live split between `foundation.md` (reconciled to "section editor") and `voice.yaml` (still reads "section system"), flagging this as a genuine seam drift for runtime re-verification.

**Altitude-rule citation:** The exact ratified sentence from `production-workflow-v1.md` (pitched credible-to-target-dev but legible-to-junior, deep technical routes to docs, derivatives already fixed), byte-identical quote with independent `rg -F` verification, plus an explicit instruction that the future agent must re-open and re-verify before quoting.

**Three-seam reconciliation rule:** Each seam (category noun, cycle scope, term hazards) is routed to the marketing cycle briefing as authoritative, with explicit route statements for each and a verify-at-runtime instruction on all three rather than hard-coding resolutions as settled fact.

**Fixed angle-artefact schema:** Six required H2 key groups (Reader and audience / Altitude call / Voice and tone pointers / Resolved category noun and term-hazards / Per-channel facet map / Citations), embedded inline inside the template rather than as a sibling reference file. Rationale: the schema is tightly coupled to the corpus-reading instructions that produce it — each key group's "what goes here" is inseparable from "which corpus source to pull it from," and splitting them would force the future agent to cross-reference two files for one coherent task. Each schema key group carries an explicit `**Sources:**` line naming corpus paths, enabling the `cross-source-schema-parity` lesson: all five external key groups trace to named sources in the corpus bundle.

**`./content/{piece}/` convention:** The repository-root location with explicit rationale ("generated content, not project context" contrasted against `.context/`'s framework role), and a forward-looking description of eventual folder contents (angle.md now; versioned drafts, change-rationale trail, derivatives/ added by later phases) without authoring any of those later artefacts or creating the `./content/` tree itself — confirmed by scoped no-creation statement.

**Immutability and commit-gate:** The angle is written once and is immutable; a needed angle change starts a new piece, making translate-to-angle a true commit gate and distinct from a `type: co-authoring` loop. This aligns with the task prompt's explicit framing of a single human-confirmation gate rather than iterative co-authoring.

**Boundaries section (iter-2 fix):** Added to match family parity. The template now explicitly states what the step writes (`./content/{piece}/angle.md` plus handoff/process-reflection files), what it does not do (no tests, no git commits, no progress-entry writes, no sub-agent spawning), and scopes its file-write permission to the one piece folder.

**Process-reflection-generator.md (iter-2 fix):** Written per `.context/praxis/templates/handoff/process-reflection.md` schema to close the gap from iter-1. It documents the prior handoff reads (iter-1's generator-result and evaluator-result), the absence of tool friction (clean, targeted two-item retry), three concrete clean_runs entries (batched sibling reads, first-attempt Edit, self-explanatory index structure), and no suggestions (no friction to derive from).

## Deviations from Plan

None. The generator reported no deviations, only pre-approved design choices: (1) schema placement (inline vs. sibling reference), (2) step id/artefact filename/piece-folder layout (all delegated to task author per plan's explicit "commit no ids or paths"), and (3) `agent_step` value in the process-reflection (generator rather than a fourth enum value, justified in the handoff). These are the task's intended authoring latitude, not runtime scope expansion.

Iter-1 identified one scope boundary the generator deliberately did not cross: registering the new template in `.context/praxis/templates/composition-diagram.md` (a catalogue registration the Phase 2 review prompt anticipates as either pre-done or flagged for review-fix). The generator's reading of the task's "Boundaries" section as deliberately excluding that file is consistent with the review prompt's own phrasing, which treats catalogue-registration absence as an expected, not exceptional, outcome with an explicit fallback (raise a Section 3 recommendation for review-fix). This boundary choice is documented in generator-result-1.md and left unchanged by iter-2.

## Disposition Shifts

No disposition shifts. Evaluator iter-1 returned `iterate: verdict` with two specific findings (Boundaries parity gap, missing process-reflection). Generator iter-2 targeted exactly those two findings per the evaluator's own suggestions, with one deliberate schema-correct refinement: the evaluator's suggested `predecessor_reads: []` rationale applied to iter-1's authoring context, but iter-2's session genuinely has load-bearing predecessor reads (iter-1's own handoffs), so the process-reflection correctly populates that field rather than leaving it empty. Evaluator iter-2 verified both fixes, confirmed no new issues, and returned `pass: verdict` with overall status `passed`.

## Lessons Applied

**spec-assumption-verification** — Fired concretely on the category-noun seam (documented in generator-result-1.md lines 25–26). The generator read `audience-positioning-inputs-v1.md` live and discovered its session's authoritative claim was already partially outdated: `foundation.md` is reconciled to "section editor" with explicit provenance, but `voice.yaml`'s `ddp-01` still reads "section system" — genuinely unreconciled. Rather than paraphrasing the session's claim forward, the template documents the actual live split and instructs the future executing agent to re-verify both files at runtime, embedding a two-level verification discipline: verified at authoring time, re-verify at execution time.

**cross-source-schema-parity** — Applied by design and confirmed with self-check greps (generator-result-1.md lines 26). All eight corpus source paths named in the read-bundle appear verbatim in the template. The angle-artefact schema's six key groups each carry an explicit `**Sources:**` line naming the corpus path(s) they derive from. The altitude-rule quote is byte-identical to the live source, independently `rg -F`-matched. The `cross-source-schema-parity` lesson ensures consumers of the template can trace every schema key group to its authoritative corpus source.

**handoff-runtime-read** — Applied implicitly throughout: every handoff in this chain (generator-result-1, evaluator-result-1, generator-result-2, evaluator-result-2, and this documentation step) reads all prior handoffs before writing. The progression from iter-1 findings to iter-2 fixes demonstrates the discipline of reading prior context to avoid re-deriving decisions already made.

**agent-git-discipline** — The generator performed no git commands; the evaluator performed no git commands; the template itself instructs no git staging or commits (matching sibling Boundaries sections' exact carve-out: git diff/log allowed but no add/commit). Scope is confined to file-writes within the declared perimeter.

## Assumption-Log Notes

No rows flip. Per the prompt's explicit instruction: cg-2-1 authors the reconciliation rule; cg-2-review is where the seam reconciliation is checked against the corpus. 

- **A1 (co-authoring flag inert-by-default):** Confirmed (cg-1-review, 2026-08-03) — unchanged.
- **A2 (marketing cycle briefing is authoritative reconciliation):** Remains Pending. cg-2-1 authors the routing rule and documents how the briefing reconciles the three seams; cg-2-review is the phase-review reality-test that validates this choice against the actual corpus state.
- **A3–A5 (derivatives, phase-review, stopping condition):** Remain Pending as later-phase instruments — unchanged.

No assumption validation log rows are modified.

## git status and git diff

Per the documentation prompt's instruction to ground the session in reality, prior handoff logs document git state:

- `generator-result-1.md` (Evaluator Phase S): `git status --porcelain` showed only the deliverable (`translate-to-angle.md`) plus task bookkeeping (`handoffs/index.yaml`, handoff files). No application source, no `./content/` tree, no task-schema edits.
- `evaluator-result-2.md` (Scope containment): `git status --porcelain` shows the same — deliverable edited, bookkeeping updated, nothing else touched.
- Evaluator iter-2 re-ran parity greps confirming all eight corpus paths still resolve, `**Sources:**` count unchanged (5 hits for the five external key groups), and all 15 H2 headings intact and in order.

No new files authored outside the declared scope; no application-layer changes.
