# Review Fix: Phase 3 (Pin-Schema Graph Migration) — ffr-3-review

Settled scope (from `human-decision-result-1.md`): **REQUEST_CHANGES — fix all** (M1 + L1), **both** template-catalogue recommendations approved, **no** lesson recommendations. Four items applied inline. Appendix A parity audit was CLEAN; these are register-hygiene and template corrections that do not touch the pin schema, so no six-source schema edit occurred and no paired-grep parity re-check was required.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: corrupted standing `init/SKILL.md` DRIFT-GUARD carry-forward (mis-described + mis-tagged `[ffr-6-1]`) | Medium | Fixed | Restored in **both** carriers — `progress/session-011.md` line 96 and `tasks/ffr-3-1/handoffs/documentation-result-1.md` line 88. Description rewritten to the real DRIFT-GUARD playground-infra-mirror content (the four playground infra files + placeholder variant mirrored inline in init/SKILL.md Step 3, Files 1–5, no automated sync; owned by Phase 7 / `ffr-7-1`), grounded verbatim against the origin session (`session-001.md` line 84), not paraphrased fresh. Origin tag corrected `[ffr-6-1]` → `[ffr-1-1, re-carried]`. |
| L1: governing-spec residual-prose note (note 3) named only `frontend-framework/spec.md` | Low | Fixed | Broadened in **both** carriers — `session-011.md` line 100 and `documentation-result-1.md` line 92 — to name BOTH governing specs. `frontend-quality-floor-and-budgets/spec.md` now called out for its stale "four source"/"Phase 7" prose outside § Data Models (verified present at lines 20/42/63/72/117/121/126). Kept deferred to Phase 9 / `ffr-9-2` (routing unchanged). |

## Deferred Findings

None. "Fix all" was honoured at every severity; both findings applied inline.

## Origin-Fidelity Verification (M1)

- Origin note located at `progress/session-001.md` line 84 (`[ffr-1-1]`): the four playground infra files (`vite.config.ts`, `playground.css`, `determinism.css`, `generate-playground-nav.mjs`) + placeholder variant carry DRIFT-GUARD comments, mirrored inline in init/SKILL.md Step 3 Files 1–5, no automated sync, reconciliation owned by Phase 7 (`ffr-7-1`). A parallel origin also survives at `session-003.md` lines 85/89 (`[ffr-1-2]`, File 5 specifically). The restored note reproduces the ffr-1-1 origin (Files 1–5, the broader set).
- Named-file-contains-the-drift grep (the exact integrity check added as Rec 2): `rg -i 'DRIFT-GUARD|Files 1' .frameworks/frontend/routes/init/SKILL.md` returns the Lockstep drift-guard note (line 112), the four reciprocal `DRIFT-GUARD` header comments (lines 162/200/239/280), and the "Files 1 through 5" scaffold step (line 454). The restored note now points at drift that genuinely exists in the named file; the pre-fix corrupted text (`init/SKILL.md` "Phase 7 audit reference / four sources parity count") had zero support there.
- Post-fix grep confirms the corrupted `[ffr-6-1] init/SKILL.md` line is gone (exit 1) and `[ffr-1-1, re-carried]` is present in both carriers.

## Lesson Changes Applied

None — Decision 2 approved no lesson recommendations. `cross-source-schema-parity` (weight 5) and `enumerate-then-reconcile-for-completeness-contracts` (weight 3) unchanged (one clean application is insufficient to move a weight).

## Template Catalogue Changes Applied

- **Rec 1 (medium) — phantom Phase-P anchor-check grep pattern.** The literal phantom `rg -n 'anchored|any drift is a finding'` lives in the **six-source parity briefing that seeds the Phase-P anchor-check**, i.e. the task-authored evaluator prompt `tasks/ffr-3-1/evaluator/prompt.md` line 44 — NOT in the base template `templates/evaluator/prompt-markdown-only.md` (the base template prescribes no such anchor-check grep; its only occurrence of "any drift is a finding" is an illustrative example in the Keyword-Grep Semantics Rubric, which is correct as written and was left untouched). Replaced the phantom with `rg -ni 'anchor to|any drift across the six sources is a finding'` (matching the sources' real phrasing — "the five original keys anchor to `frontend-framework` Data Models …" and the verbatim pin sentence "any drift across the six sources is a finding"), with the looser `rg -ni 'anchor|drift'` named as an acceptable fallback. Verified across all six sources: the phantom pattern returns **0** hits in every source (a false Medium finding on every source); the corrected pattern returns **1** hit in every source.
- **Rec 2 (medium) — coordination-note carry-forward integrity check.** Added a `#### Carry-Forward Integrity Check (re-carried / option-c notes)` subsection to `templates/documentation/deviation.md` § Step 3b (Coordination-Note Carry-Forward Register). It requires, before writing a re-carried `(open)` note: (1) **origin fidelity** — reproduce the origin session's drift description and origin tag verbatim (or verify against the origin session), preserving the origin tag as `[<origin-task-id>, re-carried]` rather than re-stamping it; and (2) a **named-file-contains-the-drift grep** — a mechanical `rg` confirming the named file actually contains the described drift, with a zero-hit result flagged as corruption to correct against the origin session. The failure-mode paragraph cites this exact M1 as origin. This check, applied to the pre-fix state, would have caught M1 (zero hits for the described drift in `init/SKILL.md`).
- **Composition diagram sync:** reviewed, **no change needed**. `documentation/deviation.md` is already registered in `templates/composition-diagram.md` (lines 1172–1176); the edit strengthens an existing step (Step 3b) without changing the template's purpose or the conditions under which `create-next-tasks` selects it (still "when the generator's handoff reports a deviation"). No new/renamed/removed template file and no material applicability change, so the catalogue selection logic is unaffected.

## Validation

Markdown/YAML-only changes; the task's `validations` array is empty (no type-check/lint/test/build surface). No runtime source (`src/`, plugin `includes/`) was touched, so the post-closure-audit gate-set re-run does not apply. Mechanical verification run instead:

- M1: `[ffr-1-1, re-carried]` present in both carriers; corrupted `[ffr-6-1] init/SKILL.md` line absent; restored description matches origin session-001 and the named file carries the described DRIFT-GUARD drift.
- L1: both governing specs (`frontend-framework/spec.md` and `frontend-quality-floor-and-budgets/spec.md`) named in note 3 in both carriers; QF residual "four source" prose confirmed present at the cited lines; Phase-9 / `ffr-9-2` routing preserved.
- Rec 1: phantom pattern = 0 hits per source, corrected pattern = 1 hit per source, across all six parity sources.
- Rec 2: integrity-check subsection present in `deviation.md` Step 3b.
- `git status`: only the four intended deliverable files modified (`session-011.md`, `ffr-3-1/evaluator/prompt.md`, `ffr-3-1/handoffs/documentation-result-1.md`, `templates/documentation/deviation.md`). The `ffr-3-review/handoffs/index.yaml` change is orchestrator handoff-registration bookkeeping, not part of this fix.

## AVL A4 note (for the documentation step)

No AVL edit made here (per the review-fix prompt, the documentation step dispositions A4). Recording for that step: the approved scope closes both parity findings; Appendix A was CLEAN and the two findings were register/template hygiene, not schema defects — the schema lock is untouched and sound. A4 may close to `Confirmed`.

## Recommend Re-Review

A re-review is optional. All four items were verified mechanically inline; no schema surface changed. The documentation step can record the settled scope and close AVL A4 → `Confirmed`.
