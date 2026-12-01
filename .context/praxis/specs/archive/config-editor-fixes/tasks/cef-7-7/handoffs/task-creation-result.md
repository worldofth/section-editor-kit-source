# Task Creation Result — cef-7-7

## Task overview

cef-7-7 is the post-Arc-A verification pass. cef-7-4, cef-7-5, and cef-7-6
closed specific findings from cef-7-3's render-fidelity report; cef-7-7
runs the same browser scenario cef-7-3 ran — WITHOUT the iteration-2
Blade workarounds — and confirms each closed finding now produces a
DOM-verified `pass`.

It is a verification task, not a fix task. No source files are touched.
No Blade templates are commented out. If anything still fails, it is
logged as a finding in the deliverable and escalated to a follow-up
(cef-7-8+ or Arc B spec input).

The deliverable is `handoffs/verification-pass.md` — a single markdown
document with a criterion-match table for the five must-pass findings
(F-1, F-2, F-3, F-4, F-7), a full per-field results table, a regression
section (comparing verdicts against cef-7-3's report), and an out-of-scope
observations section.

## Template catalogue patterns referenced

Generator prompt adapts `generator/audit.md`. The audit template's core
move — single named deliverable, no-fix discipline, auditor framing — fits
exactly. The prompt pairs with an audit-procedure.md derived from
cef-7-3's browser-procedure.md, which supplies the runbook (Docker
preflight, URL verification, browser scenario, WP-CLI stored-shape
inspection, 5 mandatory screenshots, test-page trash cleanup).

A key adaptation: cef-7-3's iteration-2 Blade-comment workaround is
explicitly forbidden here. The prompt makes this non-negotiable because
the workaround distorts the verification signal — the whole point of
cef-7-7 is to confirm Arc A fixes hold in the unmodified rendered page.
Any crash is a finding.

Evaluator prompt adapts `evaluator/prompt.md`. The template's full
mechanical-check phase is trimmed to just `make ps` and `git status`
(cef-7-7 produces no source changes, so type-check/lint/test/build/php-test
are all irrelevant). The qualitative-review section is restructured around
three cef-7-7-specific checks: scope containment (primary; the evaluator
must catch any accidental source edit), deliverable structure (five
sections required), and criterion-match reconciliation (do the table
rows and overall verdict agree with each other). The browser phase is
not re-executed by the evaluator — the generator owns it.

Documentation prompt uses `documentation/standard.md` with a note that
the generator may switch to deviation reporting if unexpected failures
surface. The task's `status: passed` decouples from the verification
outcome: cef-7-7 passes the index when the deliverable is completed
correctly, even if one or more criteria resolved to fail (those go to
follow-up tasks).

## Validations rationale

`validations: [browser]`.

- `browser` — the only validation. cef-7-7's entire point is browser
  scenario + DOM + WP-CLI grounding. The generator executes the browser
  flow; the evaluator verifies the deliverable and scope.
- `type-check`, `lint`, `test`, `build`, `php-test` — excluded because
  cef-7-7 touches no source. The evaluator's mechanical phase is just
  `git status` + `make ps`; no commands from the validation set run.

## Prompt design choices

The generator prompt is optimised for **no-fix discipline** and **grounding
discipline**. The primary risk is the generator sees a Blade crash and
applies the workaround cef-7-3 iteration 2 used — distorting the
verification. The prompt names the workaround explicitly as forbidden
and provides an alternative (record the crash, use WP-CLI fallback to
capture stored shape, mark the criterion `fail` with evidence).

The second risk is weak grounding in the deliverable — cef-7-3 iteration
1 had summary counts that didn't match the per-field table. cef-7-7's
`criteria.md` makes the must-pass rows explicit; the deliverable template
(in audit-procedure Step 7) forces a one-row-per-criterion structure.

The third risk is regressions going unnoticed. cef-7-5 and cef-7-6 touch
data-layer paths that affect many field types beyond the fix targets; a
reconciliation change could break an unrelated field. The prompt requires
a full per-field re-verification (not just the five must-pass criteria)
and a dedicated Regressions section in the deliverable.

Three static context files:

- `generator/audit-procedure.md` — the runbook (derived from cef-7-3's
  browser-procedure with the no-workaround constraint added).
- `generator/test-values.md` — the deterministic values dictionary,
  copied from cef-7-3.
- `generator/criteria.md` — the authoritative must-pass + must-still-pass +
  out-of-scope classification.

The generator prompt's handoff-runtime-read instruction was tightened
(post-authoring review pass): it now explicitly notes that cef-7-4, 7-5,
and 7-6 must be `passed` before cef-7-7 dispatches, so their
`generator-result-*.md` handoffs are guaranteed to exist at execution
time. The generator is instructed to pick the HIGHEST iteration number
in each predecessor's handoffs directory — avoiding drift when tasks
iterate multiple times.

Evaluator prompt is optimised for **deliverable verification**, not
re-running the scenario. Its Phase 2 scope-containment check is THE
primary signal — any source-file modification is a fatal scope leak.
Phase 5 verdict grounding spot-checks two criterion rows for concrete
evidence (DOM snippet / WP-CLI output / error verbatim).

## Concerns and risks

- **Blade crash persists**. If cef-7-4 missed a sibling case (or cef-7-5
  touched the ksSelectMultiple / ksCheckbox Blade blocks in a way that
  introduced a new crash), the render page may still 500. The prompt
  instructs documenting this as a finding. Not a cef-7-7 failure — a
  cef-7-8+ trigger.
- **WP-CLI not idempotent across runs**. The evaluator's WP-CLI
  invocation for checking stored shapes depends on a specific page ID.
  Each run creates a new page ID. The generator must capture the page
  ID and pass it through; the evaluator verifies grounding from the
  generator's handoff, not by running WP-CLI again. Mitigation: generator
  prompt says capture the permalink and page ID; evaluator grounding
  check reads from handoff.
- **Scope-containment false negative**. If the generator accidentally
  modifies a file (even trivially) and stages it, scope containment
  catches it. But if the generator modifies and reverts (without staging),
  `git diff` shows nothing but working-tree state may have changed
  momentarily. This is an acceptable residual risk — the outcome is
  correct (no net change), and the evaluator has no way to detect
  transient mutations. The generator prompt's no-workaround language
  relies on discipline.
- **Criterion-match vs overall verdict mismatch**. If the generator's
  criterion-match table shows all `pass` but the overall verdict is
  marked `fail` (or vice versa), the evaluator's Phase 6 reconciliation
  catches it. Iterate with specific row feedback.
- **Screenshot integrity**. 5 mandatory checkpoints. cef-7-3 iteration 1
  had 4 missing. This prompt makes each explicitly required in both the
  procedure and the evaluator check (Phase 4).
- **Task-folder screenshot directory size**. If the generator captures
  many screenshots beyond the 5 mandated (cef-7-3 iteration 2 had ~30),
  they accumulate in git. Acceptable — the screenshots are small PNGs
  and serve as audit trail. Not a concern for cef-7-7.
