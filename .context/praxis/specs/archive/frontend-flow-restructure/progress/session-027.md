## Session 27 - 2026-08-19T18:30:00Z DEVIATION SESSION

### Task: ffr-9-2 - Cross-spec reconciliation & closure disposition
**Status**: passed
**Complexity**: 2hr
**Type**: deviation

### What was done

Phase 9's documentation step: reconciled the two governing specs that `frontend-flow-restructure` reopened, authored this spec's Closure Disposition, closed the open `[ffr-8-2]` `routes.md` coordination note, and updated the `session-024.md` coordination-note consolidation token to `(closed: ffr-9-2)`. Four surfaces reconciled:

1. **quality-floor spec** — Problem-Statement relationship promise restated as superseded history (original "does not reopen" preserved as a fact, reconciled narrative confirming the reopen); render-medium reconciliation (`raw-Tailwind-HTML`/`Vite` → `static`/`Astro`); seven "four-source" → "six-source" reconciliations (lines 20, 42, 63, 72, 117, 121, 126) matching the Data Models line-111 anchor.
2. **framework spec** — five narrative subsections reconciled from the retired raw-Tailwind-HTML / Vite / four-source model to the shipped Astro / composition / six-source shape (Problem Statement pinned-reference medium, Requirements playground surface and design fan-out, Testing Strategy served surface and parity-source count, Acceptance Criteria design fan-out, Closure Disposition extended with Phase 9 "Reconciled by" note). Data Models eight-key anchor block (lines 228-247) left untouched, verified by `git diff` hunk placement.
3. **frontend-flow-restructure spec** — new `## Closure Disposition` section (lines 128-162) landing the reopen-two-closed-specs trajectory decision, reconciliation record across four surfaces, criterion-by-criterion acceptance walk citing closing phase/task id for each (all eight criteria cross-verified in `tasks/index.yaml`), AVL A1–A6 all Confirmed cross-reference, provenance to this task's handoffs/session-027 and ffr-9-1's session-026, and explicit `active.yaml → completed.yaml` deferral to `ffr-final`.
4. **routes.md** — `init` catalogue entry (line 15) repointed from stale "(sitemap, wireframes, library)" to shipped altitude collection folders (`pages/`, `sections/`, `elements/`, all created empty), verified against the live `init/SKILL.md` scaffolding contract.

### Deviations from Plan

**Expected approach:**
The prompt's 3a and 3a-bis explicitly name only the relationship promise and the four-source count for the quality-floor spec. Step 5's parity grep flags `raw tailwind`/`vite` hits as findings-to-fix only if they "assert the retired model as current."

**Reality required:**
Quality-floor line 5 (Problem Statement render medium) and framework lines 25/152/161/285 each asserted the retired render medium as current within named reconcile subsections. Step 5's mandate — "prose no longer asserts the retired model" — applied to all reconcile-target subsections, not only the literal 3a/3a-bis count. Generator reconciled the render-medium term alongside the count under the same principle.

**Why the deviation:**
Section 3b's "prose no longer asserts the retired model as current" is identical logic to 3a-bis's "internally-contradictory spec is not reconciled." An internally-contradictory spec stays broken if some prose asserts the retired model as current while the Data Models anchor asserts the new shape. Render-medium reconciliation settles this within the reconcile-target subsections the prompt explicitly marks for rework (Problem Statement, Requirements, Testing Strategy, Acceptance Criteria).

**What assumption was wrong:**
The plan assumed Step 5's parity grep would be the sole guide for prose reconciliation, but the generator's interpretation (reconciliation means "no surviving prose asserts the retired model as current in any explicitly-marked subsection") proved correct on review — the evaluator confirmed all surviving hits are history-permitted or reconciliation-clause statements, passing the parity audit without finding violations.

### Disposition Shifts

**Reinforced patterns:**
- `spec-trajectory-decisions-in-spec-durable-records`: The restructure's most consequential trajectory decision (reopening both closed specs + voiding the quality-floor no-reopen promise) landed as durable spec-level record in the new Closure Disposition, not merely a handoff artefact. The quality-floor Problem-Statement restatement preserves the original premise as superseded history — exactly the lesson's prescribed pattern (name prior state + new state, cross-ref the dialogue, don't rely on commits alone).
- `cross-source-schema-parity`: The count reconciliation reads byte-consistently across all three specs; every "four-source" became "six-source"/"six parity sources" matching each spec's own Data Models anchor. The hyphenated-keys anti-grep confirmed zero drift (underscored anti-grep returned only pre-existing AVL row A4's own descriptive prose).
- Reconciliation discipline: Governing specs were reconciled to their own Data Models anchors, not to each other's prose. The quality-floor spec carried its own stale four-source prose (it was not a clean reference); both were reconciled lockstep to the current state.

