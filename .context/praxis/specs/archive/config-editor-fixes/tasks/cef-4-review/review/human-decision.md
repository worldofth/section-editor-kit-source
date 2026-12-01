# Human Decision: cef-4-review — Phase 4 (Drift fixes)

This step pauses the pipeline for the human. The orchestrator runs in the main conversation thread, presents the review report's findings inline, and walks through three sequential decision points. The human's responses are captured into the human-decision handoff.

Read the review report at `.claude/specs/config-editor-fixes/reviews/phase-4-review.md` (or `phase-4-re-review.md` on re-review) before presenting. The structure follows the standard three-section format from `.claude/templates/review/phase-review.md`.

---

## Decision 1: Code Findings

Present the review's Code Findings section inline, grouped by severity.

For Phase 4, "code findings" are concrete code changes in `ConfigTransformer.php`, the new `hidden.yaml` and `HiddenField.tsx`, the `repeater.yaml` change, and the React reconciliation update. Severity calibration:

- **Critical** — security issue, data-loss risk introduced by the fixes, crash, or a Phase-4 regression that breaks an earlier Phase fix
- **High** — type-safety violation, missing error handling at a system boundary, logic error introduced by the fixes
- **Medium** — pattern inconsistency across the four-five different generators' edits to `ConfigTransformer.php`, suboptimal approach, missing edge case
- **Low** — style preferences, minor optimisations, documentation improvements

Present:

- **Critical** — [list verbatim, or "None"]
- **High** — [list verbatim, or "None"]
- **Medium** — [list verbatim, or "None"]
- **Low** — [list verbatim, or "None"]

### Options

**APPROVE** — All five Phase 4 fixes accepted as-is. Phase 4 passes.

Use when:
- No critical or high findings exist
- The five drift fixes resolve their respective findings without regressing each other
- The cef-4-3 hidden field invisibility design holds in evidence
- The cef-4-5 chosen shape is sound and applied consistently

**REQUEST_CHANGES** — Issues need fixing. Review-fix runs to remediate.

Use when:
- A Phase 4 task regressed a sibling fix (e.g., cef-4-3 broke DL-1)
- The cef-4-5 chosen shape was applied inconsistently (some sites left with `{  }`)
- Code-quality issues accumulated in `ConfigTransformer.php` after multiple-generator edits (dead code, inconsistent helper usage, restructuring outside scope)
- Findings.md no longer matches reality after the fixes (e.g., a finding was over-fixed and the spec wording is now inaccurate)

Note: "Fix all" means every severity. Low findings on `ConfigTransformer.php` consistency are worth addressing because future drift work will sit on top of this code.

**BLOCK** — Critical issue forces a stop. The most-relevant Phase 4 task is marked `failed`.

Use when:
- A Phase 4 fix introduced a security issue or data-loss risk
- A Phase 4 fix architecturally undermines the spec's goals (e.g., hidden field design is fundamentally wrong)
- Critical regression of a Phase 1 (`post_type`) or Phase 2 (showcase fixture) fix

### Response Format (Decision 1)

Reply with one of:
- `APPROVE` — optional rationale
- `REQUEST_CHANGES` — optionally specifying which findings to address (e.g., "REQUEST_CHANGES: fix M1 and M3; skip L2")
- `BLOCK` — with explanation

---

## Decision 2: Lessons

Present the review's Lesson Recommendations section inline.

**Lesson recommendations from the review report:**

- [list each recommendation verbatim, or "None"]

For Phase 4, likely lesson signals include:

- Reinforcement of `fix-all-errors` if cef-4-1's coordinated DL-1+DL-4 fix held under review
- Reinforcement of `reconciliation-awareness` (applied three times this phase — cef-4-1, cef-4-2, cef-4-3)
- A new lesson candidate around "coordinated multi-finding fix discipline" if cef-4-1's bundled approach proved its worth
- A weight adjustment for `fix-all-errors` if the sweep discipline prevented a specific known-mistake-class
- A possible new lesson around "design-decision tasks need synthetic verification" if cef-4-5's pattern (predecessor fixes the proximate symptom, leaving an edge case that requires synthetic test) is broadly applicable

For each recommendation, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications (specify what)
- **Skip** — do not apply

### Response Format (Decision 2)

```
L1: Approve
L2: Modify — change summary to "..."
L3: Skip
```

Respond `No lesson recommendations — proceeding.` if none surfaced.

---

## Decision 3: Template Catalogue

Present the review's Template Catalogue Recommendations section inline.

**Template catalogue recommendations from the review report:**

- [list each recommendation verbatim, or "None"]

Phase 4 template-catalogue questions to expect:

1. **Coordinated multi-finding template?** cef-4-1 bundled DL-1 + DL-4 because of shared root cause and needed manual `fix-all-errors` embedding. A `templates/generator/coordinated-fix.md` variant could absorb the sweep-discipline language.
2. **Predecessor-handoff-runtime-read pattern.** Every Phase 4 task instructed runtime read of prior task handoffs because line numbers shift. Worth promoting to `templates/generator/general.md`?
3. **Synthetic-test-required pattern.** cef-4-5's pattern (predecessor fixes proximate symptom, audit's edge case becomes synthetic-only) may recur.
4. **php-evaluator selection.** Three of the five Phase 4 tasks used `evaluator/php-evaluator.md`. The selection rule from `composition-diagram.md` worked well — assess whether the rule needs sharpening.

For each recommendation:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

### Response Format (Decision 3)

```
T1: Approve
T2: Modify — scope to X only
T3: Skip
```

Respond `No template recommendations — proceeding.` if none.

---

## After All Three Decisions

Write the human-decision handoff to `.claude/specs/config-editor-fixes/tasks/cef-4-review/handoffs/human-decision-result-{N}.md` capturing the three verdicts and any rationale. The orchestrator then routes:

- Decision 1 `REQUEST_CHANGES` or `BLOCK` → triggers review-fix step
- Decision 1 `APPROVE` → skips review-fix; documentation step runs next
- Decision 2 and 3 `Approve`/`Modify` entries → review-fix applies lesson/template changes regardless of Decision 1

When Decision 1 is `BLOCK`, the most-relevant Phase 4 task (named in the BLOCK rationale) is marked `status: failed` in `tasks/index.yaml` by the documentation step. Phase 5 cannot start until Phase 4 is unblocked.

When Decision 1 is `APPROVE`, Phase 5 (the Inline Nested-Section Editor UI work) is unblocked. Note that Phase 5 will need its own `/create-next-task` run to author task folders for cef-5-1, cef-5-2, cef-5-3 — those folders do not exist yet.
