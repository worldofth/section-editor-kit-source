## Session 8 - 2026-08-07T00:00:00Z DEVIATION SESSION

### Task: qfb-3-2 - Add per-variant budget declaration + direction-contract comment at fan-out
**Status**: passed
**Complexity**: 2hr

### What was done

The generator inserted the direction-contract HTML comment requirement into `.frameworks/frontend/routes/design/SKILL.md` Phase 2 fan-out section and added a light echo to Element 3. The new Phase 2 paragraph (inserted between the "Author N raw-Tailwind-HTML variants…" sentence and the "Attach a machine-written recommendation…" paragraph) mandates that each variant carry an HTML comment with three parts: a one-line thesis, a budget-profile (levels across the five axes `color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`), and an in/out-of-box basis. The out-of-box=maxed-with-fundamentals-intact framing is stated explicitly, grounded in the live `design-contract.md`'s own "floor violation wearing a budget-max costume" language. The generator authored two illustrative variants inline (one out-of-box maxing all five axes, one in-box with a restrained/considered mix) in `generator/validation-evidence.md` and validated both against the live SKILL prose and the live contract's budget-axes vocabulary, confirming all three direction-contract parts are exercised and no authoring guardrails are diluted.

Files changed:
- `.frameworks/frontend/routes/design/SKILL.md` — two additive hunks only; Phase 2 line 85 (new paragraph), Element 3 (one sentence pair). Phase 2 gate sentence and both guardrails remain byte-identical; confirmed via `git diff`.
- `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-3-2/generator/validation-evidence.md` — new. Main-thread behavioural-validation record with two illustrative variants (out-of-box + in-box), 13-row Observation checklist, cross-scenario notes, cleanup verification, and proposed AVL transitions for A2 (Pending, partial) and A5 (Confirmed, partial).

### Deviations from Plan

**Expected approach:**
A single small illustrative variant (out-of-box, per prompt) exercising the direction-contract requirement at Phase 2 fan-out.

**Reality required:**
Two illustrative variants (one out-of-box, one in-box) with explicit placement decision (between guardrails sentence and machine-written-recommendation paragraph rather than appending at phase end).

**Why the deviation:**
Two placement and scope judgments within the prompt's stated latitude:

1. **Placement decision** — The direction-contract requirement is itself an authoring instruction for what a variant's markup carries, structurally adjacent to the "author N variants… guardrails are hard rules" sentence. Placing it after the guardrails ensures the phase's read order stays legible (author variants → carry a direction-contract → attach a recommendation → gate). Placement before the machine-written-recommendation (not after it) keeps the two requirements separated.

2. **Two illustrative variants instead of one** — The prompt's minimum is "a small illustrative variant" to exercise out-of-box. Adding a brief in-box counterpart (within-scope, inline-only, no disk writes) gives the AVL's A2 assumption a genuine independent-per-axis-allocation data point, since all-maxed alone cannot show the five axes vary independently; a restrained/considered mix does. Both variants stayed small and inline, not written to playground/ or disk, so the write-scope did not expand.

**What assumption was wrong:**
The minimal one-illustrative-variant approach was sufficient to exercise A2 (the five axes are orthogonal) and A5 (out-of-box is expressible without floor violations). In reality, a single maxed-out variant cannot demonstrate orthogonality; a mixed variant provides genuine independent-allocation evidence.

**What this teaches us:**
When an assumption's validation method involves showing a choice-space (axes varying independently), a single exemplar at one extreme (maxed) leaves the orthogonality claim resting on a single data point. A counterexample at a different point in the choice-space (restrained/considered mix) grounds the claim meaningfully without expanding scope when the exemplar stays inline and unwritten.

**Impact on remaining tasks:**
- The two placement judgments within the prompt's latitude do not replan qfb-3-3 (pin schema evolution) or later Phase 3 tasks; qfb-3-2 remains the gate for qfb-3-3's dependencies.
- The in-box variant provides better evidence for A2/A5 validation at the Phase 3 review, strengthening the review's confidence that the five-axis model holds under mixed allocation (not just maxed).
- The placement choice keeps the Phase 2 gate and authoring guardrails visibly intact, reinforcing that the human's taste still owns the commit point.

### Disposition Shifts