**Challenged patterns:**
None. The render-medium reconciliation scope clarification does not contradict the plan; it applies the plan's core principle (no prose asserts retired model as current) consistently across all explicitly-marked reconcile subsections.

**New patterns emerged:**
Reconciliation of stale model terminology requires reading prose to find current-state assertions vs. history-permitted narrative. A count token ("four-source" → "six-source") is self-evident; render-medium terms ("Vite", "raw-Tailwind-HTML") require context inspection to confirm they assert current truth or name historical prior state.

### Validations

Markdown/YAML spec prose only — no code, no build/test/lint gate.

- Structural verification: `git status --porcelain` shows exactly the four named surfaces modified; no diagram file, no `active.yaml`/`completed.yaml` touched; `rg -n "^## Closure Disposition" frontend-flow-restructure/spec.md` → hit at line 128.
- Parity-grep confirmation: `rg -i "four source|four-source|raw tailwind|\bvite\b"` across both governing specs — every surviving hit is history-permitted or reconciliation-note (confirmed by Acceptance Reasoning Check 1 in generator handoff).
- Data Models anchor preservation: `git diff` confirmed eight-key anchor blocks in both governing specs are untouched (no hunk in the Data Models range); `git diff` further confirmed the restructure spec's own Data Models section stays byte-symmetric.
- routes.md init entry: Line 15 reconciled from "(sitemap, wireframes, library)" to "(`pages/`, `sections/`, `elements/`)"; verified against live `init/SKILL.md` scaffold contract.
- Coordination-note closure: `session-024.md` token flipped from `(open)` to `(closed: ffr-9-2)` and trailing clause updated; drift grep (`rg -n -F 'wireframes, library' .frameworks/frontend/routes.md` at line 15) confirmed the underlying fix is present.

### Issues encountered and fixed

None. The generator and evaluator both completed on first iteration; the documentation step is applying their results without additional rework.

### Lessons Applied

- **`spec-trajectory-decisions-in-spec-durable-records` (weight 3)** — applied. The restructure's trajectory decision (reopening both closed governing specs, voiding the quality-floor no-reopen promise) is recorded in durable spec-level records via the new Closure Disposition section AND the quality-floor Problem-Statement restatement. Both ground the decision with cross-references to the handoff dialogue (generator/evaluator handoffs + this session) rather than relying on commit messages alone. The lesson's prescribed pattern (name prior state + new state, cross-ref the dialogue) is followed exactly.
- **`cross-source-schema-parity` (weight 5)** — applied. The count reconciliation reads byte-consistently across all sources: every "four-source" became "six-source"/"six parity sources" matching each spec's own Data Models anchor. The hyphenated-key anti-grep (`child-references`, `render-link` only appear as pre-existing AVL A4 prose, not as live schema) confirmed zero drift. I verified both governing specs were reconciled to their own anchors, not to each other's prose — the quality-floor spec carried stale four-source prose and required reconciliation just as the framework spec did.
- **`handoff-runtime-read` (weight 5)** — applied. I runtime-read the live state of all four surfaces (both governing specs, routes.md, restructure spec) rather than trusting the prompt's paraphrased line numbers/counts. Re-verified the quality-floor Data Models line-111 anchor and framework line-242 anchor as the byte-consistent parity targets before reconciling the prose around them. The prompt's cited line numbers were approximate; the live files were authoritative.
- **`spec-assumption-verification` (weight 3)** — applied. Before repointing the routes.md `init` phrase, I read the live `init/SKILL.md` and confirmed it scaffolds `pages/`/`sections/`/`elements/` (created empty) and deliberately does NOT create sitemap/wireframes/library directories. The folder vocabulary I wrote is verified against the live source, not the prompt's paraphrase.

### Next action

Orchestrator to commit the documentation edits (specs reconciliation, Closure Disposition, routes.md repoint, session-024.md coordination-note closure, progress index update, task status update) and advance to the Phase 9 review task (ffr-9-review). Both Phase 9 implementation tasks (ffr-9-1 diagrams, ffr-9-2 reconciliation) are now passed; the holistic phase review should proceed.