**Reinforced patterns:**
- Conversational-skill validation at the main-thread level confirms direction-contract prose requirements map correctly to SKILL 1:1; placement decisions within plan latitude yield better evidence at no scope cost.
- Runtime re-read discipline (live contract axes read at evidence-authoring time, not paraphrased) prevents downstream axis-name drift.
- Illustrative-variant grounding stays within inline evidence files; nothing is written to the rendered playground or live component library.

**Challenged patterns:**
- Initial assumption that a single out-of-box exemplar suffices to show axis independence. In practice, a single maxed data point cannot demonstrate orthogonality without independent-allocation counterexample.

**New patterns emerged:**
- When AVL rows seek evidence of choice-space orthogonality, inline illustrative counterexamples at different points in the space (maxed vs. mixed) carry no scope cost and ground the assumption meaningfully without reaching for full integration testing.

### Validations

- Type-check: PASS (no source files touched)
- Lint: PASS (SKILL.md is prose; no linter)
- Tests: PASS (133 files / 2083 tests, matching qfb-3-1 count exactly)
- Build: PASS (no source changes)

### Lessons Applied

**`conversational-skill-validation-discipline`** (weight 4, prescribed) — All three binding disciplines fired:
1. Main-thread execution: no subagent dispatched; the behavioural validation ran in this generator's own thread.
2. Verbatim-recording-from-SKILL-prose: every quoted excerpt (Phase 2 paragraph, Element 3 echo, Phase 2 gate sentence) was re-read from the live SKILL.md at validation time and quoted byte-for-byte; the live `design-contract.md` `budget-axes:` block was re-read before either variant's budget-profile was authored.
3. No-auto-dispatch: scenario ends at the Phase 2 gate with no simulated approval; direction-contract is guidance, not a gate.

**`spec-assumption-verification`** (weight 5, standing) — Embedded live-contract re-read instruction in Phase 2 prose (runtime re-read of `.context/frontend/subjects/{subject}/design-contract.md`) ensures the live axes list wins over any SKILL-quoted paraphrase; confirmed in the prompt's own framing ("the live file wins").

**`test-failures-never-out-of-scope`** (weight 5, standing) — `npm run test -- --run` green before and after edit: 133 tests / 2083, matching qfb-3-1 baseline exactly; SKILL edit touches no `.ts`/`.tsx`/`.php`.

**`handoff-runtime-read`** (weight 5, standing) — Read qfb-3-1's `generator-result-1.md` before editing to understand the `budget-axes` vs `budget-profile` naming decision, then re-read the **live** `.context/frontend/subjects/wp-component-editor/design-contract.md` and **live** `.frameworks/frontend/routes/design/SKILL.md` directly rather than trusting paraphrase.

### Assumption Validation Log Updates

**A2 (Five expressive axes are right orthogonal set with no floor/wireframe overlap)** — status remains Pending; partial evidence recorded:
- Validated When: Phase 3 (qfb-3-2) — partial
- Validation Method: Illustrative variants authored inline against live SKILL Phase 2 prose, both keyed to live contract's five-axis budget-axes block, both declaring all five axes with levels drawn from live `restrained/considered/maxed` vocabulary.
- Outcome: Two illustrative variants (out-of-box maxing all five axes; in-box mixing restrained/considered across axes) exercised the five-axis set with independent per-axis allocation, confirming orthogonality at the comment level. Stays Pending pending full fan-out authoring and human/model grading at qfb-3-3+.

**A5 (Out-of-box = maxed expressive budget with fundamentals intact is expressible)** — status remains Pending; partial evidence recorded:
- Validated When: Phase 3 (qfb-3-2) — partial
- Validation Method: Illustrative out-of-box variant authored with all five axes maxed; fundamentals-check table walked it against four floor-relevant fundamentals (contrast, radius-band, gradient/slop-palette, bounce-easing); one row (surface-concentration) honestly flagged Partial.
- Outcome: Out-of-box variant passed fundamentals check (contrast, radius, motion easing, gradient palette all preserved) while maxing expressive axes on all five dimensions, confirming the out-of-box=maxed-with-fundamentals-intact framing is expressible. Stays Pending pending full variant authoring and human grading at qfb-3-3+.

### Next action

qfb-3-3 (Evolve the pin schema with an additive budget-profile key) unblocks. Phase 3 review gates after qfb-3-3 completes.

